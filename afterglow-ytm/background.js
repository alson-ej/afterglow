// Afterglow for YouTube Music: background helper.
// Lyrics services don't accept requests from a web page, so the page asks this helper to fetch for it.
const ALLOWED = /^https:\/\/([a-z0-9-]+\.)*(lrclib\.net|musixmatch\.com|kugou\.com|y\.qq\.com|deezer\.com|translate\.googleapis\.com|raw\.githubusercontent\.com)\//i;

// Some services check where a request comes from: make ours look like their own apps' requests.
// (Only for this extension's own requests: tabIds -1. Normal browsing is untouched.)
async function headerRules() {
  const rules = [
    { id: 1, domains: ["y.qq.com"], set: { Referer: "https://y.qq.com/" } },
    { id: 2, domains: ["musixmatch.com"], set: {} },
    { id: 3, domains: ["deezer.com"], set: {} },
    { id: 4, domains: ["kugou.com"], set: {} },
  ].map((r) => ({
    id: r.id,
    priority: 1,
    condition: { requestDomains: r.domains, tabIds: [-1] },
    action: {
      type: "modifyHeaders",
      requestHeaders: [
        { header: "Origin", operation: "remove" },
        ...Object.entries(r.set).map(([header, value]) => ({ header, operation: "set", value })),
      ],
    },
  }));
  try {
    await chrome.declarativeNetRequest.updateSessionRules({ removeRuleIds: rules.map((r) => r.id), addRules: rules });
  } catch (e) {
    console.warn("[afterglow] header rules", e);
  }
}
headerRules();
chrome.runtime.onStartup?.addListener(headerRules);
chrome.runtime.onInstalled.addListener(headerRules);

// Pages that were already open still hold the old copy: start them again with the new one.
chrome.runtime.onInstalled.addListener(async (d) => {
  if (d.reason !== "update") return;
  try { for (const t of await chrome.tabs.query({ url: "https://music.youtube.com/*" })) chrome.tabs.reload(t.id); } catch {}
});
// Chrome keeps running the copy it loaded, also after the files in the folder were replaced. When a YouTube Music page
// opens, compare the two versions and load the new files.
async function freshen() {
  try {
    const disk = await (await fetch(chrome.runtime.getURL("manifest.json"), { cache: "no-store" })).json();
    if (disk.version && disk.version !== chrome.runtime.getManifest().version) chrome.runtime.reload();
  } catch {} // the files are being copied right now: next time
}

chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m?.t === "hello") { freshen(); return false; }
  if (m?.t === "fetch") {
    if (!ALLOWED.test(m.url || "")) { reply({ error: "not allowed" }); return false; }
    (async () => {
      try {
        const r = await fetch(m.url, { method: m.method || "GET", headers: m.headers || {}, body: m.body, credentials: "omit" });
        reply({ ok: r.ok, status: r.status, text: await r.text() });
      } catch (e) {
        reply({ error: String(e) });
      }
    })();
    return true;
  }
  if (m?.t === "opencc" && sender.tab?.id != null) {
    chrome.scripting.executeScript({ target: { tabId: sender.tab.id, frameIds: [sender.frameId || 0] }, files: ["vendor/opencc.js"] })
      .then(() => reply(true), () => reply(false));
    return true;
  }
  return false;
});
