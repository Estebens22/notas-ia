'use strict';
// Migra data/store.json (viejo) a SQLite (data/reuniones.db). Idempotente.
const fs = require('fs');
const path = require('path');
const { db } = require('../src/db');

const JSON_FILE = path.join(__dirname, '..', 'data', 'store.json');
if (!fs.existsSync(JSON_FILE)) { console.log('no hay store.json que migrar'); process.exit(0); }

const data = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'));
const trans = data.transcripts || {};
let n = 0;

function unnest(t) {
  // desanidar transcript.transcript.transcript...
  let cur = t;
  while (cur && typeof cur === 'object' && 'transcript' in cur) cur = cur.transcript;
  return typeof cur === 'string' ? cur : '';
}

for (const [botId, node] of Object.entries(trans)) {
  const at = node.at || node.processedAt || new Date().toISOString();
  const inner = (node.transcript && typeof node.transcript === 'object') ? node.transcript : node;
  const transcript = unnest(node.transcript != null ? node.transcript : node);
  const summary = typeof inner.summary === 'string' ? inner.summary : (typeof node.summary === 'string' ? node.summary : '');
  const actions = Array.isArray(inner.actions) ? inner.actions : (Array.isArray(node.actions) ? node.actions : []);

  db.prepare(`INSERT INTO meetings (bot_id, created_at, status, transcript, summary, processed_at)
    VALUES (?, ?, 'listo', ?, ?, ?)
    ON CONFLICT(bot_id) DO UPDATE SET transcript=excluded.transcript, summary=excluded.summary, processed_at=excluded.processed_at`)
    .run(botId, at, transcript, summary, at);
  db.prepare('DELETE FROM actions WHERE bot_id=?').run(botId);
  const ins = db.prepare('INSERT INTO actions (id, bot_id, text, done, position) VALUES (?, ?, ?, ?, ?)');
  actions.forEach((a, i) => ins.run(a.id || `a${Date.now()}_${i}`, botId, a.text, a.done ? 1 : 0, i));
  n++;
  console.log(`  migrada ${botId}: transcript ${transcript.length} chars, summary ${summary.length}, ${actions.length} accionables`);
}
console.log(`OK: ${n} reuniones migradas a SQLite`);
