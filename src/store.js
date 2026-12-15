'use strict';

// Store sobre PostgreSQL (Hetzner centralizado). Interfaz async.

const { query } = require('./db');

// --- intenciones ---
async function saveIntent(intentId, intent) {
  await query(
    `INSERT INTO intents (id, meeting_url, join_at, status) VALUES ($1,$2,$3,'pending')
     ON CONFLICT (id) DO UPDATE SET meeting_url=$2, join_at=$3, status='pending'`,
    [intentId, intent.meetingUrl || null, intent.joinAt || null]);
  return { id: intentId, ...intent, status: 'pending' };
}
async function getIntent(intentId) {
  const r = await query('SELECT * FROM intents WHERE id=$1', [intentId]);
  return r.rows[0] || null;
}
async function attachBotToIntent(intentId, botId) {
  await query("UPDATE intents SET status='bot_created', bot_id=$1 WHERE id=$2", [botId, intentId]);
  await query(`INSERT INTO meetings (bot_id, status) VALUES ($1,'created')
    ON CONFLICT (bot_id) DO UPDATE SET status='created'`, [botId]);
}
async function markIntentFailed(intentId, error) {
  await query("UPDATE intents SET status='failed', error=$1 WHERE id=$2", [String(error).slice(0, 500), intentId]);
}

// --- idempotencia de webhooks ---
async function alreadyProcessed(eventId) {
  if (!eventId) return false;
  const r = await query('SELECT 1 FROM processed_events WHERE event_id=$1', [eventId]);
  return r.rowCount > 0;
}
async function markProcessed(eventId, meta = {}) {
  if (!eventId) return;
  await query('INSERT INTO processed_events (event_id, event_type) VALUES ($1,$2) ON CONFLICT DO NOTHING',
    [eventId, meta.eventType || null]);
}

// --- ciclo de vida ---
async function updateBotStatus(botId, status) {
  await query(`INSERT INTO meetings (bot_id, status) VALUES ($1,$2)
    ON CONFLICT (bot_id) DO UPDATE SET status=excluded.status`, [botId, status]);
}
async function getBotRecord(botId) {
  const r = await query('SELECT * FROM meetings WHERE bot_id=$1', [botId]);
  return r.rows[0] || null;
}

