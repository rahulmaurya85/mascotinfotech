'use strict';
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const db = require('../lib/db');
const sec = require('../lib/security');
const content = require('../lib/content');
const { LISTS, COLLECTIONS } = require('../lib/schema');

const router = express.Router();
const limiter = (max, minutes = 15) => rateLimit({ windowMs: minutes * 60 * 1000, max, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests. Please try again later.' } });

router.get('/public', (req, res) => { res.set('Cache-Control', 'public, max-age=30'); res.json(content.bundle()); });
router.get('/c/:col', (req, res) => {
  if (!content.PUBLIC_COLLECTIONS.includes(req.params.col)) return res.status(404).json({ error: 'Not found' });
  res.json(content.collection(req.params.col));
});
router.get('/captcha', limiter(60, 5), (req, res) => { res.set('Cache-Control', 'no-store'); res.json(sec.newCaptcha()); });

/* ---------- form specs ---------- */
const S = (max, req) => ({ t: 'str', max, req });
const SPEC = {
  enquiry: { label: 'enquiry', fields: { name: S(100, 1), mobile: { t: 'mobile', req: 1 }, email: { t: 'email' }, city: S(80), state: S(80), course: S(150), sector: S(100), qualification: S(100), center: S(150), message: S(1500) } },
  contact: { label: 'contact', fields: { name: S(100, 1), mobile: { t: 'mobile' }, email: { t: 'email', req: 1 }, subject: S(150), message: S(2000, 1) } },
  partner: { label: 'partner', fields: { name: S(100, 1), org: S(150, 1), mobile: { t: 'mobile' }, email: { t: 'email', req: 1 }, subject: S(100), message: S(2000) } },
  employer: { label: 'employer', fields: { name: S(100, 1), org: S(150, 1), mobile: { t: 'mobile', req: 1 }, email: { t: 'email', req: 1 }, subject: S(100), message: S(2000) } }
};
const REGISTER = { fullName: S(100, 1), dob: { t: 'date', req: 1 }, gender: { t: 'enum', opts: ['Male', 'Female', 'Other'], req: 1 }, mobile: { t: 'mobile', req: 1 }, email: { t: 'email' },
  address: S(400, 1), state: S(80, 1), district: S(80, 1), qualification: S(100, 1), course: S(150, 1), center: S(150), preferredLocation: S(120) };
const APPLY = { name: S(100, 1), mobile: { t: 'mobile', req: 1 }, email: { t: 'email', req: 1 }, qualification: S(150, 1), experience: S(100), location: S(120), position: S(150, 1) };

function validate(spec, body) {
  const data = {}, errors = {};
  for (const [k, r] of Object.entries(spec)) {
    const raw = body[k];
    let v;
    if (r.t === 'mobile') v = raw ? sec.mobile(raw) : '';
    else if (r.t === 'email') v = raw ? sec.email(raw) : '';
    else if (r.t === 'date') {
      v = raw ? sec.isoDate(raw) : '';
      if (v) { const age = (Date.now() - new Date(v)) / 31557600000; if (age < 10 || age > 90) v = null; }
    } else if (r.t === 'enum') v = r.opts.includes(raw) ? raw : '';
    else v = sec.clean(raw, r.max);
    if (v === null) errors[k] = 'Please enter a valid value';
    else if (r.req && !v) errors[k] = 'This field is required';
    else data[k] = v;
  }
  return { data, errors };
}
function spamGate(req) {
  if (req.body.website) return 'spam';                                   // honeypot
  if (!sec.checkCaptcha(req.body.captchaToken, req.body.captchaAnswer)) return 'captcha';
  return null;
}
const fail = (res, errors, msg) => res.status(400).json({ error: msg || 'Please check the highlighted fields.', fields: errors || {} });
const protectFor = (col, rec) => sec.protect(rec, COLLECTIONS[col].pii || []);

router.post('/forms/:type', limiter(15), (req, res) => {
  const spec = SPEC[req.params.type];
  if (!spec) return res.status(404).json({ error: 'Unknown form' });
  const gate = spamGate(req);
  if (gate === 'spam') return res.json({ ok: true });                    // silently drop bots
  if (gate) return fail(res, { captcha: 'Incorrect or expired answer' }, 'Please solve the security question again.');
  const { data, errors } = validate(spec.fields, req.body);
  if (Object.keys(errors).length) return fail(res, errors);
  db.insert('enquiries', protectFor('enquiries', { type: req.params.type, ...data, status: 'New', notes: '' }));
  res.json({ ok: true });
});

router.post('/register', limiter(10), (req, res) => {
  const gate = spamGate(req);
  if (gate === 'spam') return res.json({ ok: true });
  if (gate) return fail(res, { captcha: 'Incorrect or expired answer' }, 'Please solve the security question again.');
  if (req.body.consent !== true && req.body.consent !== 'true') return fail(res, { consent: 'Consent is required' });
  const { data, errors } = validate(REGISTER, req.body);
  if (Object.keys(errors).length) return fail(res, errors);
  const rec = db.insert('registrations', protectFor('registrations', { ...data, status: 'New', notes: '' }));
  res.json({ ok: true, ref: 'MIITS-' + rec.id.slice(0, 6).toUpperCase() });
});

/* ---------- job applications with resume (stored privately, never web-served) ---------- */
const resumeUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 3 * 1024 * 1024, files: 1 } });
const RESUMES = path.join(__dirname, '..', 'private', 'resumes');
fs.mkdirSync(RESUMES, { recursive: true });

