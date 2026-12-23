# Drop

**Your own private clipboard between devices.** Paste a link on your phone, grab it on your laptop. Drop a screenshot on the laptop, download it on a college PC. Everything deletes itself after 24 hours.

It runs on Cloudflare's free tier, so it costs nothing, works when your computer is off, and opens in any browser. There's no app to install and no account to sign up for, just one password that you set.

<p>
  <img src="docs/screenshot.png" width="320" alt="Drop on a phone, showing a list of sent text, links and images">
  &nbsp;&nbsp;
  <img src="docs/login.png" width="320" alt="Drop login screen">
</p>

## Why

Moving a link or a file from your phone to a computer usually means messaging it to yourself on WhatsApp, emailing it, or logging into Google Drive on a computer that isn't yours. Drop is a single page you open anywhere: paste, send, done. Nothing sticks around, so it's fine to log in on a shared PC.

## What it does

- **Text, links, images and files** up to 25 MB each
- **Paste a screenshot** straight in with Ctrl+V, or drag files onto the page
- **Notifications:** your phone buzzes when the laptop sends something, and the other way round, even with Drop closed
- **Share menu on Android:** add Drop to your home screen and it shows up when you share a link or text from any app
- **Self-cleaning:** every item shows how long it has left, and is gone after 24 hours
- **Instant:** what you send shows up right away, and other devices update within seconds
- **Tabs** for text, links and files; each item shows which device sent it
- **Opens in the browser** for images, PDFs, audio and video; anything else downloads

## Is it safe?

- One password, checked on the server. After 10 wrong tries from the same network, it locks out for 15 minutes.
- Logins last 30 days per device and live in a secure, HttpOnly cookie. Changing the password logs out every device.
- Everything is stored in **your** Cloudflare account, not someone else's server. Items are deleted automatically after 24 hours.
- Notifications are end-to-end encrypted with the standard Web Push encryption.

Drop is meant for one person's devices. Anyone with the password sees everything in it, so don't share the password with people you wouldn't share the files with.

## Get your own

Each person runs their own copy in their own free Cloudflare account. It takes about five minutes.

**You need:** a free [Cloudflare account](https://dash.cloudflare.com/sign-up) and [Node.js](https://nodejs.org) installed.

**1. Download and log in**

```sh
git clone https://github.com/Mann0801/drop
cd drop
npm install
npx wrangler login          # opens your browser to connect your Cloudflare account
```

**2. Create the storage**

```sh
npx wrangler kv namespace create DROP
npx wrangler d1 create drop-db
```

Each command prints an ID. Open `wrangler.toml` and paste them in place of `REPLACE_WITH_KV_ID` and `REPLACE_WITH_D1_ID`.

**3. Put it online and set your password**

```sh
npx wrangler deploy
npx wrangler secret put PASSWORD     # type the password you want, then Enter
```

`deploy` prints your link, something like `https://drop.<your-name>.workers.dev`. Open it, log in, and you're done.

If Cloudflare asks you to pick a `workers.dev` subdomain first, choose one in the dashboard (Workers & Pages) and run `deploy` again.

**4. Notifications (optional)**

Create a key for push notifications, once:

```sh
node -e "crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign']).then(k=>crypto.subtle.exportKey('jwk',k.privateKey)).then(j=>console.log(JSON.stringify(j)))" | npx wrangler secret put VAPID_PRIVATE
```

Then tap the bell in Drop on each device you want notified.

- **Android:** to get pop-up notifications like a chat app, long-press a Drop notification, open its settings and turn on *Pop on screen*.
- **Brave:** turn on *Use Google services for push messaging* in `brave://settings/privacy` first.

**Changing the password:** run `npx wrangler secret put PASSWORD` again.

## Free tier limits

Normal use stays far inside Cloudflare's free plan:

| | Limit |
|---|---|
| File size | 25 MB each |
| Sends + deletes | about 1,000 a day |
| Page loads and refreshes | 100,000 a day |
| Storage | 1 GB at once (and everything expires after 24 h) |

## How it works

Two files, no framework, no build step, no dependencies besides Cloudflare's own CLI.

- `src/index.js` is the Cloudflare Worker: login, the items API, downloads, and push notifications.
- `src/page.js` is the whole web page (HTML, CSS and JavaScript in one string).
- Item contents are stored in **Workers KV** with a 24-hour expiry. The item list (name, size, type, sending device) lives in **D1**, Cloudflare's SQLite database, so the page can refresh often without using up KV's daily list limit.
- Sessions are an expiry time signed with HMAC in an HttpOnly cookie. Every write also needs a custom header, which blocks cross-site form tricks.
- Push notifications use standard Web Push (VAPID + aes128gcm), written with the browser's built-in WebCrypto. Each browser gets a random device ID, so the device that sent something isn't notified about it.

### Run it locally

```sh
echo 'PASSWORD=test' > .dev.vars
npx wrangler dev
```

## License

MIT
