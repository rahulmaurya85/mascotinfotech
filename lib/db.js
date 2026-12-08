'use strict';
// Small JSON-file database: zero native dependencies, atomic writes, daily backups.
// The collection API below is the only thing routes use, so swapping this file for
// PostgreSQL/MongoDB later does not require touching the rest of the application.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DATA } = require('./security');

const FILE = path.join(DATA, 'db.json');
const BACKUPS = path.join(DATA, 'backups');
let state = null;
let timer = null;

function writeNow() {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, FILE);
}
function save(immediate) {
  clearTimeout(timer);
  if (immediate) return writeNow();
  timer = setTimeout(writeNow, 150);
}
function init() {
  if (fs.existsSync(FILE)) {
    state = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    const seed = require('./seed')();
    // add any collections introduced in later versions without touching existing data
    Object.keys(seed).forEach(k => { if (state[k] === undefined) state[k] = seed[k]; });
  } else {
    state = require('./seed')();
  }
  save(true);
  return state;
}
function backup() {
  try {
    fs.mkdirSync(BACKUPS, { recursive: true });
    const name = 'db-' + new Date().toISOString().slice(0, 10) + '.json';
    fs.copyFileSync(FILE, path.join(BACKUPS, name));
    fs.readdirSync(BACKUPS).sort().slice(0, -14).forEach(f => fs.unlinkSync(path.join(BACKUPS, f)));
  } catch (e) { console.error('backup failed', e.message); }
}

const id = () => crypto.randomBytes(6).toString('hex');
const get = () => state;
const list = col => state[col] || (state[col] = []);
const find = (col, i) => list(col).find(x => x.id === i);
function insert(col, rec) {
  const now = new Date().toISOString();
  const r = { id: id(), ...rec, createdAt: now, updatedAt: now };
  list(col).push(r); save(); return r;
}
function update(col, i, patch) {
  const r = find(col, i); if (!r) return null;
  Object.assign(r, patch, { updatedAt: new Date().toISOString() }); save(); return r;
}
function remove(col, i) {
  const a = list(col), ix = a.findIndex(x => x.id === i);
  if (ix < 0) return false; a.splice(ix, 1); save(); return true;
}

module.exports = { init, save, backup, get, list, find, insert, update, remove, id, FILE };
