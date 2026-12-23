// Drop: a private page for passing text, links and files between your devices.
// Everything is deleted automatically after 24 hours.

import { PAGE } from './page.js';

const TTL = 24 * 60 * 60;            // seconds an item is kept
const MAX_FILE = 25 * 1024 * 1024;   // Workers KV limit per value
const SESSION_DAYS = 30;
const MAX_FAILS = 10;                // wrong passwords per IP per 15 min

export default {
    async fetch(req, env, ctx) {
        try {
            return await route(req, env, ctx);
        } catch (e) {
            return json({ error: 'Something went wrong' }, 500);
        }
    },
};

async function route(req, env, ctx) {
    const url = new URL(req.url);
    const path = url.pathname;

    if (path === '/' && req.method === 'GET')
        return new Response(PAGE, { headers: { 'content-type': 'text/html; charset=utf-8', ...SECURITY_HEADERS } });
    if (path === '/manifest.json') return json(MANIFEST);
    if (path === '/sw.js')
        return new Response(SW, { headers: { 'content-type': 'text/javascript' } });
    if (path === '/icon.svg')
        return new Response(ICON, { headers: { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=86400' } });

    if (path === '/api/login' && req.method === 'POST') return login(req, env);
    if (path === '/api/logout' && req.method === 'POST')
        return json({ ok: true }, 200, { 'set-cookie': cookie('', 0) });

    if (!path.startsWith('/api/')) return new Response('Not found', { status: 404 });
    if (!(await authed(req, env))) return json({ error: 'login' }, 401);
    // Writes must come from our own page (blocks cross-site form posts).
    if (req.method !== 'GET' && req.headers.get('x-drop') !== '1') return json({ error: 'bad request' }, 400);

    if (path === '/api/items' && req.method === 'GET') return listItems(env);
    if (path === '/api/items' && req.method === 'POST') return addItem(req, env, ctx);
    if (path === '/api/push' && req.method === 'GET') return json({ key: await vapidPublic(env) });
    if (path === '/api/push' && req.method === 'POST') return subscribe(req, env);
    if (path === '/api/push' && req.method === 'DELETE') {
        const id = devId(req);
        if (id) { await db(env); await env.DB.prepare('DELETE FROM subs WHERE id = ?').bind(id).run(); }
        return json({ ok: true });
    }

    let p = path; try { p = decodeURIComponent(path); } catch {}
    const m = p.match(/^\/api\/items\/(i:[0-9]{13}:[a-z0-9]{8})$/);
    if (m && req.method === 'GET') return getItem(env, m[1], url.searchParams.has('inline'));
    if (m && req.method === 'DELETE') {
        await db(env);
        await env.DB.prepare('DELETE FROM items WHERE key = ?').bind(m[1]).run();
        await env.DROP.delete(m[1]);
        return json({ ok: true });
    }
    return json({ error: 'not found' }, 404);
}

// ---------- auth ----------

async function login(req, env) {
    const ip = req.headers.get('cf-connecting-ip') || 'unknown';
    const failKey = `fail:${ip}`;
    const fails = parseInt((await env.DROP.get(failKey)) || '0', 10);
    if (fails >= MAX_FAILS) return json({ error: 'Too many tries. Wait 15 minutes.' }, 429);

    let body = {};
    try { body = await req.json(); } catch {}
    const ok = typeof body.password === 'string' && (await safeEqual(body.password, env.PASSWORD || ''));
    if (!ok || !env.PASSWORD) {
        await env.DROP.put(failKey, String(fails + 1), { expirationTtl: 900 });
        await new Promise(r => setTimeout(r, 600));
        return json({ error: 'Wrong password' }, 401);
    }
    const exp = Date.now() + SESSION_DAYS * 86400e3;
    const token = `${exp}.${await sign(String(exp), env)}`;
    return json({ ok: true }, 200, { 'set-cookie': cookie(token, SESSION_DAYS * 86400) });
}

async function authed(req, env) {
    const c = (req.headers.get('cookie') || '').match(/(?:^|;\s*)drop=([0-9]+)\.([A-Za-z0-9_-]+)/);
    if (!c || !env.PASSWORD || Number(c[1]) < Date.now()) return false;
    return safeEqual(c[2], await sign(c[1], env));
}

function cookie(value, maxAge) {
    return `drop=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}

async function hmacKey(env) {
    // Changing the password logs every device out.
    return crypto.subtle.importKey('raw', new TextEncoder().encode('drop-session:' + env.PASSWORD),
        { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
}

async function sign(text, env) {
    const sig = await crypto.subtle.sign('HMAC', await hmacKey(env), new TextEncoder().encode(text));
    return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function safeEqual(a, b) {
    // Compare hashes so the time taken doesn't leak anything.
    const enc = new TextEncoder();
    const [ha, hb] = await Promise.all([
        crypto.subtle.digest('SHA-256', enc.encode(a)),
        crypto.subtle.digest('SHA-256', enc.encode(b)),
    ]);
    const x = new Uint8Array(ha), y = new Uint8Array(hb);
    let diff = 0;
    for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
    return diff === 0;
}

// ---------- items ----------

function newKey() {
    // Newest first: KV lists keys in ascending order.
    const rev = String(9999999999999 - Date.now()).padStart(13, '0');
    const id = [...crypto.getRandomValues(new Uint8Array(8))].map(b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
    return `i:${rev}:${id}`;
}

function device(req) {
    const ua = req.headers.get('user-agent') || '';
    if (/iPhone|iPad/.test(ua)) return 'iPhone';
    if (/Android/.test(ua)) return 'Phone';
    if (/Windows/.test(ua)) return 'Windows';
    if (/Macintosh/.test(ua)) return 'Mac';
    if (/Linux|X11/.test(ua)) return 'Laptop';
    return 'Device';
}

async function addItem(req, env, ctx) {
    const form = await req.formData();
    const file = form.get('file');
    const now = Date.now();
    const key = newKey();
    const from = device(req);
    const origin = devId(req);
    const announce = item => ctx.waitUntil(notifyOthers(env, origin, item).catch(() => {}));

    if (file && typeof file === 'object') {
        if (file.size > MAX_FILE) return json({ error: 'Max 25 MB per file' }, 413);
        const meta = { k: 'file', n: clip(file.name || 'file', 120), t: clip(file.type || 'application/octet-stream', 80), s: file.size, c: now, d: from };
        await env.DROP.put(key, await file.arrayBuffer(), { expirationTtl: TTL, metadata: meta });
        const item = { key, exp: Math.floor(now / 1000) + TTL, ...meta };
        await saveItem(env, item);
        announce(item);
        return json({ ok: true, item });
    }

    const text = String(form.get('text') || '').trim();
    if (!text) return json({ error: 'Nothing to send' }, 400);
    if (text.length > 200000) return json({ error: 'Text too long' }, 413);
    const isLink = /^https?:\/\/\S+$/i.test(text);
    // Metadata is capped at 1 KB, so keep the preview short.
    const meta = { k: isLink ? 'link' : 'text', p: clip(text, 200), s: text.length, c: now, d: from };
    await env.DROP.put(key, text, { expirationTtl: TTL, metadata: meta });
    const item = { key, exp: Math.floor(now / 1000) + TTL, ...meta };
    await saveItem(env, item);
    announce(item);
    return json({ ok: true, item });
}

// The item list and push subscriptions live in D1 (free tier: millions of reads a day).
// KV only holds the item bodies, so the frequent list polls never touch KV's 1,000 lists/day.
let ready;
function db(env) {
    ready ??= env.DB.batch([
        env.DB.prepare('CREATE TABLE IF NOT EXISTS items (key TEXT PRIMARY KEY, exp INTEGER NOT NULL, meta TEXT NOT NULL)'),
        env.DB.prepare('CREATE TABLE IF NOT EXISTS subs (id TEXT PRIMARY KEY, sub TEXT NOT NULL, exp INTEGER NOT NULL)'),
        env.DB.prepare('CREATE TABLE IF NOT EXISTS state (k TEXT PRIMARY KEY, v TEXT NOT NULL)'),
    ]).catch(e => { ready = null; throw e; });
    return ready;
}
const nowS = () => Math.floor(Date.now() / 1000);

// One-time copy of items saved before the list moved to D1. KV listing may be over its
// daily limit, so it's retried at most every 10 minutes until it works once.
let migrated = false, lastTry = 0;
async function migrateFromKv(env) {
    if (migrated || Date.now() - lastTry < 600e3) return;
    lastTry = Date.now();
    if (await env.DB.prepare("SELECT 1 FROM state WHERE k = 'kv-migrated'").first()) { migrated = true; return; }
    const rows = [];
    let cursor;
    do {
        const r = await env.DROP.list({ prefix: 'i:', cursor, limit: 1000 });
        for (const k of r.keys) if (k.metadata && k.expiration)
            rows.push(env.DB.prepare('INSERT OR IGNORE INTO items (key, exp, meta) VALUES (?, ?, ?)').bind(k.name, k.expiration, JSON.stringify(k.metadata)));
        cursor = r.list_complete ? null : r.cursor;
    } while (cursor);
    rows.push(env.DB.prepare("INSERT OR REPLACE INTO state (k, v) VALUES ('kv-migrated', ?)").bind(String(Date.now())));
    await env.DB.batch(rows);
    migrated = true;
}

async function listItems(env) {
    await db(env);
    await migrateFromKv(env).catch(() => {});
    const { results } = await env.DB.prepare('SELECT key, exp, meta FROM items WHERE exp > ? ORDER BY key LIMIT 500').bind(nowS()).all();
    return json({ items: results.map(r => ({ key: r.key, exp: r.exp, ...JSON.parse(r.meta) })) });
}

async function saveItem(env, item) {
    await db(env);
    const { key, exp, ...meta } = item;
    await env.DB.batch([
        env.DB.prepare('INSERT OR REPLACE INTO items (key, exp, meta) VALUES (?, ?, ?)').bind(key, exp, JSON.stringify(meta)),
        env.DB.prepare('DELETE FROM items WHERE exp <= ?').bind(nowS()),
    ]);
}

async function getItem(env, key, inline) {
    const { value, metadata } = await env.DROP.getWithMetadata(key, { type: 'arrayBuffer' });
    if (!value || !metadata) return json({ error: 'Gone' }, 404);
    if (metadata.k !== 'file')
        return new Response(value, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'private, no-store' } });

    // Only show images/PDFs/video/audio inline; everything else downloads.
    const safeInline = inline && /^(image\/(png|jpeg|gif|webp|avif)|application\/pdf|video\/|audio\/)/.test(metadata.t);
    const type = safeInline ? metadata.t : 'application/octet-stream';
    const name = encodeURIComponent(metadata.n).replace(/['()]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
    return new Response(value, {
        headers: {
            'content-type': type,
            'content-disposition': `${safeInline ? 'inline' : 'attachment'}; filename="${metadata.n.replace(/[^\x20-\x7e]|["\\]/g, '_')}"; filename*=UTF-8''${name}`,
            'cache-control': 'private, max-age=86400, immutable',
            'x-content-type-options': 'nosniff',
            'content-security-policy': "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; sandbox",
        },
    });
}

