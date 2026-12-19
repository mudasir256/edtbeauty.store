/**
 * Cloudflare Worker for edtbeauty.store.
 *
 * Every path except /api/* is served straight from the static build in ./out (see wrangler.jsonc).
 * POST /api/order takes an order from the site's order form and sends two emails through Resend:
 *   1. to the shop (ORDER_EMAIL_TO): every order, with all details. If this email fails, the order fails,
 *      and the form offers the customer WhatsApp instead, so no order is silently lost.
 *   2. to the customer, if they gave an email: a confirmation (best effort, after the response).
 *
 * Prices are always taken from lib/products.ts here on the server; the browser cannot change them.
 * The Resend key is a Worker secret:  npx wrangler secret put RESEND_API_KEY
 */
import { products } from "../lib/products";
import { deliveryFor, deliveryWindow, formatPkr, normalizePhone } from "../lib/site";

interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  RESEND_API_KEY?: string;
  ORDER_EMAIL_TO?: string;
  ORDER_EMAIL_FROM?: string;
  /** Only for local tests: point Resend calls at a mock server. */
  RESEND_API_URL?: string;
}
interface Ctx {
  waitUntil(p: Promise<unknown>): void;
}

const SIX_HOURS = 6 * 60 * 60;

export default {
  async fetch(req: Request, env: Env, ctx: Ctx): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === "/api/order" || url.pathname === "/api/order/") {
      if (req.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);
      try {
        return await handleOrder(req, env, ctx);
      } catch (err) {
        console.error("order failed", err);
        return json({ ok: false, error: "We couldn't save your order right now. Please try again." }, 500);
      }
    }
    if (url.pathname === "/api/client-error") {
      // Crash reports from visitors' browsers (lib/recover.ts). They only go to the Worker logs.
      if (req.method !== "POST") return new Response(null, { status: 405 });
      const raw = (await req.text()).slice(0, 4000);
      console.error("client-error", raw, req.headers.get("cf-ipcountry") || "");
      return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    }
    return env.ASSETS.fetch(req);
  },
};

type Body = Record<string, unknown>;

