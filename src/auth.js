'use strict';

// Autenticación del panel Reuniones Digiworld.
// - Usuarios en store (password con hash scrypt).
// - Login -> JWT firmado (cookie httpOnly).
// - Recuperar contraseña -> token de reset por correo (SMTP).
// Solo Esteban por ahora; multiusuario queda listo para crecer.

const crypto = require('crypto');
const { query } = require('./db');

const JWT_SECRET = process.env.PANEL_JWT_SECRET || 'cambiar-en-prod-' + require('os').hostname();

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

// --- usuarios (Postgres) ---
async function createUser(email, password, name) {
  const key = email.toLowerCase().trim();
  await query(`INSERT INTO users (email, name, password) VALUES ($1,$2,$3)
    ON CONFLICT (email) DO UPDATE SET name=$2, password=$3`, [key, name || key, hashPassword(password)]);
  return { email: key, name: name || key };
}
async function getUser(email) {
  const r = await query('SELECT * FROM users WHERE email=$1', [(email || '').toLowerCase().trim()]);
  return r.rows[0] || null;
}
async function setPassword(email, password) {
  const r = await query('UPDATE users SET password=$1 WHERE email=$2', [hashPassword(password), email.toLowerCase().trim()]);
  return r.rowCount > 0;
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

// --- reset de contraseña (Postgres) ---
async function createResetToken(email) {
  const key = email.toLowerCase().trim();
  const u = await query('SELECT 1 FROM users WHERE email=$1', [key]);
  if (!u.rowCount) return null; // no revelar si existe
  const token = crypto.randomBytes(32).toString('hex');
  await query('INSERT INTO resets (token, email, expires_at) VALUES ($1,$2,$3)', [token, key, Date.now() + 3600 * 1000]);
  return token;
}
async function consumeResetToken(token, newPassword) {
  const r = await query('SELECT * FROM resets WHERE token=$1', [token]);
  const row = r.rows[0];
  if (!row || Number(row.expires_at) < Date.now()) return false;
  await query('UPDATE users SET password=$1 WHERE email=$2', [hashPassword(newPassword), row.email]);
  await query('DELETE FROM resets WHERE token=$1', [token]);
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
