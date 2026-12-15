'use strict';

// Base de datos SQLite (node:sqlite nativo, Node 22+). Transaccional, embebida.
// Reemplaza el JSON frágil: sin race conditions, sin anidamientos, atómico.

const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = process.env.RECALL_DATA_DIR || path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_FILE = path.join(DATA_DIR, 'reuniones.db');

const db = new DatabaseSync(DB_FILE);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

// Esquema.
db.exec(`
CREATE TABLE IF NOT EXISTS meetings (
  bot_id        TEXT PRIMARY KEY,
  created_at    TEXT NOT NULL,
  status        TEXT,
  recording_id  TEXT,
  transcript    TEXT,
  summary       TEXT,
  video_path    TEXT,
  audio_path    TEXT,
  processed_at  TEXT
);
CREATE TABLE IF NOT EXISTS actions (
  id        TEXT PRIMARY KEY,
  bot_id    TEXT NOT NULL REFERENCES meetings(bot_id) ON DELETE CASCADE,
  text      TEXT NOT NULL,
  done      INTEGER NOT NULL DEFAULT 0,
  done_at   TEXT,
  position  INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS intents (
  id          TEXT PRIMARY KEY,
  bot_id      TEXT,
  meeting_url TEXT,
  join_at     TEXT,
  status      TEXT,
  error       TEXT,
  created_at  TEXT
);
CREATE TABLE IF NOT EXISTS processed_events (
  event_id   TEXT PRIMARY KEY,
  event_type TEXT,
  at         TEXT
);
CREATE INDEX IF NOT EXISTS idx_actions_bot ON actions(bot_id);
CREATE INDEX IF NOT EXISTS idx_meetings_created ON meetings(created_at);
`);

module.exports = { db, DB_FILE };
