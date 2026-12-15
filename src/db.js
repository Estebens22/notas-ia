'use strict';

// Base de datos: PostgreSQL centralizado en Hetzner (pg-callpos, red privada 10.0.0.3).
// BD dedicada: reuniones_digiworld. NO dispersar en SQLite ni archivos.

const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.PGHOST || '10.0.0.3', // red privada Hetzner
  port: parseInt(process.env.PGPORT || '5432', 10),
  user: process.env.PGUSER || 'reuniones',
  password: process.env.PGPASSWORD || '',
  database: process.env.PGDATABASE || 'reuniones_digiworld',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on('error', (err) => console.error('[pg] pool error:', err.message));

// Esquema (idempotente).
const SCHEMA = `
CREATE TABLE IF NOT EXISTS meetings (
  bot_id        TEXT PRIMARY KEY,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  status        TEXT,
  recording_id  TEXT,
  transcript    TEXT,
  summary       TEXT,
  video_path    TEXT,
  audio_path    TEXT,
  processed_at  TIMESTAMPTZ
);
CREATE TABLE IF NOT EXISTS actions (
  id        TEXT PRIMARY KEY,
  bot_id    TEXT NOT NULL REFERENCES meetings(bot_id) ON DELETE CASCADE,
  text      TEXT NOT NULL,
  done      BOOLEAN NOT NULL DEFAULT false,
  done_at   TIMESTAMPTZ,
  position  INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS intents (
  id          TEXT PRIMARY KEY,
  bot_id      TEXT,
  meeting_url TEXT,
  join_at     TEXT,
  status      TEXT,
  error       TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS processed_events (
  event_id   TEXT PRIMARY KEY,
  event_type TEXT,
  at         TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS users (
  email       TEXT PRIMARY KEY,
  name        TEXT,
  password    TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS resets (
  token       TEXT PRIMARY KEY,
  email       TEXT NOT NULL,
  expires_at  BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_actions_bot ON actions(bot_id);
CREATE INDEX IF NOT EXISTS idx_meetings_created ON meetings(created_at);
`;

let ready = null;
function init() {
  if (!ready) ready = pool.query(SCHEMA).then(() => true).catch((e) => { console.error('[pg] schema init:', e.message); ready = null; throw e; }); // si falla, reintenta en la próxima consulta
  return ready;
}

async function query(text, params) {
  await init();
  return pool.query(text, params);
}

module.exports = { pool, query, init };
