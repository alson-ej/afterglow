  /* ================= YouTube Music's player page and bottom bar ================= */
  // Only YouTube Music's own parts, laid out again, plus one block of ours under the cover: the song's name, Lyrics and Credits.
  (() => {
    const F = 'Inter,Roboto,"Segoe UI","Noto Sans HK","Pretendard Variable","Yu Gothic UI","Microsoft YaHei UI",sans-serif', BAR = "ytmusic-player-bar:not([player-fullscreened])", PAGE = "ytmusic-player-page:not([player-fullscreened])";
    const css = document.createElement("style");
    css.textContent = `
/* ---------- bottom bar: the song on the left, the player in the middle, the rest on the right ---------- */
${BAR}{--agl-seek:clamp(260px,31vw,520px)}
${BAR} .image.ytmusic-player-bar{border-radius:8px}
${BAR} .content-info-wrapper .title.ytmusic-player-bar{font:650 14px/1.4 ${F} !important}
${BAR} .content-info-wrapper :is(.byline,.subtitle,.byline-wrapper).ytmusic-player-bar{font:450 12.5px/1.4 ${F} !important}
${BAR} .time-info.ytmusic-player-bar{font:500 12px/1 ${F} !important;font-variant-numeric:tabular-nums;color:var(--spice-subtext) !important}
${BAR} #play-pause-button{width:36px !important;height:36px !important;padding:7px !important;border-radius:50%;box-sizing:border-box;background:#fff !important;color:#111 !important;--yt-icon-button-icon-width:22px !important;--yt-icon-button-icon-height:22px !important;transition:transform .15s}
${BAR} #play-pause-button:hover{transform:scale(1.06)}
${BAR} #play-pause-button yt-interaction{display:none}
${BAR} .right-controls-buttons>*,${BAR} .middle-controls-buttons>*{opacity:.75;transition:opacity .15s}
${BAR} :is(.right-controls-buttons,.middle-controls-buttons)>*:is(:hover,:focus-within){opacity:1}
${BAR}:not([repeat-mode="NONE"]) .repeat,${BAR}[shuffle-on] .shuffle{opacity:1 !important;color:var(--spice-button) !important}
${BAR} #progress-bar{--paper-slider-height:4px !important;--paper-slider-active-color:var(--spice-text) !important;--paper-slider-container-color:rgba(var(--spice-rgb-text),.16) !important;--paper-slider-secondary-color:rgba(var(--spice-rgb-text),.1) !important}
${BAR} #progress-bar:is(:hover,[focused]){--paper-slider-active-color:var(--spice-button) !important;--paper-slider-knob-color:var(--spice-text) !important;--paper-slider-knob-start-color:var(--spice-text) !important;--paper-slider-knob-start-border-color:var(--spice-text) !important}
${BAR}:not(:hover) #progress-bar:not([focused]){--paper-slider-knob-color:transparent !important;--paper-slider-knob-start-color:transparent !important;--paper-slider-knob-start-border-color:transparent !important}
${BAR}:hover #progress-bar:not(:hover):not([focused]){--paper-slider-knob-color:transparent !important;--paper-slider-knob-start-color:transparent !important;--paper-slider-knob-start-border-color:transparent !important}
${BAR} #volume-slider{--paper-slider-active-color:var(--spice-text) !important;--paper-slider-knob-color:var(--spice-text) !important;--paper-slider-container-color:rgba(var(--spice-rgb-text),.16) !important}
@media (min-width:936px){
${BAR}{grid-template-columns:minmax(0,1fr) var(--agl-seek) minmax(0,1fr) !important;grid-template-areas:"middle start end" !important}
${BAR} .middle-controls{justify-content:flex-start !important;padding:0 20px 0 16px}
${BAR} :is(.thumbnail-image-wrapper,.image).ytmusic-player-bar{height:48px !important}
${BAR} .content-info-wrapper{flex:0 1 auto;min-width:0;margin:0 10px 0 14px !important}
${BAR} .menu.ytmusic-player-bar{margin:0 0 0 2px !important}
${BAR} .left-controls{align-items:flex-start !important;justify-content:center;padding-top:7px}
${BAR} .left-controls-buttons{gap:14px}
${BAR} .left-controls-buttons>*{margin:0 !important}
${BAR} .spinner-container{width:36px !important;height:36px !important}
${BAR} #progress-bar{left:calc(50% - var(--agl-seek)/2 - 16px) !important;width:var(--agl-seek) !important;top:56px !important}
${BAR} #progress-bar :is(#progressContainer,#primaryProgress,#secondaryProgress){border-radius:4px}
${BAR} .time-info.ytmusic-player-bar{position:absolute;left:calc(50% + var(--agl-seek)/2 + 12px);top:50px;margin:0 !important}
${BAR} #hover-time-info{top:46px !important;z-index:4;border-radius:6px;background:var(--spice-highlight-elevated) !important;font:600 12px/1.3 ${F} !important}
}
/* the same bar in YouTube Music's second layout, which it gives to some people */
ytmusic-miniplayer{--agl-seek:clamp(260px,31vw,520px)}
ytmusic-miniplayer .ytmusicTrackInfoTitle{font:650 14px/1.4 ${F} !important}
ytmusic-miniplayer .ytmusicTrackInfoByline{font:450 12.5px/1.4 ${F} !important}
ytmusic-miniplayer .ytmusicTrackInfoThumbnail{border-radius:8px !important}
ytmusic-miniplayer .ytMusicMiniPlayerTimeInfo{font:500 12px/1 ${F} !important;font-variant-numeric:tabular-nums;color:var(--spice-subtext) !important;white-space:nowrap}
ytmusic-miniplayer .ytmusicPlayerControlsPlayPauseButton button{background:#fff !important;color:#111 !important;transition:transform .15s}
ytmusic-miniplayer .ytmusicPlayerControlsPlayPauseButton button:hover{transform:scale(1.06)}
ytmusic-miniplayer .ytMusicMiniPlayerRightSection button:not(.agl-ytbtn){background:transparent !important}
ytmusic-miniplayer .ytMusicMiniPlayerRightSection button:not(.agl-ytbtn):hover{background:rgba(var(--spice-rgb-text),.1) !important}
@media (min-width:936px){
ytmusic-miniplayer .ytMusicMiniPlayerMiddleSection{align-self:flex-start !important;margin-top:7px !important}
ytmusic-miniplayer .ytmusicPlayerControlsMainControls{gap:14px !important}
ytmusic-miniplayer .ytmusicPlayerControlsControlButton{margin:0 !important}
ytmusic-miniplayer .ytmusicPlayerControlsControlButton button{width:36px !important;height:36px !important;padding:6px !important}
ytmusic-miniplayer .ytMusicMiniPlayerProgressBarWrapper{position:absolute !important;left:calc(50% - var(--agl-seek)/2) !important;right:auto !important;width:var(--agl-seek) !important;top:54px !important;bottom:auto !important;border-radius:4px}
ytmusic-miniplayer .ytMusicMiniPlayerProgressBar{border-radius:4px !important}
ytmusic-miniplayer .ytMusicMiniPlayerRightSection{position:static !important}
ytmusic-miniplayer .ytMusicMiniPlayerTimeInfo{position:absolute !important;left:calc(50% + var(--agl-seek)/2 + 12px);top:46px;margin:0 !important;padding:0 !important}
}
/* ---------- player page: a panel in the same frame as every other page ---------- */
html.ay-page:not(.ay-full) #agl-frame{display:block;right:8px}
${PAGE}{background:radial-gradient(110% 90% at 22% 0,rgba(var(--spice-rgb-button),.15),transparent 62%),var(--spice-main) !important}
#agl-yinfo{display:none}
${PAGE} :is(.tab-header-container,#tabsContainer,#tabsContent){border:0 !important}
${PAGE} tp-yt-paper-tab.tab-header{font:650 14px/1.2 ${F} !important;text-transform:none !important;letter-spacing:0 !important;padding:0 !important;margin-right:24px;flex:none !important;color:var(--spice-subtext) !important}
${PAGE} tp-yt-paper-tab.tab-header.iron-selected{color:var(--spice-text) !important}
${PAGE} tp-yt-paper-tab .tab-content{padding:0 !important;text-transform:none !important}
${PAGE} .tab-header-container #selectionBar{display:none}
${PAGE} tp-yt-paper-tab.iron-selected::after{content:"";position:absolute;left:0;right:0;bottom:6px;height:2px;border-radius:2px;background:var(--spice-button)}
${PAGE} .content.ytmusic-player-page{scrollbar-width:thin;scrollbar-color:rgba(var(--spice-rgb-text),.22) transparent}
${PAGE} #tab-renderer{scrollbar-width:thin !important;scrollbar-color:rgba(var(--spice-rgb-text),.22) transparent !important;-webkit-mask-image:linear-gradient(#000 calc(100% - 48px),transparent);mask-image:linear-gradient(#000 calc(100% - 48px),transparent)}
ytmusic-queue-header-renderer .container-name .title{display:none !important}
ytmusic-queue-header-renderer .container-name .subtitle{font:750 18px/1.35 ${F} !important;letter-spacing:-.02em;color:var(--spice-text) !important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
ytmusic-queue-header-renderer ytmusic-chip-cloud-chip-renderer a{border-radius:999px !important;background:rgba(var(--spice-rgb-text),.1) !important;color:var(--spice-text) !important}
ytmusic-queue-header-renderer ytmusic-chip-cloud-chip-renderer a *{color:var(--spice-text) !important;fill:currentColor}
#steering-chips{height:auto !important;margin:4px 0 14px}
#steering-chips #chips{height:auto !important;padding:0 !important;gap:8px;scrollbar-width:none !important}
#steering-chips #chips::-webkit-scrollbar{display:none !important}
#steering-chips ytmusic-chip-cloud-chip-renderer{margin:0 !important}
#steering-chips ytmusic-chip-cloud-chip-renderer a{border-radius:999px !important;border:0 !important}
#steering-chips ytmusic-chip-cloud-chip-renderer:not([is-selected]) a{background:rgba(var(--spice-rgb-text),.07) !important}
#steering-chips ytmusic-chip-cloud-chip-renderer .text{font:600 13px/1.2 ${F} !important}
ytmusic-player-queue-item{--ytmusic-player-queue-item-thumbnail-size:48px !important;height:64px !important;padding:0 12px 0 8px !important;border:0 !important;border-radius:12px !important;box-sizing:border-box;background:transparent;transition:background .12s}
ytmusic-player-queue-item:hover{background:rgba(var(--spice-rgb-text),.06) !important}
ytmusic-player-queue-item[selected]{background:rgba(var(--spice-rgb-text),.09) !important}
ytmusic-player-queue-item .left-items{width:48px !important;height:48px !important;margin-right:14px !important;border-radius:8px;overflow:hidden}
ytmusic-player-queue-item .left-items :is(yt-img-shadow,img,ytmusic-item-thumbnail-overlay-renderer){width:48px !important;height:48px !important;object-fit:cover !important;border-radius:8px !important}
ytmusic-player-queue-item .song-title{font:650 14.5px/1.4 ${F} !important}
ytmusic-player-queue-item :is(.byline,.byline-wrapper){font:450 13px/1.4 ${F} !important;color:var(--spice-subtext) !important}
ytmusic-player-queue-item .duration{font:500 12.5px/1 ${F} !important;font-variant-numeric:tabular-nums;color:var(--spice-subtext) !important}
ytmusic-player-queue-item[selected] .song-title{color:var(--spice-button) !important}
@media (min-width:936px){
${PAGE}{--ytmusic-player-page-side-panel-width:clamp(360px,33vw,560px) !important;--ytmusic-player-page-content-gap:clamp(32px,4.5vw,84px) !important;--agl-room:calc(100vh - 440px)}
${PAGE}>.content{padding:28px clamp(28px,4vw,72px) 0 !important;box-sizing:border-box}
${PAGE} #main-panel{flex-direction:column !important;justify-content:center;align-items:center;margin:0 0 28px !important;min-width:0}
${PAGE} #main-panel>#player{flex:none !important;margin:0 !important;border-radius:14px;overflow:hidden;box-shadow:0 30px 60px -26px rgba(0,0,0,.7)}
${PAGE} .av{padding-bottom:18px !important}
${PAGE}:not([video-mode]) #main-panel>#player{width:min(100%,max(220px,100vh - 400px)) !important;max-width:560px !important}
${PAGE}[video-mode] #main-panel>#player,html.ay-ad ${PAGE} #main-panel>#player{width:min(100%,calc((100vh - 400px)*16/9)) !important;max-width:none !important}
#agl-yinfo.on{display:block;width:100%;margin-top:26px;text-align:center;font-family:${F};color:var(--spice-text);-webkit-font-smoothing:antialiased}
#agl-yinfo h1{margin:0;font-size:clamp(22px,1.9vw,30px);font-weight:750;letter-spacing:-.025em;line-height:1.25;text-wrap:balance;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#agl-yinfo p{margin:6px 0 0;font-size:15px;font-weight:500;line-height:1.4;color:var(--spice-subtext);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#agl-yinfo div{display:flex;justify-content:center;gap:8px;margin-top:20px}
#agl-yinfo button{appearance:none;border:0;cursor:pointer;height:36px;padding:0 18px;border-radius:999px;font:650 13.5px/1 ${F};color:var(--spice-text);background:rgba(var(--spice-rgb-text),.09);transition:background .15s}
#agl-yinfo button:hover{background:rgba(var(--spice-rgb-text),.16)}
#agl-yinfo button.on{background:var(--spice-text);color:var(--spice-main)}
#agl-yinfo button:focus-visible{outline:2px solid var(--spice-button);outline-offset:2px}
}
/* the credits take the place of the tabs on the right */
html.ay-cred ${PAGE} #side-panel{position:relative}
html.ay-cred ${PAGE} #side-panel>*:not(#agl-cred){visibility:hidden !important}
#side-panel>#agl-cred{background:none;font-family:${F}}
#side-panel>#agl-cred .ac-top{display:none}
#side-panel>#agl-cred .ac-in{display:flex;flex-direction:column;padding:12px 8px 40px}
#side-panel>#agl-cred .ac-world{order:1;margin-top:28px}
#side-panel>#agl-cred .ac-foot{order:2}
#side-panel>#agl-cred .ac-kick{margin-top:0;font-size:20px;letter-spacing:-.02em;text-transform:none;color:var(--spice-text)}
#side-panel>#agl-cred .ac-kick::after{display:none}
#side-panel>#agl-cred .ac-world .ac-kick{font-size:15px;letter-spacing:0}
#side-panel>#agl-cred .ac-row{grid-template-columns:116px minmax(0,1fr)}
#side-panel>#agl-cred .ac-n .nat{font-size:16.5px}
@media (prefers-reduced-motion:reduce){${BAR} *,ytmusic-player-queue-item{transition:none !important}}`;
    document.head.appendChild(css);
    ensureFont("zh-Hant"); ensureFont("ko"); // song names in every row, not only the one playing

    const el = document.createElement("div");
    el.id = "agl-yinfo";
    el.innerHTML = '<h1></h1><p></p><div><button data-y="lyrics">Lyrics</button><button data-y="credits" aria-pressed="false">Credits</button></div>';
    const h = el.querySelector("h1"), p = el.querySelector("p"), credB = el.querySelector('[data-y="credits"]');
    let want = ls.get("agl:yt:cred") === "1", shown = "";
    el.addEventListener("click", (e) => {
      const y = e.target.closest("[data-y]")?.dataset.y;
      if (y === "lyrics") setOpen(true, "lyrics");
      else if (y === "credits") { want = !want; ls.set("agl:yt:cred", want ? "1" : "0"); place(); }
    });
    function place() {
      const D = document.documentElement, page = document.querySelector("ytmusic-player-page"), on = D.classList.contains("ay-page");
      if (!page) return;
      D.classList.toggle("ay-full", /FULLSCREEN|THEATER/.test(document.querySelector("ytmusic-app-layout")?.getAttribute("player-ui-state") || "") || page.hasAttribute("player-fullscreened"));
      D.classList.toggle("ay-ad", !!document.querySelector("#movie_player.ad-showing"));
      const main = page.querySelector("#main-panel"), side = page.querySelector("#side-panel");
      if (main && el.parentNode !== main) main.appendChild(el);
      const t = on ? info() : null;
      el.classList.toggle("on", !!t);
      if (t) {
        const title = shortTitle(t), key = [title, t.artist, t.album, pagesOf(t)].join("\n");
        if (key !== shown) {
          shown = key;
          const sl = songLang(title + t.artist);
          setWords(h, title, sl);
          const who = document.createElement("span"), album = document.createElement("span");
          setLinks(who, artistsOf(t), sl);
          p.replaceChildren(who);
          if (t.album && !sameName(t.album, title) && !sameName(t.album, t.title)) { setLinks(album, [albumOf(t)], sl); p.append(" · ", album); }
          setLang(p, p.textContent, sl);
        }
      }
      const cred = want && !!t && !!side && innerWidth >= 936 && !open;
      D.classList.toggle("ay-cred", cred);
      credB.classList.toggle("on", want);
      credB.setAttribute("aria-pressed", String(want));
      if (cred) {
        if (credEl.parentNode !== side) { side.appendChild(credEl); credShown = true; credLoad(); }
        else if (credUri !== t.uri) credLoad();
      } else if (credEl.parentNode === side) { credEl.remove(); credShown = false; }
    }
    setInterval(() => { if (!document.hidden) place(); }, 400);
    new MutationObserver(() => { if (!el.isConnected && document.querySelector("ytmusic-player-page #main-panel")) place(); }).observe(document.body, { childList: true, subtree: true });
    place();
  })();