router.post('/apply', limiter(8), (req, res, next) => resumeUpload.single('resume')(req, res, err => err ? fail(res, { resume: 'Resume must be PDF/DOC/DOCX up to 3 MB' }) : next()), (req, res) => {
  const gate = spamGate(req);
  if (gate === 'spam') return res.json({ ok: true });
  if (gate) return fail(res, { captcha: 'Incorrect or expired answer' }, 'Please solve the security question again.');
  const { data, errors } = validate(APPLY, req.body);
  let resume = '';
  if (req.file) {
    const t = sec.sniff(req.file.buffer);
    if (!t || !['pdf', 'doc'].includes(t.kind)) errors.resume = 'Resume must be a PDF, DOC or DOCX file';
    else { resume = crypto.randomBytes(16).toString('hex') + '.' + t.ext; }
  } else errors.resume = 'Please attach your resume';
  if (Object.keys(errors).length) return fail(res, errors);
  fs.writeFileSync(path.join(RESUMES, resume), req.file.buffer, { mode: 0o600 });
  db.insert('applications', protectFor('applications', { ...data, resume, status: 'New', notes: '' }));
  res.json({ ok: true });
});

/* ---------- first-party analytics (privacy friendly: no IP, no cookies) ---------- */
router.post('/track', limiter(120, 1), (req, res) => {
  const a = db.get().analytics;
  const day = new Date().toISOString().slice(0, 10);
  const p = sec.clean(req.body.path, 120);
  const ev = sec.clean(req.body.event, 40);
  if (ev === 'pageview' && /^\/[\w\-\/]*$/.test(p)) {
    a.views[day] = (a.views[day] || 0) + 1;
    if (Object.keys(a.pages).length < 500 || a.pages[p]) a.pages[p] = (a.pages[p] || 0) + 1;
    db.save();
  } else if (/^[a-z_]{2,40}$/.test(ev) && ['enquiry_submit', 'registration_submit', 'application_submit', 'contact_submit', 'cta_click', 'whatsapp_click', 'call_click', 'apply_click'].includes(ev)) {
    a.events[ev] = a.events[ev] || {};
    a.events[ev][day] = (a.events[ev][day] || 0) + 1;
    db.save();
  }
  res.status(204).end();
});

module.exports = router;
