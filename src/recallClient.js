'use strict';

// Cliente mínimo de la API REST de Recall.ai.
// - Región consistente (us-west-2) vía config.apiBase.
// - Maneja 429 (Retry-After) y 503/507 transitorios con backoff + jitter.
// - No reintenta ciegamente create_bot tras pérdida de conexión ambigua:
//   el llamador persiste la intención ANTES de crear y reconcilia.

const { config } = require('./config');

const MAX_RETRIES = 5;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function backoffMs(attempt) {
  const base = Math.min(1000 * 2 ** attempt, 15000);
  const jitter = Math.floor(Math.random() * 400);
  return base + jitter;
}

async function recallFetch(path, { method = 'GET', body, idempotent = true, headers = {} } = {}) {
  const url = `${config.apiBase}${path}`;
  const reqHeaders = {
    'Authorization': `Token ${config.apiKey}`,
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    // Fija la versión de API del workspace donde aplica
    'X-Recall-Api-Version': config.apiVersion,
    ...headers,
  };

  let lastErr;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    let res;
    try {
      res = await fetch(url, {
        method,
        headers: reqHeaders,
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (err) {
      // Error de red / conexión perdida.
      lastErr = err;
      // Para operaciones NO idempotentes (create), no reintentamos a ciegas.
      if (!idempotent) {
        const e = new Error(`Fallo de red en operación no idempotente ${method} ${path}: ${err.message}`);
        e.ambiguous = true;
        throw e;
      }
      await sleep(backoffMs(attempt));
      continue;
    }

    if (res.status === 429) {
      const ra = parseInt(res.headers.get('retry-after') || '0', 10);
      await sleep(ra > 0 ? ra * 1000 : backoffMs(attempt));
      continue;
    }
    if (res.status === 503 || res.status === 507) {
      await sleep(backoffMs(attempt));
      continue;
    }

    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = text; }

    if (!res.ok) {
      const e = new Error(`Recall API ${method} ${path} -> ${res.status}: ${typeof data === 'string' ? data : JSON.stringify(data)}`);
      e.status = res.status;
      e.data = data;
      throw e;
    }
    return data;
  }
  throw new Error(`Recall API ${method} ${path} agotó reintentos. Último error: ${lastErr ? lastErr.message : 'desconocido'}`);
}

// Crea un bot para una reunión (modelo scheduling: meeting_url + join_at opcional).
// api_version v1.11 con recording_config + transcripción Recall nativa (recallai_async post-meeting).
async function createBot({ meetingUrl, joinAt, botName, metadata }) {
  const recording_config = {
    transcript: {
      provider: {
        // Transcripción por captions de la reunión (nativa). El texto bueno lo pone
        // Whisper después; de aquí usamos el timeline de hablantes (diarización).
        meeting_captions: {},
      },
    },
    video_mixed_mp4: {},
    // speaker_view: la pantalla compartida toma el rol principal automáticamente.
    video_mixed_layout: 'speaker_view',
    // 'beside': las cámaras al lado, sin tapar la pantalla compartida (slides/código).
    video_mixed_participant_video_when_screenshare: 'beside',
    start_recording_on: 'participant_join',
  };
  const body = {
    meeting_url: meetingUrl,
    bot_name: botName || config.botName,
    recording_config,
  };
  if (joinAt) body.join_at = joinAt; // ISO-8601; para "unirse ya" se omite
  if (metadata) body.metadata = metadata;
  // Imagen de marca que el bot muestra como cámara (en reunión).
  if (config.botImageB64) {
    body.automatic_video_output = {
      in_call_recording: { kind: 'jpeg', b64_data: config.botImageB64 },
      in_call_not_recording: { kind: 'jpeg', b64_data: config.botImageB64 },
    };
  }

  // create_bot NO es idempotente -> idempotent:false (el server reconcilia por intención)
  return recallFetch('/bot/', { method: 'POST', body, idempotent: false });
}

async function getBot(botId) {
  return recallFetch(`/bot/${encodeURIComponent(botId)}/`, { method: 'GET' });
}

async function listBots(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return recallFetch(`/bot/${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

// Saca los turnos de hablante del transcript de Recall: [{speaker, start, end}]
// con tiempos RELATIVOS al inicio de la grabación. El texto de Recall puede ser
// malo (captions en otro idioma), pero el participante + tiempos son fiables.
async function getTranscriptSegments(botId) {
  const bot = await getBot(botId);
  const rec = (bot.recordings || [])[0];
  if (!rec) return [];
  const sc = rec.media_shortcuts && rec.media_shortcuts.transcript;
  const tid = sc && sc.id;
  if (!tid) return [];
  // Paso 1: GET /transcript/{id}/ -> trae data.download_url
  const meta = await recallFetch(`/transcript/${encodeURIComponent(tid)}/`, { method: 'GET' });
  const dl = (meta && meta.data && meta.data.download_url) || meta.download_url;
  if (!dl) return [];
  // Paso 2: fetch del download_url -> array de segmentos (sin auth Recall, es S3 firmado)
  const resp = await fetch(dl);
  if (!resp.ok) return [];
  const segments = await resp.json();
  // base absoluta = inicio de la grabación (primer segmento)
  let base = null;
  const turns = [];
  for (const seg of segments) {
    const name = (seg.participant && seg.participant.name) || (seg.speaker) || 'Participante';
    const words = seg.words || [];
    if (!words.length) continue;
    const s0 = words[0].start_timestamp;
    const sN = words[words.length - 1].end_timestamp;
    const sAbs = (s0 && (s0.relative != null ? s0.relative : s0.absolute)) ;
    const eAbs = (sN && (sN.relative != null ? sN.relative : sN.absolute));
    if (sAbs == null) continue;
    turns.push({ speaker: name, start: Number(sAbs), end: Number(eAbs != null ? eAbs : sAbs) });
  }
  return turns;
}

module.exports = { createBot, getBot, listBots, recallFetch, getTranscriptSegments };
