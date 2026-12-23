export const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#242424">
<title>Drop</title>
<link rel="manifest" href="/manifest.json">
<link rel="icon" href="/icon.svg">
<style>
  :root {
    --bg:#0f1012; --text:#eceef0; --dim:#8d939b; --line:rgba(255,255,255,.08);
    --glass:rgba(255,255,255,.045); --glass2:rgba(255,255,255,.07);
    --green:#8fd18f; --teal:#5fd3c6; --blue:#7cb8ff; --amber:#ffcf6e; --violet:#b99bff; --pink:#ff8fb8; --red:#ff7a7a;
    --grad:linear-gradient(135deg,var(--green),var(--teal) 55%,var(--blue));
    --spring:cubic-bezier(.34,1.56,.64,1);
  }
  * { box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
  html,body { margin:0; min-height:100%; background:var(--bg); color:var(--text); font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; }
  body { padding:max(18px,env(safe-area-inset-top)) 16px 48px; overflow-x:hidden; }

  /* drifting colour blobs behind everything */
  .bg { position:fixed; inset:0; z-index:-1; overflow:hidden; pointer-events:none; }
  .bg i { position:absolute; width:60vmax; height:60vmax; border-radius:50%; filter:blur(90px); opacity:.20; animation:drift 26s ease-in-out infinite alternate; }
  .bg i:nth-child(1) { background:var(--green); top:-25vmax; left:-20vmax; }
  .bg i:nth-child(2) { background:var(--blue); bottom:-30vmax; right:-25vmax; animation-duration:32s; animation-delay:-8s; }
  .bg i:nth-child(3) { background:var(--violet); top:30%; left:40%; width:40vmax; height:40vmax; opacity:.12; animation-duration:38s; animation-delay:-15s; }
  @keyframes drift { 50% { transform:translate(8vmax,6vmax) scale(1.12); } 100% { transform:translate(-6vmax,10vmax) scale(.92); } }

  main { max-width:640px; margin:0 auto; }
  header { display:flex; align-items:center; gap:12px; margin:6px 2px 20px; animation:rise .6s var(--spring) both; }
  .logo { width:34px; height:34px; border-radius:11px; background:var(--grad); display:grid; place-items:center; box-shadow:0 6px 22px rgba(95,211,198,.35); }
  .logo svg { width:18px; height:18px; }
  header h1 { font-size:22px; margin:0; font-weight:750; letter-spacing:-.3px; background:var(--grad); -webkit-background-clip:text; background-clip:text; color:transparent; }
  .live { width:8px; height:8px; border-radius:50%; background:var(--green); box-shadow:0 0 0 0 rgba(143,209,143,.6); animation:pulse 2.4s infinite; }
  @keyframes pulse { 70% { box-shadow:0 0 0 9px rgba(143,209,143,0); } 100% { box-shadow:0 0 0 0 rgba(143,209,143,0); } }
  header .sp { flex:1; }

  button { font:inherit; color:var(--text); background:var(--glass2); border:1px solid var(--line); border-radius:12px; padding:9px 14px; cursor:pointer; transition:transform .18s var(--spring), background .2s, box-shadow .25s, color .2s; }
  button:hover { background:rgba(255,255,255,.11); transform:translateY(-1px); }
  button:active { transform:scale(.92); }
  button.primary { background:var(--grad); color:#0d1f17; font-weight:700; border:0; padding:10px 20px; box-shadow:0 6px 20px rgba(95,211,198,.28); background-size:160% 160%; animation:sheen 6s ease infinite; }
  button.primary:hover { box-shadow:0 10px 28px rgba(95,211,198,.45); }
  @keyframes sheen { 50% { background-position:100% 50%; } }
  button.ghost { background:transparent; border-color:transparent; color:var(--dim); padding:7px 9px; border-radius:10px; }
  button.ghost:hover { color:var(--text); background:var(--glass2); }
  button.ghost.del:hover { color:var(--red); background:rgba(255,122,122,.12); }

  .card { position:relative; background:var(--glass); border:1px solid var(--line); border-radius:20px; padding:14px; backdrop-filter:blur(18px) saturate(140%); -webkit-backdrop-filter:blur(18px) saturate(140%); box-shadow:0 10px 30px rgba(0,0,0,.25); }

  #drop { animation:rise .6s .08s var(--spring) both; transition:box-shadow .3s, transform .3s var(--spring); }
  #drop::before { content:""; position:absolute; inset:-1px; border-radius:21px; padding:1px; background:var(--grad); -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0); -webkit-mask-composite:xor; mask-composite:exclude; opacity:0; transition:opacity .3s; pointer-events:none; }
  #drop:focus-within::before, #drop.over::before { opacity:1; }
  #drop:focus-within { box-shadow:0 14px 40px rgba(95,211,198,.14); }
  #drop.over { transform:scale(1.02); box-shadow:0 0 0 6px rgba(143,209,143,.12),0 18px 50px rgba(95,211,198,.25); }
  #drop.over::after { content:"Drop to send"; position:absolute; inset:0; display:grid; place-items:center; border-radius:20px; background:rgba(15,16,18,.72); font-weight:700; font-size:18px; color:var(--teal); }
  #drop.sent { animation:sent .5s var(--spring); }
  @keyframes sent { 40% { transform:scale(.97); } }

  textarea, input[type=password] { width:100%; font:inherit; color:var(--text); background:rgba(0,0,0,.25); border:1px solid var(--line); border-radius:14px; padding:13px 14px; outline:none; transition:border-color .2s, background .2s; }
  textarea:focus, input:focus { border-color:rgba(95,211,198,.5); background:rgba(0,0,0,.32); }
  textarea::placeholder, input::placeholder { color:#6d737a; }
  textarea { min-height:88px; resize:vertical; }
  .row { display:flex; gap:8px; margin-top:10px; align-items:center; }
  .row .sp { flex:1; }
  .hint { color:var(--dim); font-size:13px; }

  .bar { height:4px; background:rgba(255,255,255,.06); border-radius:4px; margin-top:12px; overflow:hidden; display:none; }
  .bar i { display:block; height:100%; width:0; border-radius:4px; background:linear-gradient(90deg,var(--green),var(--teal),var(--blue),var(--green)); background-size:200% 100%; animation:flow 1.2s linear infinite; transition:width .2s; }
  @keyframes flow { to { background-position:-200% 0; } }

  #list { margin-top:18px; display:flex; flex-direction:column; gap:10px; }
  .item { --c:var(--green); display:flex; gap:12px; align-items:flex-start; overflow:hidden; transition:transform .25s var(--spring), box-shadow .25s, border-color .25s, opacity .3s, max-height .35s, margin .35s, padding .35s; max-height:400px; }
  .item::before { content:""; position:absolute; left:0; top:14px; bottom:14px; width:3px; border-radius:0 3px 3px 0; background:var(--c); box-shadow:0 0 12px var(--c); }
  .item:hover { transform:translateY(-2px); border-color:color-mix(in srgb,var(--c) 35%,transparent); box-shadow:0 14px 34px rgba(0,0,0,.35),0 0 0 1px color-mix(in srgb,var(--c) 12%,transparent); }
  .item.anim { animation:pop .55s var(--spring) both; animation-delay:calc(var(--i,0) * 55ms); }
  .item.fresh { animation:pop .6s var(--spring) both, glow 1.6s ease-out; }
  .item.gone { opacity:0; transform:translateX(40px) scale(.96); max-height:0; padding-top:0; padding-bottom:0; margin-top:-10px; }
  @keyframes pop { from { opacity:0; transform:translateY(14px) scale(.96); } }
  @keyframes rise { from { opacity:0; transform:translateY(16px); } }
  @keyframes glow { 0% { box-shadow:0 0 0 2px var(--c),0 0 30px var(--c); } 100% { box-shadow:0 10px 30px rgba(0,0,0,.25); } }
  .k-link { --c:var(--blue); } .k-text { --c:var(--amber); } .k-image { --c:var(--violet); } .k-media { --c:var(--pink); } .k-file { --c:var(--green); }

  .icon { flex:none; width:46px; height:46px; border-radius:13px; background:color-mix(in srgb,var(--c) 16%,transparent); border:1px solid color-mix(in srgb,var(--c) 25%,transparent); display:grid; place-items:center; font-size:21px; overflow:hidden; transition:transform .3s var(--spring); }
  .item:hover .icon { transform:rotate(-6deg) scale(1.06); }
  .icon img { width:100%; height:100%; object-fit:cover; opacity:0; transition:opacity .4s; }
  .icon img.ok { opacity:1; }
  .body { flex:1; min-width:0; padding-top:1px; }
  .main { word-break:break-word; white-space:pre-wrap; max-height:9.5em; overflow:hidden; font-weight:500; }
  .main a { color:var(--blue); text-decoration:none; background:linear-gradient(currentColor,currentColor) 0 100%/0 1px no-repeat; transition:background-size .3s; }
  .main a:hover { background-size:100% 1px; }
  .meta { color:var(--dim); font-size:12.5px; margin-top:4px; display:flex; flex-wrap:wrap; gap:4px 8px; align-items:center; }
  .chip { color:var(--c); background:color-mix(in srgb,var(--c) 14%,transparent); padding:1px 8px; border-radius:99px; font-weight:600; font-size:11.5px; }
  .acts { display:flex; gap:2px; flex:none; }

  .empty { text-align:center; color:var(--dim); padding:46px 0; animation:rise .6s .15s both; }
  .empty .big { font-size:42px; display:block; margin-bottom:8px; animation:float 3.5s ease-in-out infinite; }
  @keyframes float { 50% { transform:translateY(-8px); } }

  #toast { position:fixed; left:50%; bottom:calc(26px + env(safe-area-inset-bottom)); transform:translate(-50%,30px) scale(.9); background:rgba(30,32,35,.86); backdrop-filter:blur(16px); -webkit-backdrop-filter:blur(16px); border:1px solid var(--line); color:var(--text); padding:11px 18px; border-radius:99px; opacity:0; transition:transform .45s var(--spring), opacity .25s; pointer-events:none; box-shadow:0 12px 34px rgba(0,0,0,.45); font-weight:600; }
  #toast.show { opacity:1; transform:translate(-50%,0) scale(1); }
  #toast::before { content:""; display:inline-block; width:8px; height:8px; border-radius:50%; background:var(--teal); margin-right:9px; vertical-align:1px; }
  #toast.bad::before { background:var(--red); }

  #login { max-width:360px; margin:16vh auto 0; text-align:center; padding:30px 24px 22px; animation:rise .7s var(--spring) both; }
  #login .logo { width:68px; height:68px; border-radius:22px; margin:0 auto; animation:float 4s ease-in-out infinite; }
  #login .logo svg { width:34px; height:34px; }
  #login h1 { font-size:30px; margin:16px 0 4px; font-weight:800; letter-spacing:-.5px; background:var(--grad); -webkit-background-clip:text; background-clip:text; color:transparent; }
  #login p { color:var(--dim); margin:0 0 20px; }
  #login .err { color:var(--red); min-height:1.4em; margin-top:10px; font-size:14px; }
  #login.shake { animation:shake .45s; }
  @keyframes shake { 20%,60% { transform:translateX(-9px); } 40%,80% { transform:translateX(9px); } }

  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation:none !important; transition:none !important; } }
</style>
</head>
<body>
<div class="bg"><i></i><i></i><i></i></div>
<div id="login" class="card" hidden>
  <div class="logo"><svg viewBox="0 0 512 512"><path d="M256 64c-72 96-144 176-144 256a144 144 0 0 0 288 0c0-80-72-160-144-256z" fill="#0d1f17"/></svg></div>
  <h1>Drop</h1>
  <p>Pass things between your devices.</p>
  <form id="lf">
    <input id="pw" type="password" placeholder="Password" autocomplete="current-password" autofocus>
    <div class="row"><button class="primary" style="width:100%">Unlock</button></div>
    <div class="err" id="lerr"></div>
  </form>
</div>

<main id="app" hidden>
  <header><span class="logo"><svg viewBox="0 0 512 512"><path d="M256 64c-72 96-144 176-144 256a144 144 0 0 0 288 0c0-80-72-160-144-256z" fill="#0d1f17"/></svg></span><h1>Drop</h1><span class="live" title="Live"></span><span class="sp"></span><button class="ghost" id="logout" title="Log out">Log out</button></header>
  <div class="card" id="drop">
    <textarea id="txt" placeholder="Type or paste text, a link, or an image…"></textarea>
    <div class="row">
      <button id="pick">📎 File</button>
      <input id="file" type="file" multiple hidden>
      <span class="hint" id="hint">or drag files here · kept 24 h</span>
      <span class="sp"></span>
      <button class="primary" id="send">Send</button>
    </div>
    <div class="bar" id="bar"><i></i></div>
  </div>
  <div id="list"></div>
</main>
<div id="toast"></div>

<script>
const $ = s => document.querySelector(s);
const H = { 'x-drop': '1' };
let items = [], timer;

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.toggle('bad', /fail|error|wrong|over|too/i.test(msg)); t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1800);
}