// ---------- push notifications ----------
// Web Push with VAPID (RFC 8292) and aes128gcm payload encryption (RFC 8291),
// done with WebCrypto so there are no dependencies.

function devId(req) {
    const id = req.headers.get('x-device') || '';
    return /^[a-z0-9]{12,32}$/.test(id) ? id : '';
}

const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const cat = (...parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };
const utf8 = s => new TextEncoder().encode(s);

function vapidJwk(env) {
    if (!env.VAPID_PRIVATE) return null;
    try { return JSON.parse(env.VAPID_PRIVATE); } catch { return null; }
}

async function vapidPublic(env) {
    const jwk = vapidJwk(env);
    return jwk ? b64u(cat(new Uint8Array([4]), unb64u(jwk.x), unb64u(jwk.y))) : null;
}

async function subscribe(req, env) {
    const id = devId(req);
    let body = {};
    try { body = await req.json(); } catch {}
    const sub = body.sub;
    if (!id || !sub || typeof sub.endpoint !== 'string' || !/^https:\/\//.test(sub.endpoint) || !sub.keys?.p256dh || !sub.keys?.auth)
        return json({ error: 'bad subscription' }, 400);
    await db(env);
    await env.DB.prepare('INSERT OR REPLACE INTO subs (id, sub, exp) VALUES (?, ?, ?)')
        .bind(id, JSON.stringify({ endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } }), nowS() + 90 * 86400).run();
    return json({ ok: true });
}

