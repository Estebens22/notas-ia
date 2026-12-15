'use strict';
// Crea/actualiza un usuario del panel. Uso: node scripts/create-user.js <email> <password> [nombre]
const auth = require('../src/auth');
const [, , email, password, name] = process.argv;
if (!email || !password) { console.error('uso: create-user.js <email> <password> [nombre]'); process.exit(2); }
const u = auth.createUser(email, password, name || 'Esteban');
console.log('usuario creado/actualizado:', u.email, '-', u.name);