async function handleOrder(req: Request, env: Env, ctx: Ctx) {
  const raw = await req.text();
  if (raw.length > 10_000) return json({ ok: false, error: "Request too large." }, 413);
  let b: Body;
  try {
    b = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: "Invalid request." }, 400);
  }

  // The admin panel (login/list/update) needs the Google Sheet backend, which is not connected yet.
  if (b.action && b.action !== "order")
    return json({ ok: false, error: "The admin panel works once the Google Sheet is connected. Orders arrive by email for now." });

  // Honeypot: real people never see or fill the "website" field.
  if (str(b.website, 200)) return json({ ok: true, orderId: "EB-0", spam: true });

  const key = str(b.key, 64);
  const cache = new OrderCache(new URL(req.url).origin);
  if (key) {
    const seen = await cache.get(`key/${key}`);
    if (seen) return json({ ok: true, orderId: seen, repeat: true });
  }

  const name = str(b.name, 80);
  const phone = normalizePhone(str(b.phone, 20));
  const city = str(b.city, 60);
  const address = str(b.address, 400);
  const note = str(b.note, 300);
  const email = str(b.email, 120).toLowerCase();
  if (name.length < 3) return json({ ok: false, error: "Please enter your full name." });
  if (!phone) return json({ ok: false, error: "Please enter your phone number as 03XXXXXXXXX." });
  if (city.length < 2) return json({ ok: false, error: "Please enter your city." });
  if (address.length < 10) return json({ ok: false, error: "Please enter your full address (house, street, area)." });
  if (email && !/^[^\s@<>()",;]+@[^\s@<>()",;]+\.[a-z]{2,}$/i.test(email))
    return json({ ok: false, error: "Please enter a valid email, or leave it blank." });

  const product = products.find((p) => p.slug === str(b.sku, 80));
  const pkg = product?.packages.find((p) => p.id === str(b.pkg, 40));
  if (!product || !pkg) return json({ ok: false, error: "This package is no longer available. Please refresh the page." });
  const subtotal = pkg.price;
  const delivery = deliveryFor(subtotal);
  const total = subtotal + delivery;

  // Same phone + same product within 6 hours: still a new order (a customer may really order again),
  // but the shop email is marked [REPEAT?] with the earlier order id, to check on WhatsApp.
  // True double submits (double tap, network retry) carry the same key and are caught above.
  const dupKey = `dup/${phone}/${product.slug}`;
  const repeatOf = await cache.get(dupKey);

  if (!env.RESEND_API_KEY) {
    console.error("RESEND_API_KEY is not set");
    return json({ ok: false, error: "Online ordering is closed right now. Please order on WhatsApp." });
  }

  const now = new Date();
  const orderId = newOrderId(now);
  const ms = Number(b.ms);
  const order: Order = {
    id: orderId,
    placed: now.toLocaleString("en-GB", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" }),
    check: ms > 0 && ms < 2000,
    repeatOf,
    name,
    phone,
    email,
    city,
    address,
    note,
    product: product.name,
    pkg: pkg.label,
    qty: pkg.qty,
    subtotal,
    delivery,
    total,
    source: str(b.source, 30) || "Direct",
    campaign: str(b.campaign, 80),
    page: str(b.page, 200),
    eta: deliveryWindow(now),
  };

  const to = env.ORDER_EMAIL_TO || "editbeauty143@gmail.com";
  const from = env.ORDER_EMAIL_FROM || "Edit Beauty <orders@edtbeauty.store>";
  const idem = key || orderId;

  // 1) The shop's copy must go out, or the order is reported as failed.
  const shop = await sendEmail(env, `shop-${idem}`, {
    from,
    to: [to],
    reply_to: email || undefined,
    subject: `${repeatOf ? "[REPEAT?] " : ""}${order.check ? "[CHECK] " : ""}New order ${orderId} · ${formatPkr(total)} · ${name} (${city})`,
    html: shopEmailHtml(order),
    text: shopEmailText(order),
    tags: [{ name: "type", value: "shop_order" }],
  });
  if (!shop.ok) {
    console.error("shop email failed", shop.status, shop.body);
    return json({ ok: false, error: "We couldn't save your order right now. Please try again." });
  }

  if (key) await cache.put(`key/${key}`, orderId);
  await cache.put(dupKey, orderId);

  // 2) The customer's confirmation never holds up or fails the order.
  if (email) {
    ctx.waitUntil(
      sendEmail(env, `customer-${idem}`, {
        from,
        to: [email],
        reply_to: to,
        subject: `Your Edit Beauty order ${orderId} is received`,
        html: customerEmailHtml(order),
        text: customerEmailText(order),
        tags: [{ name: "type", value: "customer_confirmation" }],
      }).then((r) => {
        if (!r.ok) console.error("customer email failed", r.status, r.body);
      }),
    );
  }

  return json({ ok: true, orderId, total });
}

/* ───────────── helpers ───────────── */

type Order = {
  id: string;
  placed: string;
  check: boolean;
  /** Earlier order id from the same phone for the same product within 6 hours, or "". */
  repeatOf: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  note: string;
  product: string;
  pkg: string;
  qty: number;
  subtotal: number;
  delivery: number;
  total: number;
  source: string;
  campaign: string;
  page: string;
  eta: string;
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function str(v: unknown, max: number) {
  return typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max) : "";
}

/** EB-YYMMDD-XXXX in Pakistan time; 4 random characters without look-alikes (0/O, 1/I). */
function newOrderId(now: Date) {
  const pk = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Karachi" }));
  const d = `${String(pk.getFullYear()).slice(2)}${String(pk.getMonth() + 1).padStart(2, "0")}${String(pk.getDate()).padStart(2, "0")}`;
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const tail = Array.from(bytes, (x) => alphabet[x % alphabet.length]).join("");
  return `EB-${d}-${tail}`;
}

/**
 * Short-lived memory of recent orders (6 h) in Cloudflare's edge cache: a retried submit (same key)
 * returns the same order id without a second email, and a new order from the same phone for the same
 * product is flagged [REPEAT?] in the shop email. Best effort, per data centre.
 */
class OrderCache {
  constructor(private origin: string) {}
  private url(k: string) {
    return `${this.origin}/__order-cache/${encodeURIComponent(k)}`;
  }
  private get store() {
    return (caches as unknown as { default: Cache }).default;
  }
  async get(k: string) {
    const r = await this.store.match(this.url(k));
    return r ? r.text() : "";
  }
  async put(k: string, v: string) {
    await this.store.put(this.url(k), new Response(v, { headers: { "Cache-Control": `max-age=${SIX_HOURS}` } }));
  }
}

