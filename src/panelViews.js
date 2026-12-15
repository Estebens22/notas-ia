'use strict';

// Vistas HTML del panel "Reuniones Digiworld" — identidad de marca pulida.
//  Violeta IA #6D4AFF · Mandarina personas #FF7A3C · crema #FBF7F0
//  Plus Jakarta Sans · mascota Digi · tagline "Tú + IA" · tono cálido.

// Logo oficial de Digiworld (isotipo naranja de digiworld.com.co).
const LOGO = `<img src="/panel/logo.png" alt="Digiworld" width="34" height="34" style="display:block">`;
// Alias para compatibilidad con el resto de las vistas.
const DIGI = LOGO;

function layout(title, bodyInner, { auth = false, user = null, bare = false } = {}) {
  return `<!doctype html><html lang="es"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#6D4AFF">
<title>${title} · Reuniones Digiworld</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
:root{
 --violeta:#6D4AFF;--violeta-2:#8B6BFF;--mandarina:#FF7A3C;--mandarina-2:#FF9A5C;
 --crema:#FBF7F0;--tinta:#1E1B2E;--gris:#6B6880;--vsoft:#EFEAFF;--msoft:#FFF0E8;
 --card:#FFFFFF;--line:#EEE8F7;--shadow:0 6px 30px rgba(109,74,255,.09);
}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%}
body{font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:
 radial-gradient(1200px 500px at 110% -10%,var(--vsoft),transparent 60%),
 radial-gradient(900px 400px at -10% 0%,var(--msoft),transparent 55%),var(--crema);
 background-attachment:fixed;color:var(--tinta);line-height:1.55;-webkit-font-smoothing:antialiased;min-height:100vh}
a{color:var(--violeta);text-decoration:none}
.wrap{max-width:920px;margin:0 auto;padding:1.2rem 1.2rem 3rem}
.topbar{display:flex;align-items:center;justify-content:space-between;gap:1rem;max-width:920px;margin:0 auto;padding:1.1rem 1.2rem}
.logo{display:flex;align-items:center;gap:.5rem;font-weight:800;font-size:1.25rem;letter-spacing:-.02em}
.logo img{border-radius:8px}
.logo b{color:var(--tinta)}
.logo .sub{color:var(--gris);font-size:.82rem;font-weight:600}
.who{color:var(--gris);font-size:.85rem;display:flex;align-items:center;gap:.5rem}
.who a{font-weight:600}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;background:linear-gradient(135deg,var(--violeta),var(--violeta-2));color:#fff;border:0;border-radius:14px;padding:.9rem 1.2rem;font-size:1rem;font-weight:700;font-family:inherit;cursor:pointer;width:100%;box-shadow:0 8px 20px rgba(109,74,255,.25);transition:transform .08s,box-shadow .15s}
.btn:hover{box-shadow:0 10px 26px rgba(109,74,255,.32)}
.btn:active{transform:translateY(1px)}
.btn.mand{background:linear-gradient(135deg,var(--mandarina),var(--mandarina-2));box-shadow:0 8px 20px rgba(255,122,60,.28)}
.btn.ghost{background:#fff;color:var(--violeta);border:1.5px solid var(--line);box-shadow:none}
.card{background:var(--card);border-radius:22px;padding:1.8rem;box-shadow:var(--shadow);border:1px solid var(--line)}
.auth-card{max-width:410px;margin:2.5rem auto}
.auth-head{text-align:center;margin-bottom:1.3rem}
.auth-head .digi{display:inline-flex;background:var(--msoft);border-radius:18px;padding:.8rem;margin-bottom:.7rem}
.auth-head .digi img{width:44px;height:44px}
label{display:block;font-weight:600;font-size:.82rem;margin:.95rem 0 .35rem;color:var(--tinta)}
input{width:100%;padding:.9rem 1rem;border:1.6px solid var(--line);border-radius:14px;font-size:1rem;font-family:inherit;background:#fdfcff;transition:border-color .15s,box-shadow .15s}
input:focus{outline:none;border-color:var(--violeta);box-shadow:0 0 0 4px rgba(109,74,255,.12)}
.muted{color:var(--gris);font-size:.9rem}
.center{text-align:center}
.err{background:#fff0ec;color:#c0392b;padding:.75rem 1rem;border-radius:12px;font-size:.9rem;margin:.5rem 0;border:1px solid #ffdcd2}
.ok{background:#eafaf0;color:#1e7e45;padding:.75rem 1rem;border-radius:12px;font-size:.9rem;margin:.5rem 0;border:1px solid #cdeedd}
h1{font-size:1.55rem;letter-spacing:-.02em;margin-bottom:.25rem}
h2{font-size:1.08rem;margin:1.6rem 0 .6rem;display:flex;align-items:center;gap:.5rem}
.sub-h{color:var(--gris);font-size:.95rem;margin-bottom:1.2rem}
.meeting{display:flex;align-items:center;gap:1rem;background:var(--card);border-radius:18px;padding:1.1rem 1.3rem;margin:.75rem 0;border:1px solid var(--line);box-shadow:0 2px 14px rgba(109,74,255,.05);transition:transform .12s,box-shadow .12s}
.meeting:hover{transform:translateY(-2px);box-shadow:0 10px 30px rgba(109,74,255,.13)}
.meeting .ic{flex:0 0 auto;width:46px;height:46px;border-radius:14px;background:linear-gradient(135deg,var(--vsoft),#fff);display:flex;align-items:center;justify-content:center;font-size:1.3rem}
.meeting .body{flex:1;min-width:0}
.meeting h3{font-size:1.02rem;letter-spacing:-.01em}
.meeting .meta{margin-top:.35rem;display:flex;gap:.4rem;flex-wrap:wrap}
.meeting .arrow{color:var(--gris);font-size:1.3rem;flex:0 0 auto}
.pill{display:inline-flex;align-items:center;gap:.25rem;background:var(--vsoft);color:var(--violeta);font-size:.72rem;font-weight:700;padding:.25rem .6rem;border-radius:20px}
.pill.m{background:var(--msoft);color:#d85a1e}
.summary{white-space:pre-wrap;background:linear-gradient(180deg,var(--vsoft),#fff);border:1px solid var(--line);border-radius:16px;padding:1.3rem;margin:.6rem 0;font-size:.96rem}
.summary strong,.summary b{color:var(--violeta)}
.transcript{white-space:pre-wrap;background:#fbfaff;border:1px solid var(--line);border-radius:16px;padding:1.3rem;font-size:.9rem;max-height:480px;overflow:auto;color:#44415c;line-height:1.7}
video{width:100%;border-radius:16px;margin:.5rem 0;background:#000;box-shadow:var(--shadow)}
.back{display:inline-flex;align-items:center;gap:.35rem;color:var(--gris);font-weight:600;font-size:.9rem;margin-bottom:.9rem}
.empty{text-align:center;padding:3.2rem 1.2rem}
.empty .digi{background:var(--msoft);border-radius:20px;padding:1rem;display:inline-flex;margin-bottom:1rem}
.empty .digi img{width:40px;height:40px}
/* Accionables con checkbox */
.actions{list-style:none;margin:.4rem 0}
.action{display:flex;align-items:flex-start;gap:.7rem;background:#fff;border:1px solid var(--line);border-radius:14px;padding:.9rem 1rem;margin:.5rem 0;cursor:pointer;transition:background .12s,border-color .12s}
.action:hover{border-color:var(--violeta)}
.action.done{background:#f3f6f3;border-color:#d7ead9}
.action.done .atext{text-decoration:line-through;color:var(--gris)}
.action .box{flex:0 0 auto;width:24px;height:24px;border-radius:7px;border:2px solid var(--violeta);display:flex;align-items:center;justify-content:center;font-size:.9rem;color:#fff;transition:background .12s;margin-top:1px}
.action.done .box{background:#2bb673;border-color:#2bb673}
.atext{flex:1;font-size:.95rem;line-height:1.5}
/* Transcripción con hablantes */
.turn{margin:.8rem 0}
.spk{font-weight:700;color:var(--violeta);font-size:.85rem;display:block;margin-bottom:.1rem}
.spk.b{color:var(--mandarina)}
/* Responsive */
@media(max-width:560px){
 .wrap{padding:1rem .9rem 2.5rem}.topbar{padding:.9rem}.card{padding:1.3rem;border-radius:18px}
 h1{font-size:1.35rem}.logo{font-size:1.1rem}.meeting{padding:1rem}
 .summary,.transcript{padding:1.1rem}
}
.empty h3{font-size:1.15rem;margin-bottom:.4rem}
.foot{text-align:center;color:var(--gris);font-size:.78rem;padding:2rem 0 .5rem}
.foot b{color:var(--violeta)}
.novid{background:#f4f1fb;border:1px dashed var(--line);border-radius:16px;padding:1.4rem;text-align:center;color:var(--gris);font-size:.92rem}
</style></head><body>
${bare ? '' : `<div class="topbar">
  <div class="logo">${DIGI}<b>digiworld</b> <span class="sub">· Reuniones</span></div>
  ${auth ? `<div class="who">${user ? user.name : ''} · <a href="/panel/logout">salir</a></div>` : `<span class="sub" style="color:var(--gris);font-weight:700">Tú + IA</span>`}
</div>`}
${bodyInner}
<div class="foot">Hecho con <b>digiworld</b> · Tú + IA 👊</div>
</body></html>`;
}

