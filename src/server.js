'use strict';

// Backend del Meeting Bot (Recall.ai) para Digiworld.
// Rutas:
//   GET  /                     -> UI mínima para pegar un link y lanzar bot
//   GET  /healthz              -> salud
//   POST /api/bots             -> crea un bot para un meeting_url (flujo scheduling)
//   GET  /api/bots/:id         -> estado del bot + transcript si existe
//   POST /webhooks/recall      -> webhook de Recall (verificado con cuerpo crudo)
//
// Modo smoke: `node src/server.js --smoke` construye el app, ejerce los
// handlers reales EN PROCESO (sin abrir socket) y sale 0.

const express = require('express');
const crypto = require('crypto');
const path = require('path');

const { config } = require('./config');
const recall = require('./recallClient');
const store = require('./store');
const { verifyWebhook } = require('./webhookVerify');
const capture = require('./capture');
const { mountPanel } = require('./panel');

function buildApp() {
  const app = express();

  // Para el webhook necesitamos el cuerpo CRUDO exacto -> raw en esa ruta.
  app.use('/webhooks/recall', express.raw({ type: '*/*' }));
  // El resto en JSON normal.
  app.use(express.json());

  app.get('/healthz', (_req, res) => res.json({ ok: true, region: config.region, service: 'meeting-bot-recall' }));

  // Panel web "Reuniones Digiworld" (auth + brand).
  mountPanel(app);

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

  // UI mínima
  app.get('/', (_req, res) => {
    res.type('html').send(`<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Notas IA · Lanzar bot</title>
<style>body{font-family:system-ui;max-width:560px;margin:3rem auto;padding:0 1rem}
input,button{font-size:1rem;padding:.6rem;width:100%;box-sizing:border-box;margin:.4rem 0}
button{background:#111;color:#fff;border:0;border-radius:8px;cursor:pointer}
#out{white-space:pre-wrap;background:#f4f4f4;padding:1rem;border-radius:8px;margin-top:1rem}</style>
</head><body>
<h2>🎙️ Notas IA — lanzar bot</h2>
<p>Pega el link de la reunión (Meet / Zoom / Teams) y lanza el bot.</p>
<input id="url" placeholder="https://meet.google.com/xxx-xxxx-xxx" />
<button onclick="go()">Lanzar bot</button>
<div id="out"></div>
<script>
async function go(){
  const url=document.getElementById('url').value.trim();
  const out=document.getElementById('out'); out.textContent='Lanzando...';
  try{
    const r=await fetch('/api/bots',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({meeting_url:url})});
    const j=await r.json();
    out.textContent = r.ok ? 'Bot creado ✅\\n'+JSON.stringify(j,null,2) : 'Error: '+JSON.stringify(j,null,2);
  }catch(e){ out.textContent='Error: '+e.message; }
}
</script></body></html>`);
  });

  // Crear bot: persistir intención ANTES de llamar a Recall (reconciliación).
  app.post('/api/bots', async (req, res) => {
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

  app.get('/api/bots/:id', async (req, res) => {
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

  // 2) create bot con URL inválida -> 400
  r = await request(app, 'POST', '/api/bots', { body: { meeting_url: 'no-es-url' } });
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
    app.listen(config.port, () => {
      console.log(`Meeting Bot (Recall ${config.region}) escuchando en :${config.port}`);
      console.log(`Webhook público: ${config.publicBaseUrl}/webhooks/recall`);
    });
  }
}

module.exports = { buildApp, handleEvent };
