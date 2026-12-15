'use strict';

// Vistas HTML del panel "Reuniones Digiworld" con la identidad de marca:
//  - Violeta (#7C5CFC la IA) + Mandarina (#FF7A3C las personas)
//  - Fondo crema (#FBF7F0), texto gris oscuro (#1E1B2E)
//  - Tipografía Plus Jakarta Sans
//  - Tagline "Tú + IA", voz cálida

const BRAND = {
  violeta: '#6D4AFF',
  violetaSoft: '#EDE8FF',
  mandarina: '#FF7A3C',
  crema: '#FBF7F0',
  tinta: '#1E1B2E',
  gris: '#6B6880',
  card: '#FFFFFF',
};

function layout(title, bodyInner, { auth = false, user = null } = {}) {
  return `<!doctype html><html lang="es"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · Reuniones Digiworld</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
:root{--violeta:${BRAND.violeta};--mandarina:${BRAND.mandarina};--crema:${BRAND.crema};--tinta:${BRAND.tinta};--gris:${BRAND.gris};--vsoft:${BRAND.violetaSoft};--card:${BRAND.card}}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:var(--crema);color:var(--tinta);line-height:1.55;-webkit-font-smoothing:antialiased}
a{color:var(--violeta);text-decoration:none}
.wrap{max-width:960px;margin:0 auto;padding:1.5rem}
.topbar{display:flex;align-items:center;justify-content:space-between;padding:1rem 1.5rem;max-width:960px;margin:0 auto}
.logo{display:flex;align-items:center;gap:.5rem;font-weight:800;font-size:1.25rem;color:var(--tinta)}
.logo .dot{width:28px;height:28px;border-radius:50%;background:var(--violeta);display:inline-flex;align-items:center;justify-content:center;color:#fff;font-size:1rem}
.tag{color:var(--gris);font-size:.8rem;font-weight:600}
.btn{background:var(--violeta);color:#fff;border:0;border-radius:12px;padding:.8rem 1.2rem;font-size:1rem;font-weight:700;font-family:inherit;cursor:pointer;width:100%;transition:transform .08s}
.btn:active{transform:translateY(1px)}
.btn.mand{background:var(--mandarina)}
.card{background:var(--card);border-radius:18px;padding:1.6rem;box-shadow:0 2px 20px rgba(109,74,255,.07);border:1px solid #efe9f7}
.auth-card{max-width:400px;margin:3rem auto}
label{display:block;font-weight:600;font-size:.85rem;margin:.9rem 0 .3rem;color:var(--tinta)}
input{width:100%;padding:.8rem;border:1.5px solid #e6e1f0;border-radius:12px;font-size:1rem;font-family:inherit;background:#fdfcff}
input:focus{outline:none;border-color:var(--violeta)}
.muted{color:var(--gris);font-size:.88rem}
.err{background:#fff0ec;color:#c0392b;padding:.7rem 1rem;border-radius:10px;font-size:.9rem;margin:.6rem 0}
.ok{background:#eafaf0;color:#1e7e45;padding:.7rem 1rem;border-radius:10px;font-size:.9rem;margin:.6rem 0}
.meeting{display:block;background:var(--card);border-radius:16px;padding:1.2rem 1.4rem;margin:.7rem 0;border:1px solid #efe9f7;transition:transform .1s,box-shadow .1s}
.meeting:hover{transform:translateY(-1px);box-shadow:0 4px 24px rgba(109,74,255,.1)}
.meeting h3{font-size:1.05rem;color:var(--tinta)}
.meeting .meta{color:var(--gris);font-size:.82rem;margin-top:.2rem}
.pill{display:inline-block;background:var(--vsoft);color:var(--violeta);font-size:.72rem;font-weight:700;padding:.2rem .6rem;border-radius:20px;margin-right:.4rem}
.summary{white-space:pre-wrap;background:var(--vsoft);border-radius:14px;padding:1.2rem;margin:1rem 0;font-size:.95rem}
.transcript{white-space:pre-wrap;background:#faf8ff;border:1px solid #efe9f7;border-radius:14px;padding:1.2rem;font-size:.9rem;max-height:460px;overflow:auto;color:#44415c}
h1{font-size:1.5rem;margin-bottom:.3rem}
h2{font-size:1.1rem;margin:1.4rem 0 .5rem}
video{width:100%;border-radius:14px;margin:.6rem 0}
.foot{text-align:center;color:var(--gris);font-size:.78rem;padding:2rem 0}
.empty{text-align:center;padding:3rem 1rem;color:var(--gris)}
</style></head><body>
<div class="topbar">
  <div class="logo"><span class="dot">◖</span> digiworld <span class="tag">· Reuniones</span></div>
  ${auth ? `<div class="muted">${user ? user.name : ''} · <a href="/panel/logout">salir</a></div>` : `<span class="tag">Tú + IA</span>`}
</div>
${bodyInner}
<div class="foot">digiworld · Reuniones con IA — Tú + IA 👊</div>
</body></html>`;
}