function esc(s){return String(s||'').replace(/[&<>]/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));}
// Convierte **negrita** y viñetas simples del resumen a HTML ligero.
function richSummary(s){
  let h = esc(s);
  h = h.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
  return h;
}

function authShell(title, inner){
  return layout(title, `<div class="wrap"><div class="card auth-card">
  <div class="auth-head"><span class="digi">${DIGI}</span><h1>${title}</h1></div>
  ${inner}</div></div>`);
}

function login(err){
  return authShell('Ingresar', `
  <p class="muted center" style="margin-top:-.6rem">Tus reuniones, transcripciones y resúmenes con IA.</p>
  ${err?`<div class="err">${err}</div>`:''}
  <form method="post" action="/panel/login">
   <label>Correo</label><input type="email" name="email" required autofocus autocomplete="username">
   <label>Contraseña</label><input type="password" name="password" required autocomplete="current-password">
   <div style="height:1.3rem"></div>
   <button class="btn" type="submit">Entrar</button>
  </form>
  <p class="muted center" style="margin-top:1.1rem"><a href="/panel/forgot">¿Olvidaste tu contraseña?</a></p>`);
}

function forgot(err,ok){
  return authShell('Recuperar contraseña', `
  <p class="muted center" style="margin-top:-.6rem">Te enviamos un enlace a tu correo.</p>
  ${err?`<div class="err">${err}</div>`:''}${ok?`<div class="ok">${ok}</div>`:''}
  <form method="post" action="/panel/forgot">
   <label>Correo</label><input type="email" name="email" required autofocus>
   <div style="height:1.3rem"></div>
   <button class="btn mand" type="submit">Enviar enlace</button>
  </form>
  <p class="muted center" style="margin-top:1.1rem"><a href="/panel/login">← Volver a ingresar</a></p>`);
}