async function sendEmail(env: Env, idempotencyKey: string, payload: Record<string, unknown>) {
  const res = await fetch(`${env.RESEND_API_URL || "https://api.resend.com"}/emails`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey.slice(0, 256),
    },
    body: JSON.stringify(payload),
  });
  return { ok: res.ok, status: res.status, body: res.ok ? "" : (await res.text()).slice(0, 500) };
}

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function waNumber(phone: string) {
  return "92" + phone.slice(1);
}

/* ───────────── emails ───────────── */

const INK = "#16140F";
const GOLD = "#8A6418";
const CREAM = "#F6F0E4";
const LIGHT = "#FDFBF6";
const STONE = "#6B655A";

function shell(title: string, body: string) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>
<body style="margin:0;background:${CREAM};font-family:Georgia,'Times New Roman',serif;color:${INK}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${LIGHT};border:1px solid #E6D9BC;border-radius:20px;overflow:hidden">
<tr><td style="background:${INK};padding:22px 28px;text-align:center">
<div style="font-family:Georgia,serif;font-size:22px;letter-spacing:6px;color:#FDFBF6">EDIT BEAUTY</div>
<div style="font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;color:#C4973F;margin-top:6px">RADIANCE, BY RITUAL</div>
</td></tr>
<tr><td style="padding:28px">${body}</td></tr>
<tr><td style="padding:18px 28px;border-top:1px solid #EFE6D2;font-family:Arial,sans-serif;font-size:11px;color:${STONE};text-align:center">
edtbeauty.store · Cash on delivery across Pakistan</td></tr>
</table></td></tr></table></body></html>`;
}

function rows(items: [string, string][]) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-family:Arial,sans-serif;font-size:14px">${items
    .map(
      ([k, v]) =>
        `<tr><td style="padding:7px 0;color:${STONE};vertical-align:top;width:38%">${esc(k)}</td><td style="padding:7px 0;color:${INK}">${v}</td></tr>`,
    )
    .join("")}</table>`;
}

function shopEmailHtml(o: Order) {
  const wa = `https://wa.me/${waNumber(o.phone)}?text=${encodeURIComponent(
    `Hello ${o.name}, this is Edit Beauty. We would like to confirm your order ${o.id} (${o.product} — ${o.pkg}, ${formatPkr(o.total)} COD). Address: ${o.address}, ${o.city}. Is this correct?`,
  )}`;
  const body = `
<p style="margin:0 0 4px;font-family:Arial,sans-serif;font-size:11px;letter-spacing:2px;color:${GOLD}">NEW ORDER${o.check ? " · PLEASE CHECK (form filled very fast)" : ""}${o.repeatOf ? ` · REPEAT? Same phone ordered ${esc(o.repeatOf)} in the last 6 hours` : ""}</p>
<h1 style="margin:0;font-size:26px;font-weight:normal">${esc(o.id)}<br><span style="white-space:nowrap">${esc(formatPkr(o.total))}</span></h1>
<p style="margin:6px 0 22px;font-family:Arial,sans-serif;font-size:13px;color:${STONE}">${esc(o.placed)} (Pakistan time)</p>
${rows([
  ["Customer", `<strong>${esc(o.name)}</strong>`],
  ["Phone", `<a href="tel:${esc(o.phone)}" style="color:${INK}">${esc(o.phone)}</a>`],
  ["Email", o.email ? esc(o.email) : "—"],
  ["City", esc(o.city)],
  ["Address", esc(o.address)],
  ["Note", o.note ? esc(o.note) : "—"],
])}
<div style="height:1px;background:#EFE6D2;margin:16px 0"></div>
${rows([
  ["Product", esc(o.product)],
  ["Set", `${esc(o.pkg)} (${o.qty} pc)`],
  ["Subtotal", esc(formatPkr(o.subtotal))],
  ["Delivery", o.delivery ? esc(formatPkr(o.delivery)) : "Free"],
  ["COD total", `<strong>${esc(formatPkr(o.total))}</strong>`],
])}
<div style="height:1px;background:#EFE6D2;margin:16px 0"></div>
${rows([
  ["Source", esc(o.source) + (o.campaign ? ` · ${esc(o.campaign)}` : "")],
  ["Page", esc(o.page || "—")],
])}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:24px"><tr>
<td style="background:#1E7A4F;border-radius:999px"><a href="${esc(wa)}" style="display:inline-block;padding:13px 22px;font-family:Arial,sans-serif;font-size:13px;color:#fff;text-decoration:none">Confirm on WhatsApp</a></td>
<td style="width:10px"></td>
<td style="border:1px solid ${INK};border-radius:999px"><a href="tel:${esc(o.phone)}" style="display:inline-block;padding:12px 22px;font-family:Arial,sans-serif;font-size:13px;color:${INK};text-decoration:none">Call customer</a></td>
</tr></table>`;
  return shell(`New order ${o.id}`, body);
}

