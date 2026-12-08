'use strict';
// Usage: node scripts/reset-admin.js [email]   -> sets a new random password for a super admin
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('../lib/db');
db.init();
const users = db.list('users');
const email = (process.argv[2] || '').toLowerCase();
let u = email ? users.find(x => x.email === email) : users.find(x => x.role === 'superadmin');
const pw = crypto.randomBytes(9).toString('base64url') + 'Aa1';
if (!u) {
  u = db.insert('users', { email: email || 'admin@mascotinstitute.local', name: 'Administrator', role: 'superadmin', active: true, sv: 1, hash: bcrypt.hashSync(pw, 12) });
} else {
  db.update('users', u.id, { hash: bcrypt.hashSync(pw, 12), sv: (u.sv || 1) + 1, active: true });
}
db.save(true);
console.log(`Email: ${u.email}\nNew password: ${pw}`);
