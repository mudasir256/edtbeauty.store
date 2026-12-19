/**
 * First-load recovery. If the page crashes while loading (a file that did not arrive on a slow
 * mobile connection, for example), reload it once by itself — a manual refresh always fixed it —
 * and send the error to the Worker logs (Cloudflare → Workers → edtbeauty-store → Logs) so the cause can be found.
 * The early, before-React half of this lives in app/layout.tsx (RECOVER_SCRIPT); keep the two in step.
 */
const KEY = "eb_auto_reload";

export function reportClientError(kind: string, message: string, stack = "") {
  try {
    const body = JSON.stringify({
      kind,
      message: String(message).slice(0, 500),
      stack: String(stack).slice(0, 1500),
      path: location.pathname,
      ua: navigator.userAgent.slice(0, 300),
    });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/client-error", body);
    else fetch("/api/client-error", { method: "POST", body, keepalive: true }).catch(() => {});
  } catch {}
}

/** Reloads the page at most once a minute. Returns false when it already tried (then show a button). */
export function reloadOnce(): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) || 0);
    if (Date.now() - last < 60_000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    return false; // no storage = no loop guard, so never reload automatically
  }
  location.reload();
  return true;
}
