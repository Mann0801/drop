const I = {
    clip: '<path d="M21 11.5 12.6 19.9a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/>',
    down: '<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14"/>',
    open: '<path d="M14 4h6v6m0-6-8.5 8.5M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
    x: '<path d="M7 7l10 10M17 7 7 17"/>',
    up: '<path d="M12 19V5m0 0-6 6m6-6 6 6"/>',
    arrow: '<path d="M5 12h14m0 0-6-6m6 6-6 6"/>',
    bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/>',
    out: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/>',
    text: '<path d="M5 6.5h14M5 11h14M5 15.5h9"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    img: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9.5" cy="9.5" r="1.6"/><path d="m20 15-4.5-4.5L6 20"/>',
    file: '<path d="M14 3.5H8A2.5 2.5 0 0 0 5.5 6v12A2.5 2.5 0 0 0 8 20.5h8a2.5 2.5 0 0 0 2.5-2.5V8z"/><path d="M14 3.5V8h4.5"/>',
    media: '<rect x="4" y="5" width="16" height="14" rx="3.5"/><path d="m10.5 9.5 4 2.5-4 2.5z"/>',
};
const svg = (k, n = 18) => `<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;

export const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#111214">
<title>Drop</title>
<link rel="manifest" href="/manifest.json">
<link rel="icon" href="/icon.svg">
<style>
  :root {
    --bg:#111214; --s1:#1b1c1f; --s2:#24262a; --s3:#2e3035; --line:rgba(255,255,255,.06);
    --text:#f1f2f4; --dim:#9a9ea6; --faint:#62666e;
    --green:#8fd18f; --red:#f08484;
    --c-text:#e6c779; --c-link:#7fb3ef; --c-img:#b79cf0; --c-file:#8fd18f; --c-media:#ef94b4;
    --ease:cubic-bezier(.2,.8,.2,1);
  }
  * { box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
  html,body { margin:0; background:var(--bg); color:var(--text); font:15px/1.45 -apple-system,BlinkMacSystemFont,"Inter","Segoe UI",Roboto,system-ui,sans-serif; -webkit-font-smoothing:antialiased; }
  body { padding:max(18px,env(safe-area-inset-top)) 14px 70px; }
  ::selection { background:var(--green); color:#111; }
  main { max-width:600px; margin:0 auto; }
  button { font:inherit; color:inherit; background:none; border:0; padding:0; cursor:pointer; }
  svg { display:block; }

  /* header */
  header { display:flex; align-items:center; gap:10px; padding:4px 4px 16px; }
  .title { font-size:26px; font-weight:700; letter-spacing:-.6px; margin:0; }
  .count { color:var(--faint); font-size:14px; font-weight:500; margin-top:4px; }
  header .sp { flex:1; }
  .round { width:40px; height:40px; border-radius:50%; display:grid; place-items:center; color:var(--dim); background:var(--s1); transition:background .15s, color .15s, transform .12s var(--ease); }
  .round:hover { background:var(--s2); color:var(--text); }
  .round:active { transform:scale(.92); }
  .round.on { color:#132013; background:var(--green); }

  /* composer */
  .composer { background:var(--s1); border-radius:22px; padding:4px; transition:box-shadow .2s, background .2s; }
  .composer:focus-within { box-shadow:0 0 0 1.5px var(--s3); }
  .composer.over { box-shadow:0 0 0 2px var(--green); background:#1c241d; }
  textarea { display:block; width:100%; min-height:72px; max-height:40vh; resize:none; font:inherit; font-size:16px; color:var(--text); background:none; border:0; outline:none; padding:12px 14px 4px; }
  textarea::placeholder { color:var(--faint); }
  .tools { display:flex; align-items:center; gap:8px; padding:6px; }
  .tools .sp { flex:1; }
  .tools .round { width:38px; height:38px; background:var(--s2); }
  .tools .round:hover { background:var(--s3); }
  .kbd { font-size:12px; color:var(--faint); }
  .send { display:flex; align-items:center; gap:6px; height:38px; padding:0 16px 0 18px; border-radius:999px; background:var(--green); color:#122012; font-weight:650; font-size:15px; transition:transform .12s var(--ease), filter .15s; }
  .send:hover { filter:brightness(1.06); }
  .send:active { transform:scale(.95); }
  .progress { height:3px; margin:0 18px; border-radius:3px; overflow:hidden; }
  .progress i { display:block; height:100%; width:0; background:var(--green); border-radius:3px; transition:width .15s linear; }

  /* tabs */
  .tabs { display:flex; gap:4px; padding:4px; margin:16px 0 6px; background:var(--s1); border-radius:999px; }
  .tab { flex:1; height:34px; border-radius:999px; color:var(--dim); font-size:14px; font-weight:550; display:flex; align-items:center; justify-content:center; gap:6px; transition:background .2s var(--ease), color .2s; }
  .tab:hover { color:var(--text); }
  .tab.on { background:var(--s3); color:var(--text); }
  .tab b { font-weight:500; font-size:12px; color:var(--faint); }
  .tab.on b { color:var(--dim); }

  /* list */
  .list { display:flex; flex-direction:column; gap:8px; }
  .day { font-size:13px; font-weight:600; color:var(--faint); padding:14px 6px 2px; }
  .row { position:relative; background:var(--s1); border-radius:20px; padding:12px 12px 14px; overflow:hidden; transition:background .15s; }
  .row:hover { background:#1e1f23; }
  .row.enter { animation:enter .28s var(--ease) both; }
  .row.out { animation:out .22s var(--ease) forwards; }
  @keyframes enter { from { opacity:0; transform:translateY(8px) scale(.98); } }
  @keyframes out { to { opacity:0; transform:scale(.96); } }
  .row.fresh { animation:enter .28s var(--ease) both, fresh 1.4s ease-out; }
  @keyframes fresh { 0%,30% { box-shadow:inset 0 0 0 1.5px var(--green); } 100% { box-shadow:inset 0 0 0 1.5px transparent; } }
  .row.pending { opacity:.55; }
  .row.pending .acts { visibility:hidden; }
  .row.pending .meta::after { content:"Sending…"; color:var(--green); }
  .row.pending .life i { background:var(--green); animation:load 1s linear infinite; }
  @keyframes load { from { transform:scaleX(0); } to { transform:scaleX(1); } }

  .head { display:flex; align-items:center; gap:10px; }
  .badge { --c:var(--c-file); flex:none; width:36px; height:36px; border-radius:12px; display:grid; place-items:center; color:var(--c); background:color-mix(in srgb, var(--c) 15%, transparent); }
  .k-text .badge { --c:var(--c-text); } .k-link .badge { --c:var(--c-link); } .k-img .badge { --c:var(--c-img); } .k-media .badge { --c:var(--c-media); }
  .who { flex:1; min-width:0; line-height:1.25; }
  .who .name { font-size:14px; font-weight:600; }
  .who .when { font-size:12.5px; color:var(--faint); }
  .acts { display:flex; gap:4px; flex:none; }
  .act { width:34px; height:34px; border-radius:50%; display:grid; place-items:center; color:var(--dim); background:var(--s2); transition:background .15s, color .15s, transform .12s var(--ease); }
  .act:hover { background:var(--s3); color:var(--text); }
  .act:active { transform:scale(.9); }
  .act.del:hover { color:var(--red); }

  .content { margin:10px 2px 0; }
  .main { word-break:break-word; white-space:pre-wrap; display:-webkit-box; -webkit-line-clamp:6; -webkit-box-orient:vertical; overflow:hidden; font-size:15.5px; }
  .main.one { white-space:nowrap; display:block; text-overflow:ellipsis; }
  .main a { color:var(--text); text-decoration:none; }
  .main a .host { color:var(--c-link); font-weight:600; }
  .main a .rest { color:var(--dim); }
  .file .main { font-weight:550; }
  .thumb { display:block; width:100%; max-height:200px; object-fit:cover; object-position:top; margin-bottom:10px; border-radius:14px; background:var(--s2); opacity:0; transition:opacity .3s; }
  .thumb.ok { opacity:1; }
  .meta { font-size:12.5px; color:var(--faint); margin-top:6px; display:flex; align-items:center; gap:8px; }
  .life { flex:1; max-width:90px; height:4px; border-radius:4px; background:var(--s2); overflow:hidden; }
  .life i { display:block; height:100%; border-radius:4px; background:var(--faint); transform-origin:left; transition:transform .4s; }

  .empty { padding:56px 0; text-align:center; color:var(--faint); font-size:14px; }

  /* toast */
  #toast { position:fixed; left:50%; bottom:calc(24px + env(safe-area-inset-bottom)); transform:translate(-50%,12px) scale(.96); font-size:14px; font-weight:550; color:var(--text); background:var(--s3); padding:10px 18px; border-radius:999px; opacity:0; transition:opacity .18s, transform .22s var(--ease); pointer-events:none; white-space:nowrap; box-shadow:0 8px 24px rgba(0,0,0,.4); }
  #toast.show { opacity:1; transform:translate(-50%,0) scale(1); }
  #toast.bad { color:var(--red); }

  /* login */
  #login { max-width:340px; margin:20vh auto 0; text-align:center; }
  .applogo { width:64px; height:64px; border-radius:20px; background:var(--s1); display:grid; place-items:center; margin:0 auto 16px; }
  .applogo i { width:22px; height:22px; border-radius:7px; background:var(--green); }
  #login h1 { font-size:26px; font-weight:700; letter-spacing:-.5px; margin:0 0 4px; }
  #login p { color:var(--faint); margin:0 0 24px; }
  .field { display:flex; align-items:center; gap:6px; padding:5px 5px 5px 18px; background:var(--s1); border-radius:999px; transition:box-shadow .2s; }
  .field:focus-within { box-shadow:0 0 0 1.5px var(--s3); }
  .field input { flex:1; min-width:0; font:inherit; font-size:16px; color:var(--text); background:none; border:0; outline:none; }
  .field input::placeholder { color:var(--faint); }
  .field .send { width:40px; height:40px; padding:0; justify-content:center; }
  #lerr { color:var(--red); font-size:13.5px; min-height:1.5em; margin-top:12px; }
  #login.shake .field { animation:shake .3s; box-shadow:0 0 0 1.5px var(--red); }
  @keyframes shake { 25% { transform:translateX(-6px); } 75% { transform:translateX(6px); } }

  @media (prefers-reduced-motion: reduce) { * { animation:none !important; transition:none !important; } }
</style>
</head>
<body>
<div id="login" hidden>
  <div class="applogo"><i></i></div>
  <h1>Drop</h1>
  <p>Between your devices</p>
  <form id="lf" class="field">
    <input id="pw" type="password" placeholder="Password" autocomplete="current-password" autofocus>
    <button class="send" title="Unlock" aria-label="Unlock">${svg('arrow')}</button>
  </form>
  <div id="lerr"></div>
</div>

<main id="app" hidden>
  <header>
    <h1 class="title">Drop</h1><span class="count" id="count"></span>
    <span class="sp"></span>
    <button class="round" id="notify" title="Notifications" aria-label="Notifications" hidden>${svg('bell')}</button>
    <button class="round" id="logout" title="Log out" aria-label="Log out">${svg('out')}</button>
  </header>
  <div class="composer" id="drop">
    <textarea id="txt" placeholder="Paste text, a link or an image"></textarea>
    <div class="tools">
      <button class="round" id="pick" title="Attach files" aria-label="Attach files">${svg('clip')}</button>
      <input id="file" type="file" multiple hidden>
      <span class="sp"></span>
      <span class="kbd" id="kbd">Ctrl ↵</span>
      <button class="send" id="send">Send ${svg('up', 16)}</button>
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
if (!['all', 'text', 'link', 'file'].includes(filter)) filter = 'all';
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
    r.querySelector('.metatext').textContent = metaText(it); r.querySelector('.when').textContent = ago(it.c); if (!it.pending) r.querySelector('.life i').style.transform = lifeOf(it); }); }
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
  $('#lerr').textContent = (await r.json().catch(() => ({}))).error || 'Wrong password';
  const l = $('#login'); l.classList.remove('shake'); void l.offsetWidth; l.classList.add('shake');
};
// ---------- notifications ----------
const canPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
async function pushState() {
  if (!canPush) return;
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription();
  const on = !!sub && Notification.permission === 'granted';
  const b = $('#notify'); b.hidden = false; b.classList.toggle('on', on); b.title = on ? 'Notifications on' : 'Turn on notifications';
  if (on) fetch('/api/push', { method: 'POST', headers: { ...H, 'x-device': DEV, 'content-type': 'application/json' }, body: JSON.stringify({ sub }) }).catch(() => {});
  return on;
}
$('#notify').onclick = async () => {
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription();
  if (sub && Notification.permission === 'granted') {
    await sub.unsubscribe().catch(() => {});
    await fetch('/api/push', { method: 'DELETE', headers: { ...H, 'x-device': DEV } }).catch(() => {});
    toast('Notifications off'); return pushState();
  }
  if (await Notification.requestPermission() !== 'granted') return toast('Notifications are blocked in browser settings', true);
  try {
    const { key } = await (await api('/api/push')).json();
    if (!key) throw 0;
    const raw = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
    await pushState(); toast('Notifications on');
  } catch (e) { toast("Couldn't turn on notifications", true); }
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
      toast(JSON.parse(x.responseText || '{}').error || 'Failed', true); reject(); };
    x.onerror = () => { done(); toast('Network error', true); reject(); };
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
  if (ok) toast('Sent');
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
  if (n) toast(n > 1 ? n + ' files sent' : 'Sent');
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
function ago(t) { const s = (Date.now() - t) / 1000; return s < 60 ? 'Just now' : s < 3600 ? Math.floor(s / 60) + ' min ago' : Math.floor(s / 3600) + ' hr ago'; }
function left(exp) { if (!exp) return ''; const h = (exp * 1000 - Date.now()) / 3600e3; return (h >= 1 ? Math.floor(h) + 'h' : Math.max(1, Math.round(h * 60)) + 'm') + ' left'; }
function lifeOf(it) { return 'scaleX(' + Math.max(0, Math.min(1, (it.exp * 1000 - Date.now()) / 86400e3)) + ')'; }
function whoName(it) { return it.d === ME ? 'You' : 'From ' + it.d; }
function metaText(it) { return it.pending ? '' : [it.k === 'file' ? size(it.s) : null, left(it.exp)].filter(Boolean).join(' · '); }
function kind(it) {
  if (it.k !== 'file') return it.k;
  return /^image\\//.test(it.t) ? 'img' : /^(video|audio)\\//.test(it.t) ? 'media' : 'file';
}
function act(icon, title, fn, cls) { const b = document.createElement('button'); b.className = 'act' + (cls ? ' ' + cls : ''); b.innerHTML = ICON[icon]; b.title = title; b.setAttribute('aria-label', title); b.onclick = fn; return b; }

async function download(it) {
  toast('Downloading…');
  try {
    const r = await api(url(it.key)); if (!r.ok) throw 0;
    const href = URL.createObjectURL(await r.blob());
    const a = document.createElement('a'); a.href = href; a.download = it.n || 'file';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 60000);
    toast('Saved');
  } catch { toast('Download failed', true); }
}
async function copyItem(it) {
  try {
    const text = it.p.length < it.s ? await (await api(url(it.key))).text() : it.p;
    await navigator.clipboard.writeText(text); toast('Copied');
  } catch { toast('Copy failed', true); }
}

const TABS = [['all', 'All'], ['text', 'Text'], ['link', 'Links'], ['file', 'Files']];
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
  $('#count').textContent = items.length || '';
  if (!shown.length) {
    const e = document.createElement('div'); e.className = 'empty';
    e.textContent = all.length ? 'No ' + (TABS.find(t => t[0] === filter) || TABS[0])[1].toLowerCase() + ' right now' : 'Nothing here yet. Send something from any device.';
    list.append(e); seen = new Set(all.map(i => i.key)); return;
  }
  const first = seen === null;
  let day = '';
  shown.forEach(it => {
    const label = new Date().toDateString() === new Date(it.c).toDateString() ? 'Today' : 'Yesterday';
    if (label !== day) { day = label; const h = document.createElement('div'); h.className = 'day'; h.textContent = label; list.append(h); }

    const k = kind(it);
    const row = document.createElement('div'); row.className = 'row k-' + k + (it.k === 'file' ? ' file' : '');
    if (first) row.classList.add('enter');
    else if (!seen.has(it.key)) row.classList.add('enter', 'fresh');

    const head = document.createElement('div'); head.className = 'head';
    const badge = document.createElement('div'); badge.className = 'badge'; badge.innerHTML = ICON[k];
    const who = document.createElement('div'); who.className = 'who';
    const nm = document.createElement('div'); nm.className = 'name'; nm.textContent = whoName(it);
    const wh = document.createElement('div'); wh.className = 'when'; wh.textContent = ago(it.c);
    who.append(nm, wh);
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
      const rest = document.createElement('span'); rest.className = 'rest'; rest.textContent = cut < 0 ? '' : bare.slice(cut);
      a.append(host, rest); main.append(a);
    } else if (it.k === 'file') { main.classList.add('one'); main.textContent = it.n; main.title = it.n; }
    else main.textContent = it.p + (it.p.length < it.s ? '…' : '');
    const meta = document.createElement('div'); meta.className = 'meta';
    const life = document.createElement('div'); life.className = 'life'; life.title = 'Time left';
    const fill = document.createElement('i'); if (!it.pending) fill.style.transform = lifeOf(it); life.append(fill);
    const mt = document.createElement('span'); mt.className = 'metatext'; mt.textContent = metaText(it);
    meta.append(life, mt);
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

    head.append(badge, who, acts);
    row.append(head, content); list.append(row);
  });
  seen = new Set(items.map(i => i.key));
}

async function load() {
  try {
    const r = await api('/api/items');
    if (!r.ok) throw new Error('server');
    server = (await r.json()).items;
  } catch (e) { if (e.message !== 'login') toast("Can't reach Drop right now", true); return e.message !== 'login'; }
  try { sync(); } catch (e) { console.error(e); toast('Something went wrong showing the list', true); }
  return true;
}

async function start() {
  if (!(await load())) return;
  show('app');
  pushState();
  clearInterval(timer);
  timer = setInterval(() => { if (!document.hidden) load(); }, 10000);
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
