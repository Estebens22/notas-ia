'use strict';
require('dotenv').config();
const auth = require('../src/auth');
const [, , email, password, name] = process.argv;
if (!email || !password) { console.error('uso: create-user.js <email> <password> [nombre]'); process.exit(2); }
auth.createUser(email, password, name || 'Esteban').then((u) => {
  console.log('usuario creado/actualizado:', u.email, '-', u.name);
  process.exit(0);
}).catch((e) => { console.error('ERR', e.message); process.exit(1); });
