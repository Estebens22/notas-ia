'use strict';

// Autenticación del panel Reuniones Digiworld.
// - Usuarios en store (password con hash scrypt).
// - Login -> JWT firmado (cookie httpOnly).
// - Recuperar contraseña -> token de reset por correo (SMTP).
// Solo Esteban por ahora; multiusuario queda listo para crecer.

const crypto = require('crypto');
const { query } = require('./db');

// Secreto de las sesiones: obligatorio y de al menos 32 caracteres. Sin él, el panel no firma ni acepta sesiones.
let warnedSecret = false;
function jwtSecret() {
  const s = process.env.PANEL_JWT_SECRET || '';
  if (s.length >= 32) return s;
  if (!warnedSecret) { warnedSecret = true; console.error('[auth] PANEL_JWT_SECRET falta o tiene menos de 32 caracteres: el panel no acepta sesiones.'); }
  return null;
}

// --- password hashing (scrypt) ---
function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
function verifyPassword(pw, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hash] = stored.split(':');
  try {
    const test = crypto.scryptSync(String(pw), salt, 64).toString('hex');
    return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(test));
  } catch (_) { return false; }
}
// Huella de la contraseña guardada: si la contraseña cambia, las sesiones abiertas antes dejan de valer.
function pwFingerprint(stored) {
  const s = jwtSecret();
  if (!s || !stored) return '';
  return crypto.createHmac('sha256', s).update('pw:' + stored).digest('base64url').slice(0, 22);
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
  const s = jwtSecret();
  if (!s) throw new Error('PANEL_JWT_SECRET no configurado');
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64url(JSON.stringify({ ...payload, iat: now, exp: now + ttlSec }));
  const sig = b64url(crypto.createHmac('sha256', s).update(`${header}.${body}`).digest());
  return `${header}.${body}.${sig}`;
}
function verifyToken(token) {
  const s = jwtSecret();
  if (!s || typeof token !== 'string' || token.length > 4096) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expected = b64url(crypto.createHmac('sha256', s).update(`${header}.${body}`).digest());
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const h = JSON.parse(Buffer.from(header, 'base64url').toString());
    if (!h || h.alg !== 'HS256') return null;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    if (!payload || typeof payload.exp !== 'number' || payload.exp < Math.floor(Date.now() / 1000)) return null;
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

// Middleware express: exige sesión válida (cookie 'panel_token') de un usuario que existe
// y cuya contraseña no cambió desde que abrió la sesión.
async function requireAuth(req, res, next) {
  const deny = () => {
    if (req.accepts('html')) return res.redirect('/panel/login');
    return res.status(401).json({ error: 'no autenticado' });
  };
  const token = (req.cookies && req.cookies.panel_token) || (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const payload = verifyToken(token);
  if (!payload || !payload.email || !payload.pwf) return deny();
  let user;
  try {
    user = await getUser(payload.email);
  } catch (e) {
    console.error('[auth] no se pudo validar la sesión:', e.message);
    if (req.accepts('html')) return res.status(503).type('text').send('Servicio no disponible. Intenta de nuevo en un momento.');
    return res.status(503).json({ error: 'servicio no disponible' });
  }
  if (!user || pwFingerprint(user.password) !== payload.pwf) return deny();
  req.user = { email: user.email, name: user.name || user.email };
  return next();
}

module.exports = {
  createUser, getUser, setPassword, verifyPassword, pwFingerprint,
  signToken, verifyToken, requireAuth,
  createResetToken, consumeResetToken,
};
