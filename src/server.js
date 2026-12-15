'use strict';

// Backend del Meeting Bot (Recall.ai) para Digiworld.
// Rutas:
//   GET  /                     -> redirige al panel (los bots se lanzan desde /panel o con clave)
//   GET  /healthz              -> salud
//   POST /api/bots             -> crea un bot (exige BOTS_API_KEY en x-api-key o Authorization: Bearer)
//   GET  /api/bots/:id         -> estado del bot (exige BOTS_API_KEY)
//   POST /webhooks/recall      -> webhook de Recall (verificado con cuerpo crudo)
//
// Modo smoke: `node src/server.js --smoke` construye el app, ejerce los
// handlers reales EN PROCESO (sin abrir socket) y sale 0.

const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const { config } = require('./config');
const recall = require('./recallClient');
const store = require('./store');
const { verifyWebhook } = require('./webhookVerify');
const capture = require('./capture');
const { mountPanel } = require('./panel');

// /api/bots exige la clave BOTS_API_KEY (cabecera x-api-key o Authorization: Bearer). Sin clave configurada, queda cerrada.
function requireApiKey(req, res, next) {
  const expected = process.env.BOTS_API_KEY || '';
  if (expected.length < 32) return res.status(503).json({ error: 'API deshabilitada: falta configurar BOTS_API_KEY' });
  const given = String(req.headers['x-api-key'] || (req.headers.authorization || '').replace(/^Bearer\s+/i, '') || '');
  const a = crypto.createHash('sha256').update(given).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  if (!given || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'no autorizado' });
  return next();
}

