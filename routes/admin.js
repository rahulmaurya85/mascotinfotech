'use strict';
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const db = require('../lib/db');
const sec = require('../lib/security');
const { LISTS, COLLECTIONS, SETTINGS, MEDIA_SLOTS } = require('../lib/schema');

let sharp = null;
try { sharp = require('sharp'); } catch (e) { /* optional: images are stored as uploaded */ }

const router = express.Router();
const UPLOADS = path.join(__dirname, '..', 'uploads');
const RESUMES = path.join(__dirname, '..', 'private', 'resumes');
fs.mkdirSync(UPLOADS, { recursive: true });
const ROLES = ['superadmin', 'editor', 'counselor', 'viewer'];
const COOKIE = 'mascot_admin';
const SESSION_MS = 8 * 60 * 60 * 1000;

/* ---------- accounts ---------- */
const pwOk = p => typeof p === 'string' && p.length >= 10 && p.length <= 100 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p);
const PW_RULE = 'Password must be at least 10 characters and include upper-case, lower-case and a number.';
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', 12);
const publicUser = u => ({ id: u.id, email: u.email, name: u.name, role: u.role, active: u.active !== false, lastLogin: u.lastLogin || '' });

function ensureAdmin() {
  if (db.list('users').length) return null;
  const pw = process.env.ADMIN_PASSWORD || (crypto.randomBytes(9).toString('base64url') + 'Aa1');
  const email = (process.env.ADMIN_EMAIL || 'admin@mascotinstitute.local').toLowerCase();
  db.insert('users', { email, name: 'Administrator', role: 'superadmin', active: true, sv: 1, hash: bcrypt.hashSync(pw, 12) });
  db.save(true);
  return { email, password: process.env.ADMIN_PASSWORD ? '(from ADMIN_PASSWORD)' : pw };
}

/* ---------- auth middleware ---------- */
function auth(req, res, next) {
  const p = sec.verify(req.cookies[COOKIE]);
  const u = p && db.find('users', p.uid);
  if (!u || u.active === false || u.sv !== p.sv) return res.status(401).json({ error: 'Please sign in.' });
  if (!['GET', 'HEAD'].includes(req.method) && req.get('X-Requested-With') !== 'fetch') return res.status(403).json({ error: 'Blocked request' });
  req.user = u; next();
}
const need = (...roles) => (req, res, next) => roles.includes(req.user.role) ? next() : res.status(403).json({ error: 'You do not have permission for this action.' });
function can(user, col, action) {
  const def = COLLECTIONS[col]; if (!def) return false;
  if (user.role === 'superadmin') return true;
  if (def.kind === 'content') return action === 'read' || user.role === 'editor';
  return user.role === 'counselor' && (action === 'read' || action === 'update');
}

/* ---------- login / session ---------- */
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many attempts. Try again in 15 minutes.' } });
const fails = new Map();

router.post('/login', loginLimiter, (req, res) => {
  const email = sec.clean(req.body.email, 120).toLowerCase(), password = typeof req.body.password === 'string' ? req.body.password.slice(0, 200) : '';
  const f = fails.get(email);
  if (f && f.until > Date.now()) return res.status(429).json({ error: 'Account temporarily locked. Try again later.' });
  const u = db.list('users').find(x => x.email === email);
  const ok = bcrypt.compareSync(password, u ? u.hash : DUMMY_HASH) && u && u.active !== false;
  if (!ok) {
    const n = (f ? f.n : 0) + 1;
    fails.set(email, { n, until: n >= 5 ? Date.now() + 15 * 60 * 1000 : 0 });
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }
  fails.delete(email);
  db.update('users', u.id, { lastLogin: new Date().toISOString() });
  const tok = sec.sign({ uid: u.id, sv: u.sv, exp: Date.now() + SESSION_MS });
  res.cookie(COOKIE, tok, { httpOnly: true, sameSite: 'strict', secure: req.secure || process.env.NODE_ENV === 'production', maxAge: SESSION_MS, path: '/' });
  res.json({ user: publicUser(u) });
});
router.post('/logout', (req, res) => { res.clearCookie(COOKIE, { path: '/' }); res.json({ ok: true }); });

