'use strict';

// Panel "Reuniones Digiworld": rutas web con brand Digiworld.
//   GET  /panel/login            -> form login
//   POST /panel/login            -> autentica, set cookie
//   GET  /panel/logout
//   GET  /panel/forgot           -> form recuperar
//   POST /panel/forgot           -> envía correo con token
//   GET  /panel/reset?token=     -> form nueva contraseña
//   POST /panel/reset            -> aplica nueva contraseña
//   GET  /panel                  -> dashboard (lista de reuniones) [auth]
//   GET  /panel/r/:botId         -> detalle de una reunión [auth]
//   GET  /panel/api/meetings     -> JSON de reuniones [auth]

const express = require('express');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const auth = require('./auth');
const store = require('./store');
const { config } = require('./config');

const views = require('./panelViews');

const PUBLIC = config.publicBaseUrl || 'https://recall-webhook.digiworld.com.co';

// Envío de correo para reset: usa `mail` del sistema o un script SMTP si está.
function sendResetEmail(to, link) {
  return new Promise((resolve) => {
    // Intenta con sendmail/mail local; si no hay, loguea el link (dev).
    const body = `Hola,\n\nPara restablecer tu contraseña del panel Reuniones Digiworld, abre este enlace (válido 1 hora):\n\n${link}\n\nSi no fuiste tú, ignora este correo.\n\n— Digiworld`;
    const p = spawn('sh', ['-c', `printf '%s' ${JSON.stringify(body)} | mail -s "Restablecer contraseña · Reuniones Digiworld" ${JSON.stringify(to)}`]);
    p.on('error', () => { console.log(`[panel] (sin mailer) reset link para ${to}: ${link}`); resolve(false); });
    p.on('close', (code) => { if (code !== 0) console.log(`[panel] (mail fallo) reset link para ${to}: ${link}`); resolve(code === 0); });
  });
}

// Cookie parser mínimo (sin dependencia).
function cookieParser(req, _res, next) {
  const raw = req.headers.cookie || '';
  req.cookies = {};
  raw.split(';').forEach((c) => { const i = c.indexOf('='); if (i > -1) req.cookies[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim()); });
  next();
}

