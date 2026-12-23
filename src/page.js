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
  :root { --bg:#1e1e1e; --card:#2a2a2a; --line:#353535; --text:#e8e8e8; --dim:#9a9a9a; --accent:#8fd18f; --red:#e07a7a; }
  * { box-sizing:border-box; }
  html,body { margin:0; background:var(--bg); color:var(--text); font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; }
  body { padding:max(16px,env(safe-area-inset-top)) 16px 40px; }
  main { max-width:640px; margin:0 auto; }
  header { display:flex; align-items:center; gap:10px; margin:6px 0 18px; }
  header h1 { font-size:20px; margin:0; font-weight:650; letter-spacing:.2px; }
  header .dot { width:10px; height:10px; border-radius:50%; background:var(--accent); box-shadow:0 0 12px var(--accent); }
  header .sp { flex:1; }
  button { font:inherit; color:var(--text); background:var(--line); border:0; border-radius:10px; padding:9px 14px; cursor:pointer; }
  button:hover { background:#404040; }
  button.primary { background:var(--accent); color:#142414; font-weight:600; }
  button.primary:hover { filter:brightness(1.07); }
  button.ghost { background:transparent; color:var(--dim); padding:6px 8px; }
  button.ghost:hover { color:var(--text); background:#333; }
  .card { background:var(--card); border:1px solid var(--line); border-radius:16px; padding:14px; }
  textarea, input[type=password] { width:100%; font:inherit; color:var(--text); background:#202020; border:1px solid var(--line); border-radius:12px; padding:12px; outline:none; }
  textarea:focus, input:focus { border-color:var(--accent); }
  textarea { min-height:84px; resize:vertical; }
  .row { display:flex; gap:8px; margin-top:10px; align-items:center; }
  .row .sp { flex:1; }
  .hint { color:var(--dim); font-size:13px; }
  #drop.over { outline:2px dashed var(--accent); outline-offset:4px; }
  #list { margin-top:18px; display:flex; flex-direction:column; gap:10px; }
  .item { display:flex; gap:12px; align-items:flex-start; animation:in .25s ease-out; }
  @keyframes in { from { opacity:0; transform:translateY(6px); } }
  .icon { flex:none; width:42px; height:42px; border-radius:10px; background:#202020; display:grid; place-items:center; font-size:20px; overflow:hidden; }
  .icon img { width:100%; height:100%; object-fit:cover; }
  .body { flex:1; min-width:0; }
  .main { word-break:break-word; white-space:pre-wrap; max-height:9.5em; overflow:hidden; }
  .main a { color:var(--accent); text-decoration:none; }
  .meta { color:var(--dim); font-size:12.5px; margin-top:3px; }
  .acts { display:flex; gap:2px; flex:none; }
  .empty { text-align:center; color:var(--dim); padding:34px 0; }
  #toast { position:fixed; left:50%; bottom:24px; transform:translateX(-50%) translateY(20px); background:#333; color:var(--text); padding:10px 16px; border-radius:12px; opacity:0; transition:.25s; pointer-events:none; }
  #toast.show { opacity:1; transform:translateX(-50%); }
  #login { max-width:340px; margin:18vh auto 0; text-align:center; }
  #login h1 { font-size:26px; margin:14px 0 4px; }
  #login p { color:var(--dim); margin:0 0 18px; }
  #login .err { color:var(--red); min-height:1.4em; margin-top:8px; font-size:14px; }
  .bar { height:3px; background:var(--line); border-radius:3px; margin-top:10px; overflow:hidden; display:none; }
  .bar i { display:block; height:100%; width:0; background:var(--accent); transition:width .15s; }
</style>
</head>
<body>
<div id="login" hidden>
  <svg width="64" height="64" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#2a2a2a"/><path d="M256 104c-60 80-112 140-112 200a112 112 0 0 0 224 0c0-60-52-120-112-200z" fill="#8fd18f"/></svg>
  <h1>Drop</h1>
  <p>Pass things between your devices.</p>
  <form id="lf">
    <input id="pw" type="password" placeholder="Password" autocomplete="current-password" autofocus>
    <div class="row"><button class="primary" style="width:100%">Unlock</button></div>
    <div class="err" id="lerr"></div>
  </form>
</div>

<main id="app" hidden>
  <header><span class="dot"></span><h1>Drop</h1><span class="sp"></span><button class="ghost" id="logout" title="Log out">Log out</button></header>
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
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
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
  else $('#lerr').textContent = (await r.json().catch(() => ({}))).error || 'Wrong password';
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
  await upload(fd); toast('Sent'); load();
}

async function sendFiles(files) {
  for (const f of files) {
    if (f.size > 25 * 1024 * 1024) { toast(f.name + ' is over 25 MB'); continue; }
    const fd = new FormData(); fd.append('file', f, f.name || 'pasted.png');
    try { await upload(fd); } catch { return; }
  }
  toast(files.length > 1 ? files.length + ' files sent' : 'Sent'); load();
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

function render() {
  const list = $('#list'); list.textContent = '';
  if (!items.length) { const e = document.createElement('div'); e.className = 'empty'; e.textContent = 'Nothing here yet. Send something from any device.'; list.append(e); return; }
  for (const it of items) {
    const row = document.createElement('div'); row.className = 'card item';
    const ic = document.createElement('div'); ic.className = 'icon';
    if (it.k === 'file' && /^image\\/(png|jpeg|gif|webp|avif)$/.test(it.t)) { const im = new Image(); im.loading = 'lazy'; im.src = url(it.key) + '?inline'; ic.append(im); }
    else ic.textContent = emoji(it);
    const body = document.createElement('div'); body.className = 'body';
    const main = document.createElement('div'); main.className = 'main';
    if (it.k === 'link') { const a = document.createElement('a'); a.href = it.p; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = it.p; main.append(a); }
    else main.textContent = it.k === 'file' ? it.n : it.p + (it.p.length < it.s ? '…' : '');
    const meta = document.createElement('div'); meta.className = 'meta';
    meta.textContent = [it.d, ago(it.c), it.k === 'file' ? size(it.s) : null, left(it.exp)].filter(Boolean).join(' · ');
    body.append(main, meta);
    const acts = document.createElement('div'); acts.className = 'acts';
    if (it.k === 'file') {
      if (/^(image\\/|application\\/pdf|video\\/|audio\\/)/.test(it.t)) acts.append(btn('👁', 'Open', () => window.open(url(it.key) + '?inline', '_blank', 'noopener')));
      acts.append(btn('⬇', 'Download', () => download(it)));
    } else acts.append(btn('⧉', 'Copy', () => copyItem(it)));
    acts.append(btn('✕', 'Delete', async () => {
      row.style.opacity = .4;
      await api(url(it.key), { method: 'DELETE', headers: H });
      items = items.filter(x => x.key !== it.key); render();
    }));
    row.append(ic, body, acts); list.append(row);
  }
}

async function load() {
  try {
    const r = await api('/api/items');
    const data = await r.json();
    const sig = JSON.stringify(data.items.map(i => i.key));
    if (sig !== load.sig || !items.length) { items = data.items; load.sig = sig; render(); }
    else { items = data.items; document.querySelectorAll('.item .meta').forEach((m, i) => { const it = items[i]; if (it) m.textContent = [it.d, ago(it.c), it.k === 'file' ? size(it.s) : null, left(it.exp)].filter(Boolean).join(' · '); }); }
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
