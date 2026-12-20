// YouTube Music's own data: lyrics (often timed) and a song's names in other languages.
// Uses YouTube Music's public app API, the same one its phone apps use. No sign-in.
const BASE = "https://music.youtube.com/youtubei/v1/";
const WEB = (hl) => ({ clientName: "WEB_REMIX", clientVersion: "1.20251210.01.00", hl, gl: "US" });
const APP = { clientName: "ANDROID_MUSIC", clientVersion: "7.27.52", androidSdkVersion: 30, osName: "Android", osVersion: "11", hl: "en", gl: "US" };

async function call(endpoint, body, client) {
  const r = await fetch(BASE + endpoint + "?prettyPrint=false", {
    method: "POST",
    credentials: "omit", // never your account
    headers: { "Content-Type": "application/json", "X-Goog-Api-Format-Version": "1" },
    body: JSON.stringify({ context: { client }, ...body }),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error("YouTube Music " + r.status);
  return r.json();
}

function findAll(obj, key, out = []) {
  if (!obj || typeof obj !== "object") return out;
  if (Array.isArray(obj)) { for (const x of obj) findAll(x, key, out); return out; }
  for (const [k, v] of Object.entries(obj)) {
    if (k === key) out.push(v);
    if (v && typeof v === "object") findAll(v, key, out);
  }
  return out;
}

// Lyrics for one video ID: { timed: [{t, text}] | null, plain: [text] | null, source }
async function lyrics(videoId) {
  const next = await call("next", { videoId }, APP);
  const browseId = JSON.stringify(next).match(/"browseId":"(MPLY[\w-]+)"/)?.[1];
  if (!browseId) return { timed: null, plain: null };
  const b = await call("browse", { browseId }, APP);
  const source = (findAll(b, "footer").map((f) => JSON.stringify(f).match(/"text":"(Source:[^"]+)"/)?.[1]).find(Boolean) || "").replace(/^Source:\s*/, "");
  const data = findAll(b, "timedLyricsData")[0];
  if (Array.isArray(data) && data.length) {
    const lines = data.map((l) => ({ t: l.cueRange ? Number(l.cueRange.startTimeMilliseconds) : null, text: String(l.lyricLine || "").trim() }));
    if (lines.every((l) => Number.isFinite(l.t))) return { timed: lines, plain: null, source };
    return { timed: null, plain: lines.map((l) => l.text), source };
  }
  const desc = findAll(b, "description").map((d) => (d?.runs || []).map((r) => r.text).join("")).find((x) => x && x.length > 20);
  return { timed: null, plain: desc ? desc.split(/\r?\n/) : null, source };
}

// The song's title and artist as YouTube Music lists them in other languages
// (Eason Chan / 陳奕迅, Through the Night / 밤편지), plus its length.
async function names(videoId) {
  const out = [];
  const seen = new Set();
  const res = await Promise.allSettled(["en", "zh-TW", "ja", "ko", "zh-CN"].map((hl) => call("player", { videoId }, WEB(hl))));
  let seconds = 0, type = "";
  for (const r of res) {
    const v = r.status === "fulfilled" ? r.value?.videoDetails : null;
    if (!v?.title) continue;
    seconds = seconds || Number(v.lengthSeconds) || 0;
    type = type || v.musicVideoType || "";
    const key = v.title + "\u0000" + v.author;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ title: v.title, artist: v.author });
  }
  return { names: out, seconds, type };
}

// For a music video: the matching song (audio) version, found by search when the queue doesn't say.
async function songVersion(title, artist) {
  const r = await call("search", { query: `${title} ${artist}`, params: "EgWKAQIIAWoMEAMQBBAJEA4QChAF" }, WEB("en"));
  const items = findAll(r, "musicResponsiveListItemRenderer");
  const n = (s) => String(s || "").toLowerCase().normalize("NFKC").replace(/[\s\p{P}\p{S}]/gu, "");
  for (const it of items.slice(0, 6)) {
    const id = JSON.stringify(it).match(/"videoId":"([\w-]{11})"/)?.[1];
    const texts = findAll(it, "text").filter((x) => typeof x === "string");
    const t = texts[0] || "";
    if (id && (n(t) === n(title) || n(t).includes(n(title)) || n(title).includes(n(t)))) {
      const len = texts.find((x) => /^\d+:\d{2}(:\d{2})?$/.test(x));
      const seconds = len ? len.split(":").reduce((a, b) => a * 60 + Number(b), 0) : 0;
      return { id, seconds };
    }
  }
  return null;
}

// A song's square album cover (music videos only have video stills)
async function art(videoId) {
  const p = await call("player", { videoId }, WEB("en"));
  const th = p?.videoDetails?.thumbnail?.thumbnails || [];
  const u = th[th.length - 1]?.url || "";
  return /googleusercontent/.test(u) ? u.replace(/=w\d+-h\d+/, "=w1200-h1200") : "";
}

// the desktop app requires this file; the browser extension loads it before adapter.js
const YTM = { lyrics, names, songVersion, art };
if (typeof module === "object") module.exports = YTM;
else window.YTM = YTM;
