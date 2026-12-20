// Afterglow for YouTube Music: runs inside the page, where YouTube's player lives, and answers
// the extension's questions (what is playing?) and requests (seek, next, previous).
(() => {
  const player = () => document.getElementById("movie_player");
  // When the song changes, YouTube updates the video first and the song card a moment later: until then the card is the previous song's.
  let id = "", card = "", stale = "";
  const bare = (x) => String(x || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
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
      };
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
      const p = player();
      if (!p) return;
      if (name === "seek") p.seekTo(arg, true);
      else if (name === "next") p.nextVideo();
      else if (name === "prev") p.previousVideo();
      else if (name === "toggle") (p.getPlayerState() === 1 ? p.pauseVideo() : p.playVideo());
    } catch {}
  });
})();
