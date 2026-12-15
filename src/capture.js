'use strict';

// Captura y almacenamiento propio de reuniones (producto "Reuniones Digiworld").
// Al terminar una reunión (recording.done):
//   1. Obtiene de Recall la URL de descarga del video/audio (expira pronto).
//   2. Descarga el media a almacenamiento local del VPS (data/recordings/<botId>/).
//   3. Transcribe el audio con Whisper local (gratis, es-CO).
//   4. Genera un resumen con IA.
//   5. Guarda todo en la BD local (store) para que el panel lo muestre.
//
// Nota: la transcripción real se hace con Whisper, NO con meeting_captions
// (que venía vacío). Recall solo nos da el audio/video; el valor lo ponemos acá.

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { config } = require('./config');
const recall = require('./recallClient');
const store = require('./store');

const DATA_DIR = process.env.RECALL_DATA_DIR || path.join(__dirname, '..', 'data');
const REC_DIR = path.join(DATA_DIR, 'recordings');

// Transcripción con faster-whisper (vps-ai tiene /opt/whisper-env con modelos small/medium).
const WHISPER_PY = process.env.WHISPER_PY || '/opt/whisper-env/bin/python';
const TRANSCRIBE_SCRIPT = process.env.TRANSCRIBE_SCRIPT || path.join(__dirname, '..', 'scripts', 'transcribe.py');
const FFMPEG_BIN = process.env.FFMPEG_BIN || 'ffmpeg';

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { ...opts });
    let out = '', err = '';
    p.stdout && p.stdout.on('data', (d) => (out += d));
    p.stderr && p.stderr.on('data', (d) => (err += d));
    p.on('error', reject);
    p.on('close', (code) => (code === 0 ? resolve(out) : reject(new Error(`${cmd} exit ${code}: ${err.slice(0, 500)}`))));
  });
}

async function downloadTo(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`descarga falló ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  return dest;
}

// Pide a Recall la info del recording del bot y extrae la URL de video.
async function getRecordingMediaUrl(botId) {
  const bot = await recall.getBot(botId);
  const recs = bot.recordings || [];
  if (!recs.length) throw new Error('el bot no tiene recordings');
  const rec = recs[0];
  // v1.11: media_shortcuts.video_mixed.data.download_url
  const vm = rec.media_shortcuts && rec.media_shortcuts.video_mixed;
  const url = vm && vm.data && vm.data.download_url;
  if (!url) throw new Error('no se encontró download_url del video_mixed');
  return { url, recordingId: rec.id, bot };
}

// Procesa una reunión terminada: descarga -> whisper -> resumen -> store.
// Resiliente a reinicios: reusa artefactos ya presentes (video/audio/transcript)
// en vez de rehacerlos. Idempotente.
async function processFinishedMeeting(botId) {
  const log = (m) => console.log(`[capture ${botId}] ${m}`);
  const dir = path.join(REC_DIR, botId);
  fs.mkdirSync(dir, { recursive: true });
  store.updateBotStatus(botId, 'procesando');

  const mp4 = path.join(dir, 'video.mp4');
  const wav = path.join(dir, 'audio.wav');
  const txtOut = path.join(dir, 'transcript.txt');

  // 1-2. media url + descargar video (si no está ya)
  let recordingId = null;
  if (!fs.existsSync(mp4) || fs.statSync(mp4).size < 1000) {
    const media = await getRecordingMediaUrl(botId);
    recordingId = media.recordingId;
    log('descargando video...');
    await downloadTo(media.url, mp4);
  } else {
    log('video ya presente, reuso');
  }

  // 3. extraer audio (si no está)
  if (!fs.existsSync(wav) || fs.statSync(wav).size < 1000) {
    log('extrayendo audio...');
    await run(FFMPEG_BIN, ['-nostdin', '-loglevel', 'error', '-y', '-i', mp4, '-ar', '16000', '-ac', '1', wav]);
  }

  // 4. transcribir (si no está)
  if (!fs.existsSync(txtOut) || fs.statSync(txtOut).size < 2) {
    log('transcribiendo con faster-whisper...');
    await run(WHISPER_PY, [TRANSCRIBE_SCRIPT, wav, txtOut]);
  }
  const transcript = fs.existsSync(txtOut) ? fs.readFileSync(txtOut, 'utf8').trim() : '';
  log(`transcripción: ${transcript.length} chars`);

  // 5. resumen con IA (Ollama local; si falla, no bloquea)
  log('generando resumen con Ollama...');
  let summary = '';
  try {
    summary = await summarize(transcript);
  } catch (e) {
    summary = `(resumen automático no disponible: ${e.message})`;
    log(`resumen falló: ${e.message}`);
  }

  // 6. guardar en store
  store.saveTranscript(botId, {
    recordingId,
    transcript,
    summary,
    videoPath: mp4,
    audioPath: wav,
    processedAt: new Date().toISOString(),
  });
  store.updateBotStatus(botId, 'listo');

  return { botId, transcriptChars: transcript.length, summary, dir };
}

// Resumen con Ollama local en vps-ai (gratis, qwen2.5:7b).
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://127.0.0.1:11434/api/generate';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:3b';

async function summarize(transcript) {
  if (!transcript || transcript.length < 20) {
    return '(reunión sin voz detectada o transcripción vacía)';
  }
  const prompt = `Eres un asistente que resume reuniones en español. Resume la siguiente reunión con este formato exacto:\n\n**Tema:** (una línea)\n**Puntos clave:**\n- ...\n**Decisiones:**\n- ...\n**Tareas / próximos pasos:**\n- ... (con responsable si se menciona)\n\nSé conciso y fiel a lo dicho. Transcripción:\n\n${transcript.slice(0, 12000)}`;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 240000); // 4 min máx
  const res = await fetch(OLLAMA_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: OLLAMA_MODEL, prompt, stream: false, options: { num_predict: 700 } }),
    signal: ctrl.signal,
  }).finally(() => clearTimeout(t));
  if (!res.ok) throw new Error(`ollama ${res.status}`);
  const data = await res.json();
  return (data.response || '').trim();
}

module.exports = { processFinishedMeeting, getRecordingMediaUrl };
