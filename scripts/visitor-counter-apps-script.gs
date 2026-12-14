/**
 * Amaltas University — website visitor counter (Google Apps Script web app).
 *
 * Setup:
 *   1. script.google.com → New project → paste this file.
 *   2. (Optional) To start from an existing number: Project Settings →
 *      Script Properties → add  VISITS = <number>.
 *   3. Deploy → New deployment → Web app
 *        Execute as: Me   ·   Who has access: Anyone
 *   4. Copy the /exec URL into .env.local as VITE_VISITOR_URL=… and rebuild.
 *
 * The site POSTs {"action":"hit"} once per browser session (adds 1 and
 * returns the total) and {"action":"get"} otherwise (just returns it).
 * Only a number is stored — no IPs, cookies or personal data.
 */
function doPost(e) {
  var action = "get";
  try { action = JSON.parse(e.postData.contents).action || "get"; } catch (err) {}
  return respond(action === "hit" ? increment() : current());
}

function doGet() {
  return respond(current());
}

function current() {
  return Number(PropertiesService.getScriptProperties().getProperty("VISITS") || 0);
}

function increment() {
  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    var props = PropertiesService.getScriptProperties();
    var n = Number(props.getProperty("VISITS") || 0) + 1;
    props.setProperty("VISITS", String(n));
    return n;
  } finally {
    lock.releaseLock();
  }
}

function respond(count) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, count: count }))
    .setMimeType(ContentService.MimeType.JSON);
}