function show(which) {
  $('#login').hidden = which !== 'login';
  $('#app').hidden = which !== 'app';
}

async function api(path, opts = {}) {
  const r = await fetch(path, { credentials: 'same-origin', ...opts });
  if (r.status === 401 && path !== '/api/login') { show('login'); throw new Error('login'); }
  return r;
}

// ---------- login ----------
$('#lf').onsubmit = async e => {
  e.preventDefault();
  $('#lerr').textContent = '';
  const r = await fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: $('#pw').value }) });
  if (r.ok) { $('#pw').value = ''; start(); }
  else {
    $('#lerr').textContent = (await r.json().catch(() => ({}))).error || 'Wrong password';
    const l = $('#login'); l.classList.remove('shake'); void l.offsetWidth; l.classList.add('shake');
  }
};
$('#logout').onclick = async () => { await fetch('/api/logout', { method: 'POST' }); show('login'); };

// ---------- sending ----------
function upload(fd) {
  // XHR so we can show upload progress for big files.
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open('POST', '/api/items'); x.setRequestHeader('x-drop', '1');
    const bar = $('#bar'), fill = bar.firstElementChild;
    x.upload.onprogress = e => { if (e.lengthComputable) { bar.style.display = 'block'; fill.style.width = (e.loaded / e.total * 100) + '%'; } };
    x.onload = () => { bar.style.display = 'none'; fill.style.width = 0;
      if (x.status === 401) { show('login'); return reject(); }
      x.status < 300 ? resolve() : (toast(JSON.parse(x.responseText || '{}').error || 'Failed'), reject()); };
    x.onerror = () => { bar.style.display = 'none'; toast('Network error'); reject(); };
    x.send(fd);
  });
}