router.use(auth);

router.get('/me', (req, res) => res.json({ user: publicUser(req.user) }));
router.post('/me/password', (req, res) => {
  const { current, password } = req.body;
  if (!bcrypt.compareSync(String(current || ''), req.user.hash)) return res.status(400).json({ error: 'Current password is incorrect.' });
  if (!pwOk(password)) return res.status(400).json({ error: PW_RULE });
  const u = db.update('users', req.user.id, { hash: bcrypt.hashSync(password, 12), sv: req.user.sv + 1 });
  res.cookie(COOKIE, sec.sign({ uid: u.id, sv: u.sv, exp: Date.now() + SESSION_MS }), { httpOnly: true, sameSite: 'strict', secure: req.secure || process.env.NODE_ENV === 'production', maxAge: SESSION_MS, path: '/' });
  res.json({ ok: true });
});

/* ---------- schema for the admin UI ---------- */
router.get('/schema', (req, res) => {
  const collections = {};
  Object.entries(COLLECTIONS).forEach(([k, d]) => { if (can(req.user, k, 'read')) collections[k] = d; });
  res.json({ collections, settings: SETTINGS, lists: LISTS, slots: MEDIA_SLOTS, roles: ROLES, canWrite: Object.fromEntries(Object.keys(collections).map(k => [k, can(req.user, k, COLLECTIONS[k].kind === 'content' ? 'create' : 'update')])) });
});

/* ---------- dashboard ---------- */
router.get('/dashboard', (req, res) => {
  const s = db.get(), a = s.analytics;
  const days = [];
  for (let i = 13; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); days.push({ day: d, views: a.views[d] || 0 }); }
  const last30 = ev => Object.entries(a.events[ev] || {}).filter(([d]) => Date.now() - new Date(d) < 30 * 864e5).reduce((n, [, v]) => n + v, 0);
  const counts = {};
  Object.keys(COLLECTIONS).forEach(k => { if (can(req.user, k, 'read')) counts[k] = { label: COLLECTIONS[k].label, total: db.list(k).length, fresh: COLLECTIONS[k].kind === 'submission' ? db.list(k).filter(x => x.status === 'New').length : undefined }; });
  const bySubmission = {};
  if (can(req.user, 'enquiries', 'read')) {
    const c = {}; db.list('enquiries').forEach(e => { if (e.course) c[e.course] = (c[e.course] || 0) + 1; });
    bySubmission.topCourses = Object.entries(c).sort((x, y) => y[1] - x[1]).slice(0, 6);
    bySubmission.recent = db.list('enquiries').slice(-6).reverse().map(e => ({ type: e.type, name: e.name, course: e.course, status: e.status, createdAt: e.createdAt }));
  }
  res.json({
    days, total30: days.reduce((n, d) => n + d.views, 0), counts, ...bySubmission,
    topPages: Object.entries(a.pages).sort((x, y) => y[1] - x[1]).slice(0, 8),
    conversions: { Enquiries: last30('enquiry_submit'), Registrations: last30('registration_submit'), Applications: last30('application_submit'), 'Contact messages': last30('contact_submit'), 'WhatsApp clicks': last30('whatsapp_click'), 'Call clicks': last30('call_click') },
    demoMode: s.settings.demoMode === true
  });
});

