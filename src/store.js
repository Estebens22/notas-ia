'use strict';

// Store sobre SQLite (node:sqlite). Misma interfaz pública que la versión JSON,
// para no tocar capture/panel/server. Persistencia real, transaccional.

const { db } = require('./db');

// --- intenciones ---
function saveIntent(intentId, intent) {
  db.prepare(`INSERT OR REPLACE INTO intents (id, meeting_url, join_at, status, created_at)
    VALUES (?, ?, ?, 'pending', ?)`)
    .run(intentId, intent.meetingUrl || null, intent.joinAt || null, new Date().toISOString());
  return { id: intentId, ...intent, status: 'pending' };
}
function getIntent(intentId) {
  return db.prepare('SELECT * FROM intents WHERE id = ?').get(intentId) || null;
}
function attachBotToIntent(intentId, botId) {
  db.prepare("UPDATE intents SET status='bot_created', bot_id=? WHERE id=?").run(botId, intentId);
  const now = new Date().toISOString();
  db.prepare(`INSERT INTO meetings (bot_id, created_at, status) VALUES (?, ?, 'created')
    ON CONFLICT(bot_id) DO UPDATE SET status='created'`).run(botId, now);
}
function markIntentFailed(intentId, error) {
  db.prepare("UPDATE intents SET status='failed', error=? WHERE id=?").run(String(error).slice(0, 500), intentId);
}

// --- idempotencia de webhooks ---
function alreadyProcessed(eventId) {
  if (!eventId) return false;
  return !!db.prepare('SELECT 1 FROM processed_events WHERE event_id=?').get(eventId);
}
function markProcessed(eventId, meta = {}) {
  if (!eventId) return;
  db.prepare('INSERT OR IGNORE INTO processed_events (event_id, event_type, at) VALUES (?, ?, ?)')
    .run(eventId, meta.eventType || null, new Date().toISOString());
}

// --- ciclo de vida / estado ---
function updateBotStatus(botId, status) {
  const now = new Date().toISOString();
  db.prepare(`INSERT INTO meetings (bot_id, created_at, status) VALUES (?, ?, ?)
    ON CONFLICT(bot_id) DO UPDATE SET status=excluded.status`).run(botId, now, status);
}
function getBotRecord(botId) {
  return db.prepare('SELECT * FROM meetings WHERE bot_id=?').get(botId) || null;
}

// --- guardar transcripción / resumen / accionables (ATÓMICO, no pisa lo bueno) ---
// Acepta el mismo objeto que antes: {transcript, summary, actions, recordingId, ...}
function saveTranscript(botId, data) {
  const now = new Date().toISOString();
  const transcript = typeof data.transcript === 'string' ? data.transcript
    : (data.transcript && data.transcript.transcript) || '';
  const summary = typeof data.summary === 'string' ? data.summary : '';
  const actions = Array.isArray(data.actions) ? data.actions : [];

  const tx = db.prepare('BEGIN');
  try {
    db.exec('BEGIN');
    // Asegurar la reunión.
    db.prepare(`INSERT INTO meetings (bot_id, created_at) VALUES (?, ?)
      ON CONFLICT(bot_id) DO NOTHING`).run(botId, now);
    // Nunca pisar un transcript bueno con uno vacío.
    const prev = db.prepare('SELECT transcript, summary FROM meetings WHERE bot_id=?').get(botId) || {};
    const finalTranscript = transcript && transcript.length > 1 ? transcript : (prev.transcript || '');
    // Nunca pisar un resumen bueno con "(no disponible)" o vacío.
    const summaryOk = summary && !/no disponible/i.test(summary) && summary.length > 10;
    const finalSummary = summaryOk ? summary : (prev.summary || summary || '');

    db.prepare(`UPDATE meetings SET transcript=?, summary=?, recording_id=?, status='listo', processed_at=? WHERE bot_id=?`)
      .run(finalTranscript, finalSummary, data.recordingId || null, now, botId);

    // Accionables: solo reemplazar si vienen nuevos (no borrar los que ya hay si llega vacío).
    if (actions.length) {
      db.prepare('DELETE FROM actions WHERE bot_id=?').run(botId);
      const ins = db.prepare('INSERT INTO actions (id, bot_id, text, done, position) VALUES (?, ?, ?, 0, ?)');
      actions.forEach((a, i) => ins.run(a.id || `a${Date.now()}_${i}`, botId, a.text, i));
    }
    db.exec('COMMIT');
  } catch (e) {
    try { db.exec('ROLLBACK'); } catch (_) {}
    throw e;
  }
}

// Marca/desmarca un accionable (checkbox persistente).
function toggleAction(botId, actionId, done) {
  const r = db.prepare('UPDATE actions SET done=?, done_at=? WHERE id=? AND bot_id=?')
    .run(done ? 1 : 0, done ? new Date().toISOString() : null, actionId, botId);
  return r.changes > 0;
}

// --- lectura para el panel ---
function listMeetings() {
  const rows = db.prepare('SELECT bot_id, created_at, processed_at, transcript, summary FROM meetings WHERE transcript IS NOT NULL AND transcript != \'\' ORDER BY COALESCE(processed_at, created_at) DESC').all();
  return rows.map((r) => ({
    botId: r.bot_id,
    at: r.processed_at || r.created_at,
    chars: (r.transcript || '').length,
    summary: r.summary || '',
  }));
}
function getMeetingFull(botId) {
  const m = db.prepare('SELECT * FROM meetings WHERE bot_id=?').get(botId);
  if (!m) return null;
  const actions = db.prepare('SELECT id, text, done, done_at FROM actions WHERE bot_id=? ORDER BY position').all(botId)
    .map((a) => ({ id: a.id, text: a.text, done: !!a.done, doneAt: a.done_at || null }));
  return {
    botId: m.bot_id,
    at: m.processed_at || m.created_at,
    transcript: m.transcript || '',
    summary: m.summary || '',
    actions,
  };
}

// Conteo de accionables por reunión (para el tablero del panel). Solo lectura.
function actionStats() {
  const rows = db.prepare('SELECT bot_id, COUNT(*) AS total, SUM(CASE WHEN done=0 THEN 1 ELSE 0 END) AS pending FROM actions GROUP BY bot_id').all();
  const out = {};
  rows.forEach((r) => { out[r.bot_id] = { total: Number(r.total) || 0, pending: Number(r.pending) || 0 }; });
  return out;
}

module.exports = {
  saveIntent, getIntent, attachBotToIntent, markIntentFailed,
  alreadyProcessed, markProcessed, updateBotStatus, saveTranscript, getBotRecord,
  toggleAction, listMeetings, getMeetingFull, actionStats,
};