function login(err) {
  return layout('Ingresar', `<div class="wrap"><div class="card auth-card">
<h1>Ingresar</h1><p class="muted">Panel de reuniones de Digiworld.</p>
${err ? `<div class="err">${err}</div>` : ''}
<form method="post" action="/panel/login">
<label>Correo</label><input type="email" name="email" required autofocus>
<label>Contraseña</label><input type="password" name="password" required>
<div style="height:1.2rem"></div>
<button class="btn" type="submit">Entrar</button>
</form>
<p class="muted" style="margin-top:1rem;text-align:center"><a href="/panel/forgot">¿Olvidaste tu contraseña?</a></p>
</div></div>`);
}

function forgot(err, ok) {
  return layout('Recuperar contraseña', `<div class="wrap"><div class="card auth-card">
<h1>Recuperar contraseña</h1><p class="muted">Te enviamos un enlace a tu correo.</p>
${err ? `<div class="err">${err}</div>` : ''}${ok ? `<div class="ok">${ok}</div>` : ''}
<form method="post" action="/panel/forgot">
<label>Correo</label><input type="email" name="email" required autofocus>
<div style="height:1.2rem"></div>
<button class="btn mand" type="submit">Enviar enlace</button>
</form>
<p class="muted" style="margin-top:1rem;text-align:center"><a href="/panel/login">Volver a ingresar</a></p>
</div></div>`);
}

function reset(token, err) {
  return layout('Nueva contraseña', `<div class="wrap"><div class="card auth-card">
<h1>Nueva contraseña</h1>
${err ? `<div class="err">${err}</div>` : ''}
<form method="post" action="/panel/reset">
<input type="hidden" name="token" value="${token}">
<label>Nueva contraseña</label><input type="password" name="password" required minlength="6" autofocus>
<div style="height:1.2rem"></div>
<button class="btn" type="submit">Guardar</button>
</form></div></div>`);
}
function resetDone() {
  return layout('Listo', `<div class="wrap"><div class="card auth-card">
<h1>✅ Contraseña actualizada</h1><p class="muted">Ya puedes ingresar con tu nueva contraseña.</p>
<div style="height:1.2rem"></div><a class="btn" style="display:block;text-align:center" href="/panel/login">Ir a ingresar</a>
</div></div>`);
}

function esc(s) { return String(s || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }

function dashboard(user, meetings) {
  const items = meetings.length ? meetings.map((m) => `
<a class="meeting" href="/panel/r/${m.botId}">
  <h3>Reunión ${m.at ? new Date(m.at).toLocaleString('es-CO') : ''}</h3>
  <div class="meta"><span class="pill">${m.chars} chars</span>${m.hasVideo ? '<span class="pill">🎥 video</span>' : ''}${m.summary ? '<span class="pill">📋 resumen</span>' : ''}</div>
</a>`).join('') : `<div class="empty">Aún no hay reuniones procesadas.<br>Cuando el bot grabe una reunión, aparecerá aquí.</div>`;
  return layout('Mis reuniones', `<div class="wrap">
<h1>Mis reuniones</h1><p class="muted">Grabaciones, transcripciones y resúmenes con IA.</p>
<div style="height:1rem"></div>${items}
</div>`, { auth: true, user });
}

function meetingDetail(user, m) {
  return layout('Reunión', `<div class="wrap">
<p class="muted"><a href="/panel">← Mis reuniones</a></p>
<h1>Reunión ${m.at ? new Date(m.at).toLocaleString('es-CO') : ''}</h1>
${m.hasVideo ? `<video controls src="/panel/media/${m.botId}/video.mp4"></video>` : ''}
${m.summary ? `<h2>📋 Resumen e insights</h2><div class="summary">${esc(m.summary)}</div>` : '<p class="muted">Resumen aún no disponible.</p>'}
<h2>🎙️ Transcripción</h2>
<div class="transcript">${esc(m.transcript) || '(sin transcripción)'}</div>
</div>`, { auth: true, user });
}

function notFound(user) {
  return layout('No encontrada', `<div class="wrap"><div class="empty">Reunión no encontrada.<br><a href="/panel">Volver</a></div></div>`, { auth: true, user });
}

module.exports = { login, forgot, reset, resetDone, dashboard, meetingDetail, notFound };
