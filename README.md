# Drop

A tiny private page for passing text, links and files between your own devices: phone, laptop, a college PC, anything with a browser. Everything deletes itself after 24 hours.

Runs on Cloudflare Workers, KV and D1, entirely on the free tier. No server, no build step.

<img src="docs/screenshot.png" width="360" alt="Drop">

## Features

- Send text, links, images or any file up to 25 MB
- Paste a screenshot with Ctrl+V, drag and drop files, or pick them
- Items expire automatically after 24 hours (shows time left)
- Password login, 30-day session per device, lockout after 10 wrong tries
- Shows what you send instantly, and the list refreshes live
- Push notifications: your phone buzzes when the laptop sends something, and the other way round, even with Drop closed
- Filter tabs for text, links and files
- Installable on Android (Add to Home screen) and shows up in the share menu for links and text
- Images, PDFs, audio and video open in the browser; other files download

## Deploy your own

You need a free [Cloudflare](https://dash.cloudflare.com) account and Node.js.

```sh
git clone https://github.com/Mann0801/drop && cd drop
npm install
npx wrangler login
npx wrangler kv namespace create DROP   # copy the id into wrangler.toml
npx wrangler d1 create drop-db          # copy the database_id into wrangler.toml
npx wrangler deploy
npx wrangler secret put PASSWORD        # type the password you want
```

For push notifications, generate a VAPID key pair once and store the private key as a JWK:

```sh
node -e "crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign']).then(k=>crypto.subtle.exportKey('jwk',k.privateKey)).then(j=>console.log(JSON.stringify(j)))" | npx wrangler secret put VAPID_PRIVATE
```

Wrangler prints your link, something like `https://drop.<your-subdomain>.workers.dev`.

To change the password later, run `npx wrangler secret put PASSWORD` again. This also logs out every device.

### Run locally

```sh
echo 'PASSWORD=test' > .dev.vars
npx wrangler dev
```

## How it works

- `src/index.js`: the Worker. Login, the items API and file downloads.
- `src/page.js`: the whole web page (HTML, CSS and JS in one string).
- Each item's content is one KV entry with a 24-hour expiry. Its details (name, size, type, sender device) are a row in D1, so the list the page polls is one cheap SQL query and never touches KV's 1,000 list operations a day. Tables are created on first use.
- Sessions are an expiry time signed with HMAC, kept in an HttpOnly cookie. Writes also need a custom header, which blocks cross-site form posts.
- Notifications are standard Web Push (VAPID + aes128gcm encryption), implemented with WebCrypto, so there are no dependencies. Each browser gets a random device ID, so the device that sent something isn't notified about it.

## Limits (free tier)

- 25 MB per file (KV value limit)
- 1,000 sends + deletes a day (KV writes), 100,000 page and API requests a day
- 1 GB total storage

## License

MIT
