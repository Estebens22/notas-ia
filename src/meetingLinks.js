'use strict';

// Links de reunión que acepta el notetaker (Recall.ai): Google Meet, Zoom, Teams, Webex y GoTo.
// Acepta el link solo o pegado dentro del texto de la invitación.

const PLATFORMS = [
  [/(^|\.)meet\.google\.com$/, 'Google Meet'],
  [/(^|\.)zoom(gov)?\.(us|com)$/, 'Zoom'],
  [/(^|\.)teams\.(microsoft|live)\.com$/, 'Microsoft Teams'],
  [/(^|\.)webex\.com$/, 'Webex'],
  [/(^|\.)(goto|gotomeeting|gotomeet)\.(com|me)$/, 'GoTo Meeting'],
];

function platformOf(hostname) {
  const h = String(hostname || '').toLowerCase();
  const p = PLATFORMS.find(([re]) => re.test(h));
  return p ? p[1] : '';
}

// Devuelve { url, platform } o null si no es un link de reunión válido.
function normalizeMeetingUrl(raw) {
  let s = String(raw || '').trim();
  if (!s || s.length > 2000) return null;
  const found = s.match(/https?:\/\/[^\s<>"'`]+/i);
  if (found) s = found[0];
  else {
    const bare = s.match(/(?:^|\s)((?:[a-z0-9-]+\.)*(?:meet\.google\.com|zoom\.us|zoomgov\.com|teams\.microsoft\.com|teams\.live\.com|webex\.com|goto\.com|gotomeeting\.com|gotomeet\.me)\/[^\s<>"'`]+)/i);
    if (!bare) return null;
    s = 'https://' + bare[1];
  }
  s = s.replace(/[)\].,;:!?»”’]+$/, '');
  let u;
  try { u = new URL(s); } catch { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  u.protocol = 'https:';
  const platform = platformOf(u.hostname);
  if (!platform) return null;
  if (!u.pathname || u.pathname === '/') return null;
  u.hash = '';
  return { url: u.toString(), platform };
}

module.exports = { normalizeMeetingUrl, platformOf };
