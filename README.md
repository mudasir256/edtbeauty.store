# Edit Beauty Pakistan — edtbeauty.store

A static Next.js store with **no backend of its own**. Pages are plain files on Cloudflare's CDN, so ad traffic
cannot overload them. Orders go to a **Google Sheet** through a free Google Apps Script. You manage orders at
**edtbeauty.store/admin** (or straight in the sheet).

```
Meta / TikTok ad ──▶ edtbeauty.store (static, Cloudflare)
                          │ order form (POST)
                          ▼
                Google Apps Script  ──▶  Google Sheet (Orders · Latest · Dashboard)
                          ▲                     │
          /admin (password) ─ list / update     └─▶ Telegram alert for every new order
```

## Run it on your computer

```bash
npm install
npm run mock                                              # fake Google, runs the real Code.gs
NEXT_PUBLIC_ORDER_ENDPOINT=http://localhost:8787 npm run dev
```

Open http://localhost:3000 and place a test order, then open http://localhost:3000/admin (password `admin123`).
The mock keeps orders in memory only.

## 1. Connect Google Sheets (10 minutes)

1. Create a new Google Sheet with the Google account that should own the orders.
2. **Extensions → Apps Script**. Delete what is there and paste all of `sheets/Code.gs`. Save.
3. **Project Settings (gear) → Script properties → Add**:
   | Property | Value |
   |---|---|
   | `ADMIN_PASSWORD` | A long password (16+ characters). You type it at `/admin`. |
   | `TELEGRAM_BOT` | *(optional)* Bot token from @BotFather |
   | `TELEGRAM_CHAT` | *(optional)* Your chat id (message @userinfobot) |
   | `ALERT_EMAIL` | *(optional)* Email for alerts — Gmail allows 100 per day |
4. In the toolbar pick the function **`setup`** → **Run** → allow access. This makes the **Orders**, **Latest** and
   **Dashboard** tabs with colours, dropdowns and formulas. Running it again is safe and keeps your orders.
5. *(optional)* Pick **`testAlert`** → Run, to check that Telegram works.
6. **Deploy → New deployment → Web app** · Execute as **Me** · Who has access **Anyone** → Deploy.
   Copy the URL that ends in `/exec`.

**When you edit `Code.gs` later:** Deploy → Manage deployments → pencil → Version **New version** → Deploy.
The URL stays the same. (Saving alone does not update the live script.)

### What the sheet looks like

- **Orders** — one row per order, newest at the bottom. A new order is lit gold until you change its status.
  The Status column is a dropdown: New · Check · Confirmed · Dispatched · Delivered · Returned · Cancelled.
- **Latest** — newest 300 first, read-only. Best on the phone.
- **Dashboard** — today's orders and COD, the pipeline, delivery success rate, and orders by source, product and city.

`Check` = the form was filled in under 2 seconds (often a bot). The order is kept; call before you ship it.

## 2. Deploy the site (Cloudflare, free) — already live

