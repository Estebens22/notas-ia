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
const crypto = require('crypto');
const recall = require('./recallClient');
const { normalizeMeetingUrl, platformOf } = require('./meetingLinks');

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

// Envuelve rutas async: si Postgres falla, responde 500 en vez de dejar la promesa sin capturar.
function safe(label, fn, onError) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch((e) => {
    console.error(`[panel] ${label}:`, (e && e.message) || e);
    if (res.headersSent) return;
    if (onError) return onError(req, res, e);
    if (req.originalUrl.includes('/api/')) return res.status(500).json({ ok: false, error: 'error interno' });
    res.status(500).type('html').send(views.serverError ? views.serverError(req.user) : 'Error interno');
  });
}

// Solo aceptar el POST de lanzar bots desde el propio panel (defensa extra contra CSRF).
function sameOrigin(req) {
  const o = req.headers.origin;
  if (!o) return true;
  let host;
  try { host = new URL(o).host; } catch (_) { return false; }
  let pub = '';
  try { pub = new URL(PUBLIC).host; } catch (_) { /* sin URL pública */ }
  return [req.headers.host, req.headers['x-forwarded-host'], pub].filter(Boolean).includes(host);
}
// Límite anti-errores: máximo 8 bots por usuario cada 10 minutos.
const launches = new Map();
function allowLaunch(who) {
  const now = Date.now();
  const arr = (launches.get(who) || []).filter((t) => now - t < 10 * 60e3);
  if (arr.length >= 8) { launches.set(who, arr); return false; }
  arr.push(now); launches.set(who, arr); return true;
}