function shopEmailText(o: Order) {
  return [
    `NEW ORDER ${o.id}${o.check ? " (CHECK: form filled very fast)" : ""}`,
    ...(o.repeatOf ? [`REPEAT? Same phone ordered ${o.repeatOf} in the last 6 hours. Confirm on WhatsApp it is a new order.`] : []),
    `${o.placed} (Pakistan time)`,
    "",
    `Customer: ${o.name}`,
    `Phone: ${o.phone}`,
    `Email: ${o.email || "-"}`,
    `City: ${o.city}`,
    `Address: ${o.address}`,
    `Note: ${o.note || "-"}`,
    "",
    `Product: ${o.product}`,
    `Set: ${o.pkg} (${o.qty} pc)`,
    `Subtotal: ${formatPkr(o.subtotal)}`,
    `Delivery: ${o.delivery ? formatPkr(o.delivery) : "Free"}`,
    `COD total: ${formatPkr(o.total)}`,
    "",
    `Source: ${o.source}${o.campaign ? ` / ${o.campaign}` : ""}`,
    `WhatsApp: https://wa.me/${waNumber(o.phone)}`,
  ].join("\n");
}

function customerEmailHtml(o: Order) {
  const first = o.name.split(" ")[0];
  const body = `
<p style="margin:0 0 4px;font-family:Arial,sans-serif;font-size:11px;letter-spacing:2px;color:${GOLD}">ORDER RECEIVED</p>
<h1 style="margin:0;font-size:28px;font-weight:normal">Thank you, <em style="color:${GOLD}">${esc(first)}</em>!</h1>
<p style="margin:12px 0 22px;font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:${STONE}">
We have received your cash on delivery order. Our team will call or WhatsApp you shortly to confirm it, then your parcel is on its way.</p>
<div style="background:${CREAM};border-radius:14px;padding:16px 18px">
${rows([
  ["Order", `<strong>${esc(o.id)}</strong>`],
  ["Product", `${esc(o.product)} · ${esc(o.pkg)}`],
  ["Delivery", o.delivery ? esc(formatPkr(o.delivery)) : "Free"],
  ["Pay on delivery", `<strong>${esc(formatPkr(o.total))}</strong>`],
  ["Expected", esc(o.eta)],
])}
</div>
<p style="margin:20px 0 6px;font-family:Arial,sans-serif;font-size:12px;letter-spacing:1.5px;color:${GOLD}">DELIVERING TO</p>
<p style="margin:0;font-family:Arial,sans-serif;font-size:14px;line-height:1.6">${esc(o.name)}<br>${esc(o.address)}<br>${esc(o.city)} · ${esc(o.phone)}</p>
<ol style="margin:22px 0 0;padding-left:18px;font-family:Arial,sans-serif;font-size:13px;line-height:1.8;color:${STONE}">
<li>We confirm your order on WhatsApp or by phone.</li>
<li>Your parcel is dispatched.</li>
<li>Pay the rider in cash when it arrives.</li>
</ol>
<p style="margin:22px 0 0;font-family:Arial,sans-serif;font-size:13px;color:${STONE}">Something not right? Just reply to this email.</p>`;
  return shell(`Order ${o.id} received`, body);
}

function customerEmailText(o: Order) {
  return [
    `Thank you, ${o.name.split(" ")[0]}!`,
    "",
    "We have received your cash on delivery order. Our team will call or WhatsApp you shortly to confirm it.",
    "",
    `Order: ${o.id}`,
    `Product: ${o.product} · ${o.pkg}`,
    `Delivery: ${o.delivery ? formatPkr(o.delivery) : "Free"}`,
    `Pay on delivery: ${formatPkr(o.total)}`,
    `Expected: ${o.eta}`,
    "",
    `Delivering to: ${o.name}, ${o.address}, ${o.city} (${o.phone})`,
    "",
    "Something not right? Just reply to this email.",
    "Edit Beauty · edtbeauty.store",
  ].join("\n");
}
