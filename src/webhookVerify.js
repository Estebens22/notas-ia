'use strict';

// Verificación de firma de webhooks de Recall.ai.
// Recall usa el esquema de firma estilo Svix: cabeceras
//   svix-id, svix-timestamp, svix-signature
// La firma es HMAC-SHA256 sobre `${svix_id}.${svix_timestamp}.${rawBody}`,
// con el secreto en base64 tras el prefijo "whsec_".
// Se verifica SIEMPRE con el cuerpo crudo (raw) exactamente como llegó.

const crypto = require('crypto');

function timingSafeEqual(a, b) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

// Tolerancia de reloj: 5 minutos (evita replays viejos).
const TOLERANCE_SECONDS = 5 * 60;

function verifyWebhook({ rawBody, headers, secret }) {
  if (!secret) throw new Error('Falta el secreto de verificación del webhook.');

  const svixId = headers['svix-id'] || headers['webhook-id'];
  const svixTimestamp = headers['svix-timestamp'] || headers['webhook-timestamp'];
  const svixSignature = headers['svix-signature'] || headers['webhook-signature'];

  if (!svixId || !svixTimestamp || !svixSignature) {
    return { ok: false, reason: 'missing_signature_headers' };
  }

  // Anti-replay por timestamp.
  const now = Math.floor(Date.now() / 1000);
  const ts = parseInt(svixTimestamp, 10);
  if (!Number.isFinite(ts) || Math.abs(now - ts) > TOLERANCE_SECONDS) {
    return { ok: false, reason: 'timestamp_out_of_tolerance' };
  }

  // El secreto viene como "whsec_<base64>"; usar la parte base64 como clave.
  const secretKey = secret.startsWith('whsec_') ? secret.slice('whsec_'.length) : secret;
  const key = Buffer.from(secretKey, 'base64');

  const signedContent = `${svixId}.${svixTimestamp}.${rawBody}`;
  const expected = crypto.createHmac('sha256', key).update(signedContent).digest('base64');

  // svix-signature puede traer varias firmas separadas por espacio: "v1,<b64> v1,<b64>"
  const passed = svixSignature.split(' ').some((part) => {
    const sig = part.includes(',') ? part.split(',')[1] : part;
    try { return timingSafeEqual(sig, expected); } catch { return false; }
  });

  return passed ? { ok: true } : { ok: false, reason: 'signature_mismatch' };
}

module.exports = { verifyWebhook };