async function notifyOthers(env, origin, item) {
    const jwk = vapidJwk(env);
    if (!jwk) { console.log('push: no VAPID key'); return; }
    await db(env);
    const { results: subs } = await env.DB.prepare('SELECT id, sub FROM subs WHERE exp > ? AND id != ?').bind(nowS(), origin || '').all();
    const title = `from ${item.d.toLowerCase()}`;
    const body = item.k === 'file' ? item.n : item.p;
    const payload = utf8(JSON.stringify({ title, body: clip(body, 140), key: item.key }));
    await Promise.all(subs.map(async row => {               // the sender is left out by the query
        const r = await sendPush(JSON.parse(row.sub), payload, jwk).catch(e => { console.log('push error', e.message); return null; });
        if (r && (r.status === 404 || r.status === 410))      // unsubscribed
            await env.DB.prepare('DELETE FROM subs WHERE id = ?').bind(row.id).run();
    }));
}

async function sendPush(sub, payload, jwk) {
    const endpoint = new URL(sub.endpoint);
    const enc = await encrypt(payload, unb64u(sub.keys.p256dh), unb64u(sub.keys.auth));
    const jwt = await vapidJwt(`${endpoint.protocol}//${endpoint.host}`, jwk);
    return fetch(sub.endpoint, {
        method: 'POST',
        headers: {
            'authorization': `vapid t=${jwt}, k=${b64u(cat(new Uint8Array([4]), unb64u(jwk.x), unb64u(jwk.y)))}`,
            'content-encoding': 'aes128gcm',
            'content-type': 'application/octet-stream',
            'ttl': '86400',
            'urgency': 'high',
        },
        body: enc,
    });
}

