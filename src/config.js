'use strict';

// Configuración central de la integración Recall.ai.
// Región fija: us-west-2 (US West / Oregon) — workspace Digiworld.
// Todas las credenciales entran por entorno; nada hardcodeado.

require('dotenv').config();
const path = require('path');
const fs = require('fs');

function required(name, { allowMissingInSmoke = false } = {}) {
  const v = process.env[name];
  if (v && String(v).trim() !== '') return v.trim();
  if (allowMissingInSmoke && (process.env.RECALL_SMOKE === '1')) {
    return `__SMOKE_${name}__`;
  }
  throw new Error(
    `Falta la variable de entorno requerida: ${name}. ` +
    `Configúrala en .env (ver .env.example).`
  );
}

const RECALL_REGION = process.env.RECALL_REGION || 'us-west-2';

// La API REST de Recall vive por región: https://<region>.recall.ai/api/v1
const RECALL_API_BASE = `https://${RECALL_REGION}.recall.ai/api/v1`;

const config = {
  region: RECALL_REGION,
  apiBase: RECALL_API_BASE,
  apiVersion: process.env.RECALL_API_VERSION || 'v1.11',
  // Credenciales (requeridas en runtime real; en smoke se sustituyen)
  apiKey: required('RECALL_API_KEY', { allowMissingInSmoke: true }),
  // webhookSecret es dinámico: se lee del entorno vigente en cada acceso
  // (permite que el smoke/tests inyecten su propio secreto tras cargar config).
  get webhookSecret() {
    return required('RECALL_WEBHOOK_VERIFICATION_SECRET', { allowMissingInSmoke: true });
  },
  // URL pública estable del backend (para registrar el webhook en Recall)
  publicBaseUrl: required('PUBLIC_API_BASE_URL', { allowMissingInSmoke: true }),
  port: parseInt(process.env.PORT || '8130', 10),
  // Transcripción Recall nativa por defecto (sin proveedor externo)
  botName: process.env.RECALL_BOT_NAME || 'Notas IA (Digiworld)',
  // Imagen que muestra el bot como cámara en la reunión (brand Digiworld).
  botImagePath: process.env.RECALL_BOT_IMAGE || path.join(__dirname, '..', 'public', 'notetaker.jpg'),
};

// Carga la imagen del bot como base64 (una vez), si existe.
try {
  if (config.botImagePath && fs.existsSync(config.botImagePath)) {
    config.botImageB64 = fs.readFileSync(config.botImagePath).toString('base64');
  }
} catch (_) { /* opcional */ }

module.exports = { config };
