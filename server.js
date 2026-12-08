'use strict';
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const db = require('./lib/db');
db.init();
const content = require('./lib/content');
const admin = require('./routes/admin');
const publicApi = require('./routes/public');

const app = express();
const PORT = process.env.PORT || 3000;
const PROD = process.env.NODE_ENV === 'production';
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1);
app.disable('x-powered-by');

/* uploads first: simple, cacheable, never executed */
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  maxAge: '30d', immutable: true, index: false, dotfiles: 'ignore',
  setHeaders: res => res.set('X-Content-Type-Options', 'nosniff')
}));

app.use((req, res, next) => { res.locals.nonce = crypto.randomBytes(16).toString('base64'); next(); });
const dirs = {
  defaultSrc: ["'self'"],
  scriptSrc: ["'self'", (req, res) => `'nonce-${res.locals.nonce}'`, 'https://www.googletagmanager.com', 'https://connect.facebook.net'],
  styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
  fontSrc: ["'self'", 'https://fonts.gstatic.com'],
  imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
  mediaSrc: ["'self'"],
  frameSrc: ["'self'", 'https://www.youtube-nocookie.com', 'https://www.youtube.com', 'https://player.vimeo.com', 'https://www.google.com'],
  connectSrc: ["'self'", 'https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://www.facebook.com', 'https://connect.facebook.net'],
  objectSrc: ["'none'"], baseUri: ["'self'"], formAction: ["'self'"], frameAncestors: ["'self'"]
};
if (PROD) dirs.upgradeInsecureRequests = [];
app.use(helmet({ contentSecurityPolicy: { useDefaults: false, directives: dirs }, crossOriginEmbedderPolicy: false, crossOriginResourcePolicy: { policy: 'same-site' } }));
app.use(express.json({ limit: '200kb' }));
app.use(cookieParser());
app.use((req, res, next) => { req.body = req.body || {}; next(); });

/* ---------- API ---------- */
app.use('/api', (req, res, next) => { res.set('X-Robots-Tag', 'noindex'); next(); });
app.use('/api/admin', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); }, admin.router);
app.use('/api', publicApi);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

/* ---------- static assets & admin panel ---------- */
app.use('/admin', (req, res, next) => { res.set('X-Robots-Tag', 'noindex, nofollow'); next(); },
  express.static(path.join(__dirname, 'admin'), { maxAge: 0, etag: true }));
app.use(express.static(path.join(__dirname, 'public'), { index: false, maxAge: PROD ? '7d' : 0, etag: true }));

