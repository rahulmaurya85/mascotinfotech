'use strict';
const db = require('./db');
const { LISTS } = require('./schema');

const PUBLIC_COLLECTIONS = ['sectors', 'courses', 'centers', 'govProjects', 'partners', 'gallery', 'videos', 'news', 'activities', 'testimonials', 'stories', 'certificates', 'jobs', 'timeline', 'stats'];

// Publication rules: unverified claims never leave the server.
function visible(col, it, demo) {
  if (it.published === false) return false;
  if (it.sample && !demo) return false;
  switch (col) {
    case 'govProjects': case 'partners': return it.verified === true && !!it.document;
    case 'certificates': return it.verified === true && !!it.file;
    case 'testimonials': case 'stories': return it.consent === true || (it.sample === true && demo);
    case 'stats': return it.verified === true && (it.value > 0 || !!it.text);
    default: return true;
  }
}
function shape(col, it) {
  const o = { ...it };
  delete o.createdAt;
  if (col === 'govProjects' || col === 'partners') { o.hasDocument = !!o.document; delete o.document; }
  if (col === 'partners' && !(it.logoPermission === true)) o.logo = '';
  return o;
}
const byOrder = (a, b) => (a.order || 999) - (b.order || 999);

function collection(col) {
  const demo = db.get().settings.demoMode === true;
  return db.list(col).filter(x => visible(col, x, demo)).sort(byOrder).map(x => shape(col, x));
}
function bundle() {
  const s = db.get();
  const out = { settings: s.settings, media: s.media || {}, meta: LISTS };
  PUBLIC_COLLECTIONS.forEach(c => { out[c] = collection(c); });
  return out;
}
module.exports = { collection, bundle, visible, PUBLIC_COLLECTIONS };