/* ---------- sanitising writes against the schema ---------- */
const UPLOAD_RE = /^\/uploads\/[\w\-.]+$/;
const fileUrl = v => { v = String(v || '').trim(); return v === '' ? '' : UPLOAD_RE.test(v) ? v : null; };
function toList(v, max = 200) {
  const arr = Array.isArray(v) ? v : typeof v === 'string' ? v.split(/\r?\n/) : [];
  return arr.map(x => sec.clean(String(x), max)).filter(Boolean).slice(0, 60);
}
function sanitize(fields, body, partial) {
  const out = {}, errors = {};
  for (const f of fields) {
    if (!(f.k in body)) { if (!partial && f.req) errors[f.k] = 'Required'; continue; }
    let v = body[f.k];
    switch (f.t) {
      case 'text': case 'select': v = sec.clean(typeof v === 'string' ? v : '', f.max || 200);
        if (Array.isArray(f.opts) && v && !f.opts.includes(v)) errors[f.k] = 'Invalid choice'; break;
      case 'area': v = sec.clean(typeof v === 'string' ? v : '', f.max || 5000); break;
      case 'number': v = Number(v); v = isFinite(v) && v >= 0 ? Math.min(v, 1e9) : 0; break;
      case 'bool': v = v === true || v === 'true'; break;
      case 'image': case 'file': v = fileUrl(v); if (v === null) errors[f.k] = 'Use the upload button'; break;
      case 'url': v = sec.safeUrl(v); if (v === null) errors[f.k] = 'Enter a valid http(s) link'; break;
      case 'email': v = v ? sec.email(v) : ''; if (v === null) errors[f.k] = 'Invalid email'; break;
      case 'date': v = v ? sec.isoDate(v) : ''; if (v === null) errors[f.k] = 'Invalid date'; break;
      case 'list': v = toList(v); break;
      case 'images': v = toList(v, 300).filter(x => UPLOAD_RE.test(x)); break;
      default: continue;
    }
    if (f.req && (v === '' || v == null)) errors[f.k] = 'Required';
    out[f.k] = v;
  }
  return { out, errors };
}
const uniqueSlug = (col, base, selfId) => {
  let s = sec.slugify(base) || 'item', n = 1, c = s;
  while (db.list(col).some(x => x.slug === c && x.id !== selfId)) c = s + '-' + (++n);
  return c;
};

/* ---------- settings ---------- */
router.get('/settings', (req, res) => res.json(db.get().settings));
router.put('/settings', need('superadmin', 'editor'), (req, res) => {
  const all = SETTINGS.flatMap(g => g.fields);
  const { out, errors } = sanitize(all, req.body, true);
  if (out.whatsapp !== undefined) out.whatsapp = out.whatsapp.replace(/\D/g, '');
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Please correct: ' + Object.keys(errors).join(', '), fields: errors });
  Object.assign(db.get().settings, out); db.save(); res.json(db.get().settings);
});

/* ---------- generic collections ---------- */
function rowOut(col, r) {
  const def = COLLECTIONS[col];
  return def.pii ? sec.reveal(r, def.pii) : r;
}
router.get('/col/:col', (req, res) => {
  const col = req.params.col;
  if (!can(req.user, col, 'read')) return res.status(403).json({ error: 'No access' });
  const rows = db.list(col).map(r => rowOut(col, r));
  rows.sort((a, b) => COLLECTIONS[col].kind === 'submission' ? (b.createdAt || '').localeCompare(a.createdAt || '') : (a.order || 999) - (b.order || 999));
  res.json(rows);
});
function applyRules(def, out, merged) {
  const errs = {};
  Object.entries(def.requires || {}).forEach(([flag, need]) => {
    if (merged[flag] && need && !merged[need]) errs[flag] = 'Upload the supporting document before marking as verified';
  });
  return errs;
}
router.post('/col/:col', (req, res) => {
  const col = req.params.col, def = COLLECTIONS[col];
  if (!def || def.kind !== 'content' || !can(req.user, col, 'create')) return res.status(403).json({ error: 'No access' });
  const fields = [...def.fields, { k: 'order', t: 'number' }, { k: 'published', t: 'bool' }];
  const { out, errors } = sanitize(fields, req.body, false);
  Object.assign(errors, applyRules(def, out, out));
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Please correct the highlighted fields.', fields: errors });
  if (def.fields.some(f => f.k === 'slug')) out.slug = uniqueSlug(col, out.slug || out[def.title]);
  if (out.published === undefined) out.published = true;
  if (!out.order) out.order = db.list(col).length + 1;
  res.json(db.insert(col, out));
});
router.put('/col/:col/:id', (req, res) => {
  const col = req.params.col, def = COLLECTIONS[col], rec = def && db.find(col, req.params.id);
  if (!def || !rec) return res.status(404).json({ error: 'Not found' });
  if (!can(req.user, col, def.kind === 'content' ? 'create' : 'update')) return res.status(403).json({ error: 'No access' });
  if (def.kind === 'submission') {
    const fields = def.fields.filter(f => def.editable.includes(f.k));
    const { out, errors } = sanitize(fields, req.body, true);
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Invalid value', fields: errors });
    return res.json(rowOut(col, db.update(col, rec.id, out)));
  }
  const fields = [...def.fields, { k: 'order', t: 'number' }, { k: 'published', t: 'bool' }];
  const { out, errors } = sanitize(fields, req.body, true);
  Object.assign(errors, applyRules(def, out, { ...rec, ...out }));
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Please correct the highlighted fields.', fields: errors });
  if (def.fields.some(f => f.k === 'slug')) out.slug = uniqueSlug(col, out.slug || out[def.title] || rec.slug, rec.id);
  out.sample = false;                                   // reviewed by an admin, so it is no longer sample content
  res.json(db.update(col, rec.id, out));
});
router.delete('/col/:col/:id', (req, res) => {
  const col = req.params.col, def = COLLECTIONS[col];
  if (!def) return res.status(404).json({ error: 'Not found' });
  const allowed = def.kind === 'content' ? can(req.user, col, 'create') : req.user.role === 'superadmin';
  if (!allowed) return res.status(403).json({ error: 'No access' });
  if (col === 'applications') {
    const r = db.find(col, req.params.id);
    if (r && /^[a-f0-9]{32}\.\w+$/.test(r.resume || '')) fs.rm(path.join(RESUMES, r.resume), { force: true }, () => {});
  }
  res.json({ ok: db.remove(col, req.params.id) });
});