function mountPanel(app) {
  app.use(cookieParser);
  const r = express.Router();
  r.use(express.urlencoded({ extended: true }));

  r.get('/login', (req, res) => res.type('html').send(views.login()));
  r.post('/login', safe('login', async (req, res) => {
    const { email, password } = req.body || {};
    const user = await auth.getUser(email);
    if (!user || !auth.verifyPassword(password || '', user.password)) {
      return res.type('html').send(views.login('Correo o contraseña incorrectos.'));
    }
    const token = auth.signToken({ email: user.email, name: user.name });
    res.setHeader('Set-Cookie', `panel_token=${token}; HttpOnly; Path=/; Max-Age=${86400 * 7}; SameSite=Lax; Secure`);
    res.redirect('/panel');
  }, (_req, res) => res.status(500).type('html').send(views.login('No pudimos validar tu acceso. Intenta de nuevo en un momento.'))));
  r.get('/logout', (_req, res) => { res.setHeader('Set-Cookie', 'panel_token=; HttpOnly; Path=/; Max-Age=0'); res.redirect('/panel/login'); });

  r.get('/forgot', (_req, res) => res.type('html').send(views.forgot()));
  r.post('/forgot', safe('forgot', async (req, res) => {
    const email = (req.body && req.body.email) || '';
    const token = await auth.createResetToken(email);
    if (token) await sendResetEmail(email, `${PUBLIC}/panel/reset?token=${token}`);
    // Respuesta idéntica exista o no (no filtra usuarios).
    res.type('html').send(views.forgot(null, 'Si el correo existe, te enviamos un enlace para restablecer la contraseña.'));
  }, (_req, res) => res.status(500).type('html').send(views.forgot('No pudimos procesar la solicitud. Intenta de nuevo en un momento.'))));

  r.get('/reset', (req, res) => res.type('html').send(views.reset(req.query.token || '')));
  r.post('/reset', safe('reset', async (req, res) => {
    const { token, password } = req.body || {};
    if (!password || password.length < 6) return res.type('html').send(views.reset(token, 'La contraseña debe tener al menos 6 caracteres.'));
    const ok = await auth.consumeResetToken(token, password);
    if (!ok) return res.type('html').send(views.reset(token, 'El enlace expiró o no es válido. Solicita uno nuevo.'));
    res.type('html').send(views.resetDone());
  }, (req, res) => res.status(500).type('html').send(views.reset((req.body && req.body.token) || '', 'No pudimos guardar la contraseña. Intenta de nuevo en un momento.'))));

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
  r.post('/api/action', auth.requireAuth, express.json(), safe('api/action', async (req, res) => {
    const { botId, actionId, done } = req.body || {};
    const ok = await store.toggleAction(botId, actionId, done);
    res.json({ ok });
  }));

  // Unir el notetaker a una reunión desde el panel (misma lógica que POST /api/bots, pero con la sesión del panel).
  r.post('/api/bots', auth.requireAuth, express.json(), safe('api/bots', async (req, res) => {
    if (!sameOrigin(req)) return res.status(403).json({ ok: false, error: 'Origen no permitido.' });
    const link = normalizeMeetingUrl(req.body && req.body.meeting_url);
    if (!link) return res.status(400).json({ ok: false, error: 'Ese link no parece de Google Meet, Zoom, Teams o Webex.' });
    let joinAt = null;
    const rawAt = req.body && req.body.join_at;
    if (rawAt) {
      const d = new Date(rawAt);
      if (isNaN(d)) return res.status(400).json({ ok: false, error: 'La fecha programada no es válida.' });
      if (d.getTime() < Date.now() - 2 * 60e3) return res.status(400).json({ ok: false, error: 'Esa hora ya pasó.' });
      if (d.getTime() > Date.now() + 60 * 864e5) return res.status(400).json({ ok: false, error: 'Programa con máximo 60 días de anticipación.' });
      if (d.getTime() > Date.now() + 2 * 60e3) joinAt = d.toISOString(); // a menos de 2 minutos: entra ya
    }
    const dup = await store.findRecentIntent(link.url, joinAt);
    if (dup) return res.json({ ok: true, duplicate: true, bot_id: dup.bot_id, scheduled: !!joinAt });
    if (!allowLaunch((req.user && req.user.email) || 'panel')) {
      return res.status(429).json({ ok: false, error: 'Lanzaste varios bots seguidos. Espera unos minutos.' });
    }
    const intentId = crypto.randomUUID();
    await store.saveIntent(intentId, { meetingUrl: link.url, joinAt });
    try {
      const bot = await recall.createBot({ meetingUrl: link.url, joinAt: joinAt || undefined, metadata: { intent_id: intentId, source: 'panel' } });
      await store.attachBotToIntent(intentId, bot.id);
      return res.status(201).json({ ok: true, bot_id: bot.id, scheduled: !!joinAt, platform: link.platform });
    } catch (err) {
      await store.markIntentFailed(intentId, err.message).catch(() => {});
      console.error('[panel] crear bot:', err.message);
      if (err.ambiguous) return res.status(502).json({ ok: false, error: 'Se cortó la conexión con Recall y no sabemos si el bot se creó. Revisa «En curso» antes de reintentar.' });
      if (err.status && err.status < 500) return res.status(400).json({ ok: false, error: 'Recall rechazó ese link. Revisa que la reunión exista e intenta de nuevo.' });
      return res.status(502).json({ ok: false, error: 'Recall no respondió. Intenta de nuevo en un momento.' });
    }
  }));
  // Estado en vivo de los bots (sección «En curso» del tablero).
  r.get('/api/live', auth.requireAuth, safe('api/live', async (_req, res) => {
    const items = await listLive();
    res.json({ html: views.liveSection(items), active: items.filter(views.liveIsActive).length });
  }));

  r.get('/', auth.requireAuth, safe('dashboard', async (req, res) => {
    const [meetings, live] = await Promise.all([listMeetings(), listLive().catch((e) => { console.error('[panel] en curso:', e.message); return []; })]);
    res.type('html').send(views.dashboard(req.user, meetings, live));
  }));
  r.get('/api/meetings', auth.requireAuth, safe('api/meetings', async (_req, res) => res.json(await listMeetings())));
  r.get('/r/:botId', auth.requireAuth, safe('detalle', async (req, res) => {
    const m = await getMeeting(req.params.botId);
    if (!m) return res.status(404).type('html').send(views.notFound(req.user));
    res.type('html').send(views.meetingDetail(req.user, m));
  }));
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

// --- datos de reuniones desde Postgres ---
async function listMeetings() {
  const rows = await store.listMeetings();
  let stats = {};
  try { stats = store.actionStats ? await store.actionStats() : {}; } catch (_) { stats = {}; }
  return rows.map((m) => ({
    ...m,
    hasVideo: fs.existsSync(path.join(__dirname, '..', 'data', 'recordings', m.botId, 'video.mp4')),
    actionsTotal: (stats[m.botId] || {}).total || 0,
    actionsPending: (stats[m.botId] || {}).pending || 0,
  }));
}
// Bots uniéndose, grabando, procesando o programados (para «En curso»).
function isoOrNull(v) { if (!v) return null; const d = new Date(v); return isNaN(d) ? null : d.toISOString(); }
function platformFromUrl(u) { try { return platformOf(new URL(u).hostname); } catch (_) { return ''; } }
async function listLive() {
  if (!store.listLiveBots) return [];
  const { bots, failed } = await store.listLiveBots();
  return bots.map((b) => ({
    botId: b.bot_id, status: b.status, createdAt: isoOrNull(b.created_at), processedAt: isoOrNull(b.processed_at),
    joinAt: b.join_at || null, hasTranscript: !!b.has_transcript, url: b.meeting_url || '', platform: platformFromUrl(b.meeting_url),
  })).concat(failed.map((f) => ({
    failed: true, ambiguous: /fallo de red|ambig/i.test(f.error || ''), status: 'failed', createdAt: isoOrNull(f.created_at), joinAt: f.join_at || null, url: f.meeting_url || '', platform: platformFromUrl(f.meeting_url),
  })));
}
async function getMeeting(botId) {
  const m = await store.getMeetingFull(botId);
  if (!m) return null;
  return { ...m, hasVideo: fs.existsSync(path.join(__dirname, '..', 'data', 'recordings', botId, 'video.mp4')) };
}

module.exports = { mountPanel, listMeetings, getMeeting };
