  /* ================= Afterglow Home for YouTube Music ================= */
  // A Now Playing card on top of YouTube Music's home page. The recommendations below stay YouTube Music's own
  // (menus, play buttons and endless scrolling keep working); ytm-home.css only lays them out again.
  (() => {
    if (ls.get("agl:home") === "0") return;
    const css = document.createElement("style");
    css.textContent = __HOME_CSS__ + `
#agl-yhero{display:none}
html.agl-home #agl-yhero{display:block}
#agl-yhero{width:var(--ytmusic-content-width);margin:20px auto 30px;color:var(--spice-text);font-family:Inter,"Segoe UI","Noto Sans HK","Pretendard Variable","Yu Gothic UI","Microsoft YaHei UI",sans-serif;-webkit-font-smoothing:antialiased;container-type:inline-size}
#agl-yhero *{box-sizing:border-box}
#agl-yhero [hidden]{display:none !important}
#agl-yhero .yh-greet{font-size:12px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;line-height:1.4;color:var(--spice-subtext);margin:0 0 14px}
#agl-yhero .yh-card{display:grid;grid-template-columns:auto minmax(0,1fr);gap:clamp(22px,3vw,44px);align-items:center;padding:clamp(18px,2.2vw,28px);border-radius:24px;background:radial-gradient(120% 150% at 0% 0%,rgba(var(--spice-rgb-button),.17),transparent 62%),var(--spice-highlight)}
#agl-yhero .yh-cover{width:clamp(140px,16vw,230px);aspect-ratio:1;border-radius:16px;overflow:hidden;background:var(--spice-highlight-elevated);box-shadow:0 22px 48px -22px rgba(var(--spice-rgb-button),.6);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
#agl-yhero .yh-cover:hover{transform:scale(1.02)}
#agl-yhero .yh-cover img{width:100%;height:100%;object-fit:cover;display:block}
#agl-yhero .yh-cover img:not([src]),#agl-yhero .yh-cover img[src=""]{visibility:hidden}
#agl-yhero .yh-kick{font-size:12px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;line-height:1.4;color:var(--spice-button)}
#agl-yhero .yh-title{margin:8px 0 0;padding:.05em 0 .16em;font-size:clamp(28px,3.4vw,52px);line-height:1.12;font-weight:800;letter-spacing:-.035em;text-wrap:balance;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#agl-yhero .yh-title .ph,#agl-yhero .yh-title .wd{display:inline-block}#agl-yhero .yh-title .wd{white-space:nowrap}
#agl-yhero .yh-artist{font-size:clamp(15px,1.3vw,19px);font-weight:550;line-height:1.4;color:var(--spice-subtext);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#agl-yhero .yh-lyric{height:1.35em;margin:16px 0 0;font-size:clamp(16px,1.4vw,20px);font-weight:650;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:opacity .2s ease}
#agl-yhero .yh-lyric.swap{opacity:0}
#agl-yhero .yh-ctrl{display:flex;align-items:center;gap:8px;margin:18px 0 0 -11px}
#agl-yhero .yh-last .yh-ctrl{margin-left:0}
#agl-yhero .yh-ctrl button{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;transition:background .15s,transform .15s}
#agl-yhero .yh-ctrl button:hover{background:rgba(var(--spice-rgb-text),.08)}
#agl-yhero .yh-ctrl svg{width:18px;height:13px;fill:currentColor}
#agl-yhero .yh-ctrl .yh-pp{width:48px;height:48px;background:var(--spice-button);color:var(--spice-alt-text)}
#agl-yhero .yh-ctrl .yh-pp:hover{background:var(--spice-button-active);transform:scale(1.04)}
#agl-yhero .yh-ctrl .yh-pp svg{width:17px;height:17px}
#agl-yhero .yh-ctrl .yh-pill{width:auto;height:34px;padding:0 16px;margin-left:6px;border-radius:999px;font-size:13px;font-weight:650;background:rgba(var(--spice-rgb-text),.07)}
#agl-yhero .yh-ctrl .yh-pill:hover{background:rgba(var(--spice-rgb-text),.12)}
#agl-yhero .yh-prog{height:3px;max-width:420px;margin-top:20px;border-radius:2px;overflow:hidden;background:rgba(var(--spice-rgb-text),.1)}
#agl-yhero .yh-prog i{display:block;height:100%;background:var(--spice-button);transform-origin:left;transform:scaleX(0);transition:transform .25s linear}
#agl-yhero .yh-last :is(.yh-lyric,.yh-prog,[data-h="prev"],[data-h="next"],.yh-pill){display:none}
#agl-yhero :focus-visible{outline:2px solid var(--spice-button);outline-offset:2px}
@container (max-width:470px){#agl-yhero .yh-card{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){#agl-yhero *{transition:none !important}}`;
    document.head.appendChild(css);
    const el = document.createElement("section");
    el.id = "agl-yhero";
    el.setAttribute("aria-label", "Now playing");
    el.innerHTML = `<h1 class="yh-greet"></h1>
<div class="yh-card" hidden>
  <button class="yh-cover" data-h="open" title="Lyrics"><img alt="" decoding="async"></button>
  <div class="yh-now">
    <div class="yh-kick"></div>
    <h2 class="yh-title"></h2>
    <div class="yh-artist"></div>
    <p class="yh-lyric"></p>
    <div class="yh-ctrl"><button data-h="prev" title="Previous" aria-label="Previous">${ic.prev}</button><button class="yh-pp" data-h="play" title="Play/Pause" aria-label="Play or pause">${ic.play}</button><button data-h="next" title="Next" aria-label="Next">${ic.next}</button><button class="yh-pill" data-h="lyrics">Lyrics</button></div>
    <div class="yh-prog"><i></i></div>
  </div>
</div>`;
    el.appendChild(Lib.quick);
    const q = (s) => el.querySelector(s);
    const ui = { greet: q(".yh-greet"), card: q(".yh-card"), img: q(".yh-cover img"), kick: q(".yh-kick"), title: q(".yh-title"), artist: q(".yh-artist"), lyric: q(".yh-lyric"), pp: q(".yh-pp"), prog: q(".yh-prog i") };
    // a video's still may have no large version: take the normal one
    ui.img.addEventListener("error", () => { const s = ui.img.getAttribute("src") || ""; if (/maxresdefault/.test(s)) ui.img.src = s.replace("maxresdefault", "hqdefault"); });
    let last = null, on = false, shown = "", playing = null, line = null, timer = 0;
    try { last = JSON.parse(ls.get("agl:yt:last") || "null"); } catch {}
    function update() {
      const now = info(), t = now || last;
      if (now) {
        const rec = { uri: now.uri, title: shortTitle(now), artist: now.artist, img: now.img };
        if (rec.uri !== last?.uri || rec.img !== last?.img) { last = rec; ls.set("agl:yt:last", JSON.stringify(rec)); }
      }
      const title = now ? shortTitle(now) : t?.title;
      const key = t ? [!!now, t.uri, title, t.artist, t.img, now && pagesOf(now)].join("\n") : "none";
      if (key !== shown) {
        shown = key; line = null; playing = null;
        ui.card.hidden = !t;
        ui.card.classList.toggle("yh-last", !now);
        if (t) {
          if (ui.img.getAttribute("src") !== (t.img || "")) ui.img.src = t.img || "";
          ui.kick.textContent = now ? "Now playing" : "Last played";
          const sl = songLang(title + t.artist);
          setWords(ui.title, title, sl);
          setLinks(ui.artist, now ? artistsOf(now) : [{ name: t.artist }], sl);
          ui.lyric.textContent = "";
        }
      }
      const p = !!now && S.Player.isPlaying();
      if (p !== playing) { playing = p; ui.pp.innerHTML = p ? ic.pause : ic.play; }
      if (!now) return;
      const dur = S.Player.getDuration() || 0, pos = position();
      ui.prog.style.transform = `scaleX(${dur ? Math.min(1, pos / dur) : 0})`;
      let words = "";
      const c = built?.c;
      if (c?.synced && built.uri === now.uri) {
        const at = pos + offset + songOff + LEAD;
        for (const it of items) { if (it.gap || it.blank) continue; if (it.t <= at) words = it.text || ""; else break; }
        if (isGapText(words)) words = "";
      }
      if (words !== line) {
        line = words;
        ui.lyric.classList.add("swap");
        setTimeout(() => { if (line !== words) return; ui.lyric.textContent = words; setLang(ui.lyric, words, songLang(words)); ui.lyric.classList.remove("swap"); }, 160);
      }
    }
    const tick = () => { if (!document.hidden && !root.classList.contains("open")) update(); };
    function place() {
      const here = location.pathname === "/";
      if (here !== on) {
        on = here;
        document.documentElement.classList.toggle("agl-home", here);
        clearInterval(timer);
        if (here) timer = setInterval(tick, 250);
      }
      if (!here) { document.documentElement.classList.remove("agl-wait"); return; }
      const h = new Date().getHours(), g = h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
      if (ui.greet.textContent !== g) ui.greet.textContent = g;
      const host = document.querySelector("ytmusic-browse-response#browse-page #content-wrapper");
      if (host && host.firstElementChild !== el) { host.prepend(el); update(); document.documentElement.classList.remove("agl-wait"); }
    }
    place();
    setInterval(place, 400);
    // before the next frame is drawn, so the page never shows without the card
    new MutationObserver(() => { if (location.pathname === "/" && (!on || !el.isConnected)) place(); }).observe(document.body, { childList: true, subtree: true });
    ["yt-navigate-finish", "yt-page-data-updated"].forEach((n) => document.addEventListener(n, place));
    window.addEventListener("popstate", place);
    el.addEventListener("click", (e) => {
      const h = e.target.closest("[data-h]")?.dataset.h;
      if (!h) return;
      const now = info();
      if ((h === "play" || h === "open") && !now) { if (last) S.Player.playUri(last.uri); }
      else if (h === "lyrics" || h === "open") setOpen(true, "lyrics");
      else if (h === "play") S.Player.togglePlay();
      else if (h === "next") S.Player.next();
      else if (h === "prev") S.Player.back();
    });
  })();

