// Afterglow for ytmdesktop: the adapter.
// Gives the shared Afterglow code (written first for Spotify) the same player functions,
// backed by ytmdesktop's Companion Server and YouTube Music's own lyrics.
(() => {
  const A = window.agl;
  if (!A || window.__aglYTM) return;

  /* ---------- live player state ---------- */
  let st = null, at = performance.now(), playing = false, key = "";
  const handlers = {};
  const emit = (n) => (handlers[n] || []).forEach((f) => { try { f(); } catch (e) { console.warn("[afterglow]", e); } });
  let progT = 0;
  A.onState((s) => {
    const was = playing;
    st = s;
    at = performance.now();
    playing = s?.player?.trackState === 1;
    const v = s?.video;
    const k = v?.id && !s.player?.adPlaying ? `${v.id}|${v.title}|${v.author}|${v.durationSeconds}` : "";
    if (k !== key) { key = k; emit("songchange"); }
    if (was !== playing) emit("onplaypause");
    if (at - progT > 900) { progT = at; emit("onprogress"); }
  });

  /* ---------- song details ---------- */
  const JUNK = /\s*[([【]\s*(official|music\s*video|lyrics?|lyric\s*video|audio|visuali[sz]er|mv|m\/v|performance|live\s*video|hd|4k|官方|完整版|高清|歌詞|字幕)[^)\]】]*[)\]】]/gi;
  const splitArtists = (a) => String(a || "").replace(/\s*-\s*Topic$/i, "").replace(/VEVO$/i, "").replace(/\s+(?:&|x|×|feat\.?|ft\.?|and|和|및)\s+/gi, ", ").replace(/\s*[、，&]\s*/g, ", ").trim();
  function tidy(title, artist, isVideo) {
    let t = String(title || "").replace(JUNK, "").trim();
    let a = splitArtists(artist);
    if (isVideo) {
      const m = /^(.+?)\s+[-–—]\s+(.+)$/.exec(t);
      if (m) { const l = m[1].toLowerCase(), b = a.toLowerCase(); if (!a || l.includes(b) || b.includes(l)) { a = splitArtists(m[1]); t = m[2].trim(); } }
      t = t.replace(/\s*[|｜].*$/, "").trim();
    }
    return { title: t || title || "", artist: a };
  }
  const secs = (s) => String(s || "").split(":").reduce((n, x) => n * 60 + Number(x || 0), 0);
  function counterpart(v) {
    const q = st?.player?.queue;
    const sel = q?.items?.[q.selectedItemIndex];
    if (!sel) return null;
    const other = sel.videoId === v.id ? sel.counterparts?.[0] : sel; // the other version of what's playing
    if (!other || other.videoId === v.id) return null;
    return { id: other.videoId, seconds: secs(other.duration) };
  }
  function info() {
    const v = st?.video;
    if (!v?.id || st.player?.adPlaying) return null;
    const isVideo = v.videoType === 1 || v.videoType === 2;
    const { title, artist } = tidy(v.title, v.author, isVideo);
    const th = [...(v.thumbnails || [])].sort((a, b) => (b.width || 0) - (a.width || 0))[0]?.url || "";
    // square covers come from googleusercontent; video stills from ytimg have black bars, so take the wide one
    const img = /ytimg\.com\/vi\//.test(th) ? th.replace(/\/[a-z0-9_]*default\.jpg.*$/, "/hq720.jpg") : th.replace(/=w\d+-h\d+/, "=w1200-h1200");
    return {
      uri: "ytm:" + v.id, id: v.id, title, artist, album: v.album || "", albumUri: v.albumId ? "ytmb:" + v.albumId : "",
      artistUri: v.channelId ? "ytmc:" + v.channelId : "", dur: (v.durationSeconds || 0) * 1000, img, isVideo,
      counterpart: isVideo && v.videoType === 1 ? counterpart(v) : null,
    };
  }

  const Player = {
    get data() { const t = info(); return t ? { item: t } : null; },
    info,
    getProgress: () => {
      if (!st?.player) return 0;
      const d = (st.video?.durationSeconds || 0) * 1000;
      const p = st.player.videoProgress * 1000 + (playing ? performance.now() - at : 0);
      return d ? Math.min(p, d) : p;
    },
    getDuration: () => (st?.video?.durationSeconds || 0) * 1000,
    isPlaying: () => playing,
    seek: (ms) => {
      A.command("seekTo", Math.max(0, ms / 1000));
      if (st?.player) { st.player.videoProgress = ms / 1000; at = performance.now(); }
    },
    togglePlay: () => A.command("playPause"),
    next: () => A.command("next"),
    back: () => A.command("previous"),
    playUri: async (uri) => {
      const u = String(uri);
      let id = u.startsWith("ytm:") ? u.slice(4) : "";
      if (u.startsWith("ytmq:")) { const [title, artist] = JSON.parse(u.slice(5)); id = (await A.ytmSong(title, artist))?.id || ""; }
      if (/^[\w-]{11}$/.test(id)) A.command("changeVideo", { videoId: id, playlistId: null });
    },
    addEventListener: (n, f) => { (handlers[n] = handlers[n] || []).push(f); },
  };

  /* ---------- network ---------- */
  async function request(url, method, headers, body) {
    const r = await A.fetch({ url, method, headers, body });
    if (!r || r.error) throw new Error(r?.error || "network");
    if (r.status >= 400) throw new Error("HTTP " + r.status);
    try { return JSON.parse(r.text); } catch { return r.text; }
  }
  const CosmosAsync = {
    get: (url, _b, headers) => request(url, "GET", headers || {}),
    post: (url, body, headers) => request(url, "POST", headers || {}, typeof body === "string" ? body : JSON.stringify(body)),
  };
  let ccP = null;
  const loadOpenCC = () => ccP || (ccP = new Promise((res) => {
    if (window.OpenCC) return res(window.OpenCC);
    const s = document.createElement("script");
    s.src = "vendor/opencc.js";
    s.onload = () => res(window.OpenCC || null);
    s.onerror = () => res(null);
    document.head.appendChild(s);
  }));

  /* ---------- YouTube Music's own lyrics, and the song's other names ---------- */
  async function altNames(t) {
    const r = await A.ytmNames(t.id);
    const alts = (r?.names || []).map((n) => tidy(n.title, n.artist, t.isVideo));
    if (t.isVideo) {
      const song = t.counterpart || (await A.ytmSong(t.title, t.artist.split(",")[0]));
      if (song?.id) {
        t.songId = song.id;
        if (song.seconds) t.matchDur = song.seconds * 1000;
        const cover = await A.ytmArt(song.id).catch(() => ""); // the song's square cover beats a video still
        if (cover) t.betterImg = cover;
      }
    }
    return alts;
  }
  async function srcYTM(t) {
    const out = [];
    const own = await A.ytmLyrics(t.id);
    if (own?.timed) out.push({ id: "ytm", label: "YouTube Music", synced: true, exactVideo: true, lines: own.timed });
    else if (t.isVideo && t.songId) {
      const s = await A.ytmLyrics(t.songId);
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
    const r = await A.ytmCredits(songOf(t), lang).catch(() => null);
    return r?.list?.length || songOf(t) === t.id ? r : A.ytmCredits(t.id, lang).catch(() => null);
  }
  async function world(t) {
    const n = await A.ytmPlays(t.id).catch(() => 0);
    return n ? { plays: n, pop: null, artists: [], where: t.isVideo ? "views on YouTube Music" : "plays on YouTube Music" } : null;
  }

  /* ---------- the queue ---------- */
  function queue() {
    const q = st?.player?.queue;
    if (!q?.items) return null;
    const all = [...q.items, ...(q.autoplay ? q.automixItems || [] : [])];
    const thumb = (x) => (x.thumbnails || []).find((t) => t.width >= 110) || x.thumbnails?.[0];
    return { from: "", once: q.repeatMode === 2, items: all.map((x, i) => ({ i, key: i + x.videoId, title: String(x.title || "").replace(JUNK, "").trim() || x.title || "", artist: splitArtists(x.author), img: thumb(x)?.url || "", len: x.duration || "", now: i === q.selectedItemIndex })) };
  }
  const playQueue = (i) => A.command("playQueueIndex", i);

  /* ---------- the album-coloured look for ytmdesktop itself ---------- */
  // ytmdesktop's Settings > Appearance > Custom CSS points at a file we rewrite for every song.
  let cssT = 0, lastCss = "", lastTheme = null;
  // The Now Playing card on its home page. Only a style file reaches ytmdesktop's page, so the card is drawn with generated content.
  const cssText = (s) => '"' + String(s || "").replace(/["\\<>\u0000-\u001f]/g, (ch) => "\\" + ch.charCodeAt(0).toString(16) + " ") + '"';
  const HOME = "ytmusic-browse-response#browse-page:has(>.background-gradient>#content-wrapper>ytmusic-section-list-renderer>#header>ytmusic-chip-cloud-renderer)>.background-gradient>#content-wrapper";
  function heroCss(c, art) {
    const t = Player.info();
    if (!t?.title || !art) return "";
    const font = 'Inter,"Segoe UI","Microsoft YaHei UI",sans-serif', x = "calc((100% - var(--ytmusic-content-width))/2", one = "white-space:nowrap;overflow:hidden;text-overflow:ellipsis;position:absolute;pointer-events:none;box-sizing:border-box";
    return `/* now playing */
${HOME}{position:relative;padding-top:236px !important}
${HOME} ytmusic-section-list-renderer,${HOME} ytmusic-section-list-renderer>#header{position:static !important}
${HOME}::before{content:${cssText(t.title)};${one};left:${x});top:18px;width:var(--ytmusic-content-width);height:192px;border-radius:24px;padding:72px 28px 0 206px;font:800 clamp(25px,2.7vw,40px)/1.25 ${font};letter-spacing:-.03em;color:#fff;background:radial-gradient(120% 150% at 0 0,color-mix(in srgb,${c.acc} 17%,transparent),transparent 62%),rgba(255,255,255,.06)}
${HOME}::after{content:"";position:absolute;pointer-events:none;left:${x} + 22px);top:40px;width:148px;height:148px;border-radius:16px;background:url("${art}") center/cover rgba(255,255,255,.08);box-shadow:0 22px 48px -22px rgba(0,0,0,.75)}
${HOME} ytmusic-section-list-renderer>#header::before{content:"Now playing";${one};left:${x} + 206px);top:64px;font:650 13px/1.4 ${font};color:${c.acc}}
${HOME} ytmusic-section-list-renderer::before{content:${cssText(t.artist)};${one};left:${x} + 206px);top:calc(94px + clamp(25px,2.7vw,40px)*1.25);max-width:calc(var(--ytmusic-content-width) - 234px);font:550 16px/1.4 ${font};color:rgba(255,255,255,.66)}
/* end */
`;
  }
  // the next song of the same album has the same colours but another name
  (handlers.songchange = handlers.songchange || []).push(() => { setTimeout(() => { if (lastTheme) writeTheme(lastTheme); }, 1500); });
  function writeTheme(c) {
    lastTheme = c;
    const art = String(c.img || "").replace(/["\\\n]/g, "");
    const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `${n >> 16},${(n >> 8) & 255},${n & 255}`; };
    const css = `/* Afterglow: album colours for YouTube Music Desktop. Rewritten for every song. */
html:root{--ytmusic-general-background-a:${c.page};--ytmusic-general-background-c:${c.page};--ytmusic-brand-background-solid:${c.raised};--ytmusic-player-bar-background:rgba(${rgb(c.bar)},.78);--yt-spec-base-background:${c.page};--yt-spec-raised-background:${c.raised};--yt-spec-menu-background:${c.raised};--yt-spec-brand-background-solid:${c.page};--paper-slider-active-color:${c.acc};--paper-slider-knob-color:${c.acc};--agl-acc:${c.acc}}
/* the cover, softly blurred behind everything */
html{background:${c.page} !important}body{background:transparent !important}
body::before{content:"";position:fixed;inset:-12vmax;z-index:-1;pointer-events:none;background:${art ? `url("${art}") center/cover no-repeat,` : ""}${c.page};filter:blur(90px) saturate(1.5) brightness(.75);transform:translateZ(0)}
body::after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(${rgb(c.page)},.1),rgba(${rgb(c.page)},.55) 75%)}
ytmusic-app,ytmusic-app-layout,ytmusic-browse-response,ytmusic-player-page,ytmusic-search-page,#content.ytmusic-app,#contents.ytmusic-section-list-renderer{background:transparent !important}
#nav-bar-background,#guide-wrapper,#mini-guide-background{background:rgba(${rgb(c.page)},.35) !important}
#nav-bar-divider{opacity:0 !important}
ytmusic-miniplayer,ytmusic-player-bar,#player-bar-background{background:rgba(${rgb(c.bar)},.8) !important;border-top:1px solid rgba(255,255,255,.06)}
/* calmer, rounder, cleaner */
ytmusic-player#player{border-radius:14px;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.45)}
ytmusic-two-row-item-renderer .image-wrapper,ytmusic-two-row-item-renderer img,ytmusic-thumbnail-renderer img,.ytmusicTrackInfoThumbnail{border-radius:8px !important}
ytmusic-chip-cloud-chip-renderer a,ytmusic-chip-cloud-chip-renderer .gradient-box{border-radius:999px !important}
/* no upsell pop-ups, banners or on-screen ad cards (YouTube's audio ads themselves can't be removed by a theme) */
ytmusic-mealbar-promo-renderer,ytmusic-statement-banner-renderer,ytmusic-guide-signin-promo-renderer,ytmusic-popup-container tp-yt-iron-dropdown:has(ytmusic-mealbar-promo-renderer),tp-yt-paper-dialog:has(ytmusic-mealbar-promo-renderer),ytmusic-guide-entry-renderer:has(a[href*="premium"]),ytmusic-guide-entry-renderer:has(a[href*="music_premium"]),ytmusic-carousel-shelf-renderer:has(a[href*="premium"]),.ytp-ad-overlay-container,.ytp-ad-overlay-slot,.ytp-ad-image-overlay,.ytp-featured-product,.ytp-ad-player-overlay-layout__ad-info-container,.ytp-ad-player-overlay-layout__player-card-container,ytd-ad-slot-renderer,ytd-in-feed-ad-layout-renderer,#masthead-ad,#player-ads{display:none !important}
/* progress line in the song's accent colour */
.ytMusicMiniPlayerProgressBar{--yt-sys-color-baseline--static-brand-red:${c.acc} !important;--yt-sys-color-baseline--static-magenta:${c.acc} !important}
.ytMusicMiniPlayerProgressBar::-webkit-slider-thumb{background-color:${c.acc} !important}
#progress-bar{--paper-slider-active-color:${c.acc} !important;--paper-slider-knob-color:${c.acc} !important}
${c.home || ""}
${heroCss(c, art)}`;
    if (css === lastCss) return;
    lastCss = css;
    clearTimeout(cssT);
    cssT = setTimeout(() => A.writeCss(css), 250);
  }

  /* ---------- Last.fm (ytmdesktop can scrobble there): real listening history ---------- */
  const LFM_PERIOD = { short: "1month", medium: "6month", long: "12month" };
  const lfmCfg = () => { try { return JSON.parse(localStorage.getItem("agl:lastfm") || "null"); } catch { return null; } };
  const STAR = /2a96cbd8b46e442fc41c2b86b821562f/; // Last.fm's empty-star placeholder
  const pickLfm = (imgs, big) => { const u = (imgs || []).filter((i) => i["#text"] && !STAR.test(i["#text"])); return (big ? u[u.length - 1] : u[Math.min(2, u.length - 1)])?.["#text"] || ""; };
  async function lastfmTop(kind, range) {
    const c = lfmCfg();
    if (!c?.user || !c?.key) throw new Error("Add your Last.fm username and API key with the History button.");
    const method = { tracks: "user.gettoptracks", artists: "user.gettopartists", albums: "user.gettopalbums" }[kind];
    const key = `agl:lfm:${kind}:${range}`;
    try { const rec = JSON.parse(localStorage.getItem(key) || "null"); if (rec && Date.now() - rec.at < 30 * 60e3 && rec.user === c.user) return rec.list; } catch {}
    const r = await A.fetch({ url: `https://ws.audioscrobbler.com/2.0/?method=${method}&user=${encodeURIComponent(c.user)}&api_key=${encodeURIComponent(c.key)}&period=${LFM_PERIOD[range]}&limit=50&format=json` });
    if (!r || r.error) throw new Error("Couldn't reach Last.fm. Check your internet connection.");
    let j = null;
    try { j = JSON.parse(r.text); } catch {}
    if (j?.error === 10 || j?.error === 26) throw new Error("Last.fm doesn't accept that API key. Copy it again from last.fm/api/accounts.");
    if (j?.error === 6) throw new Error("Last.fm can't find that username.");
    if (j?.error || r.status >= 400) throw new Error(j?.message || "Last.fm is busy. Try again in a minute.");
    const rows = j?.toptracks?.track || j?.topartists?.artist || j?.topalbums?.album || [];
    const list = rows.map((x) => {
      const artist = x.artist?.name || x.artist?.["#text"] || "";
      const plays = Number(x.playcount) || 0;
      return {
        name: x.name, sub: kind === "artists" ? "" : artist, img: pickLfm(x.image), big: pickLfm(x.image, true),
        uri: kind === "tracks" ? "ytmq:" + JSON.stringify([x.name, artist]) : "", meta: `${plays} ${plays === 1 ? "play" : "plays"}`,
      };
    });
    try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), user: c.user, list })); } catch {}
    return list;
  }

  /* ---------- covers: fill gaps from Deezer (no key needed), remembered ---------- */
  const artCache = (() => { try { return JSON.parse(localStorage.getItem("agl:artcache") || "{}"); } catch { return {}; } })();
  let artSaveT = 0;
  const saveArt = () => { clearTimeout(artSaveT); artSaveT = setTimeout(() => { try { localStorage.setItem("agl:artcache", JSON.stringify(artCache)); } catch {} }, 500); };
  const weak = (u) => !u || /ytimg\.com/.test(u) || STAR.test(u);
  async function findArt(it, kind) {
    const k = kind + "|" + it.name + "|" + (it.sub || "");
    if (k in artCache) return artCache[k];
    const main = String(it.sub || "").split(",")[0].trim();
    let url = "";
    try {
      // YouTube Music's own square cover: by the song's ID, or by finding the song
      if (kind === "tracks") {
        let id = String(it.uri || "").startsWith("ytm:") ? it.uri.slice(4) : "";
        if (!id) id = (await A.ytmSong(it.name, main))?.id || "";
        if (id) url = (await A.ytmArt(id)) || "";
        if (url) { artCache[k] = url; saveArt(); return url; }
      }
      if (kind === "artists") {
        const j = await CosmosAsync.get("https://api.deezer.com/search/artist?limit=1&q=" + encodeURIComponent(it.name));
        url = j?.data?.[0]?.picture_xl || "";
      } else if (kind === "albums") {
        const j = await CosmosAsync.get("https://api.deezer.com/search/album?limit=1&q=" + encodeURIComponent(`artist:"${main}" album:"${it.name}"`));
        url = j?.data?.[0]?.cover_xl || "";
      } else {
        const j = await CosmosAsync.get("https://api.deezer.com/search?limit=1&q=" + encodeURIComponent(`artist:"${main}" track:"${it.name}"`));
        url = j?.data?.[0]?.album?.cover_xl || "";
      }
      if (/\/images\/(artist|cover)\/\//.test(url)) url = ""; // Deezer's blank picture
    } catch { return null; } // try again next time
    artCache[k] = url;
    saveArt();
    return url;
  }
  async function enrichArt(list, kind) {
    let changed = false;
    const todo = list.slice(0, 50).filter((it) => weak(it.img));
    for (let i = 0; i < todo.length; i += 5) {
      await Promise.all(todo.slice(i, i + 5).map(async (it) => {
        const u = await findArt(it, kind);
        if (u) { it.img = u.replace("1000x1000", "250x250").replace(/=w1200-h1200/, "=w300-h300"); it.big = u; changed = true; }
      }));
    }
    return changed;
  }

  class NoButton { constructor() {} register() {} set active(v) {} get active() { return false; } }

  window.__aglYTM = {
    Player, CosmosAsync, Platform: {}, loadOpenCC, altNames, extraSources: [srcYTM], credits, world, queue, playQueue, ytTitles: true, writeTheme, lastfmTop, enrichArt,
    Playbar: { Button: NoButton }, Topbar: { Button: NoButton }, app: true,
    hostName: "ytmdesktop (companion app)", noDesk: true, // this app has its own mini lyrics
    saveReport: (name, text) => A.saveReport(name, text).then((ok) => { if (!ok) throw new Error("not saved"); }),
  };
})();
