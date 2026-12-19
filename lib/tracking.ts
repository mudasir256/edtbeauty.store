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
