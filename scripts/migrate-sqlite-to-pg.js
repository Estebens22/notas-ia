'use strict';
// Migra data de SQLite (data/reuniones.db) a PostgreSQL. Idempotente.
const fs = require('fs');
const path = require('path');
const { query, init } = require('../src/db');

(async () => {
  await init();
  const sqlitePath = path.join(__dirname, '..', 'data', 'reuniones.db');
  if (!fs.existsSync(sqlitePath)) { console.log('no hay reuniones.db SQLite; nada que migrar'); process.exit(0); }
  const { DatabaseSync } = require('node:sqlite');
  const sdb = new DatabaseSync(sqlitePath);

  const meetings = sdb.prepare('SELECT * FROM meetings').all();
  let n = 0;
  for (const m of meetings) {
    await query(`INSERT INTO meetings (bot_id, created_at, status, recording_id, transcript, summary, processed_at)
      VALUES ($1, COALESCE($2::timestamptz, now()), $3, $4, $5, $6, $7::timestamptz)
      ON CONFLICT (bot_id) DO UPDATE SET transcript=excluded.transcript, summary=excluded.summary, status=excluded.status, processed_at=excluded.processed_at`,
      [m.bot_id, m.created_at, m.status, m.recording_id, m.transcript, m.summary, m.processed_at]);
    const acts = sdb.prepare('SELECT * FROM actions WHERE bot_id=?').all(m.bot_id);
    await query('DELETE FROM actions WHERE bot_id=$1', [m.bot_id]);
    for (const a of acts) {
      await query('INSERT INTO actions (id, bot_id, text, done, position) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO NOTHING',
        [a.id, a.bot_id, a.text, !!a.done, a.position || 0]);
    }
    n++;
    console.log(`  migrada ${m.bot_id}: transcript ${(m.transcript||'').length}, summary ${(m.summary||'').length}, ${acts.length} accionables`);
  }
  console.log(`OK: ${n} reuniones migradas SQLite -> Postgres`);
  process.exit(0);
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
