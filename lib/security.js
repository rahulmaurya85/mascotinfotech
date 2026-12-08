'use strict';
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const DATA = path.join(__dirname, '..', 'data');
fs.mkdirSync(DATA, { recursive: true });

/* ---------- secrets (generated once, kept out of git, env can override) ---------- */
function loadSecrets() {
  const f = path.join(DATA, '.secrets.json');
  let s = {};
  try { s = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { /* first run */ }
  let changed = false;
  if (!s.session) { s.session = crypto.randomBytes(32).toString('hex'); changed = true; }
  if (!s.enc) { s.enc = crypto.randomBytes(32).toString('hex'); changed = true; }
  if (changed) fs.writeFileSync(f, JSON.stringify(s), { mode: 0o600 });
  return {
    session: process.env.SESSION_SECRET || s.session,
    enc: crypto.createHash('sha256').update(process.env.DATA_ENC_KEY || s.enc).digest()
  };
}
const SECRETS = loadSecrets();

/* ---------- signed tokens (sessions, captcha) ---------- */
function sign(payload) {
  const b = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const s = crypto.createHmac('sha256', SECRETS.session).update(b).digest('base64url');
  return b + '.' + s;
}
function verify(token) {
  if (typeof token !== 'string' || token.length > 2000) return null;
  const [b, s] = token.split('.');
  if (!b || !s) return null;
  const good = crypto.createHmac('sha256', SECRETS.session).update(b).digest('base64url');
  const a = Buffer.from(s), c = Buffer.from(good);
  if (a.length !== c.length || !crypto.timingSafeEqual(a, c)) return null;
  try {
    const p = JSON.parse(Buffer.from(b, 'base64url').toString('utf8'));
    if (p.exp && Date.now() > p.exp) return null;
    return p;
  } catch (e) { return null; }
}

/* ---------- field-level encryption for personal data (AES-256-GCM) ---------- */
function encrypt(text) {
  if (text == null || text === '') return text;
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', SECRETS.enc, iv);
  const ct = Buffer.concat([c.update(String(text), 'utf8'), c.final()]);
  return 'enc:v1:' + Buffer.concat([iv, c.getAuthTag(), ct]).toString('base64url');
}
function decrypt(val) {
  if (typeof val !== 'string' || !val.startsWith('enc:v1:')) return val;
  try {
    const raw = Buffer.from(val.slice(7), 'base64url');
    const d = crypto.createDecipheriv('aes-256-gcm', SECRETS.enc, raw.subarray(0, 12));
    d.setAuthTag(raw.subarray(12, 28));
    return Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString('utf8');
  } catch (e) { return ''; }
}
function protect(rec, fields) {
  const o = { ...rec };
  fields.forEach(k => { if (o[k]) o[k] = encrypt(o[k]); });
  return o;
}
function reveal(rec, fields) {
  const o = { ...rec };
  fields.forEach(k => { if (o[k]) o[k] = decrypt(o[k]); });
  return o;
}

/* ---------- math CAPTCHA (server verified, single use) ---------- */
const usedCaptcha = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of usedCaptcha) if (v < now) usedCaptcha.delete(k);
}, 60000).unref();

function newCaptcha() {
  const n = crypto.randomInt(1, 10), m = crypto.randomInt(1, 10);
  const op = ['+', '-', '×'][crypto.randomInt(0, 3)];
  let a = Math.max(n, m), b = Math.min(n, m), ans;
  if (op === '+') ans = a + b; else if (op === '-') ans = a - b; else ans = a * b;
  const nonce = crypto.randomBytes(8).toString('hex');
  const h = crypto.createHmac('sha256', SECRETS.session).update(ans + ':' + nonce).digest('hex');
  return { q: `${a} ${op} ${b}`, token: sign({ n: nonce, h, exp: Date.now() + 10 * 60 * 1000 }) };
}
function checkCaptcha(token, answer) {
  const p = verify(token);
  if (!p || !p.n || usedCaptcha.has(p.n)) return false;
  const h = crypto.createHmac('sha256', SECRETS.session).update(String(parseInt(answer, 10)) + ':' + p.n).digest('hex');
  const ok = h.length === p.h.length && crypto.timingSafeEqual(Buffer.from(h), Buffer.from(p.h));
  if (ok) usedCaptcha.set(p.n, p.exp);
  return ok;
}

/* ---------- validation ---------- */
const clean = (v, max = 200) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max) : '';
const mobile = v => {
  const d = String(v || '').replace(/[\s\-()]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '');
  return /^[6-9]\d{9}$/.test(d) ? d : null;
};
const email = v => {
  v = String(v || '').trim().toLowerCase();
  return v.length <= 254 && /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(v) ? v : null;
};
const isoDate = v => {
  v = String(v || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(v + 'T00:00:00Z');
  return isNaN(d) || d.toISOString().slice(0, 10) !== v ? null : v;
};
const safeUrl = v => {
  v = String(v || '').trim().slice(0, 500);
  if (!v) return '';
  if (v.startsWith('/uploads/') && !v.includes('..')) return v;
  try { const u = new URL(v); return ['http:', 'https:'].includes(u.protocol) ? u.toString() : null; } catch (e) { return null; }
};
const slugify = s => String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

/* ---------- csv (with spreadsheet formula-injection guard) ---------- */
function csv(rows, cols) {
  const cell = v => {
    if (v == null) v = '';
    if (Array.isArray(v)) v = v.join('; ');
    if (typeof v === 'object') v = JSON.stringify(v);
    v = String(v);
    if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;
    return '"' + v.replace(/"/g, '""') + '"';
  };
  return '﻿' + [cols.map(c => cell(c.label)).join(',')]
    .concat(rows.map(r => cols.map(c => cell(r[c.k])).join(','))).join('\r\n');
}

/* ---------- file type detection by magic bytes (never trust the extension) ---------- */
function sniff(buf) {
  if (!buf || buf.length < 12) return null;
  const hex = buf.subarray(0, 12).toString('hex');
  if (hex.startsWith('ffd8ff')) return { ext: 'jpg', kind: 'image' };
  if (hex.startsWith('89504e47')) return { ext: 'png', kind: 'image' };
  if (hex.startsWith('47494638')) return { ext: 'gif', kind: 'image' };
  if (hex.startsWith('52494646') && buf.subarray(8, 12).toString() === 'WEBP') return { ext: 'webp', kind: 'image' };
  if (buf.subarray(0, 4).toString() === '%PDF') return { ext: 'pdf', kind: 'pdf' };
  if (buf.subarray(4, 8).toString() === 'ftyp') return { ext: 'mp4', kind: 'video' };
  if (hex.startsWith('1a45dfa3')) return { ext: 'webm', kind: 'video' };
  if (hex.startsWith('d0cf11e0')) return { ext: 'doc', kind: 'doc' };
  if (hex.startsWith('504b0304')) return { ext: 'docx', kind: 'doc' };
  return null;
}

module.exports = { DATA, sign, verify, encrypt, decrypt, protect, reveal, newCaptcha, checkCaptcha, clean, mobile, email, isoDate, safeUrl, slugify, csv, sniff };