// --- guardar transcripción / resumen / accionables (ATÓMICO, anti-pisado) ---
async function saveTranscript(botId, data) {
  const { pool } = require('./db');
  const transcript = typeof data.transcript === 'string' ? data.transcript
    : (data.transcript && data.transcript.transcript) || '';
  const summary = typeof data.summary === 'string' ? data.summary : '';
  const actions = Array.isArray(data.actions) ? data.actions : [];

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('INSERT INTO meetings (bot_id) VALUES ($1) ON CONFLICT DO NOTHING', [botId]);
    const prev = (await client.query('SELECT transcript, summary FROM meetings WHERE bot_id=$1', [botId])).rows[0] || {};
    const finalTranscript = transcript && transcript.length > 1 ? transcript : (prev.transcript || '');
    const summaryOk = summary && !/no disponible/i.test(summary) && summary.length > 10;
    const finalSummary = summaryOk ? summary : (prev.summary || summary || '');
    await client.query(
      `UPDATE meetings SET transcript=$1, summary=$2, recording_id=$3, status='listo', processed_at=now() WHERE bot_id=$4`,
      [finalTranscript, finalSummary, data.recordingId || null, botId]);
    if (actions.length) {
      await client.query('DELETE FROM actions WHERE bot_id=$1', [botId]);
      for (let i = 0; i < actions.length; i++) {
        const a = actions[i];
        await client.query('INSERT INTO actions (id, bot_id, text, done, position) VALUES ($1,$2,$3,false,$4)',
          [a.id || `a${Date.now()}_${i}`, botId, a.text, i]);
      }
    }
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

async function toggleAction(botId, actionId, done) {
  const r = await query('UPDATE actions SET done=$1, done_at=$2 WHERE id=$3 AND bot_id=$4',
    [!!done, done ? new Date().toISOString() : null, actionId, botId]);
  return r.rowCount > 0;
}

// --- lectura para el panel ---
async function listMeetings() {
  const r = await query(`SELECT bot_id, created_at, processed_at, transcript, summary
    FROM meetings WHERE transcript IS NOT NULL AND transcript <> '' ORDER BY COALESCE(processed_at, created_at) DESC`);
  return r.rows.map((m) => ({
    botId: m.bot_id,
    at: (m.processed_at || m.created_at) ? new Date(m.processed_at || m.created_at).toISOString() : null,
    chars: (m.transcript || '').length,
    summary: m.summary || '',
  }));
}
async function getMeetingFull(botId) {
  const mr = await query('SELECT * FROM meetings WHERE bot_id=$1', [botId]);
  const m = mr.rows[0];
  if (!m) return null;
  const ar = await query('SELECT id, text, done, done_at FROM actions WHERE bot_id=$1 ORDER BY position', [botId]);
  return {
    botId: m.bot_id,
    at: (m.processed_at || m.created_at) ? new Date(m.processed_at || m.created_at).toISOString() : null,
    transcript: m.transcript || '',
    summary: m.summary || '',
    actions: ar.rows.map((a) => ({ id: a.id, text: a.text, done: !!a.done, doneAt: a.done_at ? new Date(a.done_at).toISOString() : null })),
  };
}

// Conteo de accionables por reunión (para el tablero del panel). Solo lectura.
async function actionStats() {
  const r = await query('SELECT bot_id, COUNT(*) AS total, COUNT(*) FILTER (WHERE NOT done) AS pending FROM actions GROUP BY bot_id');
  const out = {};
  r.rows.forEach((x) => { out[x.bot_id] = { total: Number(x.total) || 0, pending: Number(x.pending) || 0 }; });
  return out;
}

// Intención reciente para el mismo link (evita lanzar dos bots por doble clic). Solo lectura.
async function findRecentIntent(meetingUrl, joinAt) {
  const r = await query(`SELECT id, bot_id FROM intents
    WHERE meeting_url=$1 AND bot_id IS NOT NULL AND status <> 'failed'
      AND created_at > now() - interval '3 minutes' AND COALESCE(join_at, '') = COALESCE($2::text, '')
    ORDER BY created_at DESC LIMIT 1`, [meetingUrl, joinAt || null]);
  return r.rows[0] || null;
}

// Bots recientes para «En curso» en el panel (uniéndose, grabando, procesando o programados). Solo lectura.
async function listLiveBots() {
  const b = await query(`SELECT m.bot_id, m.status, m.created_at, m.processed_at,
      (m.transcript IS NOT NULL AND m.transcript <> '') AS has_transcript, i.meeting_url, i.join_at
    FROM meetings m
    LEFT JOIN LATERAL (SELECT meeting_url, join_at FROM intents WHERE bot_id = m.bot_id ORDER BY created_at DESC LIMIT 1) i ON true
    WHERE m.created_at > now() - interval '8 hours'
       OR (CASE WHEN i.join_at ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}' THEN i.join_at::timestamptz END) > now() - interval '6 hours'
    ORDER BY m.created_at DESC LIMIT 20`);
  const f = await query(`SELECT meeting_url, join_at, created_at, error FROM intents
    WHERE status = 'failed' AND bot_id IS NULL AND created_at > now() - interval '1 hour'
    ORDER BY created_at DESC LIMIT 5`);
  return { bots: b.rows, failed: f.rows };
}

module.exports = {
  saveIntent, getIntent, attachBotToIntent, markIntentFailed,
  alreadyProcessed, markProcessed, updateBotStatus, saveTranscript, getBotRecord,
  toggleAction, listMeetings, getMeetingFull, actionStats, findRecentIntent, listLiveBots,
};
