// Drop: a private page for passing text, links and files between your devices.
// Everything is deleted automatically after 24 hours.

import { PAGE } from './page.js';

const TTL = 24 * 60 * 60;            // seconds an item is kept
const MAX_FILE = 25 * 1024 * 1024;   // Workers KV limit per value
const SESSION_DAYS = 30;
const MAX_FAILS = 10;                // wrong passwords per IP per 15 min

export default {
    async fetch(req, env) {
        try {
            return await route(req, env);
        } catch (e) {
            return json({ error: 'Something went wrong' }, 500);
        }
    },
};

async function route(req, env) {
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
    if (path === '/api/items' && req.method === 'POST') return addItem(req, env);

    let p = path; try { p = decodeURIComponent(path); } catch {}
    const m = p.match(/^\/api\/items\/(i:[0-9]{13}:[a-z0-9]{8})$/);
    if (m && req.method === 'GET') return getItem(env, m[1], url.searchParams.has('inline'));
    if (m && req.method === 'DELETE') {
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

async function addItem(req, env) {
    const form = await req.formData();
    const file = form.get('file');
    const now = Date.now();
    const key = newKey();
    const from = device(req);

    if (file && typeof file === 'object') {
        if (file.size > MAX_FILE) return json({ error: 'Max 25 MB per file' }, 413);
        const meta = { k: 'file', n: clip(file.name || 'file', 120), t: clip(file.type || 'application/octet-stream', 80), s: file.size, c: now, d: from };
        await env.DROP.put(key, await file.arrayBuffer(), { expirationTtl: TTL, metadata: meta });
        return json({ ok: true, item: { key, exp: Math.floor(now / 1000) + TTL, ...meta } });
    }

    const text = String(form.get('text') || '').trim();
    if (!text) return json({ error: 'Nothing to send' }, 400);
    if (text.length > 200000) return json({ error: 'Text too long' }, 413);
    const isLink = /^https?:\/\/\S+$/i.test(text);
    const meta = { k: isLink ? 'link' : 'text', p: clip(text, 300), s: text.length, c: now, d: from };
    await env.DROP.put(key, text, { expirationTtl: TTL, metadata: meta });
    return json({ ok: true, item: { key, exp: Math.floor(now / 1000) + TTL, ...meta } });
}

async function listItems(env) {
    const items = [];
    let cursor;
    do {
        const r = await env.DROP.list({ prefix: 'i:', cursor, limit: 1000 });
        for (const k of r.keys) if (k.metadata) items.push({ key: k.name, exp: k.expiration, ...k.metadata });
        cursor = r.list_complete ? null : r.cursor;
    } while (cursor && items.length < 500);
    return json({ items });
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
    background_color: '#161616',
    theme_color: '#161616',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
    share_target: { action: '/', method: 'GET', params: { title: 'title', text: 'text', url: 'url' } },
};

const SW = `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});`;

const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#161616"/><rect x="196" y="196" width="120" height="120" rx="24" fill="#8fd18f"/></svg>`;
