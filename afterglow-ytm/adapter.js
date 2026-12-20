// Afterglow for YouTube Music: the adapter.
// Afterglow was first written for Spotify (Spicetify). This file gives it the same small set of
// player functions on YouTube Music, so the lyrics, colours and stats code is shared.
(() => {
  if (window.__aglYTM) return;

  // YouTube's page only accepts vetted HTML (Trusted Types). If that rule reaches this extension,
  // vouch for our own markup, which is built from fixed templates and escaped text.
  try { document.createElement("i").innerHTML = "<b></b>"; }
  catch { try { trustedTypes.createPolicy("default", { createHTML: (x) => x }); } catch {} }

  /* ---------- talking to the page (bridge.js) ---------- */
  function ask() {
    let r = "{}";
    const h = (e) => { r = e.detail; };
    document.addEventListener("agl-a", h);
    document.dispatchEvent(new CustomEvent("agl-q")); // answered synchronously by bridge.js
    document.removeEventListener("agl-a", h);
    try { return JSON.parse(r); } catch { return {}; }
  }
  const cmd = (name, arg) => document.dispatchEvent(new CustomEvent("agl-cmd", { detail: JSON.stringify({ name, arg }) }));
  const video = () => document.querySelector("#movie_player video") || document.querySelector("video");
  const ctl = (k) => document.querySelector(`ytmusic-miniplayer .ytmusicPlayerControls${k}Button button`) || document.querySelector(`.ytmusicPlayerControls${k}Button button`);

  /* ---------- song details, tidied for lyrics search ---------- */
  // Music videos are often titled "Artist - Song (Official Video)" and posted by "ArtistVEVO" or "Artist - Topic".
  const JUNK = /\s*[([【]\s*(official|music\s*video|lyrics?|lyric\s*video|audio|visuali[sz]er|mv|m\/v|performance|live\s*video|hd|4k|官方|完整版|高清|歌詞|字幕)[^)\]】]*[)\]】]/gi;
  const tidyArtist = (a) => String(a || "").replace(/\s*-\s*Topic$/i, "").replace(/VEVO$/i, "").replace(/\s+(official|官方)$/i, "").trim();
  function tidy(d) {
    let title = String(d.title || "").replace(JUNK, "").trim();
    let artist = tidyArtist(d.artist);
    if (d.type && d.type !== "MUSIC_VIDEO_TYPE_ATV") {
      const m = /^(.+?)\s+[-–—]\s+(.+)$/.exec(title);
      if (m) {
        const a = m[1].toLowerCase(), b = artist.toLowerCase();
        if (!artist || a.includes(b) || b.includes(a)) { artist = m[1].trim(); title = m[2].trim(); }
      }
      title = title.replace(/\s*[|｜].*$/, "").trim();
    }
    // "A & B", "A x B", "A、B" -> "A, B" (Afterglow splits artists on commas)
    artist = artist.replace(/\s+(?:&|x|×|feat\.?|ft\.?|and)\s+/gi, ", ").replace(/[、，]/g, ", ");
    return { title: title || d.title || "", artist };
  }
  let playing = "", last = null, lastAt = 0, settled = "", wait = { id: "", sig: "", since: 0, at: 0 };
  // A new song counts once its title and artist are there and have stopped changing; until then the previous answer stands.
  function ready(d, now) {
    if (settled === d.id) return true;
    const sig = [d.id, d.title, d.artist].join("\n");
    if (sig !== wait.sig) wait = { id: d.id, sig, since: d.id === wait.id ? wait.since : now, at: now };
    if (!d.title || now - wait.at < 350 || (!(d.fresh && d.artist) && now - wait.since < 2500)) return false;
    settled = d.id;
    return true;
  }
  function info() {
    const now = performance.now();
    if (last !== undefined && now - lastAt < 120) return last;
    lastAt = now;
    const d = ask();
    const v = video();
    playing = d.list || "";
    if (!d.id || d.ad) return (last = null);
    if (!ready(d, now)) return last;
    const { title, artist } = tidy(d);
    const dur = v && Number.isFinite(v.duration) ? Math.round(v.duration * 1000) : 0;
    const img = String(d.art || "").replace(/=w\d+-h\d+/, "=w1200-h1200").replace(/\/(hq|mq|sd)?default\.jpg/, "/maxresdefault.jpg");
    return (last = { uri: "ytm:" + d.id, id: d.id, isVideo: !!d.type && d.type !== "MUSIC_VIDEO_TYPE_ATV", title, artist, artistUri: "", album: d.album || "", albumUri: "", dur, img, type: d.type, artists: (d.pages?.artists || []).map((a) => ({ name: tidyArtist(a.name), uri: "ytmc:" + a.id })), albumPage: d.pages?.album ? "ytmb:" + d.pages.album : "", list: d.list || "", from: d.from || "" });
  }

  // YouTube Music's bar often has both names, "マッチとピーナッツ - Match to Peanut", where the player only gives the English one
  const OWN = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Thai}]/u;
  function ownTitle(t) {
    if (!last || t.uri !== last.uri || OWN.test(t.title)) return "";
    const bar = [...document.querySelectorAll("ytmusic-miniplayer .ytmusicTrackInfoTitle, ytmusic-player-bar .title")].map((x) => x.textContent.trim()).find(Boolean) || "";
    const bare = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
    const m = /^(.+?)\s+[-–—]\s+(.+)$/.exec(bar) || /^(.+?)\s*[(（](.+)[)）]$/.exec(bar);
    if (!m) return "";
    const own = [m[1], m[2]].find((x) => OWN.test(x)), other = own === m[1] ? m[2] : m[1];
    return own && bare(other) === bare(t.title) ? own.trim() : "";
  }

  /* ---------- events: songchange, onplaypause, onprogress ---------- */
  const handlers = {};
  const emit = (n) => (handlers[n] || []).forEach((f) => { try { f(); } catch (e) { console.warn("[afterglow]", e); } });
  let key = "";
  setInterval(() => {
    const t = info();
    const k = t && t.dur ? t.uri + "|" + Math.round(t.dur / 1000) : "";
    if (k !== key) { key = k; emit("songchange"); }
  }, 400);
  document.addEventListener("play", () => emit("onplaypause"), true);
  document.addEventListener("pause", () => emit("onplaypause"), true);
  document.addEventListener("seeked", () => emit("onprogress"), true);
  let progT = 0;
  document.addEventListener("timeupdate", () => { const n = performance.now(); if (n - progT > 900) { progT = n; emit("onprogress"); } }, true);

  const Player = {
    get data() { const t = info(); return t ? { item: t } : null; },
    info,
    getProgress: () => { const v = video(); return v && last ? v.currentTime * 1000 : 0; },
    getDuration: () => { const v = video(); return v && Number.isFinite(v.duration) ? v.duration * 1000 : 0; },
    isPlaying: () => { const v = video(); return !!v && !v.paused && !v.ended; },
    seek: (ms) => { cmd("seek", ms / 1000); },
    togglePlay: () => { const b = ctl("PlayPause"); if (b) b.click(); else cmd("toggle"); },
    next: () => { const b = ctl("Next"); if (b) b.click(); else cmd("next"); },
    back: () => { const b = ctl("Previous"); if (b) b.click(); else cmd("prev"); },
    playUri: (uri) => { const id = String(uri).split(":")[1]; if (!id) return; cmd("play", id); setTimeout(() => { if (ask().id !== id) location.assign("https://music.youtube.com/watch?v=" + encodeURIComponent(id)); }, 4000); },
    addEventListener: (n, f) => { (handlers[n] = handlers[n] || []).push(f); },
  };

  /* ---------- network: through the background helper ---------- */
  function bg(msg) {
    return new Promise((res, rej) => {
      try {
        chrome.runtime.sendMessage(msg, (r) => {
          if (chrome.runtime.lastError) return rej(new Error(chrome.runtime.lastError.message));
          res(r);
        });
      } catch (e) { rej(e); }
    });
  }
  bg({ t: "hello" }).catch(() => {}); // lets the helper look for newer files (background.js)
  async function request(url, method, headers, body) {
    const r = await bg({ t: "fetch", url, method, headers, body });
    if (!r || r.error) throw new Error(r?.error || "network");
    if (r.status >= 400) throw new Error("HTTP " + r.status);
    try { return JSON.parse(r.text); } catch { return r.text; }
  }
  const CosmosAsync = {
    get: (url, _body, headers) => request(url, "GET", headers || {}),
    post: (url, body, headers) => request(url, "POST", headers || {}, typeof body === "string" ? body : JSON.stringify(body)),
  };
  const loadOpenCC = () => bg({ t: "opencc" }).then((ok) => (ok ? window.OpenCC || null : null)).catch(() => null);

  /* ---------- YouTube Music's own lyrics, and the song's other names ---------- */
  const yt = (f, ...args) => window.YTM[f](...args).catch(() => null); // ytm.js, asked from YouTube Music's own page
  async function altNames(t) {
    const r = await yt("names", t.id);
    const alts = (r?.names || []).map((n) => tidy({ title: n.title, artist: n.artist, type: t.type }));
    if (t.isVideo) {
      const song = t.counterpart || (await yt("songVersion", t.title, t.artist.split(",")[0]));
      if (song?.id) {
        t.songId = song.id;
        if (song.seconds) t.matchDur = song.seconds * 1000;
        const cover = await yt("art", song.id); // the song's square cover beats a video still
        if (cover) t.betterImg = cover;
      }
    }
    return alts;
  }
  async function srcYTM(t) {
    const out = [];
    const own = await yt("lyrics", t.id);
    if (own?.timed) out.push({ id: "ytm", label: "YouTube Music", synced: true, exactVideo: true, lines: own.timed });
    else if (t.isVideo && t.songId) {
      const s = await yt("lyrics", t.songId);
      if (s?.timed) out.push({ id: "ytm", label: "YouTube Music", synced: true, lines: s.timed });
    }
    const plain = own?.plain;
    if (plain?.length) out.push({ id: "ytm-plain", label: "YouTube Music", synced: false, lines: plain.map((text) => ({ t: null, text })) });
    return out;
  }
  srcYTM.exact = true; // looked up by the video's own ID: nothing to match

  /* ---------- credits and plays ---------- */
  const songOf = (t) => t.songId || t.counterpart?.id || t.id; // a music video has no credits of its own: use the song's
  async function credits(t, lang) {
    const r = await yt("credits", songOf(t), lang);
    return r?.list?.length || songOf(t) === t.id ? r : yt("credits", t.id, lang);
  }
  async function world(t) {
    const n = await yt("plays", t.id);
    return n ? { plays: n, pop: null, artists: [], where: t.isVideo ? "views on YouTube Music" : "plays on YouTube Music" } : null;
  }

  /* ---------- the queue (bridge.js reads it from YouTube Music's page) ---------- */
  function queue() {
    let r = null;
    const h = (e) => { r = e.detail; };
    document.addEventListener("agl-queue", h);
    cmd("queue");
    document.removeEventListener("agl-queue", h);
    try { r = JSON.parse(r); } catch { return null; }
    return r && { from: r.from, once: r.once, items: r.items.map((x) => ({ i: x.i, key: x.i + x.id, title: x.title.replace(JUNK, "").trim() || x.title, artist: tidyArtist(x.artist), img: x.img, len: x.len || "", now: x.now })) };
  }
  const playQueue = (i) => cmd("queue-play", i);

  /* ---------- pages ---------- */
  const openPage = (uri) => cmd("open", uri.slice(5));
  function playingFrom() { // an album plays from a list of its own (OLAK…); a mix (RD…) has no page
    const t = info();
    if (!t?.from) return null;
    const album = /^OLAK/.test(t.list), has = /^(PL|RDCLAK|LM$|VL)/.test(t.list);
    return { kind: album ? "Album" : has ? "Playlist" : "Playing from", name: t.from, uri: album && t.albumPage ? t.albumPage : album || has ? "ytml:VL" + t.list.replace(/^VL/, "") : "" };
  }

  /* ---------- buttons in YouTube Music's own bars ---------- */
  const btnCss = document.createElement("style");
  btnCss.textContent = `
.agl-ytbtn{appearance:none;border:0;background:transparent;color:var(--ytmusic-text-primary,#fff);width:40px;height:40px;border-radius:50%;display:inline-grid;place-items:center;cursor:pointer;flex:none;opacity:.8;transition:background .15s,opacity .15s}
.agl-ytbtn:hover{background:rgba(255,255,255,.1);opacity:1}
.agl-ytbtn.on{opacity:1;color:var(--agl-acc,#fff)}
.agl-ytbtn svg{width:22px;height:22px;fill:currentColor}
.agl-ytnav{display:inline-flex;gap:2px;margin-right:8px;align-items:center}`;
  document.head.appendChild(btnCss);
  function makeBtn(label, icon, onClick) {
    const b = document.createElement("button");
    b.className = "agl-ytbtn";
    b.title = label;
    b.setAttribute("aria-label", label);
    b.innerHTML = icon;
    b.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); onClick(); });
    return b;
  }
  // YouTube Music rebuilds parts of its page; put our buttons back whenever they go missing.
  const keepers = [];
  setInterval(() => keepers.forEach((k) => k()), 400);
  class PlaybarButton {
    constructor(label, icon, onClick) { this.el = makeBtn(label, icon, onClick); }
    set active(v) { this.el.classList.toggle("on", !!v); }
    get active() { return this.el.classList.contains("on"); }
    register() {
      const put = () => {
        if (this.el.isConnected) return;
        const host = document.querySelector("ytmusic-miniplayer .ytMusicMiniPlayerRightSection") || document.querySelector("ytmusic-player-bar .right-controls-buttons");
        if (host) host.prepend(this.el);
      };
      put();
      keepers.push(put);
    }
  }
  const navBox = document.createElement("div");
  navBox.className = "agl-ytnav";
  keepers.push(() => {
    if (navBox.isConnected || !navBox.children.length) return;
    const host = document.querySelector("ytmusic-nav-bar #right-content");
    if (host) host.prepend(navBox);
  });
  class TopbarButton {
    constructor(label, icon, onClick) { this.el = makeBtn(label, icon, onClick); navBox.appendChild(this.el); keepers[keepers.length - 1]?.(); keepers.forEach((k) => k()); }
  }

  window.__aglYTM = { Player, CosmosAsync, Platform: {}, Playbar: { Button: PlaybarButton }, Topbar: { Button: TopbarButton }, loadOpenCC, altNames, extraSources: [srcYTM], ytm: true, ownTitle, credits, world, queue, playQueue, openPage, playingFrom, ytTitles: true, playingList: () => playing, hostName: "YouTube Music (browser extension)",
    saveReport: async (name, text) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    } };
})();