async function sendText(text) {
  if (!text.trim()) return;
  const fd = new FormData(); fd.append('text', text);
  await upload(fd); toast('Sent'); bump(); load();
}

async function sendFiles(files) {
  for (const f of files) {
    if (f.size > 25 * 1024 * 1024) { toast(f.name + ' is over 25 MB'); continue; }
    const fd = new FormData(); fd.append('file', f, f.name || 'pasted.png');
    try { await upload(fd); } catch { return; }
  }
  toast(files.length > 1 ? files.length + ' files sent' : 'Sent'); bump(); load();
}

$('#send').onclick = async () => { const t = $('#txt').value; if (!t.trim()) return; await sendText(t); $('#txt').value = ''; };
$('#txt').onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) $('#send').click(); };
$('#pick').onclick = () => $('#file').click();
$('#file').onchange = e => { sendFiles([...e.target.files]); e.target.value = ''; };
document.addEventListener('paste', e => {
  const files = [...(e.clipboardData?.files || [])];
  if (files.length && !$('#app').hidden) { e.preventDefault(); sendFiles(files); }
});
const dz = $('#drop');
['dragenter', 'dragover'].forEach(ev => document.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('over'); }));
['dragleave', 'drop'].forEach(ev => document.addEventListener(ev, e => { e.preventDefault(); if (ev === 'drop' || !e.relatedTarget) dz.classList.remove('over'); }));
document.addEventListener('drop', e => { const f = [...(e.dataTransfer?.files || [])]; if (f.length) sendFiles(f); });

