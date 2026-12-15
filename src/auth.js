'use strict';

// Autenticación del panel Reuniones Digiworld.
// - Usuarios en store (password con hash scrypt).
// - Login -> JWT firmado (cookie httpOnly).
// - Recuperar contraseña -> token de reset por correo (SMTP).
// Solo Esteban por ahora; multiusuario queda listo para crecer.

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.RECALL_DATA_DIR || path.join(__dirname, '..', 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const JWT_SECRET = process.env.PANEL_JWT_SECRET || 'cambiar-en-prod-' + require('os').hostname();

function ensure() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, JSON.stringify({ users: {}, resets: {} }, null, 2));
}
function readDb() { ensure(); try { return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8')); } catch { return { users: {}, resets: {} }; } }
function writeDb(db) { ensure(); const tmp = `${USERS_FILE}.tmp`; fs.writeFileSync(tmp, JSON.stringify(db, null, 2)); fs.renameSync(tmp, USERS_FILE); }

// --- password hashing (scrypt) ---
function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
function verifyPassword(pw, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hash] = stored.split(':');
  const test = crypto.scryptSync(pw, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(test));
}

// --- usuarios ---
function createUser(email, password, name) {
  const db = readDb();
  const key = email.toLowerCase().trim();
  db.users[key] = { email: key, name: name || key, password: hashPassword(password), createdAt: new Date().toISOString() };
  writeDb(db);
  return { email: key, name: db.users[key].name };
}
function getUser(email) { return readDb().users[(email || '').toLowerCase().trim()] || null; }
function setPassword(email, password) {
  const db = readDb(); const key = email.toLowerCase().trim();
  if (!db.users[key]) return false;
  db.users[key].password = hashPassword(password);
  writeDb(db); return true;
}

// --- JWT (HS256 minimal, sin dependencias) ---
function b64url(buf) { return Buffer.from(buf).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_'); }
function signToken(payload, ttlSec = 86400 * 7) {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64url(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + ttlSec }));
  const sig = b64url(crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest());
  return `${header}.${body}.${sig}`;
}
function verifyToken(token) {
  if (!token || token.split('.').length !== 3) return null;
  const [header, body, sig] = token.split('.');
  const expected = b64url(crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest());
  if (sig !== expected) return null;
  try {
    const payload = JSON.parse(Buffer.from(body.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString());
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch { return null; }
}

// --- reset de contraseña ---
function createResetToken(email) {
  const db = readDb(); const key = email.toLowerCase().trim();
  if (!db.users[key]) return null; // no revelar si existe o no (el server responde igual)
  const token = crypto.randomBytes(32).toString('hex');
  db.resets[token] = { email: key, exp: Date.now() + 3600 * 1000 }; // 1h
  writeDb(db);
  return token;
}
function consumeResetToken(token, newPassword) {
  const db = readDb();
  const r = db.resets[token];
  if (!r || r.exp < Date.now()) return false;
  if (!db.users[r.email]) return false;
  db.users[r.email].password = hashPassword(newPassword);
  delete db.resets[token];
  writeDb(db);
  return true;
}

// Middleware express: exige sesión válida (cookie 'panel_token').
function requireAuth(req, res, next) {
  const token = (req.cookies && req.cookies.panel_token) || (req.headers.authorization || '').replace('Bearer ', '');
  const payload = verifyToken(token);
  if (!payload) {
    if (req.accepts('html')) return res.redirect('/panel/login');
    return res.status(401).json({ error: 'no autenticado' });
  }
  req.user = payload;
  next();
}

module.exports = {
  createUser, getUser, setPassword, verifyPassword,
  signToken, verifyToken, requireAuth,
  createResetToken, consumeResetToken,
};
