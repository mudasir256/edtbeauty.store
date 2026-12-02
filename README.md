# Edit Beauty Pakistan — edtbeauty.store

A static Next.js store with **no backend of its own**. Pages are plain files on Cloudflare's CDN, so ad traffic
cannot overload them. Orders go to a **Google Sheet** through a free Google Apps Script. You manage orders at
**edtbeauty.store/admin** (or straight in the sheet).

```
Meta / TikTok ad ──▶ edtbeauty.store (static, Cloudflare Pages)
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

## 2. Deploy the site (Cloudflare Pages, free)

1. Push this folder to GitHub. In Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**.
2. Build command `npm run build` · Output directory `out` · Environment variables:
   | Variable | Value |
   |---|---|
   | `NEXT_PUBLIC_ORDER_ENDPOINT` | The `/exec` URL from step 1 |
   | `NEXT_PUBLIC_WHATSAPP` | Your WhatsApp number, e.g. `923001234567` |
   | `NEXT_PUBLIC_META_PIXEL_ID` | Meta pixel id |
   | `NEXT_PUBLIC_TIKTOK_PIXEL_ID` | TikTok pixel id |
   | `NEXT_PUBLIC_GA_ID` | *(optional)* GA4 id |
3. **Custom domains → edtbeauty.store**. SSL is automatic.

These values are baked in at build time: after changing one, run **Retry deployment**.

## Admin panel — edtbeauty.store/admin

- Live list, refreshes every 30 s. A new order plays a chime, shows a "new" tag and updates the tab title.
  Click **Alerts** once to also get desktop notifications.
- Search by name, phone, order ID, city or tracking. Filter by status, date range and ad source.
- One click per step: **Confirm → Dispatch → Delivered**. The WhatsApp button opens a ready Roman-Urdu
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
Delivery is Rs 200, free from Rs 3,499 (`lib/site.ts`).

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

## Before you run ads

- Add **real** customer reviews to `reviews: []` in `lib/products.ts` (with permission). The reviews section stays
  hidden until you do.
- Meta and TikTok often reject ads whose landing page shows before/after photos or weight-loss claims. The gallery
  keeps the Dubai images (GlutaWhite image 6, NICONI images 4–5, the Rubina image); move them out of `images` for
  products you advertise if an ad is rejected.
- Use Sales / Conversion campaigns once the pixels have Purchase events.
# edtbeauty.store