function buildApp() {
  const app = express();
  app.disable('x-powered-by');
  // Cabeceras de seguridad para todas las respuestas.
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Para el webhook necesitamos el cuerpo CRUDO exacto -> raw en esa ruta.
  app.use('/webhooks/recall', express.raw({ type: '*/*' }));
  // El resto en JSON normal.
  app.use(express.json());

  app.get('/healthz', (_req, res) => res.json({ ok: true, region: config.region, service: 'meeting-bot-recall' }));

  // Íconos de la marca: los mismos archivos de digiworld.com.co (favicon, Apple y PWA), públicos.
  const ICON_FILES = {
    '/favicon.ico': ['favicon.ico', 'image/x-icon'],
    '/favicon.svg': ['favicon.svg', 'image/svg+xml'],
    '/apple-touch-icon.png': ['apple-touch-icon.png', 'image/png'],
    '/icon-192.png': ['icon-192.png', 'image/png'],
    '/icon-512.png': ['icon-512.png', 'image/png'],
  };
  for (const [route, [file, type]] of Object.entries(ICON_FILES)) {
    app.get(route, (_req, res) => {
      const f = path.join(__dirname, '..', 'public', file);
      if (!fs.existsSync(f)) return res.status(404).end();
      res.setHeader('Content-Type', type);
      res.setHeader('Cache-Control', 'public, max-age=604800');
      fs.createReadStream(f).pipe(res);
    });
  }

  // Panel web "Reuniones Digiworld" (auth + brand).
  mountPanel(app);

  // La raíz ya no ofrece una página pública para lanzar bots: lleva al panel (con login).
  app.get('/', (_req, res) => res.redirect(302, '/panel'));

  // --- Calendar V2 OAuth forwarder ---
  // production_redirect_uri de Google OAuth (Calendar V2). Debe ser un 302
  // que reenvía TODO el querystring VERBATIM al callback regional de Recall.
  // NO parsear code/state: el navegador sigue el redirect y Recall hace el
  // intercambio de token. Esto también hace pasar el probe de verificación.
  const RECALL_GCAL_CALLBACK = `https://${config.region}.recall.ai/api/v1/calendar/google_oauth_callback/`;
  const RECALL_MS_CALLBACK = `https://${config.region}.recall.ai/api/v1/calendar/ms_oauth_callback/`;
  // El probe de verificación del SETUP V2 va al callback interno regional.
  const RECALL_SETUP_CALLBACK = `https://${config.region}.recall.ai/api/internal/calendar-integration/setup/oauth-callback/`;

  // Enrutado: el probe de setup (recall_calendar_setup_probe) va al callback
  // INTERNO del setup; el callback OAuth real del usuario (code/error) va al
  // callback público del proveedor. En ambos casos: 302 con querystring verbatim.
  function forward(req, res, providerCallback) {
    const qs = req.originalUrl.split('?')[1] || '';
    const isProbe = /(^|[?&])recall_calendar_setup_probe=/.test(req.originalUrl);
    const target = isProbe ? RECALL_SETUP_CALLBACK : providerCallback;
    res.redirect(302, `${target}${qs ? '?' + qs : ''}`);
  }
  app.get('/calendar/google/callback', (req, res) => forward(req, res, RECALL_GCAL_CALLBACK));
  app.get('/calendar/microsoft/callback', (req, res) => forward(req, res, RECALL_MS_CALLBACK));

  // Crear bot: persistir intención ANTES de llamar a Recall (reconciliación).
  app.post('/api/bots', requireApiKey, async (req, res) => {
    const meetingUrl = (req.body && (req.body.meeting_url || req.body.meetingUrl) || '').trim();
    const joinAt = req.body && (req.body.join_at || req.body.joinAt);
    if (!meetingUrl || !/^https?:\/\//i.test(meetingUrl)) {
      return res.status(400).json({ error: 'meeting_url inválido o ausente' });
    }

    const intentId = crypto.randomUUID();
    await store.saveIntent(intentId, { meetingUrl, joinAt: joinAt || null });

    try {
      const bot = await recall.createBot({
        meetingUrl,
        joinAt: joinAt || undefined,
        metadata: { intent_id: intentId, source: 'digiworld-notas-ia' },
      });
      await store.attachBotToIntent(intentId, bot.id);
      return res.status(201).json({ intent_id: intentId, bot_id: bot.id, status: bot.status_changes ? 'scheduled' : 'created', bot });
    } catch (err) {
      await store.markIntentFailed(intentId, err.message);
      if (err.ambiguous) {
        // Conexión ambigua: NO reintentar a ciegas; dejar intención para reconciliar.
        return res.status(502).json({ error: 'conexión ambigua al crear el bot; intención guardada para reconciliar', intent_id: intentId });
      }
      return res.status(err.status || 500).json({ error: err.message, intent_id: intentId });
    }
  });

  app.get('/api/bots/:id', requireApiKey, async (req, res) => {
    const botId = req.params.id;
    const rec = await store.getBotRecord(botId);
    try {
      const bot = await recall.getBot(botId);
      return res.json({ bot, local: rec });
    } catch (err) {
      return res.status(err.status || 500).json({ error: err.message, local: rec });
    }
  });

  // Webhook de Recall: verificar firma con cuerpo crudo, responder 2xx rápido,
  // procesar idempotente, y encolar trabajo durable (aquí: inline simple).
  app.post('/webhooks/recall', async (req, res) => {
    const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : String(req.body || '');
    const result = verifyWebhook({ rawBody, headers: req.headers, secret: config.webhookSecret });
    if (!result.ok) {
      // Log solo metadata redactada (nunca cuerpo ni cabeceras de firma).
      console.warn(`[webhook] rechazado: ${result.reason}`);
      return res.status(401).json({ error: 'verificación fallida' });
    }

    let event;
    try { event = JSON.parse(rawBody); } catch { return res.status(400).json({ error: 'json inválido' }); }

    const eventId = req.headers['svix-id'] || event.id || null;
    const eventType = event.event || event.type || 'unknown';

    // Idempotencia ANTES de efectos.
    if (await store.alreadyProcessed(eventId)) {
      return res.status(200).json({ ok: true, duplicate: true });
    }

    // Responder 2xx rápido; procesar (aquí inline, en prod -> cola).
    try {
      await handleEvent(eventType, event);
      await store.markProcessed(eventId, { eventType });
    } catch (e) {
      console.warn(`[webhook] error procesando ${eventType}: ${e.message}`);
      // Aún así devolvemos 200 para no provocar reintentos infinitos si es bug nuestro;
      // el error queda logueado. (Ajustable según política.)
    }
    return res.status(200).json({ ok: true });
  });

  // Errores no controlados: respuesta genérica, sin detalles internos.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    console.error('[server] error no controlado:', err && err.message);
    if (res.headersSent) return;
    const status = err && err.status >= 400 && err.status < 500 ? err.status : 500;
    res.status(status).type('text').send(status === 500 ? 'Error interno' : 'Solicitud inválida');
  });

  return app;
}