function reset(token,err){
  return authShell('Nueva contraseña', `
  ${err?`<div class="err">${err}</div>`:''}
  <form method="post" action="/panel/reset">
   <input type="hidden" name="token" value="${esc(token)}">
   <label>Nueva contraseña</label><input type="password" name="password" required minlength="6" autofocus autocomplete="new-password">
   <div style="height:1.3rem"></div>
   <button class="btn" type="submit">Guardar contraseña</button>
  </form>`);
}
function resetDone(){
  return authShell('¡Listo!', `
  <div class="ok center">✅ Contraseña actualizada.</div>
  <div style="height:1rem"></div>
  <a class="btn" href="/panel/login">Ir a ingresar</a>`);
}

function dashboard(user, meetings){
  const items = meetings.length ? meetings.map((m)=>`
   <a class="meeting" href="/panel/r/${m.botId}">
    <div class="ic">🎙️</div>
    <div class="body">
     <h3>${m.at?new Date(m.at).toLocaleString('es-CO',{dateStyle:'medium',timeStyle:'short'}):'Reunión'}</h3>
     <div class="meta">
      ${m.hasVideo?'<span class="pill m">🎥 video</span>':''}
      ${m.summary?'<span class="pill">📋 resumen</span>':''}
      <span class="pill">📝 ${Math.round((m.chars||0)/6)} palabras aprox</span>
     </div>
    </div>
    <div class="arrow">›</div>
   </a>`).join('') : `
   <div class="card empty">
    <span class="digi">${DIGI}</span>
    <h3>Aún no hay reuniones</h3>
    <p class="muted">Cuando el bot "Notas IA" grabe una reunión, la vas a ver aquí con su video, transcripción y resumen.</p>
   </div>`;
  return layout('Mis reuniones', `<div class="wrap">
   <h1>Hola, ${esc((user&&user.name)||'')} 👋</h1>
   <p class="sub-h">Estas son tus reuniones capturadas. Toca una para ver el video, la transcripción y el resumen con IA.</p>
   ${items}
  </div>`, {auth:true,user});
}