// ---------- list ----------
function size(n) { return n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(0) + ' KB' : (n / 1048576).toFixed(1) + ' MB'; }
function ago(t) { const s = (Date.now() - t) / 1000; return s < 60 ? 'just now' : s < 3600 ? Math.floor(s / 60) + 'm ago' : Math.floor(s / 3600) + 'h ago'; }
function left(exp) { if (!exp) return ''; const h = (exp * 1000 - Date.now()) / 3600e3; return h >= 1 ? Math.floor(h) + 'h left' : Math.max(1, Math.round(h * 60)) + 'm left'; }
function emoji(it) {
  if (it.k === 'link') return '🔗';
  if (it.k === 'text') return '📝';
  const t = it.t || '';
  return t.startsWith('video/') ? '🎬' : t.startsWith('audio/') ? '🎵' : t === 'application/pdf' ? '📄' : /zip|rar|7z|tar|gzip/.test(t) ? '🗜️' : '📦';
}
function btn(label, title, fn) { const b = document.createElement('button'); b.className = 'ghost'; b.textContent = label; b.title = title; b.onclick = fn; return b; }
const url = k => '/api/items/' + encodeURIComponent(k);

async function download(it) {
  // Fetch with our login cookie and save from memory; Android's download
  // manager doesn't reliably send the cookie on its own.
  toast('Downloading…');
  try {
    const r = await api(url(it.key));
    if (!r.ok) throw new Error();
    const blob = await r.blob();
    const href = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = href; a.download = it.n || 'file';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 60000);
    toast('Saved');
  } catch { toast('Download failed'); }
}

async function copyItem(it) {
  try {
    const text = it.p.length < it.s ? await (await api(url(it.key))).text() : it.p;
    await navigator.clipboard.writeText(text); toast('Copied');
  } catch { toast('Copy failed'); }
}