/* ---------- CSV / Excel export ---------- */
router.get('/export/:col', (req, res) => {
  const col = req.params.col, def = COLLECTIONS[col];
  if (!def || !can(req.user, col, 'read')) return res.status(403).json({ error: 'No access' });
  const cols = [{ k: 'createdAt', label: 'Created' }, ...def.fields.map(f => ({ k: f.k, label: f.label || f.k }))];
  const rows = db.list(col).map(r => rowOut(col, r));
  res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${col}-${new Date().toISOString().slice(0, 10)}.csv"` });
  res.send(sec.csv(rows, cols));
});

/* ---------- uploads (type sniffed from file bytes, optimised, random names) ---------- */
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 40 * 1024 * 1024, files: 1 } });
const ACCEPT = { image: ['image'], doc: ['pdf', 'image'], video: ['video'], any: ['image', 'pdf', 'video'] };

async function storeUpload(file, accept) {
  const t = sec.sniff(file.buffer);
  if (!t || !(ACCEPT[accept] || ACCEPT.any).includes(t.kind)) throw new Error('Unsupported file. Allowed: ' + (accept === 'image' ? 'JPG, PNG, WebP, GIF' : accept === 'video' ? 'MP4, WebM' : 'JPG, PNG, WebP, PDF'));
  const base = crypto.randomBytes(10).toString('hex');
  if (t.kind === 'image' && file.size > 15 * 1024 * 1024) throw new Error('Image is larger than 15 MB');
  if (t.kind === 'image' && sharp && t.ext !== 'gif') {
    const name = base + '.webp';
    await sharp(file.buffer, { limitInputPixels: 80e6 }).rotate().resize({ width: 2000, withoutEnlargement: true }).webp({ quality: 82 }).toFile(path.join(UPLOADS, name));
    return '/uploads/' + name;
  }
  const name = base + '.' + t.ext;
  fs.writeFileSync(path.join(UPLOADS, name), file.buffer, { mode: 0o644 });
  return '/uploads/' + name;
}
const handleUpload = (req, res, next) => upload.single('file')(req, res, e => e ? res.status(400).json({ error: 'Upload failed: file too large' }) : next());

router.post('/upload', need('superadmin', 'editor'), handleUpload, async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file received' });
  try { res.json({ url: await storeUpload(req.file, req.query.accept) }); } catch (e) { res.status(400).json({ error: e.message }); }
});