async function vapidJwt(aud, jwk) {
    const head = b64u(utf8(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
    const claims = b64u(utf8(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://github.com/Mann0801/drop' })));
    const key = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: jwk.x, y: jwk.y, d: jwk.d }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, utf8(`${head}.${claims}`));
    return `${head}.${claims}.${b64u(sig)}`;
}

async function hmac(key, data) {
    const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return new Uint8Array(await crypto.subtle.sign('HMAC', k, data));
}

async function encrypt(payload, uaPublic, authSecret) {
    const local = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    const asPublic = new Uint8Array(await crypto.subtle.exportKey('raw', local.publicKey));
    const uaKey = await crypto.subtle.importKey('raw', uaPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, local.privateKey, 256));

    const prkKey = await hmac(authSecret, shared);
    const ikm = (await hmac(prkKey, cat(utf8('WebPush: info\0'), uaPublic, asPublic, new Uint8Array([1])))).slice(0, 32);
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const prk = await hmac(salt, ikm);
    const cek = (await hmac(prk, cat(utf8('Content-Encoding: aes128gcm\0'), new Uint8Array([1])))).slice(0, 16);
    const nonce = (await hmac(prk, cat(utf8('Content-Encoding: nonce\0'), new Uint8Array([1])))).slice(0, 12);

    const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(payload, new Uint8Array([2]))));
    const header = new Uint8Array(21);
    header.set(salt, 0);
    new DataView(header.buffer).setUint32(16, 4096);
    header[20] = asPublic.length;
    return cat(header, asPublic, ct);
}

// ---------- helpers ----------

function clip(s, n) { return s.length > n ? s.slice(0, n) : s; }

function json(data, status = 200, extra = {}) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...extra },
    });
}

const SECURITY_HEADERS = {
    'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self'; frame-ancestors 'none'",
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
    'cache-control': 'no-store',
};

const MANIFEST = {
    name: 'Drop',
    short_name: 'Drop',
    start_url: '/',
    display: 'standalone',
    background_color: '#111214',
    theme_color: '#111214',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
    share_target: { action: '/', method: 'GET', params: { title: 'title', text: 'text', url: 'url' } },
};

const SW = `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch {}
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    wins.forEach(w => w.postMessage('refresh'));
    if (wins.some(w => w.visibilityState === 'visible' && w.focused)) return;   // already looking at it
    await self.registration.showNotification(d.title || 'drop', {
      body: d.body || 'something new', tag: d.key || 'drop', icon: '/icon.svg', badge: '/icon.svg', data: d,
      vibrate: [180, 80, 180], renotify: true, requireInteraction: false, silent: false,
    });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (wins.length) return wins[0].focus();
    return self.clients.openWindow('/');
  })());
});`;

const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#1b1c1f"/><rect x="196" y="196" width="120" height="120" rx="24" fill="#8fd18f"/></svg>`;