function bump() { const d = $('#drop'); d.classList.remove('sent'); void d.offsetWidth; d.classList.add('sent'); }
function kind(it) {
  if (it.k !== 'file') return it.k;
  return /^image\\//.test(it.t) ? 'image' : /^(video|audio)\\//.test(it.t) ? 'media' : 'file';
}
const LABEL = { link: 'Link', text: 'Text', image: 'Image', media: 'Media', file: 'File' };
let seen = null;

function render() {
  const list = $('#list'); list.textContent = '';
  if (!items.length) {
    const e = document.createElement('div'); e.className = 'empty';
    const b = document.createElement('span'); b.className = 'big'; b.textContent = '💧';
    e.append(b, 'Nothing here yet. Send something from any device.'); list.append(e); seen = new Set(); return;
  }
  const first = seen === null;
  items.forEach((it, idx) => {
    const k = kind(it);
    const row = document.createElement('div'); row.className = 'card item k-' + k;
    if (first) { row.classList.add('anim'); row.style.setProperty('--i', idx); }
    else if (!seen.has(it.key)) row.classList.add('fresh');
    const ic = document.createElement('div'); ic.className = 'icon';
    if (it.k === 'file' && /^image\\/(png|jpeg|gif|webp|avif)$/.test(it.t)) { const im = new Image(); im.loading = 'lazy'; im.onload = () => im.classList.add('ok'); im.src = url(it.key) + '?inline'; ic.append(im); }
    else ic.textContent = emoji(it);
    const body = document.createElement('div'); body.className = 'body';
    const main = document.createElement('div'); main.className = 'main';
    if (it.k === 'link') { const a = document.createElement('a'); a.href = it.p; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = it.p; main.append(a); }
    else main.textContent = it.k === 'file' ? it.n : it.p + (it.p.length < it.s ? '…' : '');
    const meta = document.createElement('div'); meta.className = 'meta';
    const chip = document.createElement('span'); chip.className = 'chip'; chip.textContent = LABEL[k];
    const info = document.createElement('span'); info.className = 'info';
    info.textContent = [it.d, ago(it.c), it.k === 'file' ? size(it.s) : null, left(it.exp)].filter(Boolean).join(' · ');
    meta.append(chip, info);
    body.append(main, meta);
    const acts = document.createElement('div'); acts.className = 'acts';
    if (it.k === 'file') {
      if (/^(image\\/|application\\/pdf|video\\/|audio\\/)/.test(it.t)) acts.append(btn('👁', 'Open', () => window.open(url(it.key) + '?inline', '_blank', 'noopener')));
      acts.append(btn('⬇', 'Download', () => download(it)));
    } else acts.append(btn('⧉', 'Copy', () => copyItem(it)));
    const del = btn('✕', 'Delete', async () => {
      row.classList.add('gone');
      await api(url(it.key), { method: 'DELETE', headers: H }).catch(() => {});
      items = items.filter(x => x.key !== it.key);
      load.sig = JSON.stringify(items.map(i => i.key));
      setTimeout(() => { row.remove(); seen.delete(it.key); if (!items.length) render(); }, 360);
    });
    del.classList.add('del'); acts.append(del);
    row.append(ic, body, acts); list.append(row);
  });
  seen = new Set(items.map(i => i.key));
}

async function load() {
  try {
    const r = await api('/api/items');
    const data = await r.json();
    const sig = JSON.stringify(data.items.map(i => i.key));
    if (sig !== load.sig || !items.length) { items = data.items; load.sig = sig; render(); }
    else { items = data.items; document.querySelectorAll('.item .info').forEach((m, i) => { const it = items[i]; if (it) m.textContent = [it.d, ago(it.c), it.k === 'file' ? size(it.s) : null, left(it.exp)].filter(Boolean).join(' · '); }); }
    return true;
  } catch { return false; }
}

async function start() {
  if (!(await load())) return;
  show('app');
  clearInterval(timer);
  timer = setInterval(() => { if (!document.hidden) load(); }, 5000);
  // Shared from another app (Android share sheet).
  const q = new URLSearchParams(location.search);
  const shared = [q.get('title'), q.get('text'), q.get('url')].filter(Boolean);
  if (shared.length) {
    history.replaceState(null, '', '/');
    const t = [...new Set(shared)].join('\\n');
    const m = t.match(/https?:\\/\\/\\S+/);
    await sendText(m && t.replace(m[0], '').trim().length < 3 ? m[0] : t);
  }
}

document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('#app').hidden) load(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
start();
</script>
</body>
</html>`;