/* ---------- image slots (the "image management system") ---------- */
const SLOT_KEYS = MEDIA_SLOTS.flatMap(g => g.items.map(i => i[0]));
router.get('/media', (req, res) => res.json(db.get().media || {}));
router.post('/media/:key', need('superadmin', 'editor'), handleUpload, async (req, res) => {
  if (!SLOT_KEYS.includes(req.params.key)) return res.status(404).json({ error: 'Unknown slot' });
  if (!req.file) return res.status(400).json({ error: 'No file received' });
  try {
    const url = await storeUpload(req.file, 'image');
    db.get().media[req.params.key] = url; db.save(); res.json({ url });
  } catch (e) { res.status(400).json({ error: e.message }); }
});
router.delete('/media/:key', need('superadmin', 'editor'), (req, res) => { delete db.get().media[req.params.key]; db.save(); res.json({ ok: true }); });

/* ---------- resumes (private) ---------- */
router.get('/resume/:id', need('superadmin', 'counselor'), (req, res) => {
  const r = db.find('applications', req.params.id);
  if (!r || !/^[a-f0-9]{32}\.\w+$/.test(r.resume || '')) return res.status(404).json({ error: 'Not found' });
  res.download(path.join(RESUMES, r.resume), `resume-${sec.slugify(r.name || 'candidate')}${path.extname(r.resume)}`);
});

/* ---------- users (superadmin only) ---------- */
router.get('/users', need('superadmin'), (req, res) => res.json(db.list('users').map(publicUser)));
router.post('/users', need('superadmin'), (req, res) => {
  const email = sec.email(req.body.email), role = req.body.role, name = sec.clean(req.body.name, 80);
  if (!email) return res.status(400).json({ error: 'Enter a valid email.' });
  if (!ROLES.includes(role)) return res.status(400).json({ error: 'Choose a role.' });
  if (!pwOk(req.body.password)) return res.status(400).json({ error: PW_RULE });
  if (db.list('users').some(u => u.email === email)) return res.status(400).json({ error: 'That email already exists.' });
  res.json(publicUser(db.insert('users', { email, name, role, active: true, sv: 1, hash: bcrypt.hashSync(req.body.password, 12) })));
});
router.put('/users/:id', need('superadmin'), (req, res) => {
  const u = db.find('users', req.params.id); if (!u) return res.status(404).json({ error: 'Not found' });
  const patch = {};
  if (req.body.name !== undefined) patch.name = sec.clean(req.body.name, 80);
  if (req.body.role !== undefined) { if (!ROLES.includes(req.body.role)) return res.status(400).json({ error: 'Invalid role' }); patch.role = req.body.role; }
  if (req.body.active !== undefined) patch.active = req.body.active === true;
  if (req.body.password) { if (!pwOk(req.body.password)) return res.status(400).json({ error: PW_RULE }); patch.hash = bcrypt.hashSync(req.body.password, 12); }
  const admins = db.list('users').filter(x => x.role === 'superadmin' && x.active !== false);
  if (u.role === 'superadmin' && admins.length === 1 && ((patch.role && patch.role !== 'superadmin') || patch.active === false)) return res.status(400).json({ error: 'At least one active super admin is required.' });
  if (Object.keys(patch).length) patch.sv = u.sv + 1;                // signs the user out of existing sessions
  const r = db.update('users', u.id, patch);
  if (u.id === req.user.id) res.clearCookie(COOKIE, { path: '/' });
  res.json(publicUser(r));
});
router.delete('/users/:id', need('superadmin'), (req, res) => {
  if (req.params.id === req.user.id) return res.status(400).json({ error: 'You cannot delete your own account.' });
  res.json({ ok: db.remove('users', req.params.id) });
});

/* ---------- backup (superadmin) ---------- */
router.get('/backup', need('superadmin'), (req, res) => {
  db.save(true);
  res.download(db.FILE, `mascot-backup-${new Date().toISOString().slice(0, 10)}.json`);
});

module.exports = { router, ensureAdmin };
