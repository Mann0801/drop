const I = {
    clip: '<path d="M21 11.5 12.6 19.9a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="1.5"/><path d="M5 15V5.5A1.5 1.5 0 0 1 6.5 4H15"/>',
    down: '<path d="M12 4v12m0 0-5-5m5 5 5-5M5 20h14"/>',
    open: '<path d="M14 4h6v6m0-6-9 9M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrow: '<path d="M5 12h14m0 0-6-6m6 6-6 6"/>',
};
const svg = k => `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;

export const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#161616">
<title>drop</title>
<link rel="manifest" href="/manifest.json">
<link rel="icon" href="/icon.svg">
<style>
  :root {
    --bg:#161616; --raise:#1d1d1d; --line:#2a2a2a; --line2:#353535;
    --text:#e6e6e6; --dim:#8a8a8a; --faint:#5c5c5c;
    --green:#8fd18f; --red:#d98080;
    --mono:"JetBrains Mono","JetBrainsMono Nerd Font",ui-monospace,"SF Mono",Menlo,Consolas,monospace;
    --ease:cubic-bezier(.2,.7,.2,1);
  }
  * { box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
  html,body { margin:0; background:var(--bg); color:var(--text); font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; }
  body { padding:max(20px,env(safe-area-inset-top)) 18px 60px; }
  ::selection { background:var(--green); color:#111; }
  main { max-width:620px; margin:0 auto; }
  button { font:inherit; color:inherit; background:none; border:0; padding:0; cursor:pointer; }
  svg { display:block; }

  /* header */
  header { display:flex; align-items:baseline; gap:14px; padding-bottom:14px; border-bottom:1px solid var(--line); }
  .mark { font:600 17px var(--mono); letter-spacing:-.5px; display:flex; align-items:center; gap:8px; }
  .mark::before { content:""; width:9px; height:9px; background:var(--green); border-radius:2px; }
  .count { font:12px var(--mono); color:var(--faint); }
  header .sp { flex:1; }
  .link { font:12px var(--mono); color:var(--dim); }
  .link:hover { color:var(--text); }

  /* composer */
  .composer { margin:18px 0 6px; border:1px solid var(--line2); border-radius:8px; background:var(--raise); transition:border-color .15s; overflow:hidden; }
  .composer:focus-within { border-color:#4a4a4a; }
  .composer.over { border-color:var(--green); border-style:dashed; }
  textarea { display:block; width:100%; min-height:76px; resize:vertical; font:inherit; color:var(--text); background:none; border:0; outline:none; padding:14px 14px 6px; }
  textarea::placeholder { color:var(--faint); }
  .tools { display:flex; align-items:center; gap:4px; padding:6px 8px 8px; }
  .tools .sp { flex:1; }
  .tool { display:flex; align-items:center; gap:6px; color:var(--dim); font:12px var(--mono); padding:6px 8px; border-radius:6px; transition:color .12s, background .12s; }
  .tool:hover { color:var(--text); background:#262626; }
  .kbd { font:11px var(--mono); color:var(--faint); margin-right:6px; }
  .send { display:flex; align-items:center; gap:6px; background:var(--green); color:#132013; font:600 13px var(--mono); padding:7px 12px; border-radius:6px; transition:transform .08s, filter .12s; }
  .send:hover { filter:brightness(1.08); }
  .send:active { transform:translateY(1px); }
  .send svg { width:15px; height:15px; }
  .progress { height:2px; }
  .progress i { display:block; height:100%; width:0; background:var(--green); transition:width .15s linear; }

  /* filter tabs */
  .tabs { display:flex; gap:18px; margin:18px 0 0; border-bottom:1px solid var(--line); }
  .tab { font:12px var(--mono); color:var(--faint); padding:0 0 9px; border-bottom:2px solid transparent; margin-bottom:-1px; transition:color .12s, border-color .12s; }
  .tab:hover { color:var(--dim); }
  .tab.on { color:var(--text); border-color:var(--green); }
  .tab b { font-weight:400; color:var(--faint); margin-left:5px; }
  .link.on { color:var(--green); }

  /* list */
  .list { margin-top:0; }
  .day { font:11px var(--mono); color:var(--faint); text-transform:uppercase; letter-spacing:.8px; padding:18px 0 6px; }
  .row { position:relative; padding:13px 0 14px; border-bottom:1px solid var(--line); }
  .row.enter { animation:enter .22s var(--ease) both; }
  .row.out { animation:out .2s var(--ease) forwards; }
  @keyframes enter { from { opacity:0; transform:translateY(-6px); } }
  @keyframes out { to { opacity:0; transform:translateX(12px); } }
  .row.fresh .tag { animation:blink 1.2s steps(2) 2; }
  @keyframes blink { 50% { opacity:.2; } }
  .row.pending { opacity:.45; }
  .row.pending .acts { visibility:hidden; }
  .row.pending .meta::after { content:"sending…"; color:var(--green); }
  .row.pending .life { background:var(--green); animation:load 1s linear infinite; }
  @keyframes load { from { transform:scaleX(0); } to { transform:scaleX(1); } }

  .head { display:flex; align-items:center; gap:10px; min-height:30px; margin:-4px 0 4px; }
  .tag { font:600 10.5px var(--mono); letter-spacing:.6px; }
  .t-link { color:#8fb5d9; } .t-text { color:#d4c08a; } .t-img { color:#b9a0d8; } .t-file { color:var(--green); } .t-media { color:#d69aa9; }
  .who { font:11.5px var(--mono); color:var(--faint); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; flex:1; min-width:0; }
  .who b { font-weight:400; color:var(--dim); }

  .main { word-break:break-word; white-space:pre-wrap; display:-webkit-box; -webkit-line-clamp:5; -webkit-box-orient:vertical; overflow:hidden; }
  .main.one { white-space:nowrap; display:block; text-overflow:ellipsis; }
  .main a { color:var(--text); text-decoration:underline; text-decoration-color:#555; text-underline-offset:3px; }
  .main a:hover { text-decoration-color:var(--text); }
  .main a .host { color:#8fb5d9; }
  .thumb { display:block; width:100%; max-height:190px; object-fit:cover; object-position:top; margin:2px 0 8px; border-radius:6px; border:1px solid var(--line2); background:#1d1d1d; opacity:0; transition:opacity .25s; }
  .thumb.ok { opacity:1; }
  .meta { font:11.5px var(--mono); color:var(--faint); margin-top:5px; }
  .life { position:absolute; left:0; right:0; bottom:-1px; height:1px; background:#4a4a4a; transform-origin:left; transition:transform .4s; }

  .acts { display:flex; gap:0; flex:none; margin-right:-6px; opacity:.6; transition:opacity .15s; }
  .row:hover .acts, .acts:focus-within { opacity:1; }
  @media (hover:none) { .acts { opacity:1; } }
  .act { color:var(--dim); padding:6px; border-radius:6px; transition:color .12s, background .12s; }
  .act:hover { color:var(--text); background:#242424; }
  .act.del:hover { color:var(--red); }

  .empty { padding:48px 0; text-align:center; font:13px var(--mono); color:var(--faint); }

  /* toast */
  #toast { position:fixed; left:50%; bottom:calc(22px + env(safe-area-inset-bottom)); transform:translate(-50%,8px); font:12.5px var(--mono); color:var(--text); background:#242424; border:1px solid var(--line2); padding:9px 14px; border-radius:6px; opacity:0; transition:opacity .15s, transform .15s var(--ease); pointer-events:none; white-space:nowrap; }
  #toast.show { opacity:1; transform:translate(-50%,0); }
  #toast.bad { color:var(--red); }

  /* login */
  #login { max-width:300px; margin:22vh auto 0; }
  #login .mark { font-size:22px; margin-bottom:6px; }
  #login p { color:var(--faint); font:12.5px var(--mono); margin:0 0 22px; }
  .field { display:flex; border:1px solid var(--line2); border-radius:8px; background:var(--raise); transition:border-color .15s; }
  .field:focus-within { border-color:#4a4a4a; }
  .field input { flex:1; min-width:0; font:inherit; color:var(--text); background:none; border:0; outline:none; padding:12px 14px; }
  .field input::placeholder { color:var(--faint); }
  .field button { color:var(--dim); padding:0 14px; }
  .field button:hover { color:var(--green); }
  #lerr { font:12px var(--mono); color:var(--red); min-height:1.5em; margin-top:10px; }
  #login.shake .field { animation:shake .3s; border-color:var(--red); }
  @keyframes shake { 25% { transform:translateX(-5px); } 75% { transform:translateX(5px); } }

  @media (prefers-reduced-motion: reduce) { * { animation:none !important; transition:none !important; } }
</style>
</head>
<body>
<div id="login" hidden>
  <div class="mark">drop</div>
  <p>between your devices</p>
  <form id="lf" class="field">
    <input id="pw" type="password" placeholder="password" autocomplete="current-password" autofocus>
    <button title="Unlock" aria-label="Unlock">${svg('arrow')}</button>
  </form>
  <div id="lerr"></div>
</div>

<main id="app" hidden>
  <header>
    <span class="mark">drop</span><span class="count" id="count"></span>
    <span class="sp"></span><button class="link" id="notify" hidden>notify off</button><button class="link" id="logout">log out</button>
  </header>
  <div class="composer" id="drop">
    <textarea id="txt" placeholder="Paste text, a link or an image"></textarea>
    <div class="tools">
      <button class="tool" id="pick">${svg('clip')}attach</button>
      <input id="file" type="file" multiple hidden>
      <span class="sp"></span>
      <span class="kbd" id="kbd">ctrl ↵</span>
      <button class="send" id="send">send ${svg('arrow')}</button>
    </div>
    <div class="progress"><i id="prog"></i></div>
  </div>
  <nav class="tabs" id="tabs"></nav>
  <div class="list" id="list"></div>
</main>
<div id="toast"></div>

<script>
const $ = s => document.querySelector(s);
const H = { 'x-drop': '1' };
const ICON = ${JSON.stringify(Object.fromEntries(Object.keys(I).map(k => [k, svg(k)])))};
let items = [], server = [], timer, seen = null;
let filter = localStorage.getItem('drop-filter') || 'all';
const DEV = localStorage.getItem('drop-dev') || (() => {
  const id = [...crypto.getRandomValues(new Uint8Array(16))].map(b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
  localStorage.setItem('drop-dev', id); return id;
})();
// Cloudflare's list lags a few seconds behind writes, so remember our own
// recent sends and deletes and apply them on top of what the server returns.
const local = new Map();   // key -> item (sending, or sent but not listed yet)
const gone = new Map();    // key -> time deleted
let tmpN = 0;
function merge() {
  const now = Date.now();
  for (const [k, t] of gone) if (now - t > 90e3) gone.delete(k);
  const have = new Set(server.map(i => i.key));
  for (const [k, it] of local) if (have.has(k) || (!it.pending && now - it.c > 90e3)) local.delete(k);
  const pend = [...local.values()].filter(i => i.pending).sort((a, b) => b.c - a.c);
  const rest = [...server, ...[...local.values()].filter(i => !i.pending)].filter(i => !gone.has(i.key));
  rest.sort((a, b) => a.key < b.key ? -1 : 1);
  items = [...pend, ...rest];
}
function sync() {
  merge();
  const sig = JSON.stringify(items.map(i => i.key + (i.pending ? '*' : '')));
  if (sig !== sync.sig || seen === null) { sync.sig = sig; render(); }
  else { const shown = filter === 'all' ? items : items.filter(i => i.pending || group(i) === filter);
  document.querySelectorAll('.row').forEach((r, i) => { const it = shown[i]; if (!it) return;
    r.querySelector('.meta').textContent = metaText(it); r.querySelector('.who').innerHTML = whoHTML(it); if (!it.pending) r.querySelector('.life').style.transform = lifeOf(it); }); }
}

function toast(msg, bad) {
  const t = $('#toast'); t.textContent = msg; t.classList.toggle('bad', !!bad); t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1800);
}
function show(which) { $('#login').hidden = which !== 'login'; $('#app').hidden = which !== 'app'; }
async function api(path, opts = {}) {
  const r = await fetch(path, { credentials: 'same-origin', ...opts });
  if (r.status === 401 && path !== '/api/login') { show('login'); throw new Error('login'); }
  return r;
}
if (matchMedia('(hover:none)').matches) $('#kbd').hidden = true;

// ---------- login ----------
$('#lf').onsubmit = async e => {
  e.preventDefault(); $('#lerr').textContent = '';
  const r = await fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: $('#pw').value }) });
  if (r.ok) { $('#pw').value = ''; start(); return; }
  $('#lerr').textContent = ((await r.json().catch(() => ({}))).error || 'wrong password').toLowerCase();
  const l = $('#login'); l.classList.remove('shake'); void l.offsetWidth; l.classList.add('shake');
};
// ---------- notifications ----------
const canPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
async function pushState() {
  if (!canPush) return;
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription();
  const on = !!sub && Notification.permission === 'granted';
  const b = $('#notify'); b.hidden = false; b.textContent = on ? 'notify on' : 'notify off'; b.classList.toggle('on', on);
  if (on) fetch('/api/push', { method: 'POST', headers: { ...H, 'x-device': DEV, 'content-type': 'application/json' }, body: JSON.stringify({ sub }) }).catch(() => {});
  return on;
}
$('#notify').onclick = async () => {
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription();
  if (sub && Notification.permission === 'granted') {
    await sub.unsubscribe().catch(() => {});
    await fetch('/api/push', { method: 'DELETE', headers: { ...H, 'x-device': DEV } }).catch(() => {});
    toast('notifications off'); return pushState();
  }
  if (await Notification.requestPermission() !== 'granted') return toast('notifications blocked in browser settings', true);
  try {
    const { key } = await (await api('/api/push')).json();
    if (!key) throw 0;
    const raw = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
    await pushState(); toast('notifications on');
  } catch (e) { toast('could not turn on notifications', true); }
};
if (canPush) navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'refresh') load(); });

$('#logout').onclick = async () => { await fetch('/api/logout', { method: 'POST' }); seen = null; show('login'); };

// ---------- sending ----------
function upload(fd) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest(), bar = $('#prog');
    x.open('POST', '/api/items'); x.setRequestHeader('x-drop', '1'); x.setRequestHeader('x-device', DEV);
    x.upload.onprogress = e => { if (e.lengthComputable) bar.style.width = (e.loaded / e.total * 100) + '%'; };
    const done = () => { bar.style.width = '100%'; setTimeout(() => { bar.style.transition = 'none'; bar.style.width = 0; void bar.offsetWidth; bar.style.transition = ''; }, 250); };
    x.onload = () => { done();
      if (x.status === 401) { show('login'); return reject(); }
      if (x.status < 300) { try { return resolve(JSON.parse(x.responseText).item); } catch { return resolve(null); } }
      toast((JSON.parse(x.responseText || '{}').error || 'failed').toLowerCase(), true); reject(); };
    x.onerror = () => { done(); toast('network error', true); reject(); };
    x.send(fd);
  });
}
const ME = /iPhone|iPad/.test(navigator.userAgent) ? 'iPhone' : /Android/.test(navigator.userAgent) ? 'Phone' : /Windows/.test(navigator.userAgent) ? 'Windows' : /Macintosh/.test(navigator.userAgent) ? 'Mac' : 'Laptop';

// Show the item straight away, then swap in the saved one.
async function sendOne(fd, preview) {
  const tmp = 'tmp:' + (++tmpN);
  local.set(tmp, { key: tmp, pending: true, c: Date.now(), d: ME, exp: 0, ...preview });
  sync();
  try {
    const item = await upload(fd);
    local.delete(tmp);
    if (item) local.set(item.key, item);
    sync(); return true;
  } catch {
    local.delete(tmp); sync(); return false;
  }
}
async function sendText(text) {
  if (!text.trim()) return false;
  const fd = new FormData(); fd.append('text', text);
  const t = text.trim();
  const ok = await sendOne(fd, { k: /^https?:\\/\\/\\S+$/i.test(t) ? 'link' : 'text', p: t.slice(0, 300), s: t.length });
  if (ok) toast('sent');
  return ok;
}
async function sendFiles(files) {
  let n = 0;
  for (const f of files) {
    if (f.size > 25 * 1024 * 1024) { toast(f.name + ' is over 25 MB', true); continue; }
    const fd = new FormData(); fd.append('file', f, f.name || 'pasted.png');
    if (await sendOne(fd, { k: 'file', n: f.name || 'pasted.png', t: f.type || 'application/octet-stream', s: f.size })) n++;
    else return;
  }
  if (n) toast(n > 1 ? n + ' files sent' : 'sent');
}
$('#send').onclick = async () => {
  const box = $('#txt'), t = box.value;
  if (!t.trim()) return box.focus();
  box.value = '';                      // clear right away; restore if it fails
  if (!(await sendText(t)) && !box.value) box.value = t;
};
$('#txt').onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('#send').click(); } };
$('#pick').onclick = () => $('#file').click();
$('#file').onchange = e => { sendFiles([...e.target.files]); e.target.value = ''; };
document.addEventListener('paste', e => {
  const files = [...(e.clipboardData?.files || [])];
  if (files.length && !$('#app').hidden) { e.preventDefault(); sendFiles(files); }
});
const dz = $('#drop');
document.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('over'); });
document.addEventListener('dragleave', e => { if (!e.relatedTarget) dz.classList.remove('over'); });
document.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('over'); const f = [...(e.dataTransfer?.files || [])]; if (f.length) sendFiles(f); });

// ---------- list ----------
const url = k => '/api/items/' + encodeURIComponent(k);
function size(n) { return n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(0) + ' KB' : (n / 1048576).toFixed(1) + ' MB'; }
function ago(t) { const s = (Date.now() - t) / 1000; return s < 60 ? 'now' : s < 3600 ? Math.floor(s / 60) + 'm ago' : Math.floor(s / 3600) + 'h ago'; }
function left(exp) { if (!exp) return ''; const h = (exp * 1000 - Date.now()) / 3600e3; return (h >= 1 ? Math.floor(h) + 'h' : Math.max(1, Math.round(h * 60)) + 'm') + ' left'; }
function lifeOf(it) { return 'scaleX(' + Math.max(0, Math.min(1, (it.exp * 1000 - Date.now()) / 86400e3)) + ')'; }
function whoHTML(it) {
  const mine = it.d === ME;
  return (mine ? '<b>sent</b>' : 'from <b>' + it.d.toLowerCase() + '</b>') + '  ·  ' + ago(it.c);
}
function metaText(it) { return it.pending ? '' : [it.k === 'file' ? size(it.s) : null, left(it.exp)].filter(Boolean).join('  ·  '); }
function kind(it) {
  if (it.k !== 'file') return it.k;
  return /^image\\//.test(it.t) ? 'img' : /^(video|audio)\\//.test(it.t) ? 'media' : 'file';
}
function act(icon, title, fn, cls) { const b = document.createElement('button'); b.className = 'act' + (cls ? ' ' + cls : ''); b.innerHTML = ICON[icon]; b.title = title; b.setAttribute('aria-label', title); b.onclick = fn; return b; }

async function download(it) {
  toast('downloading…');
  try {
    const r = await api(url(it.key)); if (!r.ok) throw 0;
    const href = URL.createObjectURL(await r.blob());
    const a = document.createElement('a'); a.href = href; a.download = it.n || 'file';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 60000);
    toast('saved');
  } catch { toast('download failed', true); }
}
async function copyItem(it) {
  try {
    const text = it.p.length < it.s ? await (await api(url(it.key))).text() : it.p;
    await navigator.clipboard.writeText(text); toast('copied');
  } catch { toast('copy failed', true); }
}

const TABS = [['all', 'all'], ['text', 'text'], ['link', 'links'], ['file', 'files']];
const group = it => it.k === 'file' ? 'file' : it.k;
function renderTabs() {
  const nav = $('#tabs'); nav.textContent = '';
  for (const [id, label] of TABS) {
    const n = id === 'all' ? items.length : items.filter(i => group(i) === id).length;
    const b = document.createElement('button'); b.className = 'tab' + (filter === id ? ' on' : '');
    b.textContent = label; const c = document.createElement('b'); c.textContent = n; b.append(c);
    b.onclick = () => { filter = id; localStorage.setItem('drop-filter', id); seen = null; render(); };
    nav.append(b);
  }
}

function render() {
  renderTabs();
  const all = items;
  const shown = filter === 'all' ? all : all.filter(i => i.pending || group(i) === filter);
  const list = $('#list'); list.textContent = '';
  $('#count').textContent = items.length ? items.length + (items.length === 1 ? ' item' : ' items') : '';
  if (!shown.length) {
    const e = document.createElement('div'); e.className = 'empty';
    e.textContent = all.length ? 'nothing in ' + TABS.find(t => t[0] === filter)[1] + '.' : 'nothing here. send something from any device.';
    list.append(e); seen = new Set(all.map(i => i.key)); return;
  }
  const first = seen === null;
  let day = '';
  shown.forEach(it => {
    const label = new Date().toDateString() === new Date(it.c).toDateString() ? 'today' : 'yesterday';
    if (label !== day) { day = label; const h = document.createElement('div'); h.className = 'day'; h.textContent = label; list.append(h); }

    const k = kind(it);
    const row = document.createElement('div'); row.className = 'row';
    if (first) row.classList.add('enter');
    else if (!seen.has(it.key)) row.classList.add('enter', 'fresh');

    const head = document.createElement('div'); head.className = 'head';
    const tag = document.createElement('span'); tag.className = 'tag t-' + k; tag.textContent = k.toUpperCase();
    const who = document.createElement('span'); who.className = 'who'; who.innerHTML = whoHTML(it);
    const content = document.createElement('div'); content.className = 'content';
    if (it.pending) row.classList.add('pending');
    if (!it.pending && k === 'img' && /^image\\/(png|jpeg|gif|webp|avif)$/.test(it.t)) {
      const im = new Image(); im.className = 'thumb'; im.loading = 'lazy'; im.alt = '';
      im.onload = () => im.classList.add('ok'); im.src = url(it.key) + '?inline'; content.append(im);
    }
    const main = document.createElement('div'); main.className = 'main';
    if (it.k === 'link') {
      main.classList.add('one');
      const a = document.createElement('a'); a.href = it.p; a.target = '_blank'; a.rel = 'noopener noreferrer';
      const bare = it.p.replace(/^https?:\\/\\/(www\\.)?/, ''), cut = bare.search(/[\\/?#]/);
      const host = document.createElement('span'); host.className = 'host'; host.textContent = cut < 0 ? bare : bare.slice(0, cut);
      a.append(host, cut < 0 ? '' : bare.slice(cut)); main.append(a);
    } else if (it.k === 'file') { main.classList.add('one'); main.textContent = it.n; main.title = it.n; }
    else main.textContent = it.p + (it.p.length < it.s ? '…' : '');
    const meta = document.createElement('div'); meta.className = 'meta'; meta.textContent = metaText(it);
    content.append(main, meta);

    const acts = document.createElement('div'); acts.className = 'acts';
    if (it.k === 'file') {
      if (/^(image\\/|application\\/pdf|video\\/|audio\\/)/.test(it.t)) acts.append(act('open', 'Open', () => window.open(url(it.key) + '?inline', '_blank', 'noopener')));
      acts.append(act('down', 'Download', () => download(it)));
    } else acts.append(act('copy', 'Copy', () => copyItem(it)));
    acts.append(act('x', 'Delete', async () => {
      row.classList.add('out');
      gone.set(it.key, Date.now()); local.delete(it.key);
      setTimeout(sync, 180);
      api(url(it.key), { method: 'DELETE', headers: H }).catch(() => {});
    }, 'del'));

    const life = document.createElement('div'); life.className = 'life'; life.title = 'time left'; if (!it.pending) life.style.transform = lifeOf(it);
    head.append(tag, who, acts);
    row.append(head, content, life); list.append(row);
  });
  seen = new Set(items.map(i => i.key));
}

async function load() {
  try {
    server = (await (await api('/api/items')).json()).items;
    sync();
    return true;
  } catch { return false; }
}

async function start() {
  if (!(await load())) return;
  show('app');
  pushState();
  clearInterval(timer);
  timer = setInterval(() => { if (!document.hidden) load(); }, 5000);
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
