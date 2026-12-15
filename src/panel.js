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

// Envío de correo para reset con `mail` del sistema, sin pasar por la shell. Si no hay mailer, deja el link en el log.
function sendResetEmail(to, link) {
  return new Promise((resolve) => {
    const body = `Hola,\n\nPara restablecer tu contraseña del panel Reuniones Digiworld, abre este enlace (válido 1 hora):\n\n${link}\n\nSi no fuiste tú, ignora este correo.\n\n— Digiworld`;
    let done = false;
    const end = (ok, why) => { if (done) return; done = true; if (!ok) console.log(`[panel] (${why}) reset link para ${to}: ${link}`); resolve(ok); };
    if (!/^(?!-)[^\s@'"`$;|&<>\\]+@[^\s@'"`$;|&<>\\]+$/.test(to)) return end(false, 'correo inválido');
    let p;
    try { p = spawn('mail', ['-s', 'Restablecer contraseña · Reuniones Digiworld', to], { stdio: ['pipe', 'ignore', 'ignore'] }); } catch (_) { return end(false, 'sin mailer'); }
    p.on('error', () => end(false, 'sin mailer'));
    p.on('close', (code) => end(code === 0, 'mail falló'));
    p.stdin.on('error', () => {});
    p.stdin.end(body);
  });
}

// Límite de intentos en memoria: por IP y por correo, ventana de 15 minutos.
const WINDOW_MS = 15 * 60e3;
const attempts = new Map();
function recent(k) {
  const now = Date.now();
  const a = (attempts.get(k) || []).filter((t) => now - t < WINDOW_MS);
  if (a.length) attempts.set(k, a); else attempts.delete(k);
  return a;
}
function limited(k, max) { return recent(k).length >= max; }
function hit(k) { if (attempts.size > 20000) attempts.clear(); const a = recent(k); a.push(Date.now()); attempts.set(k, a); }
function forget(k) { attempts.delete(k); }
function clientIp(req) {
  return String(req.headers['cf-connecting-ip'] || (req.headers['x-forwarded-for'] || '').split(',')[0] || (req.socket && req.socket.remoteAddress) || '').trim().slice(0, 64);
}
function pause(ms) { return new Promise((r) => setTimeout(r, ms)); }
const MIN_PW = 10;
const ID_RE = /^[A-Za-z0-9_-]{1,128}$/;
const DUMMY_HASH = '00000000000000000000000000000000:' + '0'.repeat(128);
function sessionCookie(token) { return `panel_token=${token}; HttpOnly; Path=/; Max-Age=${86400 * 7}; SameSite=Lax; Secure`; }
// Política de contenido del panel: solo recursos propios (más Google Fonts); nada de iframes ni formularios externos.
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
  + "font-src https://fonts.gstatic.com; img-src 'self' data:; media-src 'self'; connect-src 'self'; object-src 'none'; "
  + "base-uri 'none'; form-action 'self'; frame-ancestors 'none'";

// Cookie parser mínimo (sin dependencia).
function cookieParser(req, _res, next) {
  const raw = req.headers.cookie || '';
  req.cookies = {};
  raw.split(';').forEach((c) => {
    const i = c.indexOf('=');
    if (i < 0) return;
    let v = c.slice(i + 1).trim();
    try { v = decodeURIComponent(v); } catch (_) { /* cookie mal formada: se usa tal cual */ }
    req.cookies[c.slice(0, i).trim()] = v;
  });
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
  r.use(express.urlencoded({ extended: false, limit: '20kb' }));
  // Nada del panel se guarda en cachés; CSP estricta para las páginas.
  r.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Security-Policy', CSP);
    next();
  });

  r.get('/login', (req, res) => res.type('html').send(views.login()));
  r.post('/login', safe('login', async (req, res) => {
    const { email, password } = req.body || {};
    const key = String(email || '').toLowerCase().trim().slice(0, 200);
    const ipKey = 'login:ip:' + clientIp(req);
    const mailKey = 'login:mail:' + key;
    if (limited(ipKey, 5) || limited(mailKey, 10)) {
      return res.status(429).type('html').send(views.login('Demasiados intentos. Espera 15 minutos e intenta de nuevo.'));
    }
    const user = key ? await auth.getUser(key) : null;
    const ok = auth.verifyPassword(String(password || ''), user ? user.password : DUMMY_HASH) && !!user;
    if (!ok) {
      hit(ipKey); hit(mailKey);
      await pause(400);
      return res.status(401).type('html').send(views.login('Correo o contraseña incorrectos.'));
    }
    forget(mailKey);
    const token = auth.signToken({ email: user.email, name: user.name, pwf: auth.pwFingerprint(user.password) });
    res.setHeader('Set-Cookie', sessionCookie(token));
    res.redirect('/panel');
  }, (_req, res) => res.status(500).type('html').send(views.login('No pudimos validar tu acceso. Intenta de nuevo en un momento.'))));
  r.get('/logout', (_req, res) => { res.setHeader('Set-Cookie', 'panel_token=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax; Secure'); res.redirect('/panel/login'); });

  r.get('/forgot', (_req, res) => res.type('html').send(views.forgot()));
  r.post('/forgot', safe('forgot', async (req, res) => {
    const ipKey = 'forgot:ip:' + clientIp(req);
    if (limited(ipKey, 5)) return res.status(429).type('html').send(views.forgot('Demasiadas solicitudes. Espera 15 minutos e intenta de nuevo.'));
    hit(ipKey);
    const email = String((req.body && req.body.email) || '').toLowerCase().trim().slice(0, 200);
    const token = email ? await auth.createResetToken(email) : null;
    if (token) await sendResetEmail(email, `${PUBLIC}/panel/reset?token=${token}`);
    // Respuesta idéntica exista o no (no filtra usuarios).
    res.type('html').send(views.forgot(null, 'Si el correo existe, te enviamos un enlace para restablecer la contraseña.'));
  }, (_req, res) => res.status(500).type('html').send(views.forgot('No pudimos procesar la solicitud. Intenta de nuevo en un momento.'))));

  r.get('/reset', (req, res) => res.type('html').send(views.reset(req.query.token || '')));
  r.post('/reset', safe('reset', async (req, res) => {
    const token = String((req.body && req.body.token) || '').slice(0, 200);
    const password = String((req.body && req.body.password) || '');
    const ipKey = 'reset:ip:' + clientIp(req);
    if (limited(ipKey, 10)) return res.status(429).type('html').send(views.reset(token, 'Demasiados intentos. Espera 15 minutos e intenta de nuevo.'));
    if (password.length < MIN_PW) return res.status(400).type('html').send(views.reset(token, `La contraseña debe tener al menos ${MIN_PW} caracteres.`));
    const ok = token ? await auth.consumeResetToken(token, password) : false;
    if (!ok) { hit(ipKey); return res.status(400).type('html').send(views.reset(token, 'El enlace expiró o no es válido. Solicita uno nuevo.')); }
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

  // Cambiar la contraseña con sesión iniciada (cierra las demás sesiones).
  r.get('/password', auth.requireAuth, (req, res) => res.type('html').send(views.changePassword(req.user)));
  r.post('/password', auth.requireAuth, safe('password', async (req, res) => {
    const key = 'pw:' + req.user.email;
    if (limited(key, 5)) return res.status(429).type('html').send(views.changePassword(req.user, 'Demasiados intentos. Espera 15 minutos e intenta de nuevo.'));
    const current = String((req.body && req.body.current) || '');
    const password = String((req.body && req.body.password) || '');
    const user = await auth.getUser(req.user.email);
    if (!user || !auth.verifyPassword(current, user.password)) {
      hit(key); await pause(400);
      return res.status(400).type('html').send(views.changePassword(req.user, 'La contraseña actual no es correcta.'));
    }
    if (password.length < MIN_PW) return res.status(400).type('html').send(views.changePassword(req.user, `La nueva contraseña debe tener al menos ${MIN_PW} caracteres.`));
    if (auth.verifyPassword(password, user.password)) return res.status(400).type('html').send(views.changePassword(req.user, 'La nueva contraseña debe ser distinta de la actual.'));
    await auth.setPassword(user.email, password);
    forget(key);
    const fresh = await auth.getUser(user.email);
    res.setHeader('Set-Cookie', sessionCookie(auth.signToken({ email: fresh.email, name: fresh.name, pwf: auth.pwFingerprint(fresh.password) })));
    res.type('html').send(views.changePassword(req.user, null, true));
  }, (req, res) => res.status(500).type('html').send(views.changePassword(req.user, 'No pudimos guardar la contraseña. Intenta de nuevo en un momento.'))));

  // Marcar/desmarcar accionable (checkbox persistente).
  r.post('/api/action', auth.requireAuth, express.json(), safe('api/action', async (req, res) => {
    const { botId, actionId, done } = req.body || {};
    if (!ID_RE.test(String(botId || '')) || !ID_RE.test(String(actionId || ''))) return res.status(400).json({ ok: false });
    const ok = await store.toggleAction(botId, actionId, done === true);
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
    if (!ID_RE.test(req.params.botId)) return res.status(404).type('html').send(views.notFound(req.user));
    const m = await getMeeting(req.params.botId);
    if (!m) return res.status(404).type('html').send(views.notFound(req.user));
    res.type('html').send(views.meetingDetail(req.user, m));
  }));
  // Servir el video local de una reunión (auth) con soporte de HTTP Range
  // (imprescindible para que reproduzca en navegadores, sobre todo móvil/Safari).
  r.get('/media/:botId/video.mp4', auth.requireAuth, (req, res) => {
    if (!ID_RE.test(req.params.botId)) return res.status(404).end();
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