function mountPanel(app) {
  app.use(cookieParser);
  const r = express.Router();
  r.use(express.urlencoded({ extended: true }));

  r.get('/login', (req, res) => res.type('html').send(views.login()));
  r.post('/login', (req, res) => {
    const { email, password } = req.body || {};
    const user = auth.getUser(email);
    if (!user || !auth.verifyPassword(password || '', user.password)) {
      return res.type('html').send(views.login('Correo o contraseña incorrectos.'));
    }
    const token = auth.signToken({ email: user.email, name: user.name });
    res.setHeader('Set-Cookie', `panel_token=${token}; HttpOnly; Path=/; Max-Age=${86400 * 7}; SameSite=Lax; Secure`);
    res.redirect('/panel');
  });
  r.get('/logout', (_req, res) => { res.setHeader('Set-Cookie', 'panel_token=; HttpOnly; Path=/; Max-Age=0'); res.redirect('/panel/login'); });

  r.get('/forgot', (_req, res) => res.type('html').send(views.forgot()));
  r.post('/forgot', async (req, res) => {
    const email = (req.body && req.body.email) || '';
    const token = auth.createResetToken(email);
    if (token) await sendResetEmail(email, `${PUBLIC}/panel/reset?token=${token}`);
    // Respuesta idéntica exista o no (no filtra usuarios).
    res.type('html').send(views.forgot(null, 'Si el correo existe, te enviamos un enlace para restablecer la contraseña.'));
  });

  r.get('/reset', (req, res) => res.type('html').send(views.reset(req.query.token || '')));
  r.post('/reset', (req, res) => {
    const { token, password } = req.body || {};
    if (!password || password.length < 6) return res.type('html').send(views.reset(token, 'La contraseña debe tener al menos 6 caracteres.'));
    const ok = auth.consumeResetToken(token, password);
    if (!ok) return res.type('html').send(views.reset(token, 'El enlace expiró o no es válido. Solicita uno nuevo.'));
    res.type('html').send(views.resetDone());
  });

  // --- zona autenticada ---
  // Logo oficial Digiworld (público, sin auth, para el header).
  r.get('/logo.png', (_req, res) => {
    const f = path.join(__dirname, '..', 'public', 'digiworld-logo.png');
    if (!fs.existsSync(f)) return res.status(404).end();
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    fs.createReadStream(f).pipe(res);
  });

  // Marcar/desmarcar accionable (checkbox persistente).
  r.post('/api/action', auth.requireAuth, express.json(), (req, res) => {
    const { botId, actionId, done } = req.body || {};
    const ok = store.toggleAction(botId, actionId, done);
    res.json({ ok });
  });

  r.get('/', auth.requireAuth, (req, res) => res.type('html').send(views.dashboard(req.user, listMeetings())));
  r.get('/api/meetings', auth.requireAuth, (_req, res) => res.json(listMeetings()));
  r.get('/r/:botId', auth.requireAuth, (req, res) => {
    const m = getMeeting(req.params.botId);
    if (!m) return res.status(404).type('html').send(views.notFound(req.user));
    res.type('html').send(views.meetingDetail(req.user, m));
  });
  // Servir el video local de una reunión (auth) con soporte de HTTP Range
  // (imprescindible para que reproduzca en navegadores, sobre todo móvil/Safari).
  r.get('/media/:botId/video.mp4', auth.requireAuth, (req, res) => {
    const f = path.join(__dirname, '..', 'data', 'recordings', req.params.botId, 'video.mp4');
    if (!fs.existsSync(f)) return res.status(404).end();
    const stat = fs.statSync(f);
    const total = stat.size;
    const range = req.headers.range;
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Content-Type', 'video/mp4');
    // Evita que Cloudflare cachee el video (es privado y rompe el streaming/Range).
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');
    if (range) {
      const m = /bytes=(\d*)-(\d*)/.exec(range);
      const start = m && m[1] ? parseInt(m[1], 10) : 0;
      const end = m && m[2] ? parseInt(m[2], 10) : total - 1;
      if (start >= total || end >= total) { res.status(416).setHeader('Content-Range', `bytes */${total}`); return res.end(); }
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
      res.setHeader('Content-Length', end - start + 1);
      return fs.createReadStream(f, { start, end }).pipe(res);
    }
    res.setHeader('Content-Length', total);
    fs.createReadStream(f).pipe(res);
  });

  app.use('/panel', r);
}

// --- datos de reuniones desde el store ---
function listMeetings() {
  const db = store._read ? store._read() : JSON.parse(fs.readFileSync(store._dbFile, 'utf8'));
  const trans = db.transcripts || {};
  return Object.entries(trans).map(([botId, t]) => ({
    botId,
    at: t.at || t.processedAt || null,
    chars: (t.transcript && t.transcript.length) || (t.transcript && t.transcript.transcript && t.transcript.transcript.length) || 0,
    summary: typeof t.summary === 'string' ? t.summary : (t.transcript && t.transcript.summary) || '',
    hasVideo: fs.existsSync(path.join(__dirname, '..', 'data', 'recordings', botId, 'video.mp4')),
  })).sort((a, b) => (b.at || '').localeCompare(a.at || ''));
}
function getMeeting(botId) {
  const db = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'store.json'), 'utf8'));
  const t = (db.transcripts || {})[botId];
  if (!t) return null;
  const transcript = typeof t.transcript === 'string' ? t.transcript : (t.transcript && t.transcript.transcript) || '';
  const summary = typeof t.summary === 'string' ? t.summary : (t.transcript && t.transcript.summary) || '';
  const actions = Array.isArray(t.actions) ? t.actions : [];
  return { botId, at: t.at || t.processedAt, transcript, summary, actions, hasVideo: fs.existsSync(path.join(__dirname, '..', 'data', 'recordings', botId, 'video.mp4')) };
}

module.exports = { mountPanel, listMeetings, getMeeting };
