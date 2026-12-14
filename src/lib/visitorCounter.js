// Website visitor counter backed by a Google Apps Script web app
// (see scripts/visitor-counter-apps-script.gs). Disabled unless
// VITE_VISITOR_URL is set, in which case the header simply hides the count.
const ENDPOINT = import.meta.env.VITE_VISITOR_URL || "";
const SESSION_KEY = "amaltas-visit-counted";

export const visitorCounterEnabled = /^https:\/\/script\.google\.com\//.test(ENDPOINT);

let pending = null;

// Counts this browser session once (first page view), then only reads the
// total. Resolves to a number, or null if the counter is off or unreachable.
export function getVisitorCount() {
  if (!visitorCounterEnabled) return Promise.resolve(null);
  if (pending) return pending;

  let counted = false;
  try { counted = sessionStorage.getItem(SESSION_KEY) === "1"; } catch { /* storage blocked */ }

  pending = fetch(ENDPOINT, {
    method: "POST",
    // text/plain avoids the CORS preflight Apps Script can't answer.
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: counted ? "get" : "hit" }),
  })
    .then((r) => r.json())
    .then((d) => {
      if (!d || typeof d.count !== "number") return null;
      try { sessionStorage.setItem(SESSION_KEY, "1"); } catch { /* ignore */ }
      return d.count;
    })
    .catch(() => null);

  return pending;
}
