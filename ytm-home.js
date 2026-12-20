  /* ================= Afterglow Home for YouTube Music ================= */
  // A Now Playing card on top of YouTube Music's home page. The recommendations below stay YouTube Music's own
  // (menus, play buttons and endless scrolling keep working); ytm-home.css only lays them out again.
  (() => {
    if (ls.get("agl:home") === "0") return;
    const css = document.createElement("style");
    css.textContent = __HOME_CSS__ + `
#agl-yhero{display:none}
html.agl-home #agl-yhero{display:block}
#agl-yhero{width:min(1480px,calc(100% - clamp(40px,7vw,112px)));margin:18px auto 26px;color:#fff;font-family:Inter,"Segoe UI","Microsoft YaHei UI",sans-serif;-webkit-font-smoothing:antialiased;container-type:inline-size;--acc:var(--agl-acc,#fff)}
#agl-yhero *{box-sizing:border-box}
#agl-yhero [hidden]{display:none !important}
#agl-yhero button{font:inherit;color:inherit;appearance:none;border:0;background:none;cursor:pointer;padding:0}
#agl-yhero .yh-greet{font-size:24px;font-weight:750;letter-spacing:-.02em;line-height:1.3;margin:0 0 16px}
#agl-yhero .yh-card{display:grid;grid-template-columns:auto minmax(0,1fr);gap:clamp(20px,3vw,40px);align-items:center;padding:clamp(16px,2vw,26px);border-radius:24px;background:radial-gradient(120% 150% at 0 0,color-mix(in srgb,var(--acc) 17%,transparent),transparent 62%),rgba(255,255,255,.05)}
#agl-yhero .yh-cover{width:clamp(128px,14vw,200px);aspect-ratio:1;border-radius:16px;overflow:hidden;background:rgba(255,255,255,.08);box-shadow:0 22px 48px -22px rgba(0,0,0,.75);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
#agl-yhero .yh-cover:hover{transform:scale(1.02)}
#agl-yhero .yh-cover img{width:100%;height:100%;object-fit:cover;display:block}
#agl-yhero .yh-cover img:not([src]),#agl-yhero .yh-cover img[src=""]{visibility:hidden}
#agl-yhero .yh-kick{font-size:13px;font-weight:650;color:var(--acc)}
#agl-yhero .yh-title{margin:6px 0 0;padding:.04em 0 .14em;font-size:clamp(25px,2.9vw,42px);line-height:1.14;font-weight:800;letter-spacing:-.03em;text-wrap:balance;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#agl-yhero .yh-artist{font-size:clamp(14px,1.2vw,17px);font-weight:550;line-height:1.4;color:rgba(255,255,255,.66);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#agl-yhero .yh-lyric{height:1.35em;margin:12px 0 0;font-size:clamp(15px,1.3vw,18px);font-weight:650;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:opacity .2s ease}
#agl-yhero .yh-lyric.swap{opacity:0}
#agl-yhero .yh-ctrl{display:flex;align-items:center;gap:8px;margin:14px 0 0 -11px}
#agl-yhero .yh-last .yh-ctrl{margin-left:0}
#agl-yhero .yh-ctrl button{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;transition:background .15s,transform .15s}
#agl-yhero .yh-ctrl button:hover{background:rgba(255,255,255,.1)}
#agl-yhero .yh-ctrl svg{width:18px;height:13px;fill:currentColor}
#agl-yhero .yh-ctrl .yh-pp{width:46px;height:46px;background:var(--acc);color:#111}
#agl-yhero .yh-ctrl .yh-pp:hover{background:var(--acc);transform:scale(1.05)}
#agl-yhero .yh-ctrl .yh-pp svg{width:16px;height:16px}
#agl-yhero .yh-ctrl .yh-pill{width:auto;height:34px;padding:0 16px;margin-left:6px;border-radius:999px;font-size:13px;font-weight:650;background:rgba(255,255,255,.09)}
#agl-yhero .yh-ctrl .yh-pill:hover{background:rgba(255,255,255,.15)}
#agl-yhero .yh-prog{height:3px;max-width:420px;margin-top:16px;border-radius:2px;overflow:hidden;background:rgba(255,255,255,.12)}
#agl-yhero .yh-prog i{display:block;height:100%;background:var(--acc);transform-origin:left;transform:scaleX(0);transition:transform .25s linear}
#agl-yhero .yh-last :is(.yh-lyric,.yh-prog,[data-h="prev"],[data-h="next"],.yh-pill){display:none}
#agl-yhero :focus-visible{outline:2px solid var(--acc);outline-offset:2px}
@container (max-width:440px){#agl-yhero .yh-card{grid-template-columns:1fr}}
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
    const q = (s) => el.querySelector(s);
    const ui = { greet: q(".yh-greet"), card: q(".yh-card"), img: q(".yh-cover img"), kick: q(".yh-kick"), title: q(".yh-title"), artist: q(".yh-artist"), lyric: q(".yh-lyric"), pp: q(".yh-pp"), prog: q(".yh-prog i") };
    // a video's still may have no large version: take the normal one
    ui.img.addEventListener("error", () => { const s = ui.img.getAttribute("src") || ""; if (/maxresdefault/.test(s)) ui.img.src = s.replace("maxresdefault", "hqdefault"); });
    let last = null, on = false, shown = "", playing = null, line = null, timer = 0;
    try { last = JSON.parse(ls.get("agl:yt:last") || "null"); } catch {}
    function update() {
      const now = info(), t = now || last;
      if (now) {
        const rec = { uri: now.uri, title: now.title, artist: now.artist, img: now.img };
        if (rec.uri !== last?.uri || rec.img !== last?.img) { last = rec; ls.set("agl:yt:last", JSON.stringify(rec)); }
      }
      const key = t ? [!!now, t.uri, t.title, t.artist, t.img].join("\n") : "none";
      if (key !== shown) {
        shown = key; line = null; playing = null;
        ui.card.hidden = !t;
        ui.card.classList.toggle("yh-last", !now);
        if (t) {
          if (ui.img.getAttribute("src") !== (t.img || "")) ui.img.src = t.img || "";
          ui.kick.textContent = now ? "Now playing" : "Last played";
          const sl = songLang(t.title + t.artist);
          setWords(ui.title, now ? shortTitle(now) : t.title, sl);
          ui.artist.textContent = t.artist;
          setLang(ui.artist, t.artist, sl);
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
      if (!here) return;
      const h = new Date().getHours(), g = h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
      if (ui.greet.textContent !== g) ui.greet.textContent = g;
      const host = document.querySelector("ytmusic-browse-response#browse-page #content-wrapper");
      if (host && host.firstElementChild !== el) { host.prepend(el); update(); }
    }
    place();
    setInterval(place, 400);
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
    // before the first song of the day, start in the colours of the last one
    const kept = ls.get("agl:yt:theme");
    if (tintOn && kept && !lastDesign && !themeStyle.isConnected) { themeStyle.textContent = kept; document.head.appendChild(themeStyle); }
  })();

