// Afterglow for YouTube Music: runs inside the page, where YouTube's player lives, and answers
// the extension's questions (what is playing?) and requests (seek, next, previous).
(() => {
  const player = () => document.getElementById("movie_player");
  // When the song changes, YouTube updates the video first and the song card a moment later: until then the card is the previous song's.
  let id = "", card = "", stale = "";
  const bare = (x) => String(x || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  /* ---------- your library, asked by YouTube Music's own page ---------- */
  const ends = new Map(); // what each item opens and plays
  const words = (x) => (x?.runs || []).map((r) => r.text).join("");
  function collect(o, out, next) { // every card or row with a page of its own, in order; and where the list goes on
    if (!o || typeof o !== "object") return;
    if (Array.isArray(o)) return o.forEach((x) => collect(x, out, next));
    const c = o.musicTwoRowItemRenderer, r = o.musicResponsiveListItemRenderer, it = c || r;
    if (it) {
      const open = it.navigationEndpoint, b = open?.browseEndpoint;
      const type = b?.browseEndpointContextSupportedConfigs?.browseEndpointContextMusicConfig?.pageType || "";
      const kind = /ALBUM|AUDIOBOOK/.test(type) ? "album" : /PODCAST/.test(type) ? "show" : /ARTIST|USER_CHANNEL/.test(type) ? "artist" : /PLAYLIST/.test(type) ? "playlist" : "";
      if (!b?.browseId || !kind) return;
      const cols = (r?.flexColumns || []).map((f) => words(f.musicResponsiveListItemFlexColumnRenderer?.text));
      const thumbs = (it.thumbnailRenderer || it.thumbnail)?.musicThumbnailRenderer?.thumbnail?.thumbnails || [];
      const play = (it.thumbnailOverlay || it.overlay)?.musicItemThumbnailOverlayRenderer?.content?.musicPlayButtonRenderer?.playNavigationEndpoint;
      ends.set(b.browseId, { open, play });
      out.push({ id: b.browseId, kind, title: c ? words(c.title) : cols[0] || "", sub: c ? words(c.subtitle) : cols[1] || "", img: (thumbs.find((x) => x.width >= 200) || thumbs[thumbs.length - 1])?.url || "", pl: play?.watchPlaylistEndpoint?.playlistId || play?.watchEndpoint?.playlistId || "" });
      return;
    }
    const token = o.nextContinuationData?.continuation || o.continuationItemRenderer?.continuationEndpoint?.continuationCommand?.token;
    if (token) next.push(token);
    for (const v of Object.values(o)) if (v && typeof v === "object") collect(v, out, next);
  }
  let busy = false;
  async function library() {
    const say = (r) => document.dispatchEvent(new CustomEvent("agl-lib", { detail: JSON.stringify(r) }));
    if (busy) return;
    if (!window.ytcfg?.get?.("LOGGED_IN")) return say({ out: true });
    busy = true;
    try {
      const net = document.querySelector("ytmusic-app").networkManager;
      const read = async (browseId, pages) => {
        const out = [];
        try {
          let body = { browseId };
          for (let i = 0; i < pages && body; i++) { const next = []; collect(await net.fetch("/browse", body), out, next); body = next.length ? { continuation: next[0] } : null; }
        } catch {}
        return out;
      };
      const [recent, lists, albums, artists] = await Promise.all([read("FEmusic_library_landing", 1), read("FEmusic_liked_playlists", 6), read("FEmusic_liked_albums", 6), read("FEmusic_library_corpus_track_artists", 4)]);
      const seen = new Set(), list = [], liked = [...lists, ...recent].filter((x) => x.id === "VLLM").slice(0, 1);
      for (const x of [...liked, ...recent, ...lists, ...albums, ...artists]) { if (!x.title || seen.has(x.id)) continue; seen.add(x.id); list.push(x); }
      say({ list });
    } catch {} finally { busy = false; }
  }
  /* ---------- the queue ---------- */
  function queueState() {
    const q = document.querySelector("ytmusic-player-page #queue")?.queue || document.querySelector("ytmusic-player-queue")?.queue, st = q?.store?.store?.getState?.()?.queue || q?.store?.getState?.()?.queue;
    if (!st) return null;
    const song = (x) => x?.playlistPanelVideoRenderer || x?.playlistPanelVideoWrapperRenderer?.primaryRenderer?.playlistPanelVideoRenderer;
    return { st, items: [...(st.items || []), ...(st.autoplay ? st.automixItems || [] : [])].map(song) };
  }
  function queue() {
    const s = queueState();
    if (!s) return null;
    const at = s.st.selectedItemIndex, thumb = (x) => (x.thumbnail?.thumbnails || []).find((t) => t.width >= 110) || x.thumbnail?.thumbnails?.[0];
    return {
      from: words(s.st.header?.subtitle), once: s.st.repeatMode === "ONE",
      items: s.items.map((x, i) => x && { i, id: x.videoId, title: words(x.title), artist: words(x.shortBylineText), len: words(x.lengthText), img: thumb(x)?.url || "", now: i === at }).filter(Boolean),
    };
  }
  function playFromQueue(i) {
    const x = queueState()?.items[i];
    if (!x) return;
    // YouTube Music's own call for this: it plays without leaving the page you are on
    try {
      const q = document.querySelector("#queue").queue, of = (y) => y?.playlistPanelVideoRenderer || y?.playlistPanelVideoWrapperRenderer?.primaryRenderer?.playlistPanelVideoRenderer, all = q.store.store.getState().queue;
      const raw = [...all.items, ...(all.automixItems || [])].find((y) => of(y) === x);
      if (raw) return void q.selectQueueItem(raw);
    } catch {}
    // otherwise its row in the list, or its link
    const row = [...document.querySelectorAll("ytmusic-player-queue-item")].filter((r) => !r.closest("#counterpart-renderer")).find((r) => { const d = r.data || r.__data?.data; return d && (d === x || (d.videoId === x.videoId && d.playlistSetVideoId === x.playlistSetVideoId)); });
    const b = row?.querySelector("ytmusic-play-button-renderer");
    if (b) return b.click();
    document.querySelector("ytmusic-app").dispatchEvent(new CustomEvent("yt-navigate", { bubbles: true, composed: true, detail: { endpoint: x.navigationEndpoint } }));
  }
  // the pages of the song's artists and album, and the name of the list it plays from
  let linksOf = "", links = { artists: [], album: "" };
  function pages(vid) {
    if (linksOf === vid) return links;
    const st = queueState()?.st, song = (y) => y?.playlistPanelVideoRenderer, same = [];
    for (const x of [...(st?.items || []), ...(st?.automixItems || [])]) {
      const w = x?.playlistPanelVideoWrapperRenderer; // the song and its video can be two versions of one row
      same.push(...(w ? [song(w.primaryRenderer), ...(w.counterpart || []).map((c) => song(c.counterpartRenderer))] : [song(x)]));
    }
    const x = same.find((y) => y?.videoId === vid), r = { artists: [], album: "" };
    if (!x) return r;
    for (const run of x.longBylineText?.runs || []) {
      const id = run.navigationEndpoint?.browseEndpoint?.browseId || "";
      if (/^UC/.test(id)) r.artists.push({ name: run.text, id }); else if (/^MPRE/.test(id)) r.album = id; else continue;
      if (!ends.has(id)) ends.set(id, { open: run.navigationEndpoint });
    }
    linksOf = vid;
    return (links = r);
  }
  document.addEventListener("agl-q", () => {
    let r = {};
    try {
      const p = player();
      const d = p?.getVideoData?.() || {};
      let md = navigator.mediaSession?.metadata;
      if (d.video_id !== id) { id = d.video_id; stale = card; }
      card = md?.title ? md.title + "\n" + md.artist : "";
      const fresh = !!card && card !== stale;
      if (!fresh && d.title && !bare(d.title).includes(bare(md?.title))) md = null;
      const art = [...(md?.artwork || [])].sort((a, b) => (parseInt(b.sizes) || 0) - (parseInt(a.sizes) || 0))[0]?.src || "";
      let type = "";
      try { type = p?.getPlayerResponse?.()?.videoDetails?.musicVideoType || ""; } catch {}
      r = {
        id: d.video_id || "",
        title: md?.title || d.title || "",
        artist: md?.artist || d.author || "",
        album: md?.album || "",
        art,
        type,
        fresh,
        ad: !!p?.classList?.contains("ad-showing"),
        list: p?.getPlaylistId?.() || d.list || "",
      };
      try { Object.assign(r, { pages: pages(r.id), from: words(queueState()?.st.header?.subtitle) }); } catch {}
    } catch {}
    document.dispatchEvent(new CustomEvent("agl-a", { detail: JSON.stringify(r) }));
  });
  document.addEventListener("agl-cmd", (e) => {
    try {
      const { name, arg } = JSON.parse(e.detail || "{}");
      if (name === "play") { // inside the page, so nothing has to reload
        document.querySelector("ytmusic-app").dispatchEvent(new CustomEvent("yt-navigate", { bubbles: true, composed: true, detail: { endpoint: { watchEndpoint: { videoId: arg } } } }));
        return;
      }
      if (name === "library") return void library();
      if (name === "queue") return void document.dispatchEvent(new CustomEvent("agl-queue", { detail: JSON.stringify(queue()) }));
      if (name === "queue-play") return void playFromQueue(arg);
      if (name === "open" && /^VLOLAK/.test(arg) && !ends.has(arg)) { // an album known only by its track list: its tracks name the album's own page
        const go = (id) => { ends.set(arg, { open: { browseEndpoint: { browseId: id } } }); document.dispatchEvent(new CustomEvent("agl-cmd", { detail: JSON.stringify({ name, arg }) })); };
        return void document.querySelector("ytmusic-app").networkManager.fetch("/browse", { browseId: arg }).then((r) => go(/"(MPREb_[\w-]+)"/.exec(JSON.stringify(r))?.[1] || arg), () => go(arg));
      }
      if (name === "open" || name === "playlist") {
        const known = ends.get(arg), endpoint = (name === "playlist" && known?.play) || known?.open || { browseEndpoint: { browseId: arg } };
        document.querySelector("ytmusic-app").dispatchEvent(new CustomEvent("yt-navigate", { bubbles: true, composed: true, detail: { endpoint } }));
        return;
      }
      const p = player();
      if (!p) return;
      if (name === "seek") p.seekTo(arg, true);
      else if (name === "next") p.nextVideo();
      else if (name === "prev") p.previousVideo();
      else if (name === "toggle") (p.getPlayerState() === 1 ? p.pauseVideo() : p.playVideo());
    } catch {}
  });
})();