// Procesa un evento de Recall. Fuente de verdad del ciclo de vida = status webhooks.
async function handleEvent(eventType, event) {
  const data = event.data || {};
  const botId = data.bot_id || (data.bot && data.bot.id) || null;

  switch (eventType) {
    case 'bot.status_change':
    case 'bot.joining':
    case 'bot.in_call_recording':
    case 'bot.done': {
      const status = (data.status && data.status.code) || eventType;
      if (botId) await store.updateBotStatus(botId, status);
      break;
    }
    case 'recording.done': {
      if (botId) {
        await store.updateBotStatus(botId, 'recording_done');
        // Dispara captura propia: descargar media -> Whisper -> resumen -> store.
        // Async (no bloquea el 2xx del webhook). En prod real iría a una cola.
        capture.processFinishedMeeting(botId)
          .then((r) => console.log(`[capture] reunión ${botId} procesada: ${r.transcriptChars} chars`))
          .catch((e) => console.warn(`[capture] error procesando ${botId}: ${e.message}`));
      }
      break;
    }
    case 'transcript.done': {
      // La transcripción quedó lista; aquí se descargaría/persistiría el media expirante.
      const transcriptUrl = data.transcript && data.transcript.download_url;
      if (botId) await store.saveTranscript(botId, { transcriptUrl: transcriptUrl || null, raw: data });
      break;
    }
    default:
      // Otros eventos: registrar estado si hay botId.
      if (botId) await store.updateBotStatus(botId, eventType);
  }
}

// ---- Smoke mode: ejerce handlers reales en proceso, sin abrir socket ----
async function smoke() {
  process.env.RECALL_SMOKE = '1';
  const app = buildApp();

  const request = require('./smokeRequest');
  let failures = 0;
  const check = (name, cond) => { console.log(`${cond ? '✓' : '✗'} ${name}`); if (!cond) failures++; };

  // 1) healthz
  let r = await request(app, 'GET', '/healthz');
  check('GET /healthz -> 200', r.status === 200 && r.json.ok === true);

  // 2) create bot sin clave -> 401; con clave y URL inválida -> 400
  if ((process.env.BOTS_API_KEY || '').length < 32) process.env.BOTS_API_KEY = 'smoke-'.padEnd(40, 'x');
  r = await request(app, 'POST', '/api/bots', { body: { meeting_url: 'no-es-url' } });
  check('POST /api/bots sin clave -> 401', r.status === 401);
  r = await request(app, 'POST', '/api/bots', { body: { meeting_url: 'no-es-url' }, headers: { 'x-api-key': process.env.BOTS_API_KEY } });
  check('POST /api/bots url inválida -> 400', r.status === 400);

  // 3) webhook sin firma -> 401
  r = await request(app, 'POST', '/webhooks/recall', { raw: JSON.stringify({ event: 'bot.done' }) });
  check('POST /webhooks/recall sin firma -> 401', r.status === 401);

  // 4) webhook con firma válida -> 200 (verificación + handler real)
  const secret = 'whsec_' + Buffer.from('smoke-secret-key-0123456789').toString('base64');
  process.env.RECALL_WEBHOOK_VERIFICATION_SECRET = secret;
  const body = JSON.stringify({ event: 'bot.status_change', data: { bot_id: 'bot_smoke', status: { code: 'in_call' } } });
  const svixId = 'msg_smoke';
  const svixTs = String(Math.floor(Date.now() / 1000));
  const key = Buffer.from(secret.slice('whsec_'.length), 'base64');
  const sig = crypto.createHmac('sha256', key).update(`${svixId}.${svixTs}.${body}`).digest('base64');
  // Reconstruir app con el secreto ya puesto
  const app2 = buildApp();
  r = await request(app2, 'POST', '/webhooks/recall', {
    raw: body,
    headers: { 'svix-id': svixId, 'svix-timestamp': svixTs, 'svix-signature': `v1,${sig}` },
  });
  check('POST /webhooks/recall firma válida -> 200', r.status === 200 && r.json.ok === true);

  // 5) idempotencia: mismo evento otra vez -> duplicate
  r = await request(app2, 'POST', '/webhooks/recall', {
    raw: body,
    headers: { 'svix-id': svixId, 'svix-timestamp': svixTs, 'svix-signature': `v1,${sig}` },
  });
  check('webhook repetido -> duplicate', r.status === 200 && r.json.duplicate === true);

  console.log(failures === 0 ? '\nSMOKE OK ✅' : `\nSMOKE FALLÓ (${failures}) ❌`);
  process.exit(failures === 0 ? 0 : 1);
}

if (require.main === module) {
  if (process.argv.includes('--smoke')) {
    smoke();
  } else {
    const app = buildApp();
    const host = process.env.HOST || '0.0.0.0';
    app.listen(config.port, host, () => {
      console.log(`Meeting Bot (Recall ${config.region}) escuchando en ${host}:${config.port}`);
      console.log(`Webhook público: ${config.publicBaseUrl}/webhooks/recall`);
    });
  }
}

module.exports = { buildApp, handleEvent };