/* ---------- SEO helpers ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const jsonSafe = o => JSON.stringify(o).replace(/</g, '\\u003c').replace(new RegExp('[\\u2028\\u2029]', 'g'), '');
const baseUrl = req => (db.get().settings.siteUrl || process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
const NAME = 'Mascot Institute of Information & Technology Society';

const PAGES = {
  '/': ['Mascot Institute of Information & Technology Society | Skill Development & IT Training, Varanasi', 'Mascot Institute – skill development institute and IT training institute in Varanasi, Uttar Pradesh. Computer training, ITeS, vocational and job oriented courses with placement support since 2011.'],
  '/about': ['About Us | Mascot Institute of Information & Technology Society', 'Established on 29 April 2011, Mascot Institute provides vocational training, IT/ITeS skills and placement-focused skill development across India.'],
  '/programs': ['Our Programs | Skill Development Training – Mascot Institute', 'Explore skill development, vocational, IT/ITeS and job oriented programs from Mascot Institute with certification and placement assistance.'],
  '/skill-development': ['Skill Development Sectors | Mascot Institute', 'Skill development training across IT/ITeS, agriculture, apparel, beauty & wellness, BFSI, retail, healthcare, electronics, green jobs, tourism and food processing.'],
  '/government-projects': ['Government Skill Development Projects | Mascot Institute', 'Government skill development projects and schemes delivered by Mascot Institute of Information & Technology Society.'],
  '/corporate-csr': ['Corporate & CSR Partnerships | Mascot Institute', 'Partner with Mascot Institute for CSR skill development, corporate training and youth employability programs.'],
  '/training-centers': ['Training Centers | Mascot Institute', 'Find a Mascot Institute training center near you – address, courses, facilities and contact details.'],
  '/courses': ['Courses | Job Oriented & Computer Training Courses – Mascot Institute', 'Job oriented courses and computer training: filter by sector, location, course and duration, then apply online.'],
  '/placement': ['Placement | Training to Employment – Mascot Institute', 'Placement-focused training with job fairs, employer interviews and career support. Employers can hire skilled candidates.'],
  '/achievements': ['Achievements | Mascot Institute', 'Verified achievements and impact of Mascot Institute of Information & Technology Society.'],
  '/activities': ['Student Life & Activities | Mascot Institute', 'Workshops, seminars, job fairs, industry visits, community and cultural activities at Mascot Institute.'],
  '/gallery': ['Photo & Video Gallery | Mascot Institute', 'Photographs and videos of training, placements, events, workshops and projects at Mascot Institute.'],
  '/news': ['News & Events | Mascot Institute', 'Latest news, events, placement drives, job fairs and skill development updates from Mascot Institute.'],
  '/careers': ['Careers | Jobs at Mascot Institute', 'Build your career with Mascot Institute – trainer, mobilizer, center manager, placement officer and more.'],
  '/contact': ['Contact Us | Mascot Institute, Varanasi', 'Contact Mascot Institute of Information & Technology Society, Saket Nagar, Varanasi, Uttar Pradesh.'],
  '/partner': ['Partner With Us | Mascot Institute', 'Become a training, CSR, institutional or employer partner of Mascot Institute.'],
  '/enquiry': ['Enquire Now | Mascot Institute', 'Send an enquiry about skill development courses. A career counselor will contact you.'],
  '/register': ['Join a Course – Student Registration | Mascot Institute', 'Register online for job oriented and skill development courses at Mascot Institute.'],
  '/certificates': ['Certificates & Accreditations | Mascot Institute', 'Registration, accreditation, partnership and training certificates of Mascot Institute.'],
  '/privacy-policy': ['Privacy Policy | Mascot Institute', 'How Mascot Institute collects, uses and protects personal information.'],
  '/terms': ['Terms & Conditions | Mascot Institute', 'Terms and conditions for using the Mascot Institute website and services.'],
  '/disclaimer': ['Disclaimer | Mascot Institute', 'Website disclaimer of Mascot Institute of Information & Technology Society.'],
  '/refund-policy': ['Refund Policy | Mascot Institute', 'Course fee and refund policy of Mascot Institute.'],
  '/grievance-policy': ['Grievance Redressal Policy | Mascot Institute', 'How to raise and resolve grievances with Mascot Institute.'],
  '/data-protection': ['Data Protection Policy | Mascot Institute', 'Data protection practices followed by Mascot Institute.']
};

function metaFor(p) {
  if (PAGES[p]) return { t: PAGES[p][0], d: PAGES[p][1] };
  let m;
  if ((m = p.match(/^\/sectors\/([\w-]+)$/))) {
    const s = content.collection('sectors').find(x => x.slug === m[1]);
    if (s) return { t: `${s.name} Skill Training | Mascot Institute`, d: s.summary };
  } else if ((m = p.match(/^\/courses\/([\w-]+)$/))) {
    const c = content.collection('courses').find(x => x.slug === m[1]);
    if (c) return { t: `${c.name} Course | Mascot Institute`, d: c.summary || `${c.name} – ${c.duration || ''} job oriented course at Mascot Institute.`, course: c };
  } else if ((m = p.match(/^\/news\/([\w-]+)$/))) {
    const n = content.collection('news').find(x => x.slug === m[1]);
    if (n) return { t: `${n.title} | Mascot Institute`, d: n.summary || n.title, image: n.image };
  }
  return null;
}
function orgLd(base) {
  const s = db.get().settings, c = db.list('centers').find(x => x.headquarters) || db.list('centers')[0] || {};
  const sameAs = ['facebook', 'instagram', 'linkedin', 'youtube', 'twitter'].map(k => s[k]).filter(Boolean);
  const ld = {
    '@context': 'https://schema.org', '@type': ['EducationalOrganization', 'LocalBusiness'], name: NAME, alternateName: 'Mascot Institute', url: base, logo: base + '/img/logo.png', image: base + '/img/logo.png',
    description: 'Skill development, vocational and IT/ITeS training organization with placement-focused programs.', foundingDate: '2011-04-29',
    founder: { '@type': 'Person', name: s.founderName || 'Madan Mohan Verma' },
    address: { '@type': 'PostalAddress', streetAddress: c.address || s.address, addressLocality: c.city || 'Varanasi', addressRegion: c.state || 'Uttar Pradesh', postalCode: c.pincode || '221005', addressCountry: 'IN' },
    areaServed: 'IN'
  };
  if (/^[+\d][\d\s\-()+]{7,}$/.test(s.phone || '')) ld.telephone = s.phone;
  if (s.email) ld.email = s.email;
  if (sameAs.length) ld.sameAs = sameAs;
  return ld;
}
function analyticsHead(nonce) {
  const s = db.get().settings; let h = '';
  if (s.gscVerification) h += `<meta name="google-site-verification" content="${esc(s.gscVerification)}">\n`;
  if (/^G-[A-Z0-9]{4,15}$/.test(s.gaId || '')) h += `<script async src="https://www.googletagmanager.com/gtag/js?id=${s.gaId}"></script>\n<script nonce="${nonce}">window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${s.gaId}');</script>\n`;
  if (/^\d{5,20}$/.test(s.metaPixelId || '')) h += `<script nonce="${nonce}">!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${s.metaPixelId}');fbq('track','PageView');</script>\n`;
  return h;
}

let shell = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
if (!PROD) fs.watchFile(path.join(__dirname, 'public', 'index.html'), () => { shell = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8'); });

function renderPage(req, res) {
  const p = req.path.replace(/\/+$/, '') || '/';
  const m = metaFor(p), base = baseUrl(req);
  const jsonld = [orgLd(base)];
  if (m && m.course) jsonld.push({ '@context': 'https://schema.org', '@type': 'Course', name: m.course.name, description: m.d, url: base + p, inLanguage: 'en-IN',
    provider: { '@type': 'Organization', name: NAME, sameAs: base }, ...(m.course.certification ? { educationalCredentialAwarded: m.course.certification } : {}) });
  const og = m && m.image ? (m.image.startsWith('/') ? base + m.image : m.image) : base + '/img/logo.png';
  const links = Object.keys(PAGES).slice(0, 15).map(k => `<li><a href="${k}">${esc(PAGES[k][0].split('|')[0].trim())}</a></li>`).join('');
  const html = shell
    .replace('%%TITLE%%', esc(m ? m.t : 'Page not found | Mascot Institute'))
    .replace('%%DESC%%', esc(m ? m.d : 'Page not found'))
    .replace('%%CANON%%', esc(base + (p === '/' ? '/' : p)))
    .replace('%%OG_IMAGE%%', esc(og))
    .replace('%%ROBOTS%%', m ? 'index, follow, max-image-preview:large' : 'noindex')
    .replace('%%JSONLD%%', jsonld.map(o => `<script type="application/ld+json">${jsonSafe(o)}</script>`).join('\n'))
    .replace('%%HEAD_EXTRA%%', analyticsHead(res.locals.nonce))
    .replace('%%NOSCRIPT%%', `<h1>${esc(NAME)}</h1><p>${esc(db.get().settings.tagline || '')}</p><p>${esc(db.get().settings.address || '')}</p><ul>${links}</ul>`)
    .replace('%%BOOT%%', jsonSafe(content.bundle()));
  res.status(m ? 200 : 404).set({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' }).send(html);
}

app.get('/robots.txt', (req, res) => res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${baseUrl(req)}/sitemap.xml\n`));
app.get('/sitemap.xml', (req, res) => {
  const base = baseUrl(req), day = new Date().toISOString().slice(0, 10);
  const urls = Object.keys(PAGES).map(p => [p, p === '/' ? '1.0' : '0.7']);
  content.collection('sectors').forEach(x => urls.push(['/sectors/' + x.slug, '0.7']));
  content.collection('courses').forEach(x => urls.push(['/courses/' + x.slug, '0.8']));
  content.collection('news').forEach(x => urls.push(['/news/' + x.slug, '0.6']));
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([p, pr]) => `<url><loc>${esc(base + (p === '/' ? '/' : p))}</loc><lastmod>${day}</lastmod><priority>${pr}</priority></url>`).join('\n')}\n</urlset>`);
});

app.use((req, res) => (req.method === 'GET' || req.method === 'HEAD') ? renderPage(req, res) : res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid request' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

const created = admin.ensureAdmin();
db.backup(); setInterval(db.backup, 24 * 3600 * 1000).unref();
app.listen(PORT, () => {
  console.log(`\nMascot Institute website running at http://localhost:${PORT}`);
  console.log(`Admin panel: http://localhost:${PORT}/admin`);
  if (created) console.log(`\n*** FIRST-RUN ADMIN LOGIN (shown once – change it after signing in) ***\n    Email:    ${created.email}\n    Password: ${created.password}\n`);
});