The site is hosted on Cloudflare (Workers static assets, the current form of Cloudflare Pages) as the project
**edtbeauty-store**, on `edtbeauty.store` and `www.edtbeauty.store`, with a backup address at
`https://edtbeauty-store.edtbeauty-store.workers.dev`. Settings live in `wrangler.jsonc`. DNS for the domain is
managed in Cloudflare (GoDaddy's nameservers point to Cloudflare), so add future DNS records, such as email, there.

To publish a change:

```bash
npm run build
npx wrangler deploy        # first time on a new computer: npx wrangler login
```

Site settings are baked in at build time, so put them in a `.env.local` file (never committed) before building:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_ORDER_ENDPOINT` | Now `/api/order` (set in `.env.production`: orders by email, below). Later, the `/exec` URL from step 1. While empty, the order form sends people to WhatsApp |
| `NEXT_PUBLIC_WHATSAPP` | Shop WhatsApp in international format: `923334715487` (0333 4715487), set in `.env.production` |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta pixel id |
| `NEXT_PUBLIC_TIKTOK_PIXEL_ID` | TikTok pixel id |
| `NEXT_PUBLIC_GA_ID` | *(optional)* GA4 id |

## Order emails (Resend) — how orders arrive right now

Until the Google Sheet is connected, orders go through a small function on the same Cloudflare Worker
(`worker/index.ts`, at `edtbeauty.store/api/order`), which sends them with **Resend** from
`orders@edtbeauty.store` (domain verified in Resend; its DNS records are in Cloudflare):

- **Shop email** to `editbeauty143@gmail.com` (`ORDER_EMAIL_TO` in `wrangler.jsonc`) for every order: customer,
  phone, address, product, total, ad source, plus "Confirm on WhatsApp" and "Call customer" buttons. Reply goes to
  the customer if they gave an email.
- **Customer confirmation** to the customer's email, when they filled in the optional email field.
- The worker charges prices from `lib/products.ts`, not the browser's. The same order key, or the same phone
  ordering the same product within 6 hours, is not emailed twice. `[CHECK]` in the subject = form filled in
  under 2 seconds (often a bot); call before shipping.
- If the shop email cannot be sent, the customer sees the WhatsApp fallback, so no order is silently lost.

The Resend API key is a Worker **secret**, never in the code. To set or replace it, either run
`npx wrangler secret put RESEND_API_KEY` here, or in Cloudflare: Workers & Pages → edtbeauty-store → Settings →
Variables and Secrets → Add → type **Secret**, name `RESEND_API_KEY`.

**Limits:** Resend's free plan allows about 100 emails a day and 3,000 a month (check resend.com/pricing). An
order with a customer email uses 2. Past the limit, orders fall back to WhatsApp, so upgrade Resend or connect the
Google Sheet before ad spend grows.

## Admin panel — edtbeauty.store/admin

- Live list, refreshes every 30 s. A new order plays a chime, shows a "new" tag and updates the tab title.
  Click **Alerts** once to also get desktop notifications.
- Search by name, phone, order ID, city or tracking. Filter by status, date range and ad source.
- One click per step: **Confirm → Dispatch → Delivered**. The WhatsApp button opens a ready English
  confirmation (or tracking) message to the customer.
- Order drawer: call, copy a packing slip, set courier + tracking, add notes, set any status.
- **CSV** downloads the filtered list (opens in Excel).

The admin page itself holds no data. Orders are only returned to someone who sends the right password, which
lives in Script properties, never in the website code.

## Prices and products

Edit `lib/products.ts` (names, copy, images, packages, prices), then:

```bash
npm run sync:sheets
```

This copies the price table into `sheets/Code.gs`. Paste the new `Code.gs` into Apps Script and deploy a new
version. **The script charges its own prices, not the browser's**, so a visitor cannot change a total.
Delivery is free on every order, all over Pakistan (`deliveryFee: 0` in `lib/site.ts`).

Product photos are in `public/products/<product>/<n>-640.webp` and `-1200.webp`.

## Will it hold up under ad traffic?

- **Pages:** static files on Cloudflare's CDN — no server to crash, unlimited free requests.
- **Orders:** each order is one short write to the sheet (under a second). Two orders never collide: the script
  queues them with a lock and gives each a unique number (EB-10001, EB-10002 …).
- **No duplicates:** the browser retries up to 4 times if the network drops, with the same order key, so a retry
  never makes a second row. The same phone ordering the same product within 6 hours counts as one order.
- **Limits to know:** Google allows about 30 script runs at the same moment per account, and each order takes
  under a second. That is roughly a few thousand orders a day in practice. If you ever go far beyond that, move the
  orders to a database; the site does not need to change.
- If saving fails after all retries, the customer is shown a WhatsApp button pre-filled with their order.

## Pixels and tracking

- `ViewContent` on product view, `InitiateCheckout` on the first keystroke in the form, and **`Purchase` only
  after the sheet confirms the order** (TikTok: `CompletePayment`). Purchase carries the order ID as `eventID`,
  ready for de-duplication if you add the Conversions API later.
- The source (TikTok / Facebook / Instagram / Google / Direct) and `utm_campaign` are saved with every order.
  Use links like `https://edtbeauty.store/?utm_source=tiktok&utm_campaign=gluta_nov`.

## Reviews

Add customer reviews in **`lib/reviews.ts`**. It has one list per product, with an example line to copy:

```ts
"glutawhite-advance-night-cream": [
  { name: "Customer name", city: "Lahore", text: "What they wrote.", rating: 5, photo: "/reviews/ayesha-1.jpg", date: "2026-12-19" },
],
```

- `name`, `city`, `text` are required; `rating` (1–5) defaults to 5; `photo`, `date` and `source` are optional.
- Put photos in `public/reviews/` (jpg, png or webp, ideally under 300 KB) and refer to them as `/reviews/<file>`.
- The reviews section (above the FAQ, on the homepage for GlutaWhite and on each product page) appears by itself
  once a product has a review. The average rating is also sent to Google for star ratings in search.
- Then publish (`npm run build` and `npx wrangler deploy`). Stop `npm run dev` first, or build in a copy: both
  use the `.next` folder, and building while dev runs breaks the dev server until it restarts.
- Only real reviews from real buyers, with their permission to show their name and photo.

## Before you run ads

- Add **real** customer reviews in `lib/reviews.ts` (with permission). The reviews section stays hidden until you do.
- Meta and TikTok often reject ads whose landing page shows before/after photos or weight-loss claims. The gallery
  keeps the Dubai images (GlutaWhite image 6, NICONI images 4–5); move them out of `images` for products you
  advertise if an ad is rejected.
- Never list a weight-loss / slimming product on this site: TikTok rejects every ad pointing at the domain
  ("Prohibited Industry - Weight Loss" in Pakistan), because each page links to every product. The By Rubina
  Weightless Solution was removed for this reason (Dec 2026).
- Use Sales / Conversion campaigns once the pixels have Purchase events.
# edtbeauty.store