// Renderiza la transcripción detectando líneas "Hablante:" para resaltarlas.
function renderTranscript(text){
  if(!text) return '(sin transcripción)';
  const lines = esc(text).split('\n');
  let html = '', idx = 0, speakers = {};
  for(const ln of lines){
    const m = ln.match(/^([A-ZÁÉÍÓÚÑ][\wáéíóúñ. ]{1,40}):$/);
    if(m){ const name=m[1]; if(!(name in speakers)){speakers[name]=idx++;} const cls=speakers[name]%2?'b':''; html+=`<div class="turn"><span class="spk ${cls}">${name}</span>`; }
    else if(ln.trim()){ html+=`${ln} `; }
  }
  return html || esc(text);
}

function actionsBlock(m){
  if(!m.actions || !m.actions.length) return '';
  const items = m.actions.map((a)=>`
   <li class="action ${a.done?'done':''}" data-id="${a.id}" onclick="toggleAction(this)">
    <span class="box">${a.done?'✓':''}</span><span class="atext">${esc(a.text)}</span>
   </li>`).join('');
  return `<h2>✅ Accionables</h2><p class="muted" style="margin:-.3rem 0 .5rem">Marca cada acción cuando la ejecutes. Se guarda automáticamente.</p>
   <ul class="actions">${items}</ul>`;
}

function meetingDetail(user, m){
  const script = `<script>
  async function toggleAction(el){
    const done = !el.classList.contains('done');
    el.classList.toggle('done', done);
    el.querySelector('.box').textContent = done ? '✓' : '';
    try{ await fetch('/panel/api/action',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({botId:'${m.botId}',actionId:el.dataset.id,done})}); }
    catch(e){ el.classList.toggle('done', !done); el.querySelector('.box').textContent = !done?'✓':''; }
  }
  </script>`;
  return layout('Reunión', `<div class="wrap">
   <a class="back" href="/panel">← Mis reuniones</a>
   <h1>${m.at?new Date(m.at).toLocaleString('es-CO',{dateStyle:'full',timeStyle:'short'}):'Reunión'}</h1>
   <p class="sub-h">Grabación, transcripción, resumen y accionables.</p>
   ${m.hasVideo
     ? `<video controls preload="metadata" playsinline src="/panel/media/${m.botId}/video.mp4"></video>`
     : `<div class="novid">El video de esta reunión aún no está disponible.</div>`}
   ${m.summary
     ? `<h2>📋 Resumen e insights</h2><div class="summary">${richSummary(m.summary)}</div>`
     : `<h2>📋 Resumen</h2><p class="muted">El resumen todavía se está generando.</p>`}
   ${actionsBlock(m)}
   <h2>🎙️ Transcripción completa</h2>
   <div class="transcript">${renderTranscript(m.transcript)}</div>
  </div>${script}`, {auth:true,user});
}

function notFound(user){
  return layout('No encontrada', `<div class="wrap"><div class="card empty">
   <span class="digi">${DIGI}</span><h3>Reunión no encontrada</h3>
   <p class="muted">Puede que se haya movido o aún no esté procesada.</p>
   <div style="height:1rem"></div><a class="btn ghost" href="/panel">← Volver a mis reuniones</a>
  </div></div>`, {auth:true,user});
}

module.exports = { login, forgot, reset, resetDone, dashboard, meetingDetail, notFound };
