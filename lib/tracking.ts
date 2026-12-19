declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    ttq?: {
      track: (event: string, data?: Record<string, unknown>, opts?: Record<string, unknown>) => void;
      identify?: (data: Record<string, unknown>) => void;
    };
    gtag?: (...args: unknown[]) => void;
  }
}

const TT_NAMES: Record<string, string> = {
  Purchase: "CompletePayment", // TikTok's standard purchase event
  Lead: "SubmitForm",
};

/** TikTok wants products as contents[{content_id…}], not Meta's content_ids (else "Missing content_id"). */
function forTikTok(data: Record<string, unknown>) {
  const ids = Array.isArray(data.content_ids) ? (data.content_ids as string[]) : [];
  if (!ids.length) return data;
  const { content_ids: _ids, num_items, ...rest } = data;
  return {
    ...rest,
    contents: ids.map((id) => ({
      content_id: id,
      content_type: data.content_type || "product",
      content_name: data.content_name,
      quantity: Number(num_items) || 1,
    })),
  };
}

/**
 * Fires one standard event on Meta, TikTok and GA4.
 * eventId lets Meta/TikTok de-duplicate if you add the server-side APIs later.
 */
export function track(event: string, data: Record<string, unknown> = {}, eventId?: string) {
  if (typeof window === "undefined") return;
  try {
    window.fbq?.("track", event, data, eventId ? { eventID: eventId } : undefined);
  } catch {}
  try {
    window.ttq?.track(TT_NAMES[event] || event, forTikTok(data), eventId ? { event_id: eventId } : undefined);
  } catch {}
  try {
    window.gtag?.("event", event === "Purchase" ? "purchase" : event, data);
  } catch {}
}

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Tells TikTok who bought (advanced matching) so it can match the order to a TikTok user.
 * Only SHA-256 hashes leave the browser, never the phone number or email itself.
 * phone is the site's 03XXXXXXXXX form; TikTok hashes the E.164 form (+923XXXXXXXXX).
 * Call it right before track("Purchase"). It never throws and gives up after 1.5 s.
 */
export async function identifyBuyer(phone: string, email = "") {
  if (typeof window === "undefined" || !window.ttq?.identify || !crypto?.subtle) return;
  try {
    const data: Record<string, string> = {};
    if (/^03\d{9}$/.test(phone)) data.phone_number = await sha256("+92" + phone.slice(1));
    const mail = email.trim().toLowerCase();
    if (mail.includes("@")) data.email = await sha256(mail);
    if (Object.keys(data).length) window.ttq.identify(data);
  } catch {}
}

/** Stored on the first landing so the source survives page changes. */
export type Attribution = { source: string; campaign: string; landing: string };

export function readAttribution(): Attribution {
  try {
    const raw = sessionStorage.getItem("eb_attr");
    if (raw) return JSON.parse(raw);
  } catch {}
  return { source: "Direct", campaign: "", landing: "" };
}

export function detectAttribution(): Attribution {
  const q = new URLSearchParams(window.location.search);
  const utm = (q.get("utm_source") || "").toLowerCase();
  const ref = document.referrer.toLowerCase();
  let source = "Direct";
  if (q.get("ttclid") || utm.includes("tiktok") || utm === "tt" || ref.includes("tiktok")) source = "TikTok";
  else if (utm.includes("ig") || utm.includes("instagram") || ref.includes("instagram")) source = "Instagram";
  else if (q.get("fbclid") || utm.includes("fb") || utm.includes("facebook") || utm.includes("meta") || ref.includes("facebook"))
    source = "Facebook";
  else if (q.get("gclid") || utm.includes("google") || ref.includes("google.")) source = "Google";
  else if (utm) source = utm.slice(0, 20);
  const campaign = q.get("utm_campaign") || q.get("campaign") || "";
  return { source, campaign: campaign.slice(0, 80), landing: window.location.pathname };
}
