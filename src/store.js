'use strict';

// Persistencia local mínima (JSON en disco) de:
//  - intenciones de agendamiento (ANTES de crear el bot, para reconciliar)
//  - bots creados (id devuelto por Recall)
//  - eventos de webhook procesados (idempotencia: no procesar 2 veces)
//  - transcripciones recibidas
//
// En producción real esto sería una BD + cola; aquí es un store simple
// pero con la MISMA frontera (persistir intención -> crear -> guardar id).

const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.RECALL_DATA_DIR || path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'store.json');

function ensure() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify(_empty(), null, 2));
}

function _empty() {
  return { intents: {}, bots: {}, processedEvents: {}, transcripts: {} };
}

function _read() {
  ensure();
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {
    return _empty();
  }
}

function _write(db) {
  ensure();
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE); // escritura atómica
}

// Guarda la intención de agendar ANTES de llamar a Recall.
function saveIntent(intentId, intent) {
  const db = _read();
  db.intents[intentId] = { ...intent, status: 'pending', createdAt: new Date().toISOString() };
  _write(db);
  return db.intents[intentId];
}

function getIntent(intentId) {
  return _read().intents[intentId] || null;
}

function attachBotToIntent(intentId, botId) {
  const db = _read();
  if (db.intents[intentId]) {
    db.intents[intentId].status = 'bot_created';
    db.intents[intentId].botId = botId;
  }
  db.bots[botId] = { intentId, createdAt: new Date().toISOString(), status: 'created' };
  _write(db);
}

function markIntentFailed(intentId, error) {
  const db = _read();
  if (db.intents[intentId]) {
    db.intents[intentId].status = 'failed';
    db.intents[intentId].error = String(error).slice(0, 500);
  }
  _write(db);
}

// Idempotencia de webhooks: devuelve true si YA se procesó ese evento.
function alreadyProcessed(eventId) {
  if (!eventId) return false;
  return Boolean(_read().processedEvents[eventId]);
}

function markProcessed(eventId, meta = {}) {
  const db = _read();
  db.processedEvents[eventId] = { at: new Date().toISOString(), ...meta };
  _write(db);
}

function updateBotStatus(botId, status) {
  const db = _read();
  if (!db.bots[botId]) db.bots[botId] = { createdAt: new Date().toISOString() };
  db.bots[botId].status = status;
  db.bots[botId].updatedAt = new Date().toISOString();
  _write(db);
}

function saveTranscript(botId, transcript) {
  const db = _read();
  db.transcripts[botId] = { at: new Date().toISOString(), transcript };
  _write(db);
}

function getBotRecord(botId) {
  return _read().bots[botId] || null;
}

// Marca/desmarca un accionable de una reunión (checkbox persistente).
function toggleAction(botId, actionId, done) {
  const db = _read();
  const t = db.transcripts[botId];
  if (!t || !Array.isArray(t.actions)) return false;
  const a = t.actions.find((x) => x.id === actionId);
  if (!a) return false;
  a.done = !!done;
  a.doneAt = done ? new Date().toISOString() : null;
  _write(db);
  return true;
}

module.exports = {
  saveIntent, getIntent, attachBotToIntent, markIntentFailed,
  alreadyProcessed, markProcessed, updateBotStatus, saveTranscript, getBotRecord,
  toggleAction,
  _dbFile: DB_FILE, _read,
};
