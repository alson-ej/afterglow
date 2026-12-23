// Afterglow 1.2.4: synced lyrics, listening stats, credits and album-art colours for Spicetify.
// Lyrics: Spotify's lyrics button, the speech-bubble buttons, or Alt+L. Stats: the chart button in the top bar, or Alt+S. Esc closes.
// Lyrics come from Musixmatch, Deezer, Kugou, QQ Music, LRCLIB and Spotify; the best exact match is picked automatically.
(function Afterglow() {
  const S = window.Spicetify;
  // Spotify draws its own layout long before extensions can start. Until ours is in, wear the colours of last time
  // and leave the places we fill empty. If Afterglow can't start, Spotify's own layout comes back.
  if (!window.__aglBoot) {
    const boot = (window.__aglBoot = document.createElement("style")), get = (k) => { try { return localStorage.getItem(k) || ""; } catch { return ""; } };
    const home = '[data-testid="home-page"] .main-gridContainer-homepageContent>:not(#agl-hero):not(#agl-feed)', lib = ".Root__nav-bar>:not(#agl-lib)";
    const hide = [get("agl:home") !== "0" && get("agl:feed") && home, get("agl:lib") !== "0" && get("agl:feed") && lib].filter(Boolean);
    boot.textContent = get("agl:theme") + (hide.length ? `${hide}{visibility:hidden!important}` : "");
    document.head.appendChild(boot);
    setTimeout(() => boot.remove(), 8000);
  }
  if (!S?.Player?.addEventListener || !S?.Playbar?.Button || !S?.CosmosAsync || !document.body) {
    setTimeout(Afterglow, 50);
    return;
  }
  if (window.__afterglow) return;
  window.__afterglow = "1.2.4";

  /* ================= styles ================= */
  const css = `
#agl{position:fixed;inset:0;z-index:2147483000;color:#fff;overflow:hidden;opacity:0;visibility:hidden;pointer-events:none;contain:strict;transition:opacity .3s ease,visibility 0s .3s;background:#25262b;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;
  font-family:"Inter","Pretendard Variable","Noto Sans HK",system-ui,sans-serif;font-optical-sizing:auto;font-feature-settings:"cv11","ss03";--acc:#fff}
#agl.open{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .38s ease}
#agl *{box-sizing:border-box}
#agl [lang=ja]{font-family:"Inter","Zen Kaku Gothic New","Noto Sans JP",sans-serif;letter-spacing:.02em}
#agl [lang=ko]{font-family:"Pretendard Variable","Pretendard","Inter",sans-serif;letter-spacing:-.01em}
#agl [lang=zh-Hant]{font-family:"Inter","Noto Sans HK","Noto Sans TC",sans-serif;letter-spacing:.03em}
#agl [lang=zh-Hans]{font-family:"Inter","Noto Sans SC",sans-serif;letter-spacing:.03em}
/* Chinese, Japanese and Korean read best a little lighter and airier than Latin at this size */
#agl .agl-line:is([lang=zh-Hant],[lang=zh-Hans],[lang=ja]){font-weight:700;line-height:1.34}
#agl .agl-line[lang=ko]{font-weight:700;line-height:1.3}
#agl [lang=th]{font-family:"Inter","Noto Sans Thai",sans-serif;letter-spacing:0;line-height:1.45}
#agl [lang=ar]{font-family:"Noto Sans Arabic","Inter",sans-serif;letter-spacing:0;line-height:1.55}
#agl [lang=he]{font-family:"Inter","Noto Sans Hebrew",sans-serif;letter-spacing:0}
#agl [lang=hi]{font-family:"Inter","Noto Sans Devanagari",sans-serif;letter-spacing:0;line-height:1.5}
body.agl-open #main{visibility:hidden}
button.agl-b{appearance:none;border:0;background:none;color:inherit;font:inherit;cursor:pointer}

/* background: a slow flowing gradient made from the cover's colours */
.agl-bg{position:absolute;inset:0;overflow:hidden;background:var(--bgf,#2a2c33)}
.agl-gl{position:absolute;inset:0;width:100%;height:100%;display:block}
.agl-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(0,0,0,.16))}

/* top controls */
.agl-top{position:absolute;top:22px;left:0;right:0;z-index:4;display:flex;justify-content:center;pointer-events:none}
.agl-top>*{pointer-events:auto}
.agl-win{position:absolute;top:18px;right:20px;z-index:4;display:flex;gap:4px}
#agl.native-btns .agl-win{right:156px}
.agl-ic{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;color:rgba(255,255,255,.85);transition:background .2s,color .2s,scale .35s var(--sp)}
.agl-ic:active{scale:.88;transition-duration:.2s,.2s,.08s}
.agl-ic:hover{background:rgba(255,255,255,.14);color:#fff}
.agl-ic svg{width:15px;height:15px;fill:currentColor}
.agl-seg{display:inline-flex;padding:3px;border-radius:12px;background:rgba(255,255,255,.16)}
.agl-seg button{padding:7px 16px;border-radius:9px;font-size:13px;font-weight:600;color:rgba(255,255,255,.78);transition:background .25s,color .25s}
.agl-seg button:hover{color:#fff}
.agl-seg button.on{background:rgba(255,255,255,.9);color:var(--ink,#222)}
/* one pill that slides between the tabs */
.agl-top .agl-seg{position:relative}
.agl-top .agl-seg button{position:relative}
.agl-pill{position:absolute;top:3px;bottom:3px;left:0;width:0;border-radius:9px;background:rgba(255,255,255,.9);opacity:0}
.agl-pill.on{opacity:1}
.agl-pill.go{transition:transform .5s var(--sp),width .5s var(--sp)}
.agl-pill.on~button.on{background:none}
#agl .agl-top,#agl .agl-win,#agl .agl-foot,#agl .agl-ctrl{transition:opacity .6s ease}
#agl.idle .agl-top,#agl.idle .agl-win,#agl.idle .agl-foot,#agl.idle .agl-ctrl,#agl.idle .agl-seek{opacity:0;pointer-events:none}
.agl-side{position:relative;transition:transform .9s var(--sp)}
.agl-seek,.agl-ctrl{transition:opacity .5s ease}
#agl.idle .agl-side{transform:translateY(var(--idle-shift,0px))}
/* Spotify marks its top strip as a window-drag area, which eats clicks on anything drawn over it */
#agl .agl-top>*,#agl .agl-win,#agl .agl-foot,#agl .agl-ctrl,#agl button,#agl input,#agl a{-webkit-app-region:no-drag}
#agl:fullscreen,#agl:fullscreen *{-webkit-app-region:no-drag}
#agl:fullscreen .agl-win{right:20px!important}
/* the browser draws its own round exit button at the top centre in fullscreen: keep the tabs out from under it */
#agl:fullscreen .agl-top{justify-content:flex-end;padding:0 164px 0 0}
/* names that open their page */
.agl-go{color:inherit;text-decoration:none;cursor:pointer;border-radius:4px}
.agl-go:hover{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.2em}
/* full screen: what it plays from at the top left, the next song at the top right */
.agl-from{position:absolute;left:24px;top:22px;z-index:4;display:none;max-width:min(420px,30vw);line-height:1.35}
#agl:fullscreen .agl-from.on{display:block}
.agl-from :is(small,b){display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.agl-from small{font-size:13px;font-weight:500;color:rgba(255,255,255,.66)}
.agl-from b{font-size:14px;font-weight:650}
#agl.idle{cursor:none}
#agl :focus-visible{outline:2px solid rgba(255,255,255,.9);outline-offset:2px}

/* pages */
.agl-page{position:absolute;inset:0;z-index:2;opacity:0;visibility:hidden;translate:0 10px;transition:opacity .22s ease,visibility 0s .22s,translate 0s .22s}
.agl-page.on{opacity:1;visibility:visible;translate:none;transition:opacity .4s ease .06s,translate .55s var(--sp) .06s}
/* going in or out of full screen: step aside while the window changes size, then come back in place */
#agl.turning .agl-page.on,#agl.turning .agl-top,#agl.turning .agl-win{opacity:0;transition:opacity .14s ease}

/* ---------- lyrics page ---------- */
.agl-grid{height:100%;display:grid;grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);gap:5vw;padding:76px 7vw 64px;align-items:center}
.agl-side{display:flex;flex-direction:column;align-items:center;text-align:center;width:100%;max-width:min(520px,54vh,var(--cover,520px));justify-self:center}
.agl-art{position:relative;width:100%;aspect-ratio:1;border-radius:10px;overflow:hidden;box-shadow:0 30px 70px -20px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.06);background:rgba(255,255,255,.08)}
.agl-art img{width:100%;height:100%;object-fit:cover;display:block}
.agl-art img.was{position:absolute;inset:0}
.agl-title{font-size:clamp(24px,2.1vw,34px);font-weight:700;margin:32px 0 6px;line-height:1.2;letter-spacing:-.02em;text-wrap:balance}
.agl-artist{font-size:clamp(17px,1.4vw,22px);font-weight:500;margin:0;color:rgba(255,255,255,.8);line-height:1.35;text-wrap:balance}
.agl-album{font-size:clamp(13px,1vw,15px);font-weight:500;margin:4px 0 0;color:rgba(255,255,255,.55);line-height:1.35;text-wrap:balance}
.agl-album:empty{display:none}
.agl-seek{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:14px;align-items:center;width:100%;margin-top:28px;font-size:13px;font-weight:500;color:rgba(255,255,255,.78);font-variant-numeric:tabular-nums}
.agl-track{height:6px;border-radius:9px;background:rgba(255,255,255,.2);cursor:pointer;position:relative;overflow:hidden;transition:scale .3s var(--sp)}
.agl-track:hover,.agl-seek.drag .agl-track{scale:1 1.5}
.agl-seek{touch-action:none}
.agl-track b{position:absolute;inset:0;background:#fff;transform-origin:left;transform:scaleX(0);border-radius:9px}
.agl-ctrl{display:flex;justify-content:center;gap:30px;align-items:center;margin-top:18px}
.agl-ctrl .agl-ic{width:48px;height:48px;color:#fff;border-radius:50%}
.agl-ctrl .agl-ic svg{width:22px;height:22px}
.agl-ctrl .agl-play svg{width:22px;height:22px}
.agl-lyr{position:relative;height:100%;overflow:hidden;-webkit-mask-image:linear-gradient(transparent,#000 14%,#000 84%,transparent);mask-image:linear-gradient(transparent,#000 14%,#000 84%,transparent)}
/* the queue and the credits take the lyrics' place, next to the cover */
.agl-grid>.agl-lyr,.agl-grid>.agl-q,.agl-grid>.agl-cv{grid-column:2;grid-row:1;transition:opacity .3s ease,translate .6s var(--sp),visibility 0s .3s}
.agl-q,.agl-cv{position:relative;height:100%;min-width:0;max-width:620px;opacity:0;visibility:hidden;translate:28px 0}
.agl-lyrics.v-queue .agl-q,.agl-lyrics.v-credits .agl-cv{opacity:1;visibility:visible;translate:none;transition:opacity .35s ease .08s,translate .6s var(--sp) .08s}
.agl-lyrics:is(.v-queue,.v-credits) .agl-lyr{opacity:0;visibility:hidden;translate:-28px 0}
.agl-lyrics:is(.v-queue,.v-credits) .agl-foot{display:none}
.agl-q{display:flex;flex-direction:column;padding-top:20px}
.agl-q header{flex:none;padding:0 12px 14px}
.agl-q h2{margin:0;font-size:clamp(24px,2vw,32px);font-weight:750;letter-spacing:-.025em;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.agl-q p{margin:4px 0 0;font-size:14px;font-weight:500;color:rgba(255,255,255,.7)}
.agl-ql{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:4px 0 48px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.28) transparent;-webkit-mask-image:linear-gradient(transparent,#000 10px,#000 calc(100% - 56px),transparent);mask-image:linear-gradient(transparent,#000 10px,#000 calc(100% - 56px),transparent)}
.aq{display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:16px;align-items:center;width:100%;padding:8px 12px;border-radius:12px;text-align:left;transition:background .15s;content-visibility:auto;contain-intrinsic-size:auto 68px}
.aq:hover,.aq:focus-visible{background:rgba(255,255,255,.1)}
.aq .pic{position:relative;width:52px;height:52px;border-radius:8px;overflow:hidden;background:rgba(255,255,255,.1);display:grid;place-items:center}
.aq .pic img{width:100%;height:100%;object-fit:cover;display:block}
.aq .pic>span{position:absolute;inset:0;display:grid;place-items:center;background:rgba(0,0,0,.48);opacity:0;transition:opacity .15s}
.aq .pic svg{width:16px;height:16px;fill:#fff}
.aq:hover .pic>span,.aq:focus-visible .pic>span,.aq.now .pic>span{opacity:1}
.aq .ag-eq i{background:#fff}
.aq b{display:block;font-size:16px;font-weight:650;line-height:1.35;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aq small{display:block;margin-top:2px;font-size:13.5px;font-weight:500;line-height:1.35;color:rgba(255,255,255,.72);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aq time{font-size:13px;font-weight:500;color:rgba(255,255,255,.66);font-variant-numeric:tabular-nums}
.aq.gone{opacity:.5}
.aq.gone:hover{opacity:1}
.aq-none{padding:12px;font-size:16px;font-weight:500;line-height:1.5;color:rgba(255,255,255,.78)}
.agl-cv{--spice-text:#fff;--spice-subtext:rgba(255,255,255,.72);--spice-button:#fff;--spice-main:transparent;--spice-rgb-text:255,255,255;--spice-rgb-button:0,0,0;--spice-highlight-elevated:rgba(255,255,255,.1)}
#agl .agl-cv #agl-cred{border-radius:0}
#agl .agl-cv .ac-top{display:none}
#agl .agl-cv .ac-in{display:flex;flex-direction:column;padding:20px 12px 48px}
#agl .agl-cv .ac-in>.ac-kick{display:none}
#agl .agl-cv .ac-world{order:1;margin:34px 0 0}
#agl .agl-cv .ac-foot{order:2;margin-top:30px}
#agl .agl-cv .ac-kick{font-size:14px;letter-spacing:0;text-transform:none;font-weight:600;color:rgba(255,255,255,.7);margin-top:0}
#agl .agl-cv .ac-kick::after{display:none}
#agl .agl-cv .ac-row{grid-template-columns:132px minmax(0,1fr);gap:20px;padding:16px 0}
#agl .agl-cv .ac-role b{font-size:15px;font-weight:600}
#agl .agl-cv .ac-role span{font-size:12.5px;letter-spacing:0}
#agl .agl-cv .ac-n .nat{font-size:clamp(18px,1.45vw,22px);font-weight:700;letter-spacing:-.01em}
#agl .agl-cv .ac-n .lat{font-size:13.5px;margin-top:2px}
#agl .agl-cv .aw-n{font-size:clamp(34px,3vw,46px)}
#agl .agl-cv .aw-s,#agl .agl-cv .aw-p{font-size:14px}
#agl .agl-cv .ag-scroll{-webkit-mask-image:linear-gradient(transparent,#000 10px,#000 calc(100% - 56px),transparent);mask-image:linear-gradient(transparent,#000 10px,#000 calc(100% - 56px),transparent)}
/* the next song, for the last seconds of this one: in the empty strip under the cover */
.agl-up{position:absolute;left:24px;bottom:12px;z-index:3;display:flex;align-items:center;gap:12px;max-width:min(360px,40vw);padding:4px 14px 4px 4px;border-radius:10px;text-align:left;opacity:0;visibility:hidden;translate:0 14px;transition:opacity .4s ease,translate .6s var(--sp),visibility 0s .4s,background .15s}
.agl-up.on{opacity:1;visibility:visible;translate:none;transition:opacity .5s ease,translate .7s var(--sp),background .15s}
.agl-up:hover{background:rgba(255,255,255,.12)}
#agl:fullscreen .agl-up{left:auto;right:20px;top:18px;bottom:auto;translate:0 -14px}
#agl:fullscreen .agl-up.on{translate:none}
#agl:fullscreen:not(.idle) .agl-up.on{translate:0 50px}
.agl-up img{width:40px;height:40px;border-radius:7px;object-fit:cover;flex:none;background:rgba(255,255,255,.1)}
.agl-up span{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:8px;min-width:0;line-height:1.35}
.agl-up small{font-size:13px;font-weight:500;color:rgba(255,255,255,.66);grid-row:1/3;align-self:center;margin-right:4px}
.agl-up :is(b,i){display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-style:normal}
.agl-up b{font-size:14px;font-weight:650}
.agl-up i{font-size:13px;font-weight:500;color:rgba(255,255,255,.72)}
.agl-lines{position:absolute;left:0;right:0;top:0;padding:0 1vw 60vh 0;will-change:transform}
.agl-lines.hand{transition:transform .3s cubic-bezier(.2,.7,.2,1)} /* you are scrolling */
.agl-lines.drift{transition:transform .6s linear} /* lyrics without timing creep along */
.agl-lines.ghost{pointer-events:none}
.agl-lines.synced{padding-top:30vh}
.agl-lines.snap,.agl-lines.snap .agl-line{transition:none!important}
.agl-line{font-size:clamp(26px,2.55vw,42px);font-weight:750;line-height:1.24;letter-spacing:-.022em;margin:0 0 1.05em;color:#fff;opacity:.42;--agl-un:1;scale:.965;transform-origin:0 50%;transition:opacity .45s ease,scale .7s var(--sp),--agl-un .45s ease;cursor:pointer;max-width:16.5em;text-wrap:balance}
/* lines break only between phrases, and a phrase too long for one line only between whole words */
.ph{display:inline-block;max-width:100%;text-wrap:balance}
.wd{display:inline-block;white-space:nowrap}
.anywrap .wd{white-space:normal;overflow-wrap:anywhere;max-width:100%}
.agl-line .sub{text-wrap:balance}
.agl-line[lang^=zh],.agl-line[lang=ja],.agl-line[lang=ko]{font-weight:700;line-height:1.36}
.agl-line[data-d="1"]{opacity:.6}
.agl-line.active{opacity:1;scale:1;--agl-un:.4}
.agl-line:not(.active):hover{opacity:.75}
.agl-line .w{display:inline-block;white-space:pre-wrap}
.agl-line:is([lang^=zh],[lang=ja]):not(.anywrap) .w{white-space:pre}
.agl-line.active .w{color:transparent;background:linear-gradient(90deg,#fff 0 46%,rgba(255,255,255,var(--agl-un,.4)) 54% 100%) 100% 0/235% 100% no-repeat;-webkit-background-clip:text;background-clip:text}
.agl-line.active .w.on{background-position:0 0}
#agl.low .agl-line.active .w{background:none;color:rgba(255,255,255,var(--agl-un,.4));transition:none!important;transform:none;text-shadow:none}
#agl.low .agl-line.active .w.on{color:#fff}
.agl-line.active .w.long.on{transform:translateY(-.045em);text-shadow:0 0 .45em rgba(255,255,255,.42)}
.agl-line.v2{margin-left:auto;text-align:right;transform-origin:100% 50%}
.agl-line.both{margin-left:auto;margin-right:auto;text-align:center;transform-origin:50% 50%}
/* two voices at once: each keeps its own side, on one row when both fit */
.agl-line.duo{max-width:none;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;column-gap:1.1em;row-gap:.16em;text-align:left}
.agl-line.duo.v2{flex-direction:row-reverse}
.agl-line .va,.agl-line .vb{max-width:100%;text-wrap:balance}
.agl-line.duo.v2 .va{text-align:right}
.agl-line .vb{font-size:.84em;margin-left:auto;text-align:right;transition:opacity .3s ease}
.agl-line.duo.v2 .vb{margin-left:0;margin-right:auto;text-align:left}
.agl-line.active .vb:not(.on){opacity:.45}
.agl-line.duo>.sub{flex-basis:100%}
.agl-line.duo.v2>.sub{text-align:right}
.agl-line.soft{font-size:clamp(20px,1.95vw,32px)}
.agl-line ruby{ruby-position:over}
.agl-line rt{font-size:.42em;font-weight:600;letter-spacing:0;opacity:.9}
.agl-line .bgv{display:block;font-size:.6em;font-weight:650;margin-top:.22em;opacity:.85}
.agl-line .sub{display:block;font-size:.52em;font-weight:550;letter-spacing:0;line-height:1.35;margin-top:.32em;opacity:.78}
.agl-line .sub + .sub{margin-top:.12em}
.agl-line.free{opacity:.9;scale:1;cursor:default}
#agl.measure .agl-line{scale:1!important}#agl.measure .agl-line,#agl.still .agl-line{transition:none!important}
/* the room for the dots opens at once and the lines glide to it, so nothing moves twice */
.agl-gap{height:0;opacity:0;scale:.5;transform-origin:22px 50%;display:flex;gap:10px;align-items:center;transition:opacity .3s ease,scale .6s var(--sp)}
.agl-gap.active{height:40px;opacity:1;scale:1;margin:0 0 .6em}
.agl-gap i{width:10px;height:10px;border-radius:50%;background:#fff;opacity:.3;scale:.86;transition:opacity .9s ease,scale .9s ease}
.agl-gap i.on{opacity:1;scale:1.12}
.agl-msg{position:absolute;top:38%;left:0;right:0;font-size:clamp(24px,2.5vw,36px);font-weight:700;line-height:1.3;letter-spacing:-.02em}
.agl-msg small{display:block;font-size:16px;font-weight:500;color:rgba(255,255,255,.78);margin-top:8px;letter-spacing:0}
.agl-shimmer{animation:agl-wait 1.1s ease-in-out infinite alternate;height:.8em;border-radius:10px;margin:0 0 1.1em;background:rgba(255,255,255,.14);font-size:clamp(24px,2.5vw,40px)}
.agl-foot{position:absolute;right:24px;bottom:22px;z-index:3;display:flex;gap:8px;align-items:center}
@media (min-width:821px) and (max-width:1240px){.agl-foot{flex-wrap:wrap;justify-content:flex-end;max-width:calc(54vw - 24px)}}
.agl-chip{display:inline-flex;align-items:center;gap:2px;border-radius:10px;background:rgba(255,255,255,.16);font-size:12.5px;font-weight:500;color:rgba(255,255,255,.92)}
.agl-chip button{padding:7px 11px;border-radius:10px;white-space:nowrap;transition:background .2s}
.agl-chip button:hover{background:rgba(255,255,255,.16)}
.agl-chip span{min-width:86px;text-align:center;font-variant-numeric:tabular-nums}
.agl-chip[hidden],.agl-chip button[hidden]{display:none}
.agl-fixw{position:relative}
.agl-fixm{position:absolute;right:0;bottom:calc(100% + 8px);display:none;flex-direction:column;min-width:136px;padding:5px;border-radius:12px;background:rgba(38,38,42,.96);box-shadow:0 10px 30px rgba(0,0,0,.35)}
.agl-fixw.open .agl-fixm{display:flex;animation:agl-pop .28s var(--sp)}
@keyframes agl-pop{from{opacity:0;transform:translateY(6px) scale(.97)}}
@keyframes agl-wait{from{opacity:.45}}
.agl-fixm button{padding:9px 12px;border:0;border-radius:8px;background:none;color:#fff;font:inherit;font-size:13px;text-align:left;white-space:nowrap;cursor:pointer}
.agl-fixm button:hover,.agl-fixm button:focus-visible{background:rgba(255,255,255,.14)}
.agl-fixm hr{width:calc(100% - 16px);height:1px;margin:4px 8px;border:0;background:rgba(255,255,255,.12)}
.agl-line.stack{flex-direction:column!important;align-items:flex-start}
.agl-line.stack .vb{margin-left:auto}
.agl-voicew.on .agl-voiceb{background:rgba(255,255,255,.9);color:var(--ink,#222)}
#agl.marking .agl-lyr{user-select:none}
#agl.marking .agl-line{cursor:pointer;opacity:.7}
#agl.marking .agl-line.active{opacity:1}
#agl.marking .agl-line:hover{opacity:1;background:rgba(255,255,255,.1);box-shadow:0 0 0 .22em rgba(255,255,255,.1);border-radius:.12em}
.agl-toast{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);font-size:13px;font-weight:500;color:#fff;background:rgba(0,0,0,.45);padding:8px 14px;border-radius:10px;opacity:0;translate:0 8px;transition:opacity .25s,translate .4s var(--sp);z-index:5;pointer-events:none}
.agl-toast.on{opacity:1;translate:none}

/* ---------- stats page ---------- */
.agl-stats{display:flex;flex-direction:column;padding:84px 6vw 40px;gap:28px}
.st-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:18px 28px}
.st-kicker{margin:0 0 6px;font-size:13px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.75)}
.st-title{margin:0;font-size:clamp(30px,3.2vw,50px);font-weight:750;letter-spacing:-.03em;line-height:1.05}
.st-sub{margin:10px 0 0;font-size:15px;font-weight:500;color:rgba(255,255,255,.82)}
.st-filters{display:flex;flex-wrap:wrap;gap:10px}
.st-body{flex:1;min-height:0;display:grid;grid-template-columns:auto minmax(280px,1fr);gap:4vw;align-items:start}
.st-left{display:flex;flex-direction:column;gap:14px}
.st-collage{--n:3;width:min(62vh,46vw);aspect-ratio:1;display:grid;grid-template-columns:repeat(var(--n),1fr);border-radius:12px;overflow:hidden;box-shadow:0 30px 70px -20px rgba(0,0,0,.5);background:rgba(0,0,0,.15)}
.st-tile{position:relative;overflow:hidden;background:rgba(255,255,255,.06);cursor:pointer}
.st-tile img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s ease}
.st-tile:hover img{transform:scale(1.04)}
.st-tile figcaption{position:absolute;left:0;right:0;bottom:0;padding:22% 8% 7%;background:linear-gradient(transparent,rgba(0,0,0,.72));font-size:clamp(9px,calc(2.9vh / var(--n) * 3 * .55),14px);line-height:1.25;font-weight:650;opacity:1;transition:opacity .3s}
.st-tile figcaption small{display:block;font-weight:500;color:rgba(255,255,255,.82);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.st-tile figcaption b{display:block;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.st-collage.clean figcaption{opacity:0}
.st-collage.clean .st-tile:hover figcaption{opacity:1}
.st-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.st-list{list-style:none;margin:0;padding:0 8px 0 0;overflow:auto;max-height:100%;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.3) transparent}
.st-row{display:grid;grid-template-columns:34px 52px minmax(0,1fr) auto;gap:14px;align-items:center;padding:8px 10px;border-radius:12px;cursor:pointer;transition:background .2s}
.st-row:hover{background:rgba(255,255,255,.1)}
.st-row .n{font-size:15px;font-weight:700;color:rgba(255,255,255,.75);text-align:right;font-variant-numeric:tabular-nums}
.st-row img{width:52px;height:52px;border-radius:6px;object-fit:cover;background:rgba(255,255,255,.08)}
.st-row.artist img{border-radius:50%}
.st-row b{display:block;font-size:16px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:-.01em}
.st-row small{display:block;font-size:13.5px;font-weight:500;color:rgba(255,255,255,.78);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.st-row .m{font-size:13px;font-weight:600;color:rgba(255,255,255,.85);font-variant-numeric:tabular-nums;text-align:right}
.st-empty{padding:40px 10px;font-size:17px;font-weight:600;line-height:1.4}
.st-empty small{display:block;font-size:14px;font-weight:500;color:rgba(255,255,255,.78);margin-top:6px}
.st-lfm{max-width:440px}
.st-lfm label{display:block;font-size:13px;font-weight:600;color:rgba(255,255,255,.78);margin-top:16px}
.st-lfm input{display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.22);color:#fff;font:500 15px/1.2 inherit;font-family:inherit;outline:none;transition:border-color .15s}
.st-lfm input:focus{border-color:rgba(255,255,255,.6)}
.st-lfm input.bad{border-color:#ff8a8a}
.st-lfm .lf-row{display:flex;align-items:center;gap:16px;margin-top:18px}
.st-lfm .lf-save{background:#fff;color:#111;font-weight:700;padding:9px 20px;border-radius:999px}
.st-lfm .lf-get{color:#fff;font-size:14px;font-weight:600;text-decoration:underline;text-underline-offset:3px}
.st-lfm .lf-help{font-size:12.5px;margin-top:14px}
.st-lfm-edit{appearance:none;border:0;background:none;padding:0;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}

/* narrow windows: the tabs move left, away from the window buttons */
@media (max-width:940px){.agl-top{justify-content:flex-start;padding-left:24px}}
@media (max-width:820px){.agl-foot{left:24px;gap:6px;flex-wrap:wrap;justify-content:flex-end}.agl-chip button{padding:7px 9px}.agl-chip span{min-width:64px}}
@media (max-width:700px){.agl-seg button{padding:7px 11px}}
@media (max-width:900px){.agl-grid>.agl-lyr,.agl-grid>.agl-q,.agl-grid>.agl-cv{grid-column:1}.agl-grid{grid-template-columns:minmax(0,1fr);padding:76px 7vw 64px}.agl-side{display:none}.st-body{grid-template-columns:1fr}.st-collage{width:min(80vw,50vh)}}
@media (prefers-reduced-motion:reduce){#agl .agl-lines,#agl .agl-line,#agl .agl-gap,#agl .agl-page,#agl .agl-pill,#agl .agl-side,#agl .agl-lyr,#agl .agl-q,#agl .agl-cv,#agl .agl-up{transition-duration:.01s;scale:none}#agl .agl-shimmer,#agl .agl-fixm{animation:none}}
.agl-desk[hidden]{display:none}
.agl-desk.lit{background:rgba(255,255,255,.9);color:var(--ink,#222)}
/* ---------- lyric video ---------- */
.vd-stage{position:absolute;inset:0;overflow:hidden;contain:strict}
.vd{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:13vh 8vw 11vh}
.vd .w{display:inline-block;white-space:pre-wrap}
.vd-l:is([lang^=zh],[lang=ja]) .w{white-space:pre}
.vd-b{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:.12em;width:max-content;max-width:100%}
.vd-l{font-weight:900;line-height:1.12;letter-spacing:-.02em;text-wrap:balance;max-width:100%}
#agl .vd-l:is([lang^=zh],[lang=ja]){line-height:1.16;letter-spacing:.02em}
#agl .vd-l:is([lang^=zh],[lang=ja]) .ph{max-width:none}
/* a line in the cover's colour */
.vd .c{color:var(--vd-c,#fff)}
.vd .s{font-size:.54em;letter-spacing:.01em}
.vd.cols{align-items:flex-start;justify-content:flex-end}
.vd.cols.mid{align-items:center;justify-content:center}
.vd.cols .vd-b{writing-mode:vertical-rl;max-width:none;gap:.1em}
#agl .vd.cols .vd-l{line-height:1.08;letter-spacing:.02em}
#agl .vd.cols .s{letter-spacing:.16em;line-height:1.35}
.vd.cols .ph{display:block;max-width:none}
.vd.cols .ph+.ph{margin-inline-start:.9em}
.vd.low{align-items:flex-end;justify-content:flex-start}
.vd.left{justify-content:flex-start}
.vd .r{align-self:flex-end;text-align:right}
.vd .i1{margin-inline-start:1.1em}.vd .i2{margin-inline-start:2.4em}.vd .i3{margin-inline-start:.45em}
.vd.cols .i1{margin-inline-start:.6em}.vd.cols .i2{margin-inline-start:1.2em}
#agl .vd.cols :is(.vd-l,.ph){text-align:start}
#agl .vd.cols .short,#agl .vd.cols .short *{white-space:nowrap;text-wrap:nowrap}
.vd .bg{font-size:.34em;font-weight:600;letter-spacing:0;opacity:.8}
/* still: one or two lines in a light hand, a lot of air */
.vd.still .vd-l{font-weight:500;line-height:1.4;letter-spacing:0}
.vd.still:not(.cols) .vd-b{align-items:center;text-align:center;gap:.5em}
#agl .vd.still.cols .vd-l{letter-spacing:.22em;line-height:1.8}
.vd.still.cols .vd-l+.vd-l:not(.as){margin-inline-start:2.2em}
/* drift: a page of type in different sizes, stepping across */
.vd.drift .vd-l{font-weight:600}
.vd.drift:not(.cols) .vd-l:lang(en),.vd.drift:not(.cols) .vd-l:not([lang]){font-style:italic}
/* poster: every line as wide as the block */
.vd.poster .vd-b{gap:0}
.vd.poster .vd-l{width:max-content;max-width:none;line-height:1;white-space:nowrap;letter-spacing:-.04em;word-spacing:.12em}
#agl .vd.poster:not(.cols) .vd-l:is([lang^=zh],[lang=ja],[lang=ko]){line-height:1.1;letter-spacing:-.01em}
/* echo: the line once in full, the rest of the wall faint */
.vd.echo:not(.two){padding:0}
.vd.echo .vd-b{align-items:center;gap:0}
.vd.echo .vd-l{max-width:none;white-space:nowrap;line-height:1.1}
.vd.echo .o{opacity:.2;color:var(--vd-c,#fff)}
.vd.echo .o.far{opacity:.1}
.vd.echo .vd-l{word-spacing:.08em}
/* chorus: the line small, its word huge behind it */
.vd-big{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}
#agl .vd-big>div{font-weight:900;white-space:nowrap;line-height:1.1;letter-spacing:-.02em;color:var(--vd-c,#fff);opacity:.15}
.vd.hero .vd-b{align-items:center;text-align:center}
/* chorus: its main word in the cover's colour, on a row (or column) of its own */
.vd.hero .vd-l:has(.key){line-height:1.25;text-align:center}
.vd.hero .ph:has(.key){display:block;max-width:none}
.vd.hero .key{display:block;color:var(--vd-c,#fff);line-height:1.02;white-space:nowrap;letter-spacing:-.03em}
.vd.hero.cols .key{letter-spacing:0;line-height:1.12}
/* two people at once */
.vd.two .vd-b{flex-direction:row;flex-wrap:wrap;width:100%;justify-content:space-between;align-items:center;gap:4vw}
.vd.two .turn{flex-direction:row-reverse}
.vd.two .vb{text-align:right}.vd.two .turn .vb{text-align:left}.vd.two .turn .va{text-align:right}
/* romanised or translated words for the line being sung */
.vd-s{position:absolute;left:8vw;right:8vw;bottom:8.5vh;text-align:center;font-size:clamp(15px,1.5vw,26px);font-weight:550;line-height:1.4;text-wrap:balance;opacity:0}
.vd-s+.vd-s{bottom:5vh}
.vd.card{flex-direction:column;text-align:center}
.vd.card img{width:min(34vh,26vw);aspect-ratio:1;object-fit:cover;border-radius:10px;box-shadow:0 30px 70px -20px rgba(0,0,0,.45);margin-bottom:4.5vh}
.vd.card h2{font-size:clamp(30px,4.2vw,72px);font-weight:800;line-height:1.18;letter-spacing:-.02em;margin:0 0 .25em;text-wrap:balance;max-width:80vw}
.vd.card p{font-size:clamp(17px,1.7vw,28px);font-weight:550;margin:0;color:rgba(255,255,255,.84);text-wrap:balance;max-width:70vw}
.vd.card small{font-size:15px;font-weight:500;margin-top:24px;color:rgba(255,255,255,.8)}
/* typefaces: a heavy serif, a lighter book hand, or the page's own sans */
#agl .vd.serif :is(.vd-l,.vd-big>div,h2){font-family:"Source Serif 4",serif}
#agl .vd.serif :is(.vd-l,.vd-big>div,h2)[lang=zh-Hant]{font-family:"Source Serif 4","Noto Serif HK",serif}
#agl .vd.serif :is(.vd-l,.vd-big>div,h2)[lang=zh-Hans]{font-family:"Source Serif 4","Noto Serif SC",serif}
#agl .vd.serif :is(.vd-l,.vd-big>div,h2)[lang=ja]{font-family:"Source Serif 4","Noto Serif JP",serif}
#agl .vd.serif :is(.vd-l,.vd-big>div,h2)[lang=ko]{font-family:"Noto Serif KR","Source Serif 4",serif}
#agl .vd.book :is(.vd-l,.vd-big>div,h2)[lang=ja]{font-family:"Source Serif 4","Shippori Mincho","Noto Serif JP",serif}
/* ---------- lyric cards ---------- */
.agl-card{position:absolute;inset:0;z-index:6;display:grid;place-items:center;background:rgba(10,10,14,.55)}
.agl-card[hidden]{display:none}
.cd{width:min(1060px,92vw);height:min(700px,86vh);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);grid-template-rows:minmax(0,1fr);border-radius:18px;overflow:hidden;background:#1d1e23;box-shadow:0 40px 120px -20px rgba(0,0,0,.6)}
.cd-list{position:relative;overflow-y:auto;padding:18px 12px;display:flex;flex-direction:column;gap:2px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.28) transparent}
.cd-l{flex:none;text-align:start;padding:9px 14px;border-radius:10px;font-size:16px;font-weight:600;line-height:1.4;color:rgba(255,255,255,.7)}
.cd-l:hover{background:rgba(255,255,255,.07);color:#fff}
.cd-l.on{background:rgba(255,255,255,.15);color:#fff}
.cd-side{display:flex;flex-direction:column;min-height:0;padding:24px;gap:20px;background:rgba(255,255,255,.035)}
.cd-view{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}
.cd-c{display:block;max-width:100%;max-height:100%;border-radius:12px;box-shadow:0 20px 50px -18px rgba(0,0,0,.6)}
.cd-tools{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center}
#agl .cd-x{padding:9px 16px;border-radius:10px;font-size:13px;font-weight:600;background:rgba(255,255,255,.9);color:#1d1e23}
@media (max-width:820px){.cd{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) minmax(0,1.4fr)}}
`;
  const style = document.createElement("style");
  style.id = "agl-css";
  style.textContent = css;
  document.head.appendChild(style);

  /* ================= fonts: the best match for every script, loaded only when needed ================= */
  const gf = (fam) => `https://fonts.googleapis.com/css2?family=${fam}:wght@400..900&display=swap`;
  const FONT_URL = {
    latin: "https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..900&display=swap",
    ko: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css",
    ja: "https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700;900&family=Noto+Sans+JP:wght@400..900&display=swap", "zh-Hant": gf("Noto+Sans+HK"), "zh-Hans": gf("Noto+Sans+SC"),
    th: gf("Noto+Sans+Thai"), ar: gf("Noto+Sans+Arabic"), he: gf("Noto+Sans+Hebrew"), hi: gf("Noto+Sans+Devanagari"),
  };
  let deskWin = null; // the desktop lyrics window, while it is open
  const fontsAdded = new Set();
  function ensureFont(key) {
    if (!key || fontsAdded.has(key) || !FONT_URL[key]) return;
    fontsAdded.add(key);
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = FONT_URL[key];
    l.dataset.aglFont = key;
    document.head.appendChild(l);
    if (deskWin) Desk.fonts();
  }
  ensureFont("latin");
  const HAN = /\p{Script=Han}/u;
  const KANA = /[぀-ヿㇰ-ㇿ]/;
  const HANGUL = /[가-힯ᄀ-ᇿ㄰-㆏]/;
  const TRAD = "這們說會對為與後國學還過裡裏麼時見長開關問題愛聽讓請經應當從無風雲電車夢憶戀淚離願點燈個來們嗎總頭髮聲邊實歡變樣";
  const SIMP = "这们说会对为与后国学还过里里么时见长开关问题爱听让请经应当从无风云电车梦忆恋泪离愿点灯个来们吗总头发声边实欢变样";
  function chineseVariant(s) {
    let t = 0, p = 0;
    for (const ch of s) { if (TRAD.includes(ch) && !SIMP.includes(ch)) t++; else if (SIMP.includes(ch) && !TRAD.includes(ch)) p++; }
    return p > t ? "zh-Hans" : "zh-Hant";
  }
  // The language of a whole song decides how plain Chinese characters are drawn (Japanese and Chinese shapes differ).
  const songLang = (text) => (KANA.test(text) ? "ja" : HANGUL.test(text) ? "ko" : HAN.test(text) ? chineseVariant(text) : "");
  function langOf(s, songDefault) {
    if (KANA.test(s)) return "ja";
    if (HANGUL.test(s)) return "ko";
    if (HAN.test(s)) return songDefault === "ja" || songDefault === "zh-Hans" || songDefault === "zh-Hant" ? songDefault : chineseVariant(s);
    if (/[฀-๿]/.test(s)) return "th";
    if (/[؀-ۿ]/.test(s)) return "ar";
    if (/[֐-׿]/.test(s)) return "he";
    if (/[ऀ-ॿ]/.test(s)) return "hi";
    return "";
  }
  function setLang(node, text, songDefault) {
    const lg = langOf(text || "", songDefault);
    if (lg) { node.lang = lg; ensureFont(lg); } else node.removeAttribute("lang");
    node.dir = "auto";
  }

  /* ================= colour science (OKLab) ================= */
  const Col = (() => {
    const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    const gam = (x) => { x = Math.min(1, Math.max(0, x)); return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)); };
    function toLab(r, g, b) {
      r = lin(r); g = lin(g); b = lin(b);
      const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
      const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
      const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
      return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
    }
    function labToLin(L, a, b) {
      const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
      const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
      const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
      return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    }
    // OKLCH -> sRGB 0-255, lowering chroma until the colour fits on screen
    function lch(L, c, h) {
      for (let k = 0; k < 30; k++) {
        const v = labToLin(L, c * Math.cos(h), c * Math.sin(h));
        if (v.every((x) => x >= -0.0005 && x <= 1.0005)) return v.map(gam);
        c *= 0.86;
      }
      return labToLin(L, 0, 0).map(gam);
    }
    const hex = (rgb) => "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("");
    const lum = (rgb) => { const [r, g, b] = rgb.map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    return { lin, toLab, lch, hex, lum };
  })();

  // The main colours of a cover: k-means in OKLab on a small copy of the image.
  function extractPalette(img) {
    const N = 40;
    const cv = document.createElement("canvas");
    cv.width = cv.height = N;
    const x = cv.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0, N, N);
    const d = x.getImageData(0, 0, N, N).data;
    const px = [];
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) px.push(Col.toLab(d[i], d[i + 1], d[i + 2]));
    if (!px.length) return null;
    const dist = (p, q) => (p[0] - q[0]) ** 2 * 1.6 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
    const K = Math.min(6, px.length);
    const cen = [px[Math.floor(px.length / 2)].slice()];
    while (cen.length < K) {
      let best = px[0], bd = -1;
      for (const p of px) { let md = Infinity; for (const c of cen) md = Math.min(md, dist(p, c)); if (md > bd) { bd = md; best = p; } }
      cen.push(best.slice());
    }
    const asg = new Array(px.length).fill(0);
    for (let it = 0; it < 10; it++) {
      px.forEach((p, i) => { let bi = 0, bd = Infinity; cen.forEach((c, k) => { const dd = dist(p, c); if (dd < bd) { bd = dd; bi = k; } }); asg[i] = bi; });
      const sum = cen.map(() => [0, 0, 0, 0]);
      px.forEach((p, i) => { const s = sum[asg[i]]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; });
      sum.forEach((s, k) => { if (s[3]) cen[k] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
    }
    const count = cen.map(() => 0);
    asg.forEach((k) => count[k]++);
    return cen.map((c, k) => ({ L: c[0], c: Math.hypot(c[1], c[2]), h: Math.atan2(c[2], c[1]), w: count[k] / px.length }))
      .filter((k) => k.w > 0.015).sort((a, b) => b.w - a.w);
  }

  // Turn a palette into: 5 background colours that white text always reads well on, a "dominant" hue and an accent.
  function designFrom(pal) {
    if (!pal?.length) pal = [{ L: 0.42, c: 0.02, h: 4.4, w: 1 }];
    const vivid = pal.filter((k) => k.c > 0.035);
    const dom = vivid.length ? vivid.slice().sort((a, b) => b.w * (0.6 + b.c * 5) - a.w * (0.6 + a.c * 5))[0] : pal[0];
    const acc = vivid.length ? vivid.slice().sort((a, b) => b.c * Math.sqrt(b.w) - a.c * Math.sqrt(a.w))[0] : dom;
    const src = pal.slice(0, 5);
    while (src.length < 5) { const k = src[src.length % pal.length]; src.push({ ...k, L: k.L + (src.length % 2 ? 0.12 : -0.1) }); }
    // compress lightness into 0.25-0.52 (OKLab) and cap chroma: rich, calm, and always readable under white text
    const fields = src.map((k) => Col.lch(0.25 + 0.27 * Math.min(1, Math.max(0, k.L) / 0.92), Math.min(k.c * 1.15, 0.15), k.h));
    return { dom, acc, fields };
  }

  /* ================= helpers ================= */
  const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }, del: (k) => { try { localStorage.removeItem(k); } catch {} } };
  const fmt = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const timeout = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error("timeout")), ms))]);
  const qs = (o) => Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
  const MEDLEY = /^[^-–—:：\/]{0,24}?(?:medley|串燒|串烧|組曲|组曲|メドレー|메들리)[^-–—:：\/]{0,12}\s*[-–—:：]\s*(?=\S)/i;
  const cleanTitle = (s) => s.replace(MEDLEY, "").replace(/\s+-\s+.*$/, "").replace(/\s*[([（【](feat|with|prod|ft)\.?\s[^)\]）】]*[)\]）】]/i, "").trim() || s;
  const CREDIT = /^\s*(作词|作詞|作曲|编曲|編曲|监制|監製|制作人|製作人|混音|和声|和聲|录音|錄音|吉他|贝斯|貝斯|鼓|弦乐|弦樂|出品|发行|發行|词|詞|曲|lyrics?\s*by|composed\s*by|composer|producer|arranged\s*by|written\s*by)\s*[:：]/i;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const sameName = (x, y) => String(x || "").toLowerCase().replace(/[\s\p{P}]/gu, "") === String(y || "").toLowerCase().replace(/[\s\p{P}]/gu, "");
  const imgUrl = (u) => (u && u.startsWith("spotify:image:") ? "https://i.scdn.co/image/" + u.split(":")[2] : u || "");

  function info() {
    const it = S.Player.data?.item;
    if (!it) return null;
    const m = it.metadata || {};
    return {
      uri: it.uri || "",
      title: it.name || m.title || "",
      artist: (it.artists || []).map((a) => a.name).join(", ") || m.artist_name || "",
      artistUri: it.artists?.[0]?.uri || m.artist_uri || "",
      artists: (it.artists || []).map((a) => ({ name: a.name, uri: a.uri || "" })),
      album: it.album?.name || m.album_title || "",
      albumUri: it.album?.uri || m.album_uri || "",
      dur: it.duration?.milliseconds || Number(m.duration) || S.Player.getDuration() || 0,
      img: imgUrl(m.image_xlarge_url || m.image_large_url || m.image_url || it.album?.images?.[0]?.url || ""),
    };
  }

  /* ================= markup ================= */
  const ic = {
    prev: '<svg viewBox="0 0 24 16"><path d="M11 2.2v11.6a.6.6 0 0 1-.93.5L1.4 8.5a.6.6 0 0 1 0-1L10.07 1.7a.6.6 0 0 1 .93.5zm12 0v11.6a.6.6 0 0 1-.93.5L13.4 8.5a.6.6 0 0 1 0-1l8.67-5.8a.6.6 0 0 1 .93.5z"/></svg>',
    next: '<svg viewBox="0 0 24 16"><path d="M1 2.2v11.6a.6.6 0 0 0 .93.5l8.67-5.8a.6.6 0 0 0 0-1L1.93 1.7a.6.6 0 0 0-.93.5zm12 0v11.6a.6.6 0 0 0 .93.5l8.67-5.8a.6.6 0 0 0 0-1L13.93 1.7a.6.6 0 0 0-.93.5z"/></svg>',
    play: '<svg viewBox="0 0 16 16"><path d="M3 1.713a.7.7 0 0 1 1.05-.607l10.89 6.288a.7.7 0 0 1 0 1.212L4.05 14.894A.7.7 0 0 1 3 14.288V1.713z"/></svg>',
    pause: '<svg viewBox="0 0 16 16"><rect x="3" y="1.5" width="3.4" height="13" rx=".8"/><rect x="9.6" y="1.5" width="3.4" height="13" rx=".8"/></svg>',
    close: '<svg viewBox="0 0 16 16"><path d="M2.47 2.47a.75.75 0 0 1 1.06 0L8 6.94l4.47-4.47a.75.75 0 1 1 1.06 1.06L9.06 8l4.47 4.47a.75.75 0 1 1-1.06 1.06L8 9.06l-4.47 4.47a.75.75 0 0 1-1.06-1.06L6.94 8 2.47 3.53a.75.75 0 0 1 0-1.06z"/></svg>',
    full: '<svg viewBox="0 0 16 16"><path d="M9.5 1H15v5.5h-1.6V3.7L9.9 7.2 8.8 6.1l3.5-3.5H9.5zM6.5 15H1V9.5h1.6v2.8l3.5-3.5 1.1 1.1-3.5 3.5h2.8z"/></svg>',
    lyr: '<svg role="img" height="16" width="16" viewBox="0 0 16 16" fill="currentColor"><path d="M2.5 2A1.5 1.5 0 0 0 1 3.5v7A1.5 1.5 0 0 0 2.5 12H4v2.4a.5.5 0 0 0 .82.38L8.2 12h5.3a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 13.5 2h-11zm0 1.4h11c.06 0 .1.04.1.1v7c0 .06-.04.1-.1.1H7.7L5.4 12.5v-1.9H2.5a.1.1 0 0 1-.1-.1v-7c0-.06.04-.1.1-.1zM5 5.2h2.2v2.1c0 1-.6 1.8-1.6 2.1l-.3-.7c.5-.2.7-.6.7-1H5V5.2zm3.8 0H11v2.1c0 1-.6 1.8-1.6 2.1l-.3-.7c.5-.2.7-.6.7-1H8.8V5.2z"/></svg>',
    sun: '<svg role="img" height="16" width="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="8" cy="8" r="3"/><path d="M8 1.2v1.6M8 13.2v1.6M1.2 8h1.6M13.2 8h1.6M3.2 3.2l1.1 1.1M11.7 11.7l1.1 1.1M3.2 12.8l1.1-1.1M11.7 4.3l1.1-1.1"/></svg>',
    moon: '<svg role="img" height="16" width="16" viewBox="0 0 16 16" fill="currentColor"><path d="M13.6 10.2A6 6 0 0 1 5.8 2.4a.5.5 0 0 0-.66-.6A6.6 6.6 0 1 0 14.2 10.9a.5.5 0 0 0-.6-.7z"/></svg>',
    desk: '<svg role="img" height="16" width="16" viewBox="0 0 16 16" fill="currentColor"><path d="M2.75 1.5h10.5c.97 0 1.75.78 1.75 1.75V6.5h-1.5V3.25a.25.25 0 0 0-.25-.25H2.75a.25.25 0 0 0-.25.25v8.5c0 .14.11.25.25.25H5.5v1.5H2.75A1.75 1.75 0 0 1 1 11.75v-8.5c0-.97.78-1.75 1.75-1.75zM8.25 8h5.5C14.44 8 15 8.56 15 9.25v4c0 .69-.56 1.25-1.25 1.25h-5.5C7.56 14.5 7 13.94 7 13.25v-4C7 8.56 7.56 8 8.25 8z"/></svg>',
    stats: '<svg role="img" height="16" width="16" viewBox="0 0 16 16" fill="currentColor"><rect x="1.5" y="8" width="3" height="6.5" rx="1"/><rect x="6.5" y="4" width="3" height="10.5" rx="1"/><rect x="11.5" y="1.5" width="3" height="13" rx="1"/></svg>',
  };
  const root = document.createElement("div");
  root.id = "agl";
  root.setAttribute("aria-hidden", "true");
  root.innerHTML = `
<div class="agl-bg"><canvas class="agl-gl"></canvas><div class="agl-shade"></div></div>
<div class="agl-top"><div class="agl-seg" role="tablist"><i class="agl-pill"></i><button class="agl-b on" data-page="lyrics">Lyrics</button><button class="agl-b" data-page="queue" title="What plays next: click a song to play it (Alt+Q)">Queue</button><button class="agl-b" data-page="credits" title="Who made this song (Alt+C)">Credits</button><button class="agl-b" data-page="video" title="This song as a lyric video (Alt+V)">Video</button><button class="agl-b" data-page="stats">Stats</button></div></div>
<div class="agl-from"><small></small><b></b></div>
<div class="agl-win">
  <button class="agl-b agl-ic agl-desk" data-a="desk" title="Mini lyrics: a small window that stays on top (Alt+D)" aria-label="Mini lyrics" hidden>${ic.desk}</button>
  <button class="agl-b agl-ic" data-a="full" title="Fullscreen">${ic.full}</button>
  <button class="agl-b agl-ic" data-a="close" title="Close (Esc)">${ic.close}</button>
</div>
<section class="agl-page agl-lyrics on">
  <div class="agl-grid">
    <section class="agl-side">
      <div class="agl-art"><img alt=""></div>
      <h1 class="agl-title"></h1><p class="agl-artist"></p><p class="agl-album"></p>
      <div class="agl-seek"><span class="agl-t0"></span><div class="agl-track" role="slider" tabindex="0" aria-label="Position in the song" aria-valuemin="0"><b></b></div><span class="agl-t1"></span></div>
      <div class="agl-ctrl">
        <button class="agl-b agl-ic" data-a="prev" title="Previous">${ic.prev}</button>
        <button class="agl-b agl-ic agl-play" data-a="play" title="Play/Pause">${ic.play}</button>
        <button class="agl-b agl-ic" data-a="next" title="Next">${ic.next}</button>
      </div>
    </section>
    <section class="agl-lyr"><div class="agl-lines"></div></section>
    <section class="agl-q" aria-label="Queue" inert><header><h2></h2><p></p></header><div class="agl-ql"></div></section>
    <section class="agl-cv" aria-label="Credits" inert></section>
  </div>
  <div class="agl-foot">
    <div class="agl-chip" title="If lyrics run ahead of or behind the music (for example with Bluetooth headphones), nudge them here. Applies to every song.">
      <button class="agl-b" data-a="later" title="Show this song's lyrics later (Alt+[). Hold Shift for every song">Later</button><span class="agl-tv"></span><button class="agl-b" data-a="earlier" title="Show this song's lyrics earlier (Alt+]). Hold Shift for every song">Earlier</button>
    </div>
    <div class="agl-chip" title="Romanise or translate the lyrics (Alt+T)"><button class="agl-b agl-subb" data-a="sub"></button></div>
    <div class="agl-chip agl-alignw" hidden title="These lyrics are timed for the song, and this music video starts differently. Tap when the first line is sung."><button class="agl-b agl-align" data-a="align"></button></div>
    <div class="agl-chip agl-voicew" hidden><button class="agl-b" data-a="unmark" title="Remove your marks from this song" hidden>Clear marks</button><button class="agl-b agl-voiceb" data-a="voices" title="Mark who sings each line of this duet">Voices</button></div>
    <div class="agl-chip"><button class="agl-b" data-a="card" title="Make a picture from a few lines">Card</button></div>
    <div class="agl-chip agl-fixw"><button class="agl-b" data-a="fix" title="Something wrong with these lyrics? Fix it here">Fix</button>
      <div class="agl-fixm" role="menu"><button role="menuitem" data-fix="words">Wrong words</button><button role="menuitem" data-fix="time">Out of time</button><button role="menuitem" data-fix="look">Looks wrong</button><hr><button role="menuitem" data-fix="low" title="For slow computers: a calmer background and simpler movement. Auto turns it on when the page is slow">Low power: Auto</button><button role="menuitem" data-fix="report" title="Everything Afterglow noted about problems, as a file to send to whoever helps you with it">Save problem report</button></div></div>
    <div class="agl-chip agl-srcw" hidden><button class="agl-b agl-src" data-a="src" title="Switch lyrics source"></button></div>
  </div>
</section>
<section class="agl-page agl-video"><div class="vd-stage"></div></section>
<section class="agl-page agl-stats">
  <header class="st-head">
    <div><p class="st-kicker">Your listening</p><h2 class="st-title"></h2><p class="st-sub"></p></div>
    <div class="st-filters">
      <div class="agl-seg" data-g="kind"><button class="agl-b on" data-v="tracks">Songs</button><button class="agl-b" data-v="artists">Artists</button><button class="agl-b" data-v="albums">Albums</button></div>
      <div class="agl-seg" data-g="range"><button class="agl-b on" data-v="short">4 weeks</button><button class="agl-b" data-v="medium">6 months</button><button class="agl-b" data-v="long">1 year</button></div>
      <div class="agl-seg" data-g="from"><button class="agl-b on" data-v="spotify" title="Spotify's own record of what you play most">Spotify</button><button class="agl-b" data-v="lastfm" title="Your Last.fm scrobbles">Last.fm</button><button class="agl-b" data-v="device" title="Every play counted by Afterglow on this computer">Play counts</button></div>
    </div>
  </header>
  <div class="st-body">
    <div class="st-left">
      <div class="st-collage"></div>
      <div class="st-tools">
        <div class="agl-seg" data-g="size"><button class="agl-b on" data-v="3">3×3</button><button class="agl-b" data-v="4">4×4</button><button class="agl-b" data-v="5">5×5</button></div>
        <div class="agl-seg" data-g="cap"><button class="agl-b on" data-v="1">Titles</button><button class="agl-b" data-v="0">Clean</button></div>
        <div class="agl-chip"><button class="agl-b" data-a="copy">Copy image</button><button class="agl-b" data-a="save">Save</button></div>
      </div>
    </div>
    <ol class="st-list"></ol>
  </div>
</section>
<div class="agl-card" role="dialog" aria-label="Lyric card" hidden><div class="cd">
  <div class="cd-list"></div>
  <div class="cd-side"><div class="cd-view"></div>
    <div class="cd-tools"><div class="agl-seg"><button class="agl-b" data-shape="square">Square</button><button class="agl-b" data-shape="story">Story</button><button class="agl-b" data-shape="wide">Wide</button></div>
    <div class="agl-chip"><button class="agl-b" data-card="copy">Copy image</button><button class="agl-b" data-card="save">Save</button></div><button class="agl-b cd-x" data-card="close">Done</button></div></div>
</div></div>
<button class="agl-b agl-up" title="Play it now" tabindex="-1" inert><img alt=""><span><small>Next</small><b></b><i></i></span></button>
<div class="agl-toast" role="status"></div>`;
  document.body.appendChild(root);
  const q = (s) => root.querySelector(s);

  /* ================= motion ================= */
  // Everything moves on one curve: a spring that slows down without bouncing. Moves run on the graphics card, and one that
  // is interrupted carries on from where it is.
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const settle = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : (1 - (1 + 8.5 * x) * Math.exp(-8.5 * x)) / (1 - 9.5 * Math.exp(-8.5)));
  const SPRING = (() => {
    const v = `linear(${Array.from({ length: 41 }, (_, i) => +settle(i / 40).toFixed(4)).join(",")})`;
    try { if (CSS.supports("transition-timing-function", v)) return v; } catch {}
    return "cubic-bezier(.2,.75,.2,1)";
  })();
  root.style.setProperty("--sp", SPRING);
  // how bright the words still to come are: registered, so that it can fade instead of jump
  try { CSS.registerProperty({ name: "--agl-un", syntax: "<number>", inherits: true, initialValue: "1" }); } catch {}
  // a copy of something that is about to change: it stays where it was and leaves
  function ghost(node, frames, o) {
    const host = node.offsetParent;
    if (still.matches || !host || !node.textContent) return;
    const g = node.cloneNode(true);
    g.setAttribute("aria-hidden", "true");
    Object.assign(g.style, { position: "absolute", left: node.offsetLeft - 1 + "px", top: node.offsetTop + "px", width: node.offsetWidth + 2 + "px", margin: "0", pointerEvents: "none" });
    host.appendChild(g);
    const a = g.animate(frames, { easing: "ease-out", fill: "forwards", ...o });
    a.onfinish = a.oncancel = () => g.remove();
  }
  const rise = (node, px, delay = 0, duration = 620) => { if (!still.matches) node.animate([{ opacity: 0, translate: `0 ${px}px`, offset: 0 }], { duration, delay, easing: SPRING, fill: "backwards" }); };
  // a new picture fades in over the old one, once it has really loaded
  function swapPicture(img, src) {
    if ((img.getAttribute("src") || "") === (src || "")) return;
    const had = img.getAttribute("src"), box = img.parentElement, shown = had && img.naturalWidth && !still.matches && img.getClientRects().length;
    let old = box.querySelector("img.was");
    if (shown && !old) { old = img.cloneNode(); old.classList.add("was"); old.decoding = "sync"; old.alt = ""; img.after(old); }
    if (src) img.src = src; else img.removeAttribute("src");
    if (!old) return;
    const mine = (old._turn = (old._turn || 0) + 1);
    Promise.race([src ? img.decode().catch(() => {}) : Promise.resolve(), new Promise((r) => setTimeout(r, 1500))]).then(() => {
      if (old._turn !== mine || !old.isConnected) return; // yet another picture came in: that one takes over
      old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: "ease", fill: "forwards" }).onfinish = () => old.remove();
      if (src) img.animate([{ scale: 1.05 }, { scale: 1 }], { duration: 900, easing: SPRING });
    });
  }
  const el = {
    bg: q(".agl-bg"), gl: q(".agl-gl"), toast: q(".agl-toast"), tv: q(".agl-tv"), src: q(".agl-src"), srcw: q(".agl-srcw"), voicew: q(".agl-voicew"), voiceb: q(".agl-voiceb"), fixw: q(".agl-fixw"), unmark: q('[data-a="unmark"]'), subb: q(".agl-subb"), alignw: q(".agl-alignw"), align: q(".agl-align"), img: q(".agl-art img"),
    title: q(".agl-title"), artist: q(".agl-artist"), album: q(".agl-album"), bar: q(".agl-track b"), track: q(".agl-track"),
    t0: q(".agl-t0"), t1: q(".agl-t1"), play: q(".agl-play"), lyr: q(".agl-lyr"), lines: q(".agl-lines"), q: q(".agl-q"), ql: q(".agl-ql"), cv: q(".agl-cv"), up: q(".agl-up"), from: q(".agl-from"),
    pLyrics: q(".agl-lyrics"), pStats: q(".agl-stats"), pVideo: q(".agl-video"), stage: q(".vd-stage"), desk: q(".agl-desk"),
    card: q(".agl-card"), cardList: q(".cd-list"), cardView: q(".cd-view"),
    stTitle: q(".st-title"), stSub: q(".st-sub"), collage: q(".st-collage"), list: q(".st-list"),
  };
  let toastT = 0;
  const toast = (msg, ms = 1800) => { el.toast.textContent = msg; el.toast.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.toast.classList.remove("on"), ms); };

  /* ================= one beat for everything that follows the song ================= */
  // Every screen frame costs work, even if nothing changed. So: every frame on an ordinary screen, about 60 a second on a faster one,
  // and five a second once the music has been paused for a moment. The browser's own animations are not slowed by this.
  const Beat = (() => {
    const jobs = new Map(), REST = 200;
    let raf = 0, timer = 0, resting = false, last = 0, moved = 0, probe = 4, seen = [], fast = false, probedAt = 0;
    function plan() {
      if (raf || timer || !jobs.size) return;
      const now = performance.now();
      if (S.Player.isPlaying()) moved = now;
      resting = now - moved > 2600; // the water needs a moment to come to rest
      if (resting) last = 0;
      const wait = resting ? REST : fast && !probe ? 12 : 0; // never on an ordinary screen: on battery a timer is late and would miss every second frame
      if (wait) timer = setTimeout(() => { timer = 0; raf = requestAnimationFrame(beat); }, wait);
      else raf = requestAnimationFrame(beat);
    }
    function beat(now) {
      raf = 0;
      const d = last ? now - last : 0; // 0: the first one after a rest
      last = now;
      // how fast is this screen? Laptops change it on battery, so look again now and then
      if (probe && d) { seen.push(d); if (!--probe) { fast = seen.sort((a, b) => a - b)[1] < 10.5; seen = []; probedAt = now; } }
      else if (!probe && now - probedAt > 5000) { probe = 4; }
      plan();
      if (d && !document.hidden) Low.watch(d);
      for (const f of [...jobs.values()]) try { f(now, d); } catch (e) { console.error("[afterglow]", e); }
    }
    // something happened: be there at once, also while paused
    function stir() {
      moved = performance.now();
      if (timer && resting) { clearTimeout(timer); timer = 0; plan(); }
    }
    return { stir, add(k, f) { jobs.set(k, f); last = 0; stir(); plan(); }, drop(k) { jobs.delete(k); if (!jobs.size) { cancelAnimationFrame(raf); clearTimeout(timer); raf = timer = 0; } } };
  })();
  for (const k of ["pointerdown", "keydown", "wheel", "resize"]) window.addEventListener(k, () => Beat.stir(), { capture: true, passive: true });
  S.Player.addEventListener("onplaypause", () => Beat.stir());

  // Low power, for slow computers: calmer water, words turn white instead of filling, shorter moves. Auto notices a slow page by itself and remembers it for a month.
  const Low = (() => {
    const MODES = ["auto", "on", "off"], MONTH = 30 * 864e5;
    let mode = MODES.includes(ls.get("agl:low")) ? ls.get("agl:low") : "auto", slow = 0, on = false;
    const b = root.querySelector('[data-fix="low"]');
    function show() {
      on = mode === "on" || (mode === "auto" && Date.now() - (Number(ls.get("agl:low:found")) || 0) < MONTH);
      root.classList.toggle("low", on);
      deskWin?.document?.documentElement.classList.toggle("low", on);
      b.textContent = "Low power: " + mode[0].toUpperCase() + mode.slice(1);
    }
    show();
    return {
      show, get on() { return on; }, get mode() { return mode; },
      next() { mode = MODES[(MODES.indexOf(mode) + 1) % 3]; ls.set("agl:low", mode); if (mode === "auto") ls.del("agl:low:found"); slow = 0; show(); },
      watch(d) { // eight seconds more slow than smooth: not just a short hiccup
        if (on || mode !== "auto" || d > 1000 || !S.Player.isPlaying()) return;
        slow = Math.max(0, slow + (d > 28 ? d : -d / 2));
        if (slow > 8000) { ls.set("agl:low:found", String(Date.now())); show(); toast("Low power is on, to keep the lyrics smooth. Change it under Fix", 6000); }
      },
    };
  })();

  /* ================= the flowing background (WebGL, drawn small and scaled up: smooth and cheap) ================= */
  const BG = (() => {
    const cv = el.gl;
    let gl = null, U = {}, running = false, last = 0, mixAt = 0, ema = 16, time = 0, speed = 1, still = false; // time: the water's own clock
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let cur = Array.from({ length: 5 }, () => [0.03, 0.03, 0.04]), prev = cur;
    const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 r;uniform float t;uniform vec3 a[5];uniform vec3 b[5];uniform float m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,s=.5;for(int i=0;i<3;i++){v+=s*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;s*=.5;}return v;}
// a current: which way the water moves here. It follows the contours of a slow height map, so it bends and swirls but never piles up
vec2 flow(vec2 p,float T){float e=.09;vec2 q=p*.85+vec2(T*.35,-T*.22);float a=n(q+vec2(0.,e)+T*.3)-n(q-vec2(0.,e)+T*.3),b=n(q+vec2(e,0.)+T*.3)-n(q-vec2(e,0.)+T*.3);return vec2(a,-b)/(2.*e);}
void main(){
  vec2 uv=gl_FragCoord.xy/r;float k=r.x/r.y;vec2 p=vec2(uv.x*k,uv.y);
  float T=t*.07;
  // like ink in water: each point is carried back along the current in a few steps, then folded finely by what it met
  vec2 s=p;
  for(int i=0;i<6;i++)s-=flow(s*1.25+float(i)*.11,T)*.15;
  vec2 q=vec2(fbm(s*1.5+vec2(0.,T)),fbm(s*1.5+vec2(5.2,1.3)-T));
  s+=(q-.5)*1.15;
  float fold=fbm(s*vec2(1.7,2.6)+q*1.6+T*.6);
  vec3 col=vec3(0.);float tw=0.;
  for(int i=0;i<5;i++){
    float f=float(i);
    vec2 c=vec2(.5*k+.44*k*cos(T*(.5+.08*f)+f*1.7),.5+.4*sin(T*(.6-.05*f)+f*2.3));
    float d=length(s-c);
    float w=(1.25-f*.12)/pow(d*d+.07,3.2); // falls off quickly but never to nothing
    col+=mix(b[i],a[i],m)*w;tw+=w;
  }
  col/=max(tw,1e-4);
  col*=.74+.42*fold; // light catching the folds
  col*=mix(.86,1.04,uv.y);
  gl_FragColor=vec4(pow(col,vec3(1./2.2))+(h(gl_FragCoord.xy+fract(t))-.5)/200.,1.);
}`;
    // a graphics card that resets (sleep, a new driver) takes the picture with it: the CSS colours stand in until it is back
    cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); gl = null; cv.style.visibility = "hidden"; });
    cv.addEventListener("webglcontextrestored", () => { init(); last = 0; still = false; Beat.stir(); if (gl) cv.style.visibility = ""; });
    function init() {
      try {
        gl = cv.getContext("webgl", { antialias: false, depth: false, stencil: false, alpha: false, powerPreference: "low-power" });
        if (!gl) return;
        const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
        const pr = gl.createProgram();
        gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
        gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
        gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link");
        gl.useProgram(pr);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(pr, "p");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        for (const k of ["r", "t", "a", "b", "m"]) U[k] = gl.getUniformLocation(pr, k);
      } catch (e) { console.warn("[afterglow] background falls back to CSS:", e); gl = null; }
    }
    const ease = (x) => x * x * (3 - 2 * x);
    const mixNow = (now) => ease(clamp01((now - mixAt) / 1800));
    function draw(now, d) {
      if (!running) return;
      // Watch how smoothly the page itself is running and back off if the computer is busy:
      // 30 fps normally, 15 when busy, still when struggling.
      if (d) ema = ema * 0.94 + Math.min(d, 200) * 0.06;
      const fading = now - mixAt < 1900;
      const every = calm.matches || ema > 45 ? (fading ? 80 : Infinity) : ema > 26 || Low.on ? 65 : 31;
      if (!gl || document.hidden || (last && now - last < every)) return; // last = 0: nothing drawn yet, so draw once however slow it is
      // the water comes to rest when the music does, and then nothing is drawn at all
      const step = last ? Math.min(now - last, 100) : 0, on = S.Player.isPlaying();
      speed = Math.max(0, Math.min(1, speed + (on ? step : -step) / 2200));
      time += step * ease(speed);
      last = now;
      const same = cv.width === Math.max(144, Math.round(innerWidth / 6)) && cv.height === Math.max(90, Math.round(innerHeight / 6));
      if (!speed && !fading && same && still) return;
      still = !speed && !fading;
      const w = Math.max(144, Math.round(innerWidth / 6)), h = Math.max(90, Math.round(innerHeight / 6));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(U.r, w, h);
      gl.uniform1f(U.t, time / 1000);
      gl.uniform3fv(U.a, new Float32Array(cur.flat()));
      gl.uniform3fv(U.b, new Float32Array(prev.flat()));
      gl.uniform1f(U.m, mixNow(now));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function setColors(fields) {
      Beat.stir();
      const now = performance.now();
      const m = mixNow(now);
      prev = cur.map((c, i) => c.map((v, j) => prev[i][j] + (v - prev[i][j]) * m));
      cur = fields.map((rgb) => rgb.map(Col.lin));
      mixAt = now;
      const [c0, c1, c2, c3] = fields.map(Col.hex);
      // CSS version: shown instantly, and the whole background if WebGL is unavailable
      el.bg.style.setProperty("--bgf", `radial-gradient(60% 70% at 20% 25%,${c1},transparent),radial-gradient(60% 70% at 80% 70%,${c2},transparent),radial-gradient(50% 60% at 70% 15%,${c3},transparent),${c0}`);
    }
    init();
    return {
      setColors,
      start() { if (!running) { running = true; last = 0; ema = 16; still = false; Beat.add("water", draw); } },
      stop() { running = false; Beat.drop("water"); },
      slow: () => running && ema > 34, // the computer is busy: keep the moves simple
    };
  })();

  /* ================= album-art colours for this view and for all of Spotify ================= */
  const themeStyle = document.createElement("style");
  themeStyle.id = "agl-theme";
  let tintOn = ls.get("agl:tint") !== "0";
  let lastDesign = null;
  // Light or dark: the user's choice, else whatever the Spotify theme started as.
  const startLight = (() => {
    try {
      const v = getComputedStyle(document.documentElement).getPropertyValue("--spice-text").trim();
      const m = /^#?([0-9a-f]{6})$/i.exec(v);
      if (m) { const n = parseInt(m[1], 16); return Col.lum([n >> 16, (n >> 8) & 255, n & 255]) < 0.4; }
    } catch {}
    return true;
  })();
  let light = ls.get("agl:mode") ? ls.get("agl:mode") === "light" : startLight;
  const contrast = (a, b) => { const x = Col.lum(a) + 0.05, y = Col.lum(b) + 0.05; return x > y ? x / y : y / x; };
  // a colour of hue h, moved darker (or lighter) until it reads on every background given
  function readable(L, c, h, bgs, min, darker) {
    for (let i = 0; i < 60; i++) {
      const col = Col.lch(L, c, h);
      if (bgs.every((b) => contrast(col, b) >= min)) return col;
      L += darker ? -0.012 : 0.012;
      c *= 0.985;
      if (L <= 0 || L >= 1) break;
    }
    return darker ? [0, 0, 0] : [255, 255, 255];
  }
  // The look: an album-tinted frame (top bar, gaps, playbar) holding clean panels, and text in the
  // album's hue, always at least 7:1 (body) and 4.5:1 (secondary) against both frame and panel.
  function palette(dz, lt) {
    const h = dz.dom.h, c = Math.max(0.012, Math.min(dz.dom.c, 0.12));
    const t = (L, k) => Col.lch(L, c * k, h);
    const ah = dz.acc.h, ac = Math.max(0.06, Math.min(dz.acc.c * 1.1, 0.16));
    if (lt) {
      const frame = t(0.885, 0.62), main = t(0.988, 0.07);
      const text = readable(0.3, Math.min(c * 1.3, 0.09), h, [main, frame], 7, true);
      const sub = readable(0.5, Math.min(c, 0.07), h, [main, frame], 4.5, true);
      const acc = readable(0.52, ac, ah, [main, frame], 3, true);
      return {
        main, sidebar: frame, player: frame, card: t(0.997, 0.04), "main-elevated": t(0.997, 0.04),
        highlight: t(0.955, 0.2), "highlight-elevated": t(0.935, 0.24), "selected-row": t(0.93, 0.26), "tab-active": t(0.955, 0.2),
        "background-highlight": t(0.955, 0.2), "background-press": t(0.93, 0.26), pressed: t(0.93, 0.26),
        text, subtext: sub, misc: sub, "not-selected": readable(0.58, Math.min(c, 0.06), h, [main, frame], 3, true),
        button: acc, "button-active": readable(0.46, ac, ah, [main, frame], 3.5, true), accent: acc, notification: acc,
        "alt-text": contrast(acc, [255, 255, 255]) >= 3 ? [255, 255, 255] : text, "button-disabled": t(0.86, 0.3),
        "notification-error": [196, 43, 28], "notif-bubble-info": t(0.955, 0.2), "notif-bubble-error": [253, 231, 233],
        "player-border": frame, "player-bar-shadow": t(0.7, 0.3), "player-bar-bg": t(0.8, 0.5), contour: t(0.9, 0.4),
        "dark-border": t(0.9, 0.4), "light-border": t(0.9, 0.4), "layer-shadow": t(0.6, 0.3), shadow: [0, 0, 0],
      };
    }
    const frame = t(0.235, 0.55), main = t(0.165, 0.2);
    const text = readable(0.95, Math.min(c * 0.5, 0.035), h, [main, frame], 7, false);
    const sub = readable(0.78, Math.min(c * 0.6, 0.05), h, [main, frame], 4.5, false);
    const acc = readable(0.76, ac, ah, [main, frame], 3, false);
    return {
      main, sidebar: frame, player: frame, card: t(0.195, 0.25), "main-elevated": t(0.215, 0.3),
      highlight: t(0.215, 0.3), "highlight-elevated": t(0.245, 0.35), "selected-row": t(0.265, 0.4), "tab-active": t(0.215, 0.3),
      "background-highlight": t(0.215, 0.3), "background-press": t(0.245, 0.35), pressed: t(0.245, 0.35),
      text, subtext: sub, misc: sub, "not-selected": readable(0.66, Math.min(c * 0.6, 0.05), h, [main, frame], 3, false),
      button: acc, "button-active": readable(0.82, ac, ah, [main, frame], 3.5, false), accent: acc, notification: acc,
      "alt-text": contrast(acc, t(0.14, 0.2)) >= 4.5 ? t(0.14, 0.2) : [0, 0, 0], "button-disabled": t(0.32, 0.3),
      "notification-error": [255, 153, 164], "notif-bubble-info": t(0.245, 0.35), "notif-bubble-error": [68, 39, 38],
      "player-border": frame, "player-bar-shadow": [0, 0, 0], "player-bar-bg": t(0.36, 0.4), contour: t(0.27, 0.4),
      "dark-border": t(0.12, 0.3), "light-border": t(0.3, 0.4), "layer-shadow": [0, 0, 0], shadow: [0, 0, 0],
    };
  }
  function spotifyVars(v) {
    let out = "";
    for (const [k, rgb] of Object.entries(v)) out += `--spice-${k}:${Col.hex(rgb)};--spice-rgb-${k}:${rgb.join(",")};`;
    return out;
  }
  // Spotify paints page headers (home, playlists, artists) with a black overlay fading into the page.
  // On a light theme that shows as a dark band, so find those rules by their look (class names change
  // with every Spotify update) and repaint them with a soft tint of the album colour instead.
  const DARK_FADE = /linear-gradient\(\s*(?:rgba\(0,\s*0,\s*0,\s*0?\.\d+\)|#000[0-9a-f]{0,5})[^,]*,\s*var\(--background-base\)/i;
  const headerSel = new Set();
  const scanned = new WeakSet();
  function scanSheets() {
    let added = false;
    const walk = (rules) => {
      for (const r of rules) {
        if (r.cssRules && !r.selectorText) { walk(r.cssRules); continue; }
        const bi = r.style?.backgroundImage || "";
        if (r.selectorText && bi && DARK_FADE.test(bi) && !headerSel.has(r.selectorText)) { headerSel.add(r.selectorText); added = true; }
      }
    };
    for (const sh of document.styleSheets) {
      if (scanned.has(sh)) continue;
      let rules = null;
      try { rules = sh.cssRules; } catch { continue; } // not readable yet or cross-origin
      if (!rules) continue;
      scanned.add(sh);
      try { walk(rules); } catch {}
    }
    if (added) applyTint();
  }
  let scanT = 0;
  new MutationObserver(() => { clearTimeout(scanT); scanT = setTimeout(scanSheets, 600); }).observe(document.head, { childList: true });
  document.addEventListener("load", (e) => { if (e.target?.tagName === "LINK") { clearTimeout(scanT); scanT = setTimeout(scanSheets, 300); } }, true);
  setTimeout(scanSheets, 1500);

  const NEUTRAL = designFrom(null);
  function applyTint() {
    const kept = tintOn && !lastDesign && ls.get("agl:theme"); // before the first song, the colours of the last one
    if (kept) { themeStyle.textContent = kept; document.head.appendChild(themeStyle); return; }
    const d = tintOn && lastDesign ? lastDesign : NEUTRAL;
    const v = palette(d, light);
    const hx = Col.hex, main = hx(v.main), rgb = v.main.join(",");
    const wash = hx(light ? Col.lch(0.93, Math.min(d.dom.c, 0.11) * 0.5, d.dom.h) : Col.lch(0.24, Math.min(d.dom.c, 0.12) * 0.6, d.dom.h));
    const heads = headerSel.size ? `${[...headerSel].join(",")}{background-image:linear-gradient(${wash},var(--background-base)) !important;background-color:var(--background-base) !important}` : "";
    // Spotify colours some pages itself (inline --background-base): keep those on the panel colour
    const dyn = `[style*="--background-base"]{--background-base:${main} !important;--background-base-70:rgba(${rgb},.7) !important;--background-base-20:rgba(${rgb},.2) !important;--background-base-min-contrast:${main} !important;--background-base-high-contrast:${main} !important;--background-highlight:${hx(v.highlight)} !important;--background-press:${hx(v.pressed)} !important;--text-base:var(--spice-text) !important;--text-subdued:var(--spice-subtext) !important;--essential-base:var(--spice-text) !important;--essential-subdued:var(--spice-subtext) !important}`;
    themeStyle.textContent = `:root:root{${spotifyVars(v)}color-scheme:${light ? "light" : "dark"}}${heads}${dyn}`;
    if (!themeStyle.isConnected) document.head.appendChild(themeStyle);
    if (lastDesign || !tintOn) ls.set("agl:theme", themeStyle.textContent);
  }
  function setMode(lt) {
    light = lt;
    ls.del("agl:theme");
    ls.set("agl:mode", lt ? "light" : "dark");
    applyTint();
    try { modeBtn && (modeBtn.icon = lt ? ic.moon : ic.sun); modeBtn && (modeBtn.label = lt ? "Dark mode" : "Light mode"); } catch {}
    try { modeItem?.setState(!lt); } catch {}
  }
  let modeBtn = null, modeItem = null;
  applyTint(); // right away, before any song: the chosen mode with neutral colours
  function applyDesign(dz) {
    lastDesign = dz;
    BG.setColors(dz.fields);
    if (deskWin) Desk.colours();
    root.style.setProperty("--ink", Col.hex(Col.lch(0.3, Math.min(dz.dom.c, 0.1), dz.dom.h)));
    applyTint();
  }
  const designCache = new Map();
  let designFor = "";
  function loadDesign(url) {
    if (!url || url === designFor) return;
    designFor = url;
    if (designCache.has(url)) return applyDesign(designCache.get(url));
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = () => {
      let dz;
      try { dz = designFrom(extractPalette(im)); } catch (e) { console.warn("[afterglow] colours unreadable", e); dz = designFrom(null); }
      designCache.set(url, dz);
      if (designCache.size > 60) designCache.delete(designCache.keys().next().value);
      if (designFor === url) applyDesign(dz);
    };
    im.onerror = () => { if (designFor === url) applyDesign(designFrom(null)); };
    im.src = url;
  }
  try {
    if (S.Menu?.Item) {
      new S.Menu.Item("Album colours everywhere", tintOn, (self) => {
        tintOn = !tintOn;
        ls.set("agl:tint", tintOn ? "1" : "0");
        self.setState(tintOn);
        applyTint();
      }).register();
      modeItem = new S.Menu.Item("Dark mode", !light, () => setMode(!light));
      modeItem.register();
    }
  } catch {}

  /* ================= Spotify's own window buttons ================= */
  // While Afterglow is open, hide Spotify's minimise/maximise/close buttons (Spotify does the same in its
  // own full-screen mode), so the top-right corner is ours and matches the colours.
  function uiClient() {
    const P = S.Platform || {};
    for (const k of Object.keys(P)) {
      try { const c = P[k]?._updateUiClient; if (c?.setButtonsVisibility) return c; } catch {}
    }
    return null;
  }
  async function nativeButtons(show) {
    if (customWin) return; // ours are in charge
    const c = uiClient();
    if (!c) { root.classList.add("native-btns"); return; }
    try { await c.setButtonsVisibility({ showButtons: show }); root.classList.remove("native-btns"); } catch { root.classList.add("native-btns"); }
  }
  window.addEventListener("beforeunload", () => { try { uiClient()?.setButtonsVisibility({ showButtons: true }); } catch {} });

  /* ================= matching window buttons ================= */
  // Windows draws Spotify's own minimise/maximise/close in a grey box that no theme can recolour.
  // Spotify's window service can do all three, so hide that box and draw matching buttons instead.
  const WS = "spotify.desktop.window_state_esperanto.proto.DesktopWindowState";
  let customWin = false;
  async function winCall(method, payload) {
    const tr = uiClient()?.transport;
    if (!tr?.callSingle) throw new Error("no window service");
    return tr.callSingle({ service: WS, method, payload: payload || new Uint8Array(0) });
  }
  async function winState() {
    const r = await winCall("GetWindowState");
    const b = r instanceof Uint8Array ? r : new Uint8Array(r || []);
    return b[0] === 8 ? b[1] : 1;
  }
  const winCss = document.createElement("style");
  winCss.textContent = `
#agl-winbtns{position:fixed;top:0;right:0;height:64px;z-index:2147483600;display:flex;color:var(--spice-text);-webkit-app-region:no-drag;transition:opacity .6s ease}
#agl-winbtns button{appearance:none;border:0;margin:0;padding:0;background:transparent;width:46px;height:100%;display:grid;place-items:center;color:inherit;-webkit-app-region:no-drag;transition:background .15s,color .15s}
#agl-winbtns button:hover{background:rgba(var(--spice-rgb-text),.09)}
#agl-winbtns button.x:hover{background:#c42b1c;color:#fff}
#agl-winbtns svg{width:10px;height:10px;fill:none;stroke:currentColor;stroke-width:1.05;overflow:visible}
body.agl-open #agl-winbtns{color:#fff}
body.agl-open #agl-winbtns button:hover{background:rgba(255,255,255,.16)}
body.agl-open #agl-winbtns button.x:hover{background:#c42b1c}
body.agl-open.agl-idle #agl-winbtns{opacity:0}
body.agl-ownwin #agl .agl-win{right:150px}
body.agl-fs #agl-winbtns{display:none}`;
  document.head.appendChild(winCss);
  const wb = document.createElement("div");
  wb.id = "agl-winbtns";
  const MAXI = '<rect x=".5" y=".5" width="9" height="9" rx="1.2"/>';
  const RESTORE = '<path d="M2.6 2.4V1.7c0-.66.54-1.2 1.2-1.2h4.5c.66 0 1.2.54 1.2 1.2v4.5c0 .66-.54 1.2-1.2 1.2h-.7"/><rect x=".5" y="2.6" width="6.9" height="6.9" rx="1.2"/>';
  wb.innerHTML = `<button data-w="min" title="Minimise"><svg viewBox="0 0 10 10"><path d="M0 5.5h10"/></svg></button><button data-w="max" title="Maximise"><svg viewBox="0 0 10 10">${MAXI}</svg></button><button data-w="close" class="x" title="Close"><svg viewBox="0 0 10 10"><path d="M.5.5l9 9M9.5.5l-9 9"/></svg></button>`;
  async function refreshMax() {
    try {
      const st = await winState();
      wb.querySelector("[data-w=max] svg").innerHTML = st === 2 ? RESTORE : MAXI;
      wb.querySelector("[data-w=max]").title = st === 2 ? "Restore" : "Maximise";
    } catch {}
  }
  function placeWin() {
    const nav = document.querySelector(".Root__globalNav") || document.querySelector(".Root__top-bar");
    const h = Math.round(nav?.getBoundingClientRect().height || 64);
    wb.style.height = Math.min(Math.max(h, 32), 96) + "px";
  }
  wb.addEventListener("click", async (e) => {
    const w = e.target.closest("[data-w]")?.dataset.w;
    if (!w) return;
    try {
      if (w === "min") await winCall("SetWindowState", new Uint8Array([8, 3]));
      else if (w === "max") { const st = await winState(); await winCall("SetWindowState", new Uint8Array([8, st === 2 ? 1 : 2])); setTimeout(refreshMax, 300); }
      else await winCall("CloseWindow");
    } catch (err) {
      console.warn("[afterglow] window buttons failed, giving Spotify's back", err);
      disableCustomWin();
    }
  });
  async function enableCustomWin() {
    try { await timeout(winState(), 2500); } catch { return nativeButtons(true); } // no window service: keep Spotify's
    try { await uiClient().setButtonsVisibility({ showButtons: false }); } catch { return; }
    customWin = true;
    document.body.appendChild(wb);
    document.body.classList.add("agl-ownwin");
    root.classList.remove("native-btns");
    placeWin();
    refreshMax();
  }
  function disableCustomWin() {
    customWin = false;
    wb.remove();
    document.body.classList.remove("agl-ownwin");
    nativeButtons(!open);
  }
  window.addEventListener("resize", () => { if (!customWin) return; placeWin(); clearTimeout(wb._t); wb._t = setTimeout(refreshMax, 250); });
  // in fullscreen (Spotify's own or ours) there are no window buttons: hide ours so they don't cover anything
  // Spotify shows its own window buttons again whenever full screen ends: hide them again
  let wasFs = false;
  const reHide = () => { if (customWin) try { uiClient()?.setButtonsVisibility({ showButtons: false }); } catch {} };
  const syncFs = () => {
    const fs = !!document.fullscreenElement || !!document.querySelector(".spotify__container--is-desktop.fullscreen");
    document.body.classList.toggle("agl-fs", fs);
    if (wasFs && !fs) [150, 600, 1500].forEach((ms) => setTimeout(reHide, ms));
    wasFs = fs;
  };
  document.addEventListener("fullscreenchange", syncFs);
  window.addEventListener("resize", () => setTimeout(syncFs, 50));
  new MutationObserver(syncFs).observe(document.querySelector(".spotify__container--is-desktop") || document.body, { attributes: true, attributeFilter: ["class"] });
  let winOn = ls.get("agl:winbtn") !== "0";
  if (winOn) enableCustomWin(); else nativeButtons(true);
  try {
    if (S.Menu?.Item) {
      new S.Menu.Item("Matching window buttons", winOn, (self) => {
        winOn = !winOn;
        ls.set("agl:winbtn", winOn ? "1" : "0");
        self.setState(winOn);
        if (winOn) enableCustomWin(); else disableCustomWin();
      }).register();
    }
  } catch {}
  /* ================= lyrics sources ================= */
  // A candidate: { id, label, synced, lines:[{t, text, words?:[{text,t,d,space}]}], instrumental? }
  function parseLrc(text) {
    const out = [];
    for (const row of String(text).split(/\r?\n/)) {
      const stamps = [...row.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)];
      if (!stamps.length) continue;
      const words = row.replace(/\[[^\]]*\]/g, "").trim();
      for (const s of stamps) out.push({ t: Math.round((+s[1] * 60 + parseFloat(s[2].replace(":", "."))) * 1000), text: words });
    }
    return out.sort((a, b) => a.t - b.t);
  }
  const plain = (text) => String(text).split(/\r?\n/).map((t) => ({ t: null, text: t.trim() }));

  /* ---------- Chinese script handling (OpenCC, loaded on demand) ---------- */
  let ccP = null;
  const loadCC = () => ccP || (ccP = new Promise((res) => {
    if (window.OpenCC) return res(window.OpenCC);
    const sc = document.createElement("script");
    sc.src = "https://cdn.jsdelivr.net/npm/opencc-js@1.0.5/dist/umd/full.min.js";
    sc.onload = () => res(window.OpenCC || null);
    sc.onerror = () => res(null);
    document.head.appendChild(sc);
  }));
  let toS = null, toHK = null;
  async function converters() {
    if (toS) return true;
    const cc = await timeout(loadCC(), 8000).catch(() => null);
    if (!cc?.Converter) return false;
    toS = cc.Converter({ from: "hk", to: "cn" });
    toHK = cc.Converter({ from: "cn", to: "hk" });
    return true;
  }
  const norm = (x) => (toS && HAN.test(x) ? toS(x).replace(/著/g, "着") : x).toLowerCase().normalize("NFKC").replace(/[\s\p{P}\p{S}]/gu, "");
  // Titles must really match: this is what stops lyrics of a random other song appearing
  function sameTitle(a, b) { const x = norm(cleanTitle(a)), y = norm(cleanTitle(b)); return !!x && !!y && (x === y || x.includes(y) || y.includes(x)); }
  // The singer must match too, so covers and karaoke versions are skipped
  function sameArtist(found, t) {
    const f = norm(found || "");
    return !!f && t.artist.split(",").some((a) => { const x = norm(a); return x && (f.includes(x) || x.includes(f)); });
  }
  // A medley's song names are written differently everywhere ("A/B/C", "Medley: A + B + C", one left out, one misspelt)
  const medleyParts = (s) => { const x = cleanTitle(String(s)).replace(/\s*[(（【][^)）】]*[)）】]/g, " "); const p = [...new Set(x.split(/\s*[\/／+＋|｜~～、_＿]\s*|\s+[x×]\s+/).map(norm).filter(Boolean))]; return p.length > 1 ? p : []; };
  const sameMedley = (a, b) => { const x = medleyParts(a), y = medleyParts(b); const n = x.filter((p) => y.some((q) => p === q)).length; return (n > 0 && n * 2 >= Math.min(x.length, y.length)) || medleyNames(b).some((v) => norm(v) === norm(String(a).replace(/\s*[(（【][^)）】]*[)）】]/g, ""))); }; // a: what was found, b: what is playing
  // the whole list of names finds nothing in a search, but often the medley's own name does: "Crazy Medley: A/B/C" is found as "Crazy Medley", never by its songs
  const medleyName = (s) => { const m = MEDLEY.exec(String(s)), n = m ? m[0].replace(/\s*[-–—:：]\s*$/, "").trim() : ""; return /^(?:medley|串燒|串烧|組曲|组曲|メドレー|메들리)$/i.test(n) ? "" : n; };
  // "262800 串燒計劃 Medley" is filed as "262800串烧计划"
  const medleyNames = (s) => { const n = medleyName(s), k = n.replace(/\s*\bmedley$/i, ""); return !n ? [] : k !== n && /串燒|串烧|組曲|组曲|メドレー|메들리/.test(k) ? [k, n] : [n]; };
  // every way to ask for a medley, best first: "Crazy Medley", "Medley 井 留白", "井 留白", then song by song
  const medleyAsks = (s, singer) => {
    const raw = cleanTitle(String(s)).replace(/\s*[(（【][^)）】]*[)）】]/g, " ").split(/\s*[\/／+＋|｜~～、_＿]\s*|\s+[x×]\s+/).map((x) => x.trim()).filter(Boolean);
    const p = [...new Set(raw)], n = medleyNames(s), pair = p.slice(0, 2).join(" ");
    return p.length < 2 ? [] : [...new Set([...n.flatMap((x) => [x, `${x} ${singer}`]), `Medley ${pair}`, pair, `${p[0]} ${singer}`, ...p])].slice(0, 7);
  };
  // a medley counts only with the right singer, so look up everybody's original name, not just the first one's
  async function withEveryone(t) {
    const all = await Promise.all(t.artist.split(",").map((a) => a.trim()).filter(Boolean).slice(0, 3).map((artist) => withNative({ ...t, artist })));
    return { t: { ...t, artist: [...new Set([t.artist, ...all.map((x) => x.singer)])].join(", ") }, singer: all[0]?.singer || t.artist };
  }
  // The best search hit: same title and nearly the same length. A matching singer is preferred, but names
  // are often written in another script (Louis Koo / 古天樂), so a length within 3 s also counts.
  function bestHit(list, t, get) {
    let best = null, bs = Infinity;
    for (const x of list || []) {
      const g = get(x);
      if (!g.title) continue;
      const diff = Math.abs((g.ms || 0) - t.dur);
      const art = sameArtist(g.artist, t);
      if (!sameTitle(g.title, t.title) && !(sameMedley(g.title, t.title) && art && diff < 4000)) continue;
      if (t.loose ? !art : diff > (art ? 5000 : 3000)) continue; // a music video: same title and singer is enough
      const score = (art ? 0 : 10000) + diff;
      if (score < bs) { bs = score; best = x; }
    }
    return best;
  }
  // "DJ", "remix", "伴奏" and the like are only right when the song itself says so
  const ALTERED = /remix|\bdj\b|dj[版\s]|伴奏|instrumental|karaoke|sped ?up|slowed|加速|降调|翻唱|cover|[08]\.\d+x/i;
  const sameVersion = (found, title) => ALTERED.test(found) === ALTERED.test(title);
  // the title without bracketed parts: "(一個男人) 一個女人 和浴室" -> "一個女人 和浴室"
  const coreTitle = (s) => cleanTitle(s).replace(/\s*[([（【][^)\]）】]*[)\]）】]\s*/g, " ").trim() || cleanTitle(s);
  // Mainland services write 聽著 as 听着. Only 著名, 著作, 原著 and the like keep 著: one character is enough to find nothing
  const simplified = (s) => (toS && HAN.test(s) ? toS(s).replace(/(?<![名原编显土巨卓合专论译拙])著(?![名作者称书述录])/g, "着") : s);
  const ccFor = (t) => (HAN.test(t.title + t.artist + t.album) ? converters() : Promise.resolve(false));
  // Spotify often credits Hong Kong, Taiwanese and Japanese singers in English, while QQ and Kugou only know
  // their original names (Ivana Wong = 王菀之). Returns the song with that name added, and the name itself.
  let nativeHook = null; // set by the credits module, which knows how to look names up
  const SINGERS = {"stephanie cheng": "鄭融", "kenshi yonezu": "米津玄師", "juno mak": "麥浚龍", "faye wong": "王菲", "terence lam": "林家謙", "wilfred lau": "劉浩龍", "william so": "蘇永康", "hins cheung": "張敬軒", "kay tse": "謝安琪", "panther chan": "陳蕾", "leslie cheung": "張國榮", "jj lin": "林俊傑", "soft lipa": "蛋堡", "khalil fong": "方大同", "eason chan": "陳奕迅", "sodagreen": "蘇打綠", "kousuke atari": "中孝介", "sakanaction": "サカナクション", "jw": "王灝兒", "wanfang": "萬芳", "winnie hsin": "辛曉琪", "mavis hee": "許美靜", "aska yang": "楊宗緯", "deep ng": "吳浩康", "alan tam": "譚詠麟", "yoga lin": "林宥嘉", "kingo hamada": "濱田金吾", "candy lo": "盧巧音", "hi-fi set": "ハイ・ファイ・セット", "leehom wang": "王力宏", "ivana wong": "王菀之", "sarah chen": "陳淑樺", "hideaki tokunaga": "德永英明", "deserts chang": "張懸", "kelly chen": "陳慧琳", "sandy lam": "林憶蓮", "no party for cao dong": "草東沒有派對", "denise ho": "何韻詩", "tsai chin": "蔡琴", "aina the end": "アイナ・ジ・エンド", "pakho chau": "周柏豪", "tat ming pair": "達明一派", "ryota kaizo": "海蔵亮太", "ricky hsiao": "蕭煌奇", "rainie yang": "楊丞琳", "lala hsu": "徐佳瑩", "hubert wu": "胡鴻鈞", "bestards": "理想混蛋", "waa wei": "魏如萱", "hacken lee": "李克勤", "anita mui": "梅艷芳", "mika nakashima": "中島美嘉", "mayday": "五月天", "endy chow": "周國賢", "jay chou": "周杰倫", "humbert humbert": "ハンバート ハンバート", "kana uemura": "植村花菜", "gesu no kiwami otome": "ゲスの極み乙女", "eve ai": "艾怡良", "david tao": "陶喆", "gordon flanders": "王駿楊", "cosmos people": "宇宙人", "shirley kwan": "關淑怡", "yoyo sham": "岑寧兒", "zhang zhen yue": "張震嶽", "namewee": "黃明志", "queen bee": "女王蜂", "jacky cheung": "張學友", "gin lee": "李幸倪", "ronghao li": "李榮浩", "fiona sit": "薛凱琪", "stephy tang": "鄧麗欣", "na ying": "那英", "yu takahashi": "高橋優", "cath wong": "黃妍", "daniel chan": "陳曉東", "stefanie sun": "孫燕姿", "leon lai": "黎明", "kaho hung": "洪嘉豪", "leah dou": "竇靖童", "karen mok": "莫文蔚", "dave wang": "王傑", "coco lee": "李玟", "jason chan": "陳柏宇", "zutomayo": "ずっと真夜中でいいのに。", "sandee chan": "陳珊妮", "fire ex.": "滅火器"}; // checked names, so the common ones need no lookup
  // A name must suit the song: no Korean spelling of a Japanese band, no kana for a Cantonese singer, no "戈登 (選區)"
  const nameFits = (v, lang) => !!v && !/[(（]/.test(v) && (lang === "ko" ? !KANA.test(v) : !HANGUL.test(v) && (lang === "ja" || !KANA.test(v)));
  const natFor = new Map(); // "song|singer" -> promise of the original name
  async function withNative(t) {
    await ccFor(t);
    const singer = t.artist.split(",")[0].trim();
    if (isCJK(singer) || !isCJK(t.title) || !nativeHook) return { t, singer };
    const nk = t.uri + "|" + singer;
    if (!natFor.has(nk)) {
      natFor.set(nk, timeout(nativeHook(singer, songLang(t.title + t.album)), 6000).catch(() => ""));
      if (natFor.size > 80) natFor.delete(natFor.keys().next().value);
    }
    const nat = await natFor.get(nk);
    return nat ? { t: { ...t, artist: t.artist + ", " + nat }, singer: nat } : { t, singer };
  }
  async function wantsTraditional(t) {
    const meta = t.title + t.artist + t.album + ((await t.altsP) || []).map((a) => a.title + a.artist).join("");
    if (!HAN.test(meta) || !(await converters())) return false;
    if (toS(meta) !== meta) return true;
    if (toHK(meta) !== meta) return false; // written in Simplified
    // the same in both scripts (合唱歌): go by the singer, when they're from Hong Kong or Taiwan
    return t.artist.split(",").some((a) => { const v = SINGERS[a.trim().toLowerCase()]; return v && !/李榮浩|那英|竇靖童/.test(v) && toS(v) !== v && nameFits(v, "zh-Hant") && !/[\u3040-\u30ff]/.test(v); });
  }
  function toTraditional(c) {
    const fix = (x) => x.replace(/黑麪/g, "黑面").replace(/向往/g, "嚮往").replace(/([枯擦吹風抹流哭曬烘喝餅])幹/g, "$1乾").replace(/幹(?=[杯淨涸枯燥脆])/g, "乾").replace(/不準(?![確時])/g, "不准");
    const f = (x) => (HAN.test(x) ? fix(toHK(x)) : x);
    for (const l of c.lines) {
      l.text = f(l.text);
      if (!l.words) continue;
      // word by word there is no context (干 is 乾 or 幹), so convert the whole line and hand the characters back
      const whole = l.words.map((w) => w.text + (w.space ? " " : "")).join(""), conv = f(whole);
      let at = 0;
      for (const w of l.words) { w.text = conv.length === whole.length ? conv.slice(at, at + w.text.length) : f(w.text); at += w.text.length + (w.space ? 1 : 0); }
    }
    if (c.credits) c.credits = c.credits.map(f);
  }
  const cget = async (url, h) => { const r = await S.CosmosAsync.get(url, null, h); return typeof r === "string" ? JSON.parse(r) : r; };

  async function srcSpotify(t) {
    const id = t.uri.split(":")[2];
    if (!t.uri.startsWith("spotify:track:") || !id) return [];
    const b = await S.CosmosAsync.get(`https://spclient.wg.spotify.com/color-lyrics/v2/track/${id}?format=json&vocalRemoval=false&market=from_token`);
    const l = b?.lyrics;
    if (!l?.lines?.length) return [];
    const synced = l.syncType !== "UNSYNCED";
    return [{ id: synced ? "spotify" : "spotify-plain", label: "Spotify", synced, lines: l.lines.map((x) => ({ t: synced ? Number(x.startTimeMs) : null, text: x.words || "" })) }];
  }

  const LRCLIB_AS = { headers: { "x-user-agent": "afterglow-lyrics (spicetify extension)" } };
  async function srcLrclib(t) {
    const H = LRCLIB_AS;
    const pick = (b) => {
      if (!b) return [];
      if (b.instrumental) return [{ id: "lrclib", label: "LRCLIB", synced: true, instrumental: true, lines: [] }];
      const out = [];
      if (b.syncedLyrics) out.push({ id: "lrclib", label: "LRCLIB", synced: true, lines: parseLrc(b.syncedLyrics) });
      if (b.plainLyrics) out.push({ id: "lrclib-plain", label: "LRCLIB", synced: false, lines: plain(b.plainLyrics) });
      return out;
    };
    const artist = t.artist.split(",")[0].trim();
    const r = await fetch("https://lrclib.net/api/get?" + qs({ track_name: cleanTitle(t.title), artist_name: artist, album_name: t.album, duration: Math.round(t.dur / 1000) }), H);
    if (r.ok) {
      const b = await r.json();
      if (b && (t.loose || Math.abs((b.duration || 0) * 1000 - t.dur) <= 3000)) { const got = pick(b); if (got.length) return got; }
    }
    // fuzzy fallbacks: search by fields, then free text; same title and length required
    await ccFor(t);
    const find = async (params, as = t) => {
      const s = await fetch("https://lrclib.net/api/search?" + qs(params), H);
      if (!s.ok) return null;
      const list = (await s.json()) || [];
      const get = (x) => ({ title: x.trackName, artist: x.artistName, ms: (x.duration || 0) * 1000 });
      return bestHit(list.filter((x) => x.syncedLyrics), as, get) || bestHit(list, as, get);
    };
    // keep looking until a timed version turns up: untimed entries are often pasted from the wrong song
    const tries = [{ track_name: cleanTitle(t.title), artist_name: artist }, { q: `${cleanTitle(t.title)} ${artist}` }, { q: cleanTitle(t.title) }];
    if (coreTitle(t.title) !== cleanTitle(t.title)) tries.push({ q: coreTitle(t.title) });
    let untimed = null;
    const nat = medleyParts(t.title).length ? await withEveryone(t).catch(() => null) : null; // a medley counts only with the right singer
    if (nat) for (const q of medleyAsks(t.title, nat.singer).slice(0, 4)) tries.push({ q });
    for (const p of tries) {
      const hit = await find(p, nat?.t);
      if (hit?.syncedLyrics) return pick(hit);
      untimed = untimed || hit;
    }
    return pick(untimed);
  }

  const MXH = {
    Host: "apic-appmobile.musixmatch.com", authority: "apic-appmobile.musixmatch.com", "X-Cookie": "x-mxm-token-guid=",
    "x-mxm-app-version": "10.1.1", "X-User-Agent": "Musixmatch/2025120901 CFNetwork/3860.300.31 Darwin/25.2.0",
    "Accept-Language": "en-US,en;q=0.9", Connection: "keep-alive", Accept: "application/json",
  };
  async function mxmToken(fresh) {
    if (!fresh) { const saved = ls.get("agl:mxm-token") || ls.get("lyrics-plus:provider:musixmatch:token"); if (saved) return saved; }
    const r = await S.CosmosAsync.get("https://apic-appmobile.musixmatch.com/ws/1.1/token.get?app_id=mac-ios-v2.0", null, MXH);
    const tok = r?.message?.body?.user_token;
    if (r?.message?.header?.status_code === 200 && tok && !/^UpgradeOnly/i.test(tok)) { ls.set("agl:mxm-token", tok); return tok; }
    return null;
  }
  const writersFor = new Map(); // uri -> who wrote the song, as Musixmatch has it
  async function srcMusixmatch(t, retried, mainOnly) {
    if (t.isrc === undefined) t.isrc = (await t.isrcP) || null;
    const token = await mxmToken(retried);
    if (!token) return [];
    const durS = t.dur / 1000;
    const url = "https://apic-appmobile.musixmatch.com/ws/1.1/macro.subtitles.get?format=json&namespace=lyrics_richsynched&subtitle_format=mxm&app_id=mac-ios-v2.0&" + qs({
      q_album: t.album, q_artist: mainOnly ? t.artist.split(",")[0].trim() : t.artist, q_artists: t.artist, q_track: mainOnly ? cleanTitle(t.title) : t.title, ...(t.uri.startsWith("spotify:") ? { track_spotify_id: t.uri } : {}), ...(t.isrc ? { track_isrc: t.isrc } : {}),
      q_duration: durS, f_subtitle_length: Math.floor(durS), usertoken: token, optional_calls: "track.richsync", richsync_compact_type: "words",
    });
    const body = await S.CosmosAsync.get(url, null, MXH);
    if (body?.message?.header?.status_code === 401 && !retried) { ls.del("agl:mxm-token"); return srcMusixmatch(t, true); }
    const m = body?.message?.body?.macro_calls;
    const match = m?.["matcher.track.get"]?.message;
    if (!match || match.header?.status_code !== 200) return mainOnly ? [] : srcMusixmatch(t, retried, true);
    const track = match.body?.track || {};
    await ccFor(t);
    const wrong = (track.track_name && !sameTitle(track.track_name, t.title)) || (!t.loose && track.track_length && Math.abs(track.track_length * 1000 - t.dur) > 6000);
    if (wrong) return mainOnly ? [] : srcMusixmatch(t, retried, true);
    const by = /Writer\(s\):\s*([^\n]+)/.exec(m["track.lyrics.get"]?.message?.body?.lyrics?.lyrics_copyright || "")?.[1];
    if (by) {
      const keep = () => { writersFor.set(t.uri, by.split(/\s*,\s*/).filter((x) => x.length > 1 && !/translator|publish|copyright|unknown/i.test(x))); if (writersFor.size > 60) writersFor.delete(writersFor.keys().next().value); };
      if (sameArtist(track.artist_name, t)) keep();
      else withNative(t).then((n) => { if (sameArtist(track.artist_name, n.t)) keep(); }).catch(() => {}); // another artist's song of the same name has other writers
    }
    if (track.instrumental) return [{ id: "mxm", label: "Musixmatch", synced: true, instrumental: true, lines: [] }];
    if (m["track.lyrics.get"]?.message?.body?.lyrics?.restricted) return [];
    const out = [];
    const rich = m["track.richsync.get"]?.message;
    if (track.has_richsync && rich?.header?.status_code === 200 && rich.body?.richsync?.richsync_body) {
      const lines = JSON.parse(rich.body.richsync.richsync_body).map((ln) => {
        const words = [];
        const parts = ln.l || [];
        parts.forEach((p, i) => {
          if (!String(p.c).trim()) { if (words.length) words[words.length - 1].space = true; return; }
          const start = (ln.ts + p.o) * 1000;
          const nextO = parts.slice(i + 1).find((x) => String(x.c).trim())?.o;
          const end = nextO != null ? (ln.ts + nextO) * 1000 : ln.te * 1000;
          words.push({ text: String(p.c), t: start, d: Math.max(60, end - start), space: false });
        });
        return { t: ln.ts * 1000, text: ln.x || parts.map((p) => p.c).join(""), words };
      });
      out.push({ id: "mxm-rich", label: "Musixmatch · word sync", synced: true, lines });
    }
    const sub = m["track.subtitles.get"]?.message?.body?.subtitle_list?.[0]?.subtitle?.subtitle_body;
    if (sub) out.push({ id: "mxm", label: "Musixmatch", synced: true, lines: JSON.parse(sub).map((x) => ({ t: x.time.total * 1000, text: x.text || "" })) });
    const lyr = m["track.lyrics.get"]?.message?.body?.lyrics?.lyrics_body;
    if (lyr) out.push({ id: "mxm-plain", label: "Musixmatch", synced: false, lines: plain(lyr) });
    return out;
  }

  // Kugou: strong for Chinese and Cantonese songs, with timing for every character (KRC format)
  async function srcKugou(t0) {
    const { t, singer } = await (medleyParts(t0.title).length ? withEveryone : withNative)(t0);
    const title = cleanTitle(t.title);
    const kg = async (kw) => {
      const res = await cget("https://krcs.kugou.com/search?ver=1&man=yes&client=mobi&hash=&duration=" + Math.round(t.dur) + "&keyword=" + encodeURIComponent(kw));
      return bestHit(res?.candidates, t, (x) => ({ title: x.song, artist: x.singer, ms: x.duration }));
    };
    // Kugou's lyric search only knows "singer - title", in Simplified characters (罗大佑 - 京城夜)
    const by = (name) => kg(`${simplified(name)} - ${simplified(coreTitle(title))}`);
    let c = null;
    if (t0.artist.includes(",")) { // a duet is filed under both names (麦浚龙、谢安琪 - 合唱歌), which QQ knows
      const q = await qqFind(t0).catch(() => null);
      const all = [q?.hit, ...(q?.seen?.values() || [])].find((x) => x?.singer?.length > 1 && (x === q.hit || x.singer.some((z) => norm(z.name) === norm(singer))))?.singer || [];
      if (all.length > 1) c = await by(all.map((z) => z.name).join("、"));
    }
    c ||= await by(singer);
    // The lyric index needs the name letter for letter. The song catalogue is forgiving, and its ID leads to the same lyrics
    const viaSong = async (name, ask = simplified(coreTitle(title))) => {
      const res = await cget("https://mobiles.kugou.com/api/v3/search/song?format=json&page=1&pagesize=20&keyword=" + encodeURIComponent(`${simplified(name)} ${ask}`));
      const pool = (res?.data?.info || []).filter((x) => sameVersion(x.songname, t0.title));
      const hit = bestHit(pool, t, (x) => ({ title: x.songname, artist: x.singername, ms: x.duration * 1000 }));
      if (!hit) return null;
      const r = await cget(`https://krcs.kugou.com/search?ver=1&man=yes&client=mobi&keyword=&duration=${hit.duration * 1000}&hash=${hit.hash}`);
      return bestHit(r?.candidates, t, (x) => ({ title: x.song, artist: x.singer, ms: x.duration }));
    };
    c ||= await viaSong(singer);
    for (const ask of c ? [] : medleyAsks(t0.title, singer).slice(0, 5)) if ((c = await viaSong("", simplified(ask)))) break;
    // QQ found this very recording: Kugou usually files it under exactly the same name and singers
    if (!c) {
      const h = (await qqFind(t0).catch(() => null))?.hit, who = (h?.singer || []).map((z) => z.name).join("、");
      if (h?.name && who) c = (await kg(`${who} - ${h.name}`)) || (await viaSong(who, h.name));
    }
    // still in English? QQ knows the song by its title and length, and so the singer's original name
    if (!c && !isCJK(singer) && isCJK(title)) {
      const own = (await qqFind(t0).catch(() => null))?.hit?.singer?.[0]?.name;
      if (own && own !== singer) c = await by(own);
    }
    if (!c) return [];
    const k = await cget(`https://lyrics.kugou.com/download?ver=1&client=pc&fmt=krc&charset=utf8&id=${c.id}&accesskey=${c.accesskey}`);
    if (!k?.content) return [];
    const bin = Uint8Array.from(atob(k.content), (ch) => ch.charCodeAt(0)).slice(4);
    const KEY = [64, 71, 97, 119, 94, 50, 116, 71, 81, 54, 49, 45, 206, 210, 110, 105];
    for (let i = 0; i < bin.length; i++) bin[i] ^= KEY[i % 16];
    const text = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate"))).text();
    const lines = [];
    for (const row of text.split(/\r?\n/)) {
      const m = /^\[(\d+),(\d+)\](.*)$/.exec(row.trim());
      if (!m) continue;
      const start = +m[1];
      const words = [];
      for (const w of m[3].matchAll(/<(\d+),(\d+),\d+>([^<]*)/g)) {
        if (!w[3].trim()) { if (words.length) words[words.length - 1].space = true; continue; }
        words.push({ text: w[3].trim(), t: start + +w[1], d: Math.min(12000, Math.max(60, +w[2])), space: /\s$/.test(w[3]) });
      }
      const lineText = words.map((w) => w.text + (w.space ? " " : "")).join("").trim();
      if (lines.length < 3 && (/ - /.test(lineText) || isHeader(lineText, t))) continue; // the "Title - Artist" header line
      lines.push({ t: start, text: lineText, words });
    }
    return lines.length ? [{ id: "kugou", label: "Kugou · word sync", synced: true, lines }] : [];
  }


  /* ---------- exact matching by ISRC (the recording's industry ID) ---------- */
  function b62hex(id) {
    const A = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let n = 0n;
    for (const ch of id) n = n * 62n + BigInt(A.indexOf(ch));
    return n.toString(16).padStart(32, "0");
  }
  async function getIsrc(t) {
    const id = t.uri.split(":")[2];
    if (!t.uri.startsWith("spotify:track:") || !id) return null;
    return (await trackMeta(id))?.isrc || null;
  }
  // Spotify's own record of a track. It may answer in JSON or in protobuf, so read either.
  function readTrack(bytes) {
    const out = { isrc: null, popularity: null }, text = new TextDecoder();
    const walk = (b, see) => {
      let i = 0;
      const num = () => { let v = 0, m = 1, x; do { x = b[i++]; v += (x & 127) * m; m *= 128; } while (x & 128 && i < b.length); return v; };
      while (i < b.length) {
        const tag = num(), field = Math.floor(tag / 8), type = tag & 7;
        if (type === 0) see(field, num());
        else if (type === 2) { const n = num(); see(field, b.subarray(i, i + n)); i += n; }
        else if (type === 1) i += 8; else if (type === 5) i += 4; else return;
      }
    };
    walk(bytes, (f, v) => {
      if (f === 8 && typeof v === "number") out.popularity = v % 2 ? -(v + 1) / 2 : v / 2;
      if (f === 10 && typeof v !== "number") { const x = {}; walk(v, (g, w) => { if (typeof w !== "number") x[g] = text.decode(w); }); if (x[1] === "isrc") out.isrc = x[2] || null; }
    });
    return out;
  }
  const metaMemo = new Map();
  function trackMeta(id) {
    if (metaMemo.has(id)) return metaMemo.get(id);
    const url = `https://spclient.wg.spotify.com/metadata/4/track/${b62hex(id)}?market=from_token`;
    const json = (m) => ({ isrc: (m?.external_id || []).find((x) => x.type === "isrc")?.id || null, popularity: m?.popularity != null ? Number(m.popularity) : null });
    const run = (async () => {
      const tk = await accessToken().catch(() => null);
      const r = tk ? await fetch(url, { headers: { Authorization: "Bearer " + tk, Accept: "application/json" } }).catch(() => null) : null;
      if (!r?.ok) return json(await cget(url));
      const b = new Uint8Array(await r.arrayBuffer());
      return b[0] === 123 ? json(JSON.parse(new TextDecoder().decode(b))) : readTrack(b);
    })();
    metaMemo.set(id, run);
    if (metaMemo.size > 60) metaMemo.delete(metaMemo.keys().next().value);
    run.catch(() => metaMemo.delete(id));
    return run;
  }
  async function postJSON(url, body, headers) {
    if (!S.hostName && headers) { // Spicetify's own requests drop extra headers, and with them the key: ask its relay directly
      const relay = ls.get("spicetify:corsProxyTemplate") || "https://cors-proxy.spicetify.app/{url}";
      const r = await fetch(relay.replace("{url}", () => url), { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }
    try {
      const r = await S.CosmosAsync.post(url, body, { "Content-Type": "application/json", ...headers });
      return typeof r === "string" ? JSON.parse(r) : r;
    } catch {
      const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
      return r.json();
    }
  }
  const unent = (s) => String(s).replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  const isCJK = (s) => /[\p{Script=Han}぀-ヿ가-힯]/u.test(s);

  // Deezer (LyricFind's catalogue): found by ISRC, so it is always the exact recording
  let dzJwt = null, dzAt = 0;
  async function dzToken() {
    if (dzJwt && Date.now() - dzAt < 20 * 60e3) return dzJwt;
    const a = await cget("https://auth.deezer.com/login/anonymous?jo=p&rto=c&i=c");
    dzJwt = a?.jwt || null;
    dzAt = Date.now();
    return dzJwt;
  }
  async function srcDeezer(t) {
    const isrc = await t.isrcP;
    let tr = null;
    if (isrc) {
      const j = await cget("https://api.deezer.com/2.0/track/isrc:" + isrc);
      if (j?.id && !j.error && Math.abs((j.duration || 0) * 1000 - t.dur) < 8000) tr = j;
    }
    if (!tr) {
      await ccFor(t);
      const dz = async (q) => {
        const s = await cget("https://api.deezer.com/search?limit=15&q=" + encodeURIComponent(q));
        return bestHit(s?.data, t, (x) => ({ title: x.title, artist: x.artist?.name, ms: (x.duration || 0) * 1000 }));
      };
      tr = (await dz(`artist:"${t.artist.split(",")[0].trim()}" track:"${cleanTitle(t.title)}"`)) || (await dz(coreTitle(t.title)));
    }
    if (!tr) return [];
    const jwt = await dzToken();
    if (!jwt) return [];
    const query = "query SynchronizedTrackLyrics($trackId: String!) { track(trackId: $trackId) { lyrics { text synchronizedLines { line milliseconds } synchronizedWordByWordLines { start end words { start end word } } } } }";
    const j = await postJSON("https://pipe.deezer.com/api", { operationName: "SynchronizedTrackLyrics", variables: { trackId: String(tr.id) }, query }, { Authorization: "Bearer " + jwt });
    const L = j?.data?.track?.lyrics;
    if (!L) return [];
    const out = [];
    const wbw = L.synchronizedWordByWordLines || [];
    if (wbw.length > 2) {
      const unit = Math.max(...wbw.map((l) => l.end || 0)) < t.dur / 100 ? 1000 : 1; // seconds or ms
      out.push({ id: "deezer-word", label: "Deezer · word sync", synced: true, lines: wbw.map((l) => {
        const words = (l.words || []).filter((w) => String(w.word).trim()).map((w) => ({ text: String(w.word).trim(), t: w.start * unit, d: Math.max(60, (w.end - w.start) * unit), space: !isCJK(w.word) || /\s$/.test(w.word) }));
        return { t: l.start * unit, text: words.map((w) => w.text + (w.space ? " " : "")).join("").trim(), words };
      }) });
    }
    if (L.synchronizedLines?.length) out.push({ id: "deezer", label: "Deezer", synced: true, lines: L.synchronizedLines.map((l) => ({ t: Number(l.milliseconds), text: l.line || "" })) });
    if (L.text) out.push({ id: "deezer-plain", label: "Deezer", synced: false, lines: plain(L.text) });
    return out;
  }

  // QQ Music: huge Chinese-language catalogue
  // Inside Spotify every request goes through Spicetify's relay, which drops custom headers, and QQ's usual
  // search refuses callers that aren't y.qq.com. These three services answer anyone: suggestions (which
  // songs), track info (how long they are) and lyrics.
  const qqAsk = async (module, method, param) => {
    const data = JSON.stringify({ comm: { ct: "19", cv: "1859", uin: "0" }, req_1: { module, method, param } });
    return (await cget("https://u.y.qq.com/cgi-bin/musicu.fcg?format=json&data=" + encodeURIComponent(data)))?.req_1?.data;
  };
  const qqMemo = new Map();
  function qqFind(t0) { // { hit, seen }: the matching song, and every version of it that turned up
    const key = t0.uri + "|" + t0.title + "|" + t0.artist;
    if (qqMemo.has(key)) return qqMemo.get(key);
    const run = (async () => {
      const { t, singer } = await (medleyParts(t0.title).length ? withEveryone : withNative)(t0);
      const seen = new Map();
      const find = async (query) => {
        const o = await cget("https://c.y.qq.com/splcloud/fcgi-bin/smartbox_new.fcg?" + qs({ format: "json", key: query }));
        const mids = (o?.data?.song?.itemlist || []).filter((x) => sameTitle(x.name, t.title) || sameMedley(x.name, t.title)).map((x) => x.mid);
        if (!mids.length) return null;
        const d = await qqAsk("music.trackInfo.UniformRuleCtrl", "CgiGetTrackInfo", { mids, types: mids.map(() => 0) });
        for (const x of d?.tracks || []) seen.set(x.mid, x);
        return bestHit(d?.tracks, t, (x) => ({ title: x.name, artist: (x.singer || []).map((z) => z.name).join(" "), ms: (x.interval || 0) * 1000 }));
      };
      const title = simplified(coreTitle(t.title));
      const hit = (await find(`${title} ${simplified(singer)}`).catch(() => null)) || (await find(title)) || (await (async () => {
        for (const ask of medleyAsks(t0.title, singer)) { const h = await find(simplified(ask)).catch(() => null); if (h) return h; }
        return null;
      })());
      return { t, singer, hit, seen };
    })();
    qqMemo.set(key, run);
    if (qqMemo.size > 40) qqMemo.delete(qqMemo.keys().next().value);
    run.catch(() => qqMemo.delete(key)); // an outage is not an answer
    return run;
  }
  const partsFor = new Map(); // uri -> marked lyrics of another recording, only used for who sings what
  const isHeader = (x, t) => { const m = /^(.{1,60}?)\s*-\s+\S/.exec(x || ""); return !!m && sameTitle(m[1], t.title); }; // "内伤- 萧煌奇"
  const qqLyric = async (mid) => {
    const b64 = (await qqAsk("music.musichallSong.PlayLyricInfo", "GetPlayLyricInfo", { songMID: mid }))?.lyric;
    if (!b64) return [];
    const lyric = new TextDecoder().decode(Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0)));
    return parseLrc(unent(lyric)).filter((x, i) => !(i < 3 && / - /.test(x.text) && !/[:：]/.test(x.text)));
  };
  async function srcQQ(t0) {
    const { t, singer, hit, seen } = await qqFind(t0);
    const lines = (hit ? await qqLyric(hit.mid) : []).filter((x, i) => !(i < 3 && isHeader(x.text, t)));
    // A duet whose own recording isn't marked: another recording by the same two singers often is
    const pair = t0.artist.split(",").map((a) => a.trim()).filter(Boolean);
    if (pair.length === 2 && !duetTags(lines) && !partsFor.has(t.uri)) {
      const second = (await withNative({ ...t0, artist: pair[1] })).singer;
      const has = (x, name) => (x.singer || []).some((z) => norm(z.name) === norm(name));
      const twins = [...seen.values()].filter((x) => x.mid !== hit?.mid && x.singer?.length === 2 && has(x, singer) && has(x, second));
      for (const x of twins.slice(0, 2)) {
        const other = takeCredits(await qqLyric(x.mid).catch(() => [])).lines;
        if (!duetTags(other)) continue;
        partsFor.set(t.uri, other);
        if (partsFor.size > 60) partsFor.delete(partsFor.keys().next().value);
        break;
      }
    }
    return lines.length > 3 ? [{ id: "qq", label: "QQ Music", synced: true, lines }] : [];
  }

  /* ---------- another recording of the same song ----------
     Only asked when nobody has lyrics for this exact recording, which is common for concerts. The words are right but
     the timing isn't, so they're shown as plain text until you tap where the singing starts. */
  async function srcOther(t0) {
    if (/[\/／]/.test(cleanTitle(t0.title))) return []; // a medley: one song's words would be only half of it
    const { t, singer, seen } = await qqFind(t0).catch(async () => ({ ...(await withNative(t0)), seen: new Map() }));
    const bare = (x) => norm(coreTitle(x).replace(/\s+(feat|ft)\.?\s.*$/i, ""));
    const odd = /remix|karaoke|instrumental|伴奏|\bdj\b|cover|翻唱|纯音乐|off vocal/i;
    const same = (x) => bare(x) === bare(t.title) && !odd.test(x.replace(t.title, ""));
    const free = { ...t, loose: true }, got = [];
    for (const q of new Set([`${coreTitle(t.title)} ${t0.artist.split(",")[0].trim()}`, `${coreTitle(t.title)} ${singer}`, coreTitle(t.title)])) {
      const r = await fetch("https://lrclib.net/api/search?" + qs({ q }), LRCLIB_AS).catch(() => null);
      const hit = r?.ok && bestHit(((await r.json()) || []).filter((x) => x.syncedLyrics && same(x.trackName || "")), free, (x) => ({ title: x.trackName, artist: x.artistName, ms: (x.duration || 0) * 1000 }));
      if (hit) { got.push(parseLrc(hit.syncedLyrics)); break; }
    }
    const q = bestHit([...seen.values()].filter((x) => same(x.name)), free, (x) => ({ title: x.name, artist: (x.singer || []).map((z) => z.name).join(" "), ms: (x.interval || 0) * 1000 }));
    if (q) got[HAN.test(t.title) ? "unshift" : "push"]((await qqLyric(q.mid).catch(() => [])).filter((x, i) => !(i < 3 && isHeader(x.text, t))));
    const lines = got.find((l) => l.length > 3);
    if (!lines) return [];
    const label = "another recording";
    return [
      { id: "other-plain", label, synced: false, align: true, lines: lines.map((l) => ({ t: null, text: l.text })) },
      { id: "other", label, synced: true, align: true, lines },
    ];
  }

  /* ---------- AMLL TTML DB: community Apple-Music-grade lyrics (CC0) ---------- */
  // Syllable timing, background vocals and duet parts. Looked up by Spotify ID, by ISRC, then by name.
  const AMLL = "https://raw.githubusercontent.com/amll-dev/amll-ttml-db/main/";
  const getText = async (url) => { try { const r = await fetch(url); return r.ok ? await r.text() : null; } catch { return null; } };
  const ttmlTime = (v) => {
    if (!v) return NaN;
    const p = String(v).replace(/s$/, "").split(":").map(Number);
    return Math.round((p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p.length === 2 ? p[0] * 60 + p[1] : p[0]) * 1000);
  };
  function parseTtml(xml) {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    if (doc.getElementsByTagName("parsererror").length) return null;
    const body = doc.getElementsByTagName("body")[0];
    const lines = [];
    for (const p of doc.getElementsByTagName("p")) {
      const main = [], bg = [];
      let trans = "", roman = "";
      const walk = (node, into) => {
        for (const n of node.childNodes) {
          if (n.nodeType === 3) { if (/\s/.test(n.nodeValue) && into.length) into[into.length - 1].space = true; continue; }
          if (n.nodeType !== 1) continue;
          const role = n.getAttribute("ttm:role");
          if (role === "x-bg") { walk(n, bg); continue; }
          if (role === "x-translation") { trans = trans || n.textContent.trim(); continue; }
          if (role === "x-roman") { roman = roman || n.textContent.trim(); continue; }
          if (n.getElementsByTagName("span").length) { walk(n, into); continue; }
          const b = ttmlTime(n.getAttribute("begin")), e = ttmlTime(n.getAttribute("end"));
          const raw = n.textContent;
          if (!raw.trim() || !Number.isFinite(b)) { if (/\s/.test(raw) && into.length) into[into.length - 1].space = true; continue; }
          into.push({ text: raw.trim(), t: b, d: Math.max(60, (Number.isFinite(e) ? e : b + 300) - b), space: /\s$/.test(raw) });
        }
      };
      walk(p, main);
      if (!main.length) continue;
      const join = (ws) => ws.map((w) => w.text + (w.space ? " " : "")).join("").trim();
      lines.push({
        t: Number.isFinite(ttmlTime(p.getAttribute("begin"))) ? ttmlTime(p.getAttribute("begin")) : main[0].t,
        text: join(main), words: main, agent: p.getAttribute("ttm:agent") || "",
        bg: bg.length ? { text: join(bg), words: bg } : null, trans, roman,
      });
    }
    return { dur: ttmlTime(body?.getAttribute("dur")), lines };
  }
  let amllIdxP = null;
  const amllIndex = () => amllIdxP || (amllIdxP = (async () => {
    const txt = await getText(AMLL + "metadata/raw-lyrics-index.jsonl");
    if (!txt) { amllIdxP = null; return []; }
    const out = [];
    for (const row of txt.split("\n")) {
      if (!row.trim()) continue;
      try {
        const j = JSON.parse(row), m = Object.fromEntries(j.metadata || []);
        out.push({ names: m.musicName || [], artists: (m.artists || []).join(", "), isrc: m.isrc || [], spotify: m.spotifyId || [], qq: m.qqMusicId || [], file: j.rawLyricFile });
      } catch {}
    }
    return out;
  })());
  async function srcAmll(t) {
    const sid = t.uri.startsWith("spotify:track:") ? t.uri.split(":")[2] : "";
    const take = (xml, exact) => {
      const r = xml && parseTtml(xml);
      if (!r || r.lines.length < 3) return [];
      if (!exact && !t.loose && Number.isFinite(r.dur) && r.dur > 0 && Math.abs(r.dur - t.dur) > 4000) return [];
      const sylls = r.lines.some((l) => l.words.length > 1);
      return [{ id: "amll", label: sylls ? "AMLL · syllable sync" : "AMLL", synced: true, exactVideo: exact, lines: r.lines }];
    };
    if (sid) { const got = take(await getText(AMLL + "spotify-lyrics/" + sid + ".ttml"), true); if (got.length) return got; }
    const idx = await amllIndex();
    if (!idx.length) return [];
    const isrc = t.isrc !== undefined ? t.isrc : await t.isrcP;
    let hits = isrc ? idx.filter((e) => e.isrc.includes(isrc)) : [];
    if (!hits.length) { await ccFor(t); hits = idx.filter((e) => e.names.some((n) => sameTitle(n, t.title)) && sameArtist(e.artists, t)); }
    if (!hits.length) return [];
    const best = hits.sort((a, b) => String(b.file).localeCompare(String(a.file)))[0]; // newest revision
    return take(await getText(AMLL + "raw-lyrics/" + best.file), !!isrc && best.isrc.includes(isrc));
  }

  const SOURCES = [srcAmll, ...(S.extraSources || []), srcMusixmatch, srcDeezer, srcKugou, srcQQ, srcLrclib, srcSpotify];
  // Word-synced first, then the exact-recording line-synced sources, then the rest
  // Order measured over a 1,063-song library, comparing each source's timing with the others: Kugou agrees most
  // and is word by word, QQ matches it line by line, LRCLIB has the most songs but the most that are off.
  const PRI = ["amll", "mxm-rich", "kugou", "deezer-word", "ytm", "spotify", "qq", "deezer", "mxm", "lrclib", "ytm-plain", "spotify-plain", "deezer-plain", "lrclib-plain", "mxm-plain", "other-plain", "other"];
  const PRI_CJK = ["amll", "mxm-rich", "kugou", "deezer-word", "qq", "ytm", "spotify", "deezer", "mxm", "lrclib", "ytm-plain", "spotify-plain", "deezer-plain", "lrclib-plain", "mxm-plain", "other-plain", "other"];

  // Songs are often listed under other-language names (Eason Chan / 陳奕迅, Through the Night / 밤편지).
  // If a source finds nothing under the name shown, try the song's other names.
  async function withAlts(fn, t) {
    if (t.isVideo) await t.altsP; // a video's song length comes with its other names
    const view = (x) => ({ ...t, ...x, dur: t.matchDur || t.dur, loose: !!t.isVideo && !t.matchDur });
    const oops = () => { (t.failed ||= new Set()).add(fn); return []; }; // busy or offline, which is not the same as "has none"
    const first = await fn(view({})).catch(oops);
    if ((first || []).length || fn.exact) return first || [];
    for (const a of (await t.altsP) || []) {
      if (a.title === t.title && a.artist === t.artist) continue;
      const r = await fn(view({ title: a.title, artist: a.artist })).catch(() => []);
      if ((r || []).length) return r;
    }
    return [];
  }

  // Throw away lyrics that clearly belong to another version of the song.
  const NOTICE = /(本歌曲|未经|未經|翻唱|版权|版權|授权|授權|音源|仅限|僅限|QQ音乐|酷狗|Kugou|网易云|網易雲|TME|Lyrics by Musixmatch)/i;
  // Credits come as "作词：林夕", "词 Lyricist：王小苗", "Produced by：…", usually in a block before the first sung line
  const ROLE_WORD = /[顾顧][问問]|[设設][计計]|[乐樂][队隊团團]|[队隊][长長]|[风風]琴|[執执]行|打[擊击][樂乐]|[樂乐]器|[編编]程|[總总][監监]|後期|后期|快[遞递][員员]|[聲声][樂乐]|\bpgm\b|\binstruments?\b|\bcredits\b|[導导][演]?$|[嗩唢][吶呐]|\bedit\w*|\bspecial thanks\b|\bquartet\b|\bconduct\w*|\bduration\b|\bchildren choir\b|[統统][籌筹]|演唱|合[聲声]|音[頻频]|[鍵键][盤盘]|\b(?:program\w*|keyboards?|guitars?|bass|drums?|trumpet|saxophone|trombone|horns?|strings?|violin|viola|cello|piano|synth\w*|percussion|vocals?|recorded|mixed|mastered|engineer\w*)\b|^[编編监監制製唱]$|歌名|[专專]辑|專輯|[词詞曲]|编写|編寫|监制|監製|制作|製作|和声|和聲|和音|混音|录音|錄音|录制|錄製|母带|母帶|吉他|结他|結他|贝斯|貝斯|低音|鼓|弦[乐樂]|[钢鋼]琴|[键鍵][盘盤]|合成器|提琴|[萨薩]克斯|小[号號]|口琴|二胡|古[筝箏]|笛|演唱|主唱|原唱|歌手|配唱|[统統][筹籌]|策[划劃]|企[划劃]|宣[传傳]|推[广廣]|[发發]行|出品|工作室|工程|音[频頻]|封面|版[权權]|作詞|編曲|작사|작곡|편곡|프로듀|\b(artist|title|album|op|sp|isrc|lyric\w*|compos\w*|arrang\w*|produc\w*|writ\w+|songwriter\w*|music|mix\w*|master\w*|record\w*|engineer\w*|guitars?|bass|drums?|piano|keys|keyboards?|strings?|violins?|viola|cello|synth\w*|program\w*|vocals?|chorus|choir|percussion|saxophone|trumpet|horns?|label|publish\w*|studio|director|a&r)\b/i;
  const LABELLED = /^\s*([^:：]{1,110}?)\s*[:：]\s*(\S.*)$/;
  const BY_LINE = /^\s*((?:lyrics|music|words|composed|written|produced|arranged)(?:\s*(?:&|and|,)\s*\w+)*\s+by)\s+(.+)$/i;
  // "海の幽霊 - 米津玄師" at the very top is a heading, not the first line of the song
  function dropHeading(lines, t) {
    const i = lines.findIndex((l) => norm(l.text || ""));
    const x = i >= 0 && i < 3 ? String(lines[i].text).trim() : "";
    if (!t || !x) return lines;
    const m = /^(.{1,80}?)\s*[-–—]\s+(\S.*)$/.exec(x) || /^(.{1,80}?)\s+[-–—]\s*(\S.*)$/.exec(x) || (isCJK(x) ? /^([^-]{1,40})-([^-]{1,30})$/.exec(x) : null);
    const named = !!m && sameTitle(m[1], t.title) && (isCJK(m[1]) || sameArtist(m[2], t) || (lines[i].t ?? 9e9) < 1500);
    const turned = (l, k) => { const r = k < 8 && /^(.{1,60}?)\s+[-–—]\s+(\S.*)$/.exec(String(l.text || "").trim()); return !!r && norm(r[2]) === norm(cleanTitle(t.title)); }; // サカナクション - 僕と花
    return lines.filter((l, k) => !(named && k === i) && !turned(l, k));
  }
  function takeCredits(lines) {
    const credits = new Set();
    const line = (i) => { const x = String(lines[i]?.text || ""), m = LABELLED.exec(x) || BY_LINE.exec(x); return m && (ROLE_WORD.test(m[1]) || (i < 24 && /[^\s@]@\S/.test(m[2]))) ? x : ""; }; // "口风琴：毕赫宸@牛班NEWBAND"
    const block = (from, step) => {
      let seen = 0;
      for (let i = from; i >= 0 && i < lines.length; i += step) {
        const x = String(lines[i].text || "").trim();
        if (!x || D_ALONE.test(x) || (step > 0 && i < 10 && /^《[^》]{1,40}》$/.test(x))) continue; // an empty line, "合：" on its own, or a medley's next song
        // a label we don't know, or a list of names going on, still counts when it sits between two that we do
        if (line(i) || (seen && (LABELLED.test(x) || /\S@\S/.test(x)) && line(i + step))) { credits.add(lines[i]); seen++; } else if (step > 0 && i < 6 && NOTICE.test(x)) continue; else break;
      }
    };
    block(0, 1);
    // a heading or a name above the credits ("普通到不普通的人生", then 作曲…, 作詞…): step over it when at least two follow
    if (!credits.size) for (let k = 1; k < 5; k++) if (line(k) && line(k + 1)) { block(k, 1); break; }
    // near either end, one labelled credit is enough on its own
    lines.forEach((l, i) => { if ((i < 14 || i > lines.length - 8) && (line(i) || /^\s*[^:：]{0,40}(?:credits?|quartet)\s*[:：]\s*$/i.test(l.text))) credits.add(l); });
    block(lines.length - 1, -1);
    for (const l of lines) if (CREDIT.test(l.text)) credits.add(l);
    return { credits: [...credits].map((l) => l.text.trim()), lines: lines.filter((l, i) => !credits.has(l) && !(i < 6 && NOTICE.test(l.text))) };
  }
  const D_ALONE = /^[^\s:：]{1,12}\s*[:：]$/;
  // Small dirt is cleaned; bigger faults are noted, so a cleaner source is shown instead
  const SECTION = /^\s*[\[【(（]?\s*(?:(?:pre-?|post-?)?chorus|verse|hook|bridge|intro|outro|refrain|interlude|instrumental|rap|romanized lyrics|translation|repeat|間奏|间奏|前奏|尾奏|サビ|전주|간주)(?:\s*\d+)?\s*(?:[:：].*)?[\])】）]?\s*$/i;
  const ADVERT = /AI\s*生成|[仅僅]供[参參]考|^\s*q{1,2}\s*[:：]?\s*\d{6,12}\s*$|^\s*[━─═★☆◆].*(?:[编編][辑輯]|制作|製作|上[传傳]).*[━─═★☆◆]\s*$|\b(?:www\.|https?:)|lrc\s*(?:by|制作|製作)|歌词制作|歌詞製作|lyrics? (?:by|from)\b.*\.(?:com|net)|for non-?commercial use|未[经經]著作[权權]人|不得翻唱|不得以任何方式|\*{4,}/i;
  function tidy(c) {
    const f = (x) => unent(String(x ?? "")).replace(/<[^<>]{1,40}>/g, "").replace(/\[\d{1,2}:\d{2}(?:[.:]\d+)?\]/g, "").replace(/[\u200b-\u200d\u2060\ufeff]/g, "");
    for (const l of c.lines) {
      l.text = f(l.text);
      if (!l.words?.length) l.text = l.text.replace(/\s*[\r\n]+\s*/g, " ").trim();
      if ((SECTION.test(l.text) && (/^\s*[\[【]/.test(l.text) || /[:：]\s*$/.test(l.text) || !c.synced)) || /^\s*(?:(?:V|C|PC|B)\d?|OS|歌詞|歌词|Intro\s*[:：]\s*\d+m\d+s)\s*(?:[:：]\s*)?$/.test(l.text) && /[:：\d]/.test(l.text)) { l.text = ""; l.words = null; }
    }
    c.lines = c.lines.filter((l) => !ADVERT.test(l.text));
  }
  function textFaults(c) {
    const sung = c.lines.map((l) => l.text).filter((x) => norm(x)), all = sung.join("\n"), out = [];
    if (/[X＊*✕╳□■]{3,}|\ufffd/.test(all)) out.push("censored");
    if (/undefined|\[object/.test(all)) out.push("junk");
    const open = (all.match(/[（(]/g) || []).length, shut = (all.match(/[）)]/g) || []).length;
    if (open !== shut) out.push("brackets");
    return out;
  }
  // Latin letters where the other sources have the real script: a romanised copy
  const cjkShare = (c) => { const x = [...norm(c.lines.map((l) => l.text).join(""))]; return x.length ? x.filter((ch) => isCJK(ch)).length / x.length : 0; };
  const plainEnglish = (c) => { const w = c.lines.map((l) => l.text).join(" ").toLowerCase().match(/[a-z']+/g) || []; return w.length > 0 && w.filter((x) => /^(the|you|and|my|me|i'm|to|it|of|your|don't|is|in|that|for|we|all|with|this|be|on)$/.test(x)).length / w.length > 0.12; };
  function usable(c, dur, t) {
    if (c.instrumental) return true;
    tidy(c);
    const cut = takeCredits(dropHeading(c.lines, t));
    c.credits = cut.credits;
    c.lines = cut.lines;
    const real = c.lines.filter((l) => l.text.trim() && !/^[♪♫\s.…]+$/.test(l.text));
    if (real.length < 2) return false;
    if (c.synced) {
      if (c.lines.some((l) => !Number.isFinite(l.t))) return false;
      const last = c.lines[c.lines.length - 1].t;
      if (dur && last > dur + 8000) return false;
    }
    return true;
  }

  /* ================= state ================= */
  let open = false, page = "lyrics", items = [], synced = false, active = -2, token = 0, userScrollAt = -1e6;
  let goal = 0, at = 0, arriving = 0; // where the lyrics should be, where they are, and whether these ones are new
  const glides = new Map(); // lines on their way: how far they still have to go
  let songOff = 0, alignFor = null, snap = true; // snap: go straight to the line being sung, without scrolling there
  let offset = Number(ls.get("agl:offset")) || 0, curUri = "", curId = "", lastSec = -1, lastRatio = -1, lastFollow = 0;
  const LEAD = 80; // lines start fading in a hair early, so the fade lands on the beat
  const cache = new Map(); // uri -> { list, done, started, job, pri }

  /* ================= rendering ================= */
  const isGapText = (s) => !s.trim() || /^[♪♫\s.…]+$/.test(s);
  function resetLines() {
    el.lyr.querySelector(".agl-lines.ghost")?.remove();
    if (open && page === "lyrics" && !still.matches && el.lines.firstElementChild && !el.lines.querySelector(".agl-shimmer")) { // the old lyrics leave
      const g = el.lines.cloneNode(false);
      g.classList.add("ghost");
      g.append(...el.lines.childNodes);
      el.lyr.appendChild(g);
      const a = g.animate([{ opacity: 1 }, { opacity: 0, translate: "0 -14px" }], { duration: 220, easing: "ease-out", fill: "forwards" });
      a.onfinish = a.oncancel = () => g.remove();
    }
    el.lines.textContent = ""; el.lines.classList.remove("synced", "hand", "drift"); el.lines.style.transform = "translateY(0)";
    at = goal = 0; glides.clear(); items = []; active = -2; snap = true; arriving = 1;
  }
  function message(a, b) {
    resetLines();
    const m = document.createElement("div");
    m.className = "agl-msg";
    m.textContent = a;
    const s = document.createElement("small");
    s.textContent = b;
    m.appendChild(s);
    el.lines.appendChild(m);
  }
  function loading() {
    resetLines();
    for (const w of [70, 55, 80, 45, 65]) { const d = document.createElement("div"); d.className = "agl-shimmer"; d.style.width = w + "%"; el.lines.appendChild(d); }
  }
  let built = null, buildTok = 0;
  let lyrHook = null; // told when a song's lyrics are ready
  /* ---- line breaking: whole phrases first, then whole words, never mid-word ---- */
  const segCache = {};
  const segmenter = (lang) => {
    if (!(lang in segCache)) { try { segCache[lang] = new Intl.Segmenter(lang || undefined, { granularity: "word" }); } catch { segCache[lang] = null; } }
    return segCache[lang];
  };
  const OPEN = /^[(\[{（【「『“‘《〈〔]+$/;
  const JA_PRE = /^(あの|この|その|どの|あんな|こんな|そんな|どんな)$/;
  // The browser's word splitter cuts Japanese endings (抱|き|しめ|たい) and Cantonese words (點|解) apart, so its cuts are only suggestions:
  // these two decide which of them fall between whole words. b: the piece before the cut, a: the piece after it, last: nothing follows a, n: characters since the last break.
  // second halves of verbs like 溢れ出す, 走り続ける, 降り始める
  const JA_VERB2 = /^[出続始終合込切抜返直過去付上下回立尽果掛取入残]/u;
  function cutJa(b, a) {
    if (JA_PRE.test(b) || /^[おご]$/u.test(b)) return false; // あの日, お母さん
    if (/[っッ]$/u.test(b)) return false; // 真っ白
    if (/^[ぁ-んー]+$/u.test(a)) return JA_PRE.test(a) || (/[をはがへ]$/u.test(b) && [...a].length > 1 && !/^(から|まで|ない|なく|ある|さえ|ね|よ)/.test(a)) || ([...a].length > 3 && !/^(しま|いる|いた|くれ|くだ|なか|られ|させ|ませ|まし|でし|だっ|だろ|ながら|じゃ|ちゃ|けれ|ばか|だけ|から|より)/.test(a)); // endings and particles stay with their word
    if (JA_VERB2.test(a) && /[いきぎしちじびみりえけげせてれめべね]$/u.test(b) && !/^(て|で|に|へ|ね|え)$/u.test(b) && !/[てでにへ]$/u.test(b)) return false;
    return !(/^\p{Script=Han}$/u.test(b) && /^\p{Script=Han}/u.test(a)); // one lone character is half a word
  }
  const ZH_HEAD = /^[不沒没無无未唔冇很好太最更這这那呢嗰每再在喺我你妳您他她它佢為为把將将被讓让給给對对向從从和與与跟同到有是係点點而仲還还就都也又已曾要想會会能可一兩两幾几半第]$/u; // leans on what follows
  const ZH_TAIL = /^[的地得嘅了著着過过咗緊紧住到哋們们嘢啦喇呀啊嗎吗呢吧咩㗎架囉嘛喎個个條条次遍天年人心裡裏里中上下前後后面邊边度樣样嚟來来去起出入開开完好見见]/u; // leans on what came before
  function cutZh(b, a, last, n) {
    const one = (x) => [...x].length === 1, who = /^[我你妳您他她它佢]$/u;
    if (one(a) && (last || ZH_TAIL.test(a))) return false; // and never one character alone on the last row
    if (n < 2 || /([另每這这那嗰]|另一)$/u.test(b)) return false;
    if (one(b) && n > 1 && ((who.test(b) && !one(a)) || /^[的地嘅]$/u.test(b) || ((who.test(a) || /^[不沒没無无唔冇]/u.test(a)) && !ZH_HEAD.test(b)))) return true;
    if (one(b) && (ZH_HEAD.test(b) || one(a))) return false;
    return !(one(a) && /[一兩两幾几呢]$/u.test(b));
  }
  // character offsets inside a phrase where a line may break
  function breakPoints(str, lang) {
    const sg = segmenter(lang);
    if (!sg) return null;
    const segs = [...sg.segment(str)], set = new Set();
    let cut = 0;
    for (let i = 1; i < segs.length; i++) {
      const sgm = segs[i], prev = segs[i - 1].segment;
      if (!sgm.isWordLike && !OPEN.test(sgm.segment)) continue; // punctuation stays with the word before it
      if (/^\u00a0+$/.test(prev)) continue; // "- Live" and "/ ..." stay in one piece
      if (OPEN.test(prev)) continue; // an opening bracket stays with the word after it
      if (lang === "ja" ? !cutJa(prev, sgm.segment) : lang === "zh" && !cutZh(prev, sgm.segment, !segs.slice(i + 1).some((x) => x.isWordLike), sgm.index - cut)) continue;
      set.add((cut = sgm.index));
    }
    return set;
  }
  // a line without word timing, as tokens: words and the spaces between them
  function plainTokens(text) {
    const out = [];
    for (const part of String(text).split(/([^\S\u00a0]+|[\p{Script=Han}々]+\u2983[^\u2984]+\u2984)/u)) {
      if (!part) continue;
      const rd = /^(.+)\u2983(.+)\u2984$/.exec(part);
      if (rd) { out.push({ text: rd[1], ruby: rd[2] }); continue; }
      if (/^\s+$/.test(part)) { if (out.length) out[out.length - 1].space = true; continue; }
      for (const ch of Array.from(part)) out.push({ text: ch });
    }
    return out;
  }
  // Some services time a whole phrase as one "word", which could then only break anywhere. Cut it into real words, each with its share of the time.
  function wholeWords(ws, lang) {
    if (!ws?.length || !/^(zh|ja)$/.test(lang)) return ws;
    const out = [];
    for (let i = 0; i < ws.length; ) {
      let j = i;
      while (j < ws.length - 1 && !ws[j].space && !/\s$/.test(ws[j].text)) j++; // up to the next space
      const run = ws.slice(i, j + 1), br = breakPoints(run.map((w) => w.text).join(""), lang) || new Set();
      let off = 0;
      for (const w of run) {
        const n = w.text.length, at = [0, ...[...br].map((b) => b - off).filter((b) => b > 0 && b < n).sort((a, b) => a - b), n];
        if (at.length === 2) out.push(w);
        else for (let k = 1; k < at.length; k++) out.push({ ...w, text: w.text.slice(at[k - 1], at[k]), t: w.t + (w.d * at[k - 1]) / n, d: (w.d * (at[k] - at[k - 1])) / n, space: k === at.length - 1 ? w.space : false });
        off += n;
      }
      i = j + 1;
    }
    return out;
  }
  // tokens -> <span.ph>(phrase) <span.wd>(word) [<span.w> for timed words | text]
  function layoutLine(host, toks, lang) {
    const phrases = [[]];
    for (const t of toks) {
      if (/^\s+$/.test(t.text) && !t.w) { if (phrases[phrases.length - 1].length) phrases.push([]); continue; }
      phrases[phrases.length - 1].push(t);
      if (t.space || /\s$/.test(t.text)) phrases.push([]);
    }
    const list = phrases.filter((p) => p.length);
    list.forEach((p, pi) => {
      const ph = document.createElement("span");
      ph.className = "ph";
      const br = breakPoints(p.map((t) => t.text).join(""), lang);
      let off = 0, wd = null;
      for (const t of p) {
        if (!wd || !br || br.has(off)) { wd = document.createElement("span"); wd.className = "wd"; ph.appendChild(wd); }
        if (t.w) {
          const sp = document.createElement("span");
          sp.className = t.w.d >= 1000 && t.w.text.length <= 12 ? "w long" : "w"; // held notes glow
          sp.textContent = t.text.replace(/\s+$/, "");
          wd.appendChild(sp);
          t.w.s = sp;
        } else if (t.ruby) {
          const r = document.createElement("ruby"), rt = document.createElement("rt");
          rt.textContent = t.ruby;
          r.append(t.text, rt);
          wd.appendChild(r);
        } else wd.appendChild(document.createTextNode(t.text));
        off += t.text.length;
      }
      host.appendChild(ph);
      if (pi < list.length - 1) host.appendChild(document.createTextNode(" "));
    });
    // timed words that were only spaces still need an element for the timing loop
    for (const t of toks) if (t.w && !t.w.s) { const sp = document.createElement("span"); sp.className = "w"; t.w.s = sp; }
  }

  // titles and names, with the same care as the lyrics: "また会えるから / 다시 만날거니까" never splits から
  function setWords(host, text, sl) {
    host.textContent = "";
    if (!text) return;
    setLang(host, text, sl);
    const t = String(text).replace(/\s+([\/／|｜])\s+/g, "\u00a0$1 ").replace(/\s+([-–—])\s+/g, " $1\u00a0");
    layoutLine(host, plainTokens(t), (host.lang || sl || "").split("-")[0]);
  }

  /* ---------- names that open the page of an artist, album or playlist ---------- */
  const canGo = (uri) => (S.openPage ? /^ytm[bcl]:./ : /^spotify:(artist|album|playlist|show|collection|user:[^:]+:(playlist|collection))\b/).test(uri || "");
  // one link per artist when each has a page, otherwise the line as it is
  const artistsOf = (t) => (t.artists?.length > 1 && t.artists.every((a) => a.name) ? t.artists : [{ name: t.artist, uri: t.artists?.[0]?.uri || t.artistUri }]);
  const albumOf = (t) => ({ name: t.album, uri: t.albumPage || t.albumUri });
  function setLinks(host, parts, sl) {
    const text = parts.map((p) => p.name).join(", ");
    if (!parts.some((p) => canGo(p.uri))) return setWords(host, text, sl);
    host.textContent = "";
    setLang(host, text, sl);
    parts.forEach((p, i) => {
      if (i) host.append(", ");
      const n = document.createElement(canGo(p.uri) ? "a" : "span");
      if (canGo(p.uri)) { n.className = "agl-go"; n.dataset.go = p.uri; n.tabIndex = 0; n.setAttribute("role", "link"); }
      setWords(n, p.name, sl);
      host.appendChild(n);
    });
  }
  // the page opens behind the lyrics, so they have to go
  function openPage(uri) {
    if (!canGo(uri)) return;
    if (document.fullscreenElement === root) document.exitFullscreen().catch(() => {});
    if (open) setOpen(false);
    if (S.openPage) S.openPage(uri); else go(uri);
  }
  const goLink = (e) => {
    const n = e.target.closest?.(".agl-go[data-go]");
    if (!n || (e.type === "keydown" && e.key !== "Enter")) return;
    e.preventDefault(); e.stopPropagation();
    openPage(n.dataset.go);
  };
  document.addEventListener("click", goLink, true);
  document.addEventListener("keydown", goLink, true);

  /* ---------- duets: who sings which line ---------- */
  // Chinese and Japanese lyric sites mark duets with "男：", "女：", "合：" or the singer's name.
  // First voice sings from the left, second from the right, together in the centre.
  const DUET_TAG = /^\s*(?:[（(【\[]\s*([^）)】\]]{1,14}?)\s*[）)】\]]\s*[:：]?|([^\s:：（(【\[]{1,14}?)\s*[:：])\s*/;
  const D_BOTH = /^(合|合唱|男女|男女合|齊|一齊|齐|一齐|全|全員|全员|all|both|together|tutti|みんな|全体)$/i;
  const D_M = /^(男|男声|男聲|男生|m|male)$/i, D_F = /^(女|女声|女聲|女生|f|female)$/i;
  const D_SECTION = /^(chorus|verse|bridge|intro|outro|hook|rap|pre-?chorus|refrain|副歌|主歌|間奏|间奏|前奏|尾奏|repeat|x\d+|\*+|\d+)$/i;
  function duetTags(lines) {
    const people = [];
    for (const a of S.Player.data?.item?.artists || []) if (a?.name) people.push(a.name.toLowerCase(), a.name.toLowerCase().split(/\s+/)[0]);
    try { for (const v of Object.values(credData?.nat || {})) if (v) people.push(String(v).toLowerCase()); } catch {} // not there in the YouTube Music build
    const raw = lines.map((l) => {
      const m = String(l.text || "").match(DUET_TAG);
      if (!m) return null;
      const tag = (m[1] || m[2] || "").trim(), k = tag.toLowerCase();
      if (!tag || D_SECTION.test(k)) return null;
      const known = D_BOTH.test(k) || D_M.test(k) || D_F.test(k) || people.some((p) => p && (p === k || p.includes(k) || k.includes(p)));
      // "（越接觸你）" is a second voice, not a name: an unknown name in brackets is short and has a line after it
      if (!known && m[1] && !/[:：]\s*$/.test(m[0]) && (tag.length > 3 || m[0].length >= l.text.length)) return null;
      const v = D_BOTH.test(k) ? "both" : D_M.test(k) ? "m" : D_F.test(k) ? "f"
        : people.some((p) => p && (p === k || p.includes(k) || k.includes(p))) ? "p:" + k : /[&＆+＋\/、]/.test(k) ? "both" : "?:" + k;
      return { v, cut: m[0].length };
    });
    const tagged = raw.filter(Boolean);
    const count = {};
    for (const x of tagged) count[x.v] = (count[x.v] || 0) + 1;
    // unknown names count only when they come back again and again
    for (const x of raw) if (x && x.v.startsWith("?:") && count[x.v] < 2) { x.v = null; }
    const order = [];
    for (const x of raw) if (x?.v && x.v !== "both" && !order.includes(x.v)) order.push(x.v);
    // marked "合：" at the start and nothing else: they sing the whole song together
    const firstSung = raw.findIndex((x, i) => x || bare(lines[i].text));
    if (!order.length && isDuo() && raw[firstSung]?.v === "both" && raw.every((x) => !x || x.v === "both" || !x.v))
      return { voice: raw.map(() => "both"), cut: raw.map((x) => (x?.v ? x.cut : 0)) };
    if (order.length < 2 || order.length > 3 || tagged.length < 3) return null;
    const voice = [], cut = [];
    let cur = null;
    raw.forEach((x) => {
      if (x?.v) cur = x.v === "both" ? "both" : order.indexOf(x.v) === 0 ? "v1" : order.indexOf(x.v) === 1 ? "v2" : "both";
      voice.push(cur || "v1");
      cut.push(x?.v ? x.cut : 0);
    });
    return { voice, cut };
  }
  // sung by two or more people, as far as the song's own details say
  function isDuo() {
    const it = S.Player.data?.item, t = info();
    return (it?.artists || []).length > 1 || /,|、|&|＆|\b(feat|ft|with)\b|合唱|對唱|对唱/i.test((t?.artist || "") + " " + (t?.title || ""));
  }
  // Two voices at once are written as one line: "停留漆黑中等變酸(沒法一起)", with the bracketed part on a line of its own,
  // or with the bracket running over several lines. Take them apart, so each voice gets a side and both light up together.
  // Works for every song: a group counts as one artist, but its members still sing over each other.
  const READING = /([\p{Script=Han}々]+)[（(]([\u3041-\u3096\u30a1-\u30faー]{1,10})[）)]/gu; // 未来(きょう): how to read it, not a second voice
  const isReading = (kanji, kana) => kana.length <= kanji.length * 4 && !/^(.{1,2})\1+ー?$/.test(kana);
  const VOCABLE = /^(?:(?:o+h*|a+h*|u+h*|e+h|h[ae]y+|ye+a*h*|yea|la|na|da|do+|ba|mm+|hm+|wo+a*h*|whoa|ha|huh|uh|ay+e*|no|baby|yo)[\s,.!~'’-]*)+$/i;
  const callOut = (x) => VOCABLE.test(x) || (isCJK(x) && new Set(norm(x)).size <= 2); // "ooh ooh", "ラララ"
  function splitVoices(src, timed, pair) {
    const out = [], texts = src.map((l) => String(l.text || "").replace(READING, (m, a, b) => (isReading(a, b) ? `${a}\u2983${b}\u2984` : m)));
    // word by word, the reading would need its own timing: leave it out
    const unread = (ws) => {
      const whole = (ws || []).map((w) => w.text).join(""), gone = new Set();
      for (const m of whole.matchAll(READING)) if (isReading(m[1], m[2])) for (let i = m.index + m[1].length; i < m.index + m[0].length; i++) gone.add(i);
      if (!gone.size) return ws;
      let at = 0;
      return ws.map((w) => { const t = [...Array(w.text.length).keys()].filter((i) => !gone.has(at + i)).map((i) => w.text[i]).join(""); at += w.text.length; return { ...w, text: t }; }).filter((w) => w.text);
    };
    let depth = 0;
    const take = (str) => { // [text outside brackets, text inside]
      const r = ["", ""];
      for (const ch of str) {
        if (/[（(]/.test(ch)) { depth++; if (r[0] && !/\s$/.test(r[0])) r[0] += " "; if (r[1] && !/\s$/.test(r[1])) r[1] += " "; }
        else if (/[）)]/.test(ch)) depth = Math.max(0, depth - 1);
        else r[depth ? 1 : 0] += ch;
      }
      return r.map((x) => x.replace(/\s+/g, " ").trim());
    };
    // is the bracket that is still open really closed within the next few lines?
    const closes = (i) => { for (let k = i; k < Math.min(texts.length, i + 6); k++) { const c = texts[k].search(/[）)]/), o = texts[k].search(/[（(]/); if (c >= 0) return o < 0 || c < o; if (o >= 0) return false; } return false; };
    src.forEach((l, li) => {
      const s = texts[li], row = { ...l, li, text: s };
      if (l.words?.length) row.words = unread(l.words);
      if (depth && !closes(li)) depth = 0; // never closed
      if (!depth && !/[（()）]/.test(s)) { out.push(row); return; }
      const d0 = depth;
      let [main, alt] = take(s);
      const spans = d0 > 0 || (depth > 0 && closes(li + 1)); // part of a bracket that runs over several lines
      if (depth && !closes(li + 1)) depth = 0;
      const d1 = depth;
      alt = alt.replace(/^(男|女|合)\s*[:：]\s*/, "");
      if (!norm(alt)) { row.text = main || s; row.words = row.words && main !== s ? row.words.map((w) => ({ ...w, text: w.text.replace(/[（()）]/g, "") })).filter((w) => w.text) : row.words; out.push(row); return; }
      let mw = null, aw = null;
      if (l.words?.length) {
        mw = []; aw = []; depth = d0;
        for (const w of row.words) {
          const [a, b] = take(w.text);
          if (a) mw.push({ ...w, text: a });
          if (b) aw.push({ ...w, text: b });
        }
        depth = d1;
      }
      const voice = { t: aw?.[0]?.t ?? l.t, text: alt, words: aw?.length ? aw : null };
      const prev = out.findLast((r) => !isGapText(r.text)); // past the blank left by a singer's name
      if (!norm(main)) { // a line of its own: it answers, or overlaps, the line before it
        voice.li = li;
        const joins = timed && prev?.t != null && !prev.only && l.t - prev.t < (d0 ? 10500 : 8000) && (prev.alts || []).length < (spans ? 3 : 2);
        if (joins && (pair || (d0 && prev.alts))) (prev.alts ||= []).push(voice);
        else if (pair || spans) out.push({ ...row, text: alt, words: voice.words, only: true });
        else out.push({ ...row, text: alt, words: voice.words, soft: true }); // one singer's own backing vocal
        return;
      }
      // a repeat of the line itself, or a short call such as (Yeah), is an echo and not a second part
      const k = norm(alt), cjk = isCJK(alt), size = k.length / Math.max(1, norm(main).length);
      const echo = !spans && (norm(main).includes(k) || callOut(alt) || (cjk ? k.length <= 2 : alt.split(/\s+/).length <= 2) || (!pair && size < 0.4));
      row.text = main;
      row.words = mw?.length ? mw : null;
      if (echo) row.echo = voice; else row.alts = [voice];
      out.push(row);
    });
    // a name on its own line ("A：") leaves a blank behind: keep only the blanks that are real pauses
    return timed ? out.filter((r, i) => !isGapText(r.text) || !out[i + 1] || out[i + 1].t - r.t > 2500) : out;
  }
  // The lines as shown: taken apart for a duet, with the second voice borrowed from another source if this one leaves it out
  function rowsFor(c, uri) {
    const pair = isDuo() || !!marksSource(c, uri); // an album may name one singer where a source marks two
    if (ls.get("agl:plain:" + uri)) return c.lines.map((l, li) => ({ ...l, li })); // you said the split looked wrong here
    // "Eason：" on a line of its own says who sings next. Once a name like that comes back, none of them are sung words
    const names = c.lines.map((l) => String(l.text || "").trim()).filter((x) => D_ALONE.test(x)), signs = new Set(names.some((x, i) => names.indexOf(x) !== i) ? names.filter((x) => x.length < 14) : []);
    const rows = splitVoices(c.lines.map((l) => (signs.has(String(l.text || "").trim()) ? { ...l, text: "", words: null } : l)), !!c.synced, pair);
    if (!c.synced) return rows;
    const near = (r, t) => Math.abs(r.t - t) < 10000;
    let donor = null, most = pair ? 1 : 3; // a group credited as one artist: only when a source clearly writes out two parts
    for (const o of cache.get(uri)?.list || []) {
      if (o === c || !o.synced || o._lonely) continue;
      const parts = splitVoices(o.lines, true, pair).filter((r) => r.alts);
      if (parts.length > most) { most = parts.length; donor = { o, parts }; }
    }
    if (!donor || rows.filter((r) => r.alts).length >= most) return rows;
    const g = gap(c, donor.o) || 0;
    for (const part of donor.parts) for (const a of part.alts) {
      const k = norm(a.text), main = norm(part.text), at = a.t - g;
      if (rows.some((r) => near(r, at) && r.alts?.some((x) => norm(x.text).includes(k) || k.includes(norm(x.text))))) continue; // has it already
      // written here as an ordinary line: move it beside the line it is sung over
      const i = rows.findIndex((r, n) => n > 0 && !r.alts && near(r, at) && norm(r.text) === k);
      const prev = rows[i - 1];
      if (i > 0 && k !== main && !isGapText(prev.text) && rows[i].t - prev.t < 8000 && (prev.alts || []).length < 2) {
        const [r] = rows.splice(i, 1);
        (prev.alts ||= []).push({ t: r.t, text: r.text, words: r.words?.length ? r.words : null, li: r.li });
        continue;
      }
      if (i >= 0) continue;
      // missing here: put it beside the line it belongs to. Sources split lines differently, so look for the end of that line
      let hit = null;
      for (const r of rows) {
        const x = norm(r.text);
        if (x.length > 1 && near(r, part.t - g) && (main.endsWith(x) || x.endsWith(main))) hit = r;
      }
      if (hit && (hit.alts || []).length < 2) (hit.alts ||= []).push({ t: a.t === part.t ? hit.t : Math.max(hit.t, at), text: a.text, words: null });
    }
    return rows;
  }
  const altCount = (rows) => rows.filter((r) => r.alts).length;
  function stripTags(c, tg) {
    c.lines.forEach((l, i) => {
      let n = tg.cut[i];
      if (!n) return;
      l.text = l.text.slice(n);
      if (l.words) {
        while (n > 0 && l.words.length) {
          const w = l.words[0];
          if (w.text.length <= n) { n -= w.text.length; l.words.shift(); }
          else { w.text = w.text.slice(n); n = 0; }
        }
        if (l.words[0]) l.words[0].text = l.words[0].text.replace(/^\s+/, "");
      }
    });
  }
  // Who sings these words around this moment, going by a source with the singers marked
  function saidBy(o, tg, k, t) {
    if (k.length < 2) return null;
    const pool = (o._said ||= o.lines.map((x, i) => ({ t: x.t, k: norm(String(x.text).slice(tg.cut[i] || 0)), v: tg.voice[i] })).filter((x) => x.k.length > 1));
    const votes = {};
    for (const x of pool) {
      const d = t == null || x.t == null ? 0 : Math.abs(x.t - t);
      if (d > 9000) continue;
      const same = x.k === k || (k.includes(x.k) ? x.k.length > 2 || k.length < 6 : x.k.includes(k) && k.length > 2);
      if (same) votes[x.v] = (votes[x.v] || 0) + Math.min(x.k.length, k.length) / (1 + d / 4000);
    }
    const best = Object.entries(votes).sort((a, b) => b[1] - a[1]);
    return best.length ? best[0][0] : null;
  }
  // the source whose singer marks apply to the lyrics shown
  function marksSource(c, uri) {
    for (const o of cache.get(uri)?.list || []) {
      if (!o.synced) continue;
      const tg = o._duetOwn ? { voice: o._duetOwn, cut: o.lines.map(() => 0) } : o._duetTags !== undefined ? o._duetTags : (o._duetTags = duetTags(o.lines));
      if (tg) return { o, tg, g: o === c ? 0 : gap(c, o) || 0 };
    }
    return null;
  }
  function duetFor(c, uri) {
    if (c._duetOwn === undefined) {
      const tg = duetTags(c.lines);
      c._duetOwn = tg ? tg.voice : null;
      if (tg) stripTags(c, tg);
    }
    if (c._duetOwn) return c._duetOwn;
    // the shown lyrics have no marks: borrow them from another source for this song, matched by time
    const tagsOf = (o) => o._duetOwn ? { voice: o._duetOwn, cut: o.lines.map(() => 0) } : o._duetTags !== undefined ? o._duetTags : (o._duetTags = duetTags(o.lines));
    const others = (cache.get(uri)?.list || []).filter((o) => o !== c && o.lines.length >= 4);
    for (const o of c.synced ? others : []) {
      if (!o.synced) continue;
      const tg = tagsOf(o);
      if (!tg) continue;
      const g = gap(c, o) || 0;
      let hit = 0;
      const voice = c.lines.map((l) => {
        // the same words nearby: two singers overlap, so the clock alone picks the wrong one
        const said = saidBy(o, tg, bare(l.text) || norm(l.text), l.t + g);
        if (said) { hit++; return said; }
        let bi = -1, bd = 2500;
        o.lines.forEach((x, i) => { const d = Math.abs(x.t - l.t - g); if (d < bd) { bd = d; bi = i; } });
        if (bi >= 0) hit++;
        return bi >= 0 ? tg.voice[bi] : null;
      });
      if (hit >= c.lines.length * 0.6) {
        for (let i = 0; i < voice.length; i++) if (!voice[i]) voice[i] = voice[i - 1] || "v1";
        return voice;
      }
    }
    // no luck: match on the words instead, which also works for another recording with other timing
    const donors = others.map((o) => [o.lines, tagsOf(o)]);
    const parts = partsFor.get(uri);
    if (parts) donors.push([parts, duetTags(parts)]);
    for (const [lines, tg] of donors) {
      const voice = tg && voicesByWords(c.lines, lines, tg);
      if (voice) return voice;
    }
    return null;
  }
  const bare = (x) => norm(String(x || "").replace(/[（(][^）)]*[）)]/g, "")); // without echoes such as (我看到你)
  function voicesByWords(to, from, tg) {
    const src = from.map((l, i) => ({ k: bare(String(l.text).slice(tg.cut[i])), v: tg.voice[i] })).filter((x) => x.k);
    const pairs = (k) => new Set([...k].slice(1).map((ch, i) => [...k][i] + ch));
    for (const x of src) x.p = pairs(x.k);
    let at = -1, hit = 0, want = 0;
    const idx = to.map((l) => {
      const k = bare(l.text);
      if (!k) return null;
      want++;
      const p = pairs(k);
      let bi = -1, best = 0.6;
      for (let n = 1; n <= src.length; n++) { // start after the last match, so repeats follow the song
        if (n === 4 && bi >= 0) break; // a good match right where the song should be beats a perfect one elsewhere
        const i = (at + n) % src.length, x = src[i];
        let same = 0;
        for (const q of p) if (x.p.has(q)) same++;
        // sources split lines differently: a whole shorter line inside a longer one counts
        const score = x.k === k ? 1 : Math.min(p.size, x.p.size) < 2 ? 0 : same / Math.min(p.size, x.p.size);
        if (score > best) { best = score; bi = i; if (score === 1) break; }
      }
      if (bi < 0) return null;
      at = bi; hit++;
      return bi;
    });
    // a line sung with other words can match an earlier verse: if its neighbours sit side by side, so does it
    for (let i = 1; i < idx.length - 1; i++) {
      const a = idx[i - 1], b = idx[i + 1];
      if (a != null && b != null && b > a + 1 && b <= a + 3 && !(idx[i] > a && idx[i] < b)) idx[i] = a + 1;
    }
    const voice = idx.map((i) => i == null ? null : src[i].v);
    if (want < 4 || hit < want * 0.6) return null;
    for (let i = 0; i < voice.length; i++) if (!voice[i]) voice[i] = voice[i - 1] || voice.find(Boolean);
    return new Set(voice).size > 1 || voice[0] === "both" ? voice : null;
  }

  /* ---------- your own marks: who sings which line, remembered per song ---------- */
  // Saved by the words and their time, not by line number, so they still fit if the lyrics come from another source.
  let marking = false, lastMark = null;
  const marksOf = (uri) => { try { return JSON.parse(ls.get("agl:voices:" + uri) || "[]"); } catch { return []; } };
  function markFor(marks, it) {
    const k = norm(it.text || "");
    if (!k || !marks.length) return null;
    const far = (m) => (m.t == null || it.t == null ? 0 : Math.abs(m.t - it.t));
    const exact = marks.find((m) => m.t != null && it.t != null && Math.abs(m.t - it.t) < 250);
    if (exact) return exact.v;
    const best = (l) => l.sort((a, b) => far(a) - far(b))[0];
    const same = marks.filter((m) => m.k === k);
    if (same.length) return best(same).v; // a repeat follows the marked line, unless it has a mark of its own
    return best(marks.filter((m) => k.length > 2 && m.k.length > 2 && far(m) < 6000 && (m.k.includes(k) || k.includes(m.k))))?.v || null;
  }
  function showVoice(it, v) {
    it.vo = v;
    it.el.classList.toggle("v2", v === "v2");
    it.el.classList.toggle("both", v === "both" && !it.alts);
  }
  function setMarking(on) {
    marking = !!on && !!built?.c;
    lastMark = null;
    root.classList.toggle("marking", marking);
    el.voicew.classList.toggle("on", marking);
    el.voiceb.textContent = marking ? "Done" : "Voices";
    el.unmark.hidden = !marking || !marksOf(curUri).length;
  }
  function markLine(it, range) {
    const sung = items.filter((x) => x.li != null && x.text);
    const turn = it.alts ? { v1: "v2", v2: "v1", both: "v2" } : { v1: "v2", v2: "both", both: "v1" };
    const from = range && lastMark ? sung.indexOf(lastMark.it) : -1, to = sung.indexOf(it);
    const v = from >= 0 ? lastMark.v : turn[it.vo || "v1"];
    const hit = from >= 0 ? sung.slice(Math.min(from, to), Math.max(from, to) + 1) : [it];
    let marks = marksOf(curUri);
    for (const x of hit) {
      const k = norm(x.text);
      marks = marks.filter((m) => !(m.k === k && (m.t == null || x.t == null || Math.abs(m.t - x.t) < 1500)));
      marks.push({ t: x.t == null ? null : Math.round(x.t), k, v });
    }
    const txt = JSON.stringify(marks);
    ls.set("agl:voices:" + curUri, txt);
    if (ls.get("agl:voices:" + curUri) !== txt) toast("Couldn't save that: the app's storage is full", 4000);
    lastMark = { it, v };
    for (const x of sung) { const m = markFor(marks, x); if (m) showVoice(x, m); }
    el.unmark.hidden = false;
    userScrollAt = performance.now(); // hold still while you're clicking
  }
  function clearMarks() {
    ls.del("agl:voices:" + curUri);
    if (built?.c) build(built.c, built.dur);
    setMarking(true);
    toast("Your marks for this song are gone");
  }

  function build(c, dur) {
    Beat.stir();
    built = c ? { c, dur, uri: curUri } : null;
    el.voicew.hidden = !c || !!c.instrumental || !(isDuo() || marksSource(c, curUri));
    setTimeout(() => checkSoon(), 0);
    setMarking(marking); // the lines are new, so start a fresh range
    try { lyrHook?.(); } catch {}
    const tok = ++buildTok;
    resetLines();
    if (!c) return message("No lyrics for this one", "Just enjoy the music.");
    if (c.instrumental) return message("Instrumental", "Nothing to sing along to.");
    synced = c.synced;
    el.lines.classList.toggle("synced", !!synced);
    const duet = duetFor(c, curUri);
    built.duet = !!duet;
    const src = rowsFor(c, curUri);
    built.alts = altCount(src);
    if (built.alts && el.voicew.hidden) el.voicew.hidden = false; // a group with two parts at once
    const sl = songLang(src.map((l) => l.text).join("\n"));
    if (synced && src[0].t > 4500) items.push({ gap: true, t: 0, end: src[0].t });
    src.forEach((l, i) => {
      const end = src[i + 1]?.t ?? dur;
      if (synced && isGapText(l.text)) { if (end - l.t > 2500) items.push({ gap: true, t: l.t, end }); return; }
      if (!synced && !l.text.trim()) { items.push({ blank: true }); return; }
      items.push({ t: l.t, end, text: l.text, words: l.words, bg: l.bg, agent: l.agent, li: l.li, alts: l.alts, echo: l.echo, only: l.only, soft: l.soft });
      // word-timed lyrics know when singing stops: show the dots during long breaks
      const lw = [l, ...(l.alts || [])].every((x) => x.words?.length) ? [l, ...(l.alts || [])].map((x) => x.words[x.words.length - 1]).sort((a, b) => b.t + b.d - a.t - a.d)[0] : null;
      if (synced && lw && end - (lw.t + lw.d) > 4500) items.push({ gap: true, t: lw.t + lw.d + 400, end });
    });
    // duets: the second voice sings from the right and both together from the centre, like Apple Music
    const voices = [...new Set(src.map((l) => l.agent).filter((a) => a && a !== "v1000"))];
    const voiceOf = (it) => it.only ? (duet?.[it.li] === "v2" ? "v1" : "v2") : duet ? duet[it.li] : voices.length > 1 ? (it.agent === "v1000" ? "both" : it.agent === voices[1] ? "v2" : "v1") : "v1";
    // Two voices at once: each one's side follows who sings it, so a singer never changes sides halfway through a song
    const ms = duet && synced ? marksSource(c, curUri) : null;
    if (ms) for (const it of items) {
      if (!it.text || (!it.alts && !it.only)) continue;
      const main = saidBy(ms.o, ms.tg, norm(it.text), it.t + ms.g);
      if (!it.alts) { if (main && main !== "both") it.side = main; continue; }
      const second = saidBy(ms.o, ms.tg, norm(it.alts[0].text), it.alts[0].t + ms.g);
      const flip = { v1: "v2", v2: "v1" };
      it.side = main && main !== "both" ? main : flip[second] || (main === "both" && second ? flip[second] : null);
      if (main && main === second && flip[second]) it.side = main;
    }
    const marks = marksOf(curUri);
    // marks are stored in Simplified characters: if the converter isn't there yet, draw again once it is
    if (marks.length && !toS) converters().then(() => { if (toS && tok === buildTok) build(c, dur); }).catch(() => {});
    const frag = document.createDocumentFragment();
    for (const it of items) {
      const d = document.createElement("div");
      if (it.gap) { d.className = "agl-gap"; d.innerHTML = "<i></i><i></i><i></i>"; it.dots = [...d.children]; it.lit = -1; }
      else if (it.blank) { d.className = "agl-line free"; d.style.height = ".5em"; }
      else {
        const vo = (it.vo = (marks.length && markFor(marks, it)) || it.side || voiceOf(it));
        const alts = it.alts;
        d.className = "agl-line" + (synced ? "" : " free") + (vo === "v2" ? " v2" : vo === "both" && !alts ? " both" : "") + (alts ? " duo" : "") + (it.soft ? " soft" : "");
        const host = alts ? d.appendChild(Object.assign(document.createElement("span"), { className: "va" })) : d;
        setLang(d, it.text, sl);
        const lang = (d.lang || sl || "").split("-")[0];
        it.words = wholeWords(it.words, lang);
        for (const a of [...(alts || []), ...(it.echo ? [it.echo] : [])]) if (a.words) a.words = wholeWords(a.words, lang);
        if (!it.words?.length) {
          // no real word timing: light the whole line at once rather than guess where each word falls
          it.words = null;
          layoutLine(host, plainTokens(it.text), lang);
        } else { it.raw = it.words; it.words = it.words.map((w) => ({ ...w, on: false })); }
        const addWords = (ws, host) => layoutLine(host, ws.map((w) => ({ text: w.text, space: w.space, w })), lang);
        addWords(it.words || [], host);
        for (const a of [...(alts || []), ...(it.echo ? [it.echo] : [])]) {
          a.el = document.createElement("span");
          a.el.className = a === it.echo ? "bgv" : "vb";
          const aw = a.words?.map((w) => ({ ...w, on: false }));
          if (aw && it.words) { addWords(aw, a.el); it.words = it.words.concat(aw); } else layoutLine(a.el, plainTokens(a.text), lang);
          d.appendChild(a.el);
        }
        // background vocals: smaller, under the main line, lit on their own timing
        if (it.bg?.words?.length) {
          it.bg0 = wholeWords(it.bg.words, lang);
          const b = document.createElement("span");
          b.className = "bgv";
          const bw = it.bg0.map((w) => ({ ...w, on: false }));
          addWords(bw, b);
          d.appendChild(b);
          if (it.words) it.words = it.words.concat(bw);
        }
        it.c = c;
        it.tok = tok;
        d.onclick = (e) => {
          if (marking) return markLine(it, e.shiftKey);
          if (!synced) return;
          S.Player.seek(Math.max(0, it.t - offset - songOff)); setTimeout(reanchor, 150);
        };
      }
      it.el = d;
      frag.appendChild(d);
    }
    el.lines.appendChild(frag);
    if (subMode !== "off") fillSubs(c, tok);
  }

  /* ================= romanisation and translation (optional) ================= */
  const SUB_MODES = ["off", "roman", "trans", "both"];
  const SUB_LABEL = { off: "Aあ", roman: "Aあ · Romanised", trans: "Aあ · Translated", both: "Aあ · Both" };
  let subMode = SUB_MODES.includes(ls.get("agl:sub")) ? ls.get("agl:sub") : "off";
  const TL = (() => { const n = (navigator.language || "en").toLowerCase(); return n.startsWith("zh") ? (/(tw|hk|hant|mo)/.test(n) ? "zh-TW" : "zh-CN") : n.split("-")[0]; })();
  const subCache = new Map();
  // AMLL lyrics often carry their own translation/romanisation; the rest comes from Google Translate
  async function translateLines(c) {
    const out = { roman: [], trans: [] };
    // AMLL's own translations are Chinese (its community's language): use them only for Chinese readers
    c.lines.forEach((l, i) => { out.roman[i] = l.roman || ""; out.trans[i] = TL.startsWith("zh") ? l.trans || "" : ""; });
    const need = c.lines.map((l, i) => [i, String(l.text || "").trim()]).filter(([i, x]) => x && !isGapText(x) && (!out.roman[i] || !out.trans[i]));
    const batches = [];
    let batch = [], len = 0;
    for (const n of need) {
      const L = encodeURIComponent(n[1]).length + 3;
      if (len + L > 5000 && batch.length) { batches.push(batch); batch = []; len = 0; }
      batch.push(n); len += L;
    }
    if (batch.length) batches.push(batch);
    for (const b of batches) {
      let j;
      try { j = await cget(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${TL}&dt=t&dt=rm&q=${encodeURIComponent(b.map((x) => x[1]).join("\n"))}`); } catch { continue; }
      const segs = Array.isArray(j?.[0]) ? j[0] : [];
      const trans = segs.filter((g) => typeof g?.[0] === "string").map((g) => g[0]).join("").split("\n");
      const rom = (segs.find((g) => g?.[0] == null && typeof g?.[3] === "string")?.[3] || "").split("\n");
      const same = String(j?.[2] || "").split("-")[0] === TL.split("-")[0];
      b.forEach(([i, x], k) => {
        if (!out.trans[i] && !same && trans.length === b.length) { const tr = (trans[k] || "").trim(); if (tr && tr !== x) out.trans[i] = tr; }
        if (!out.roman[i] && rom.length === b.length && /[^\x00-\u024f\s\p{P}\p{S}\d]/u.test(x)) { const r = (rom[k] || "").trim(); if (r && r !== x) out.roman[i] = r; }
      });
    }
    return out;
  }
  async function fillSubs(c, tok) {
    const mode = subMode;
    const key = c.id + "|" + c.lines.length + "|" + (c.lines[0]?.text || "") + "|" + (c.lines[c.lines.length - 1]?.text || "");
    let r = subCache.get(key);
    if (!r) {
      try { r = await translateLines(c); } catch { return; }
      subCache.set(key, r);
      if (subCache.size > 30) subCache.delete(subCache.keys().next().value);
    }
    if (tok !== buildTok || mode !== subMode) return;
    let any = false;
    for (const it of items) {
      if (it.li == null || !it.el || it.gap || it.blank) continue;
      for (const [li, host] of [[it.li, it.el], ...(it.alts || []).filter((a) => a.li != null).map((a) => [a.li, a.el])]) {
        const add = (txt) => { if (!txt) return; const d = document.createElement("span"); d.className = "sub"; d.textContent = txt; host.appendChild(d); any = true; };
        if (mode === "roman" || mode === "both") add(r.roman[li]);
        if (mode === "trans" || mode === "both") add(r.trans[li]);
      }
    }
    if (!any) toast(mode === "roman" ? "Nothing to romanise in this song" : "No translation needed for this song");
    active = -2; // lines grew: re-centre
  }
  function cycleSubs() {
    subMode = SUB_MODES[(SUB_MODES.indexOf(subMode) + 1) % SUB_MODES.length];
    ls.set("agl:sub", subMode);
    el.subb.textContent = SUB_LABEL[subMode];
    if (built) build(built.c, built.dur);
    toast({ off: "Original lyrics only", roman: "Romanised lyrics", trans: "Translated lyrics", both: "Romanised and translated" }[subMode]);
  }

  /* ================= choosing lyrics ================= */
  const srcLabel = (c) => "Lyrics: " + c.label + (c.synced ? "" : " · not synced");
  // Sources check each other: lyrics that no other source agrees with go to the back of the queue
  // (that catches a song tagged with another song's words, even on the right track).
  const provider = (c) => c.id.split("-")[0];
  function textPrint(c) {
    if (c._print) return c._print;
    const s = norm(c.lines.map((l) => l.text).join("")).slice(0, 700);
    const g = new Set();
    for (let i = 0; i < s.length - 1; i++) g.add(s.slice(i, i + 2));
    return (c._print = g);
  }
  function overlap(a, b) {
    if (!a.size || !b.size) return 0;
    let n = 0;
    for (const x of a) if (b.has(x)) n++;
    return n / Math.min(a.size, b.size);
  }
  function support(e, c) {
    const agree = new Set();
    for (const o of e.list) if (provider(o) !== provider(c) && overlap(textPrint(c), textPrint(o)) >= 0.45) agree.add(provider(o));
    return agree.size;
  }
  // How much later b sings the same words than a (ms), or null if too few lines match
  const gaps = new WeakMap(), spreads = new WeakMap();
  function gap(a, b) {
    let m = gaps.get(a);
    if (!m) gaps.set(a, (m = new Map()));
    if (m.has(b)) return m.get(b);
    const keyed = (c) => (c._keyed ||= c.lines.map((l) => [l.t, bare(l.text)]).filter((x) => x[1].length > 2));
    const at = new Map();
    for (const [t, k] of keyed(b)) at.has(k) ? at.get(k).push(t) : at.set(k, [t]);
    const d = [];
    for (const [t, k] of keyed(a)) if (at.has(k)) d.push(at.get(k).reduce((x, y) => Math.abs(y - t) < Math.abs(x - t) ? y : x) - t);
    const g = d.length < 5 ? null : d.sort((x, y) => x - y)[d.length >> 1];
    m.set(b, g);
    if (g != null) { const x = d.map((v) => Math.abs(v - g)).sort((p, q) => p - q); spreads.has(a) || spreads.set(a, new Map()); spreads.get(a).set(b, x[x.length >> 1]); }
    return g;
  }
  const family = (c) => provider(c).replace("spotify", "mxm"); // Spotify shows Musixmatch's lyrics: one opinion, not two
  // LRCLIB's lyrics are mostly Musixmatch's, to the hundredth of a second: a copy is not a second opinion
  const copyOf = (a, b) => a.synced && b.synced && family(a) !== family(b) && [family(a), family(b)].sort().join() === "lrclib,mxm" && Math.abs(gap(a, b) ?? 9e9) < 100;
  // How much later the other sources sing this song than c does: one number per independent source, steady ones only
  function gapsOf(e, c) {
    const seen = new Map();
    for (const o of e.list) {
      if (!o.synced || o.align || o._lonely || family(o) === family(c) || copyOf(o, c)) continue;
      const f = [...seen.keys()].find((k) => k === family(o) || copyOf(seen.get(k).o, o)) || family(o);
      const g = gap(c, o);
      if (g == null || spread(c, o) > 600 || seen.has(f)) continue;
      seen.set(f, { o, g });
    }
    return seen;
  }
  const spread = (a, b) => { gap(a, b); return spreads.get(a)?.get(b) ?? 9e9; };
  // Every source timed the song by hand or by machine, often from a slightly different start. The middle one is the best
  // guess, so all of them are moved onto the same timeline: switching source changes the words, not the timing.
  function timeShift(e, c) {
    if (!c?.synced || c.align || family(c) === "amll") return 0;
    const all = gapsOf(e, c);
    if (all.has("amll")) return all.get("amll").g;
    const g = [0, ...[...all.values()].map((x) => x.g)].sort((a, b) => a - b), n = g.length;
    if (n >= 3) return Math.abs(g[n - 1] - g[0]) > 8000 ? 0 : Math.round(n % 2 ? g[n >> 1] : (g[n / 2 - 1] + g[n / 2]) / 2);
    // Measured over 1,063 songs: Musixmatch's line times run about 0.2 s ahead of the voice-timed sources
    if (n === 2 && Math.abs(g[0] + g[1]) < 600) return family(c) === "mxm" || family(c) === "lrclib" ? g[0] + g[1] : 0;
    return n === 1 && !c.lines.some((l) => l.words?.length) && /^(mxm|lrclib)$/.test(family(c)) ? 180 : 0;
  }
  // Badly timed: at least two other sources agree with each other that these lines come at another moment
  function offBeat(e, c) {
    if (!c.synced) return false;
    const seen = new Map();
    for (const o of e.list) if (o.synced && family(o) !== family(c) && !copyOf(o, c) && ![...seen.keys()].some((f) => f === family(o) || [f, family(o)].sort().join() === "lrclib,mxm")) { const g = gap(c, o); if (g != null) seen.set(family(o), g); }
    const all = [...seen.values()], far = all.filter((g) => Math.abs(g) > 700);
    return far.length >= 2 && far.length > all.length / 2 && Math.max(...far) - Math.min(...far) < 600;
  }
  const rank = (e, c) => { const i = e.pri.indexOf(c.id); return (i < 0 ? 99 : i) + (c._lonely ? 100 : 0) + (c._off ? 50 : 0) + (c._roman ? 120 : 0) + (c._faults?.some((f) => f !== "brackets") ? 40 : 0); };
  function sorted(e) {
    const sup = e.list.map((c) => support(e, c));
    const anyAgree = sup.some((n) => n > 0);
    const share = e.list.filter((c) => c.lines.length).map((c) => (c._cjk ??= cjkShare(c))), fam = (f) => new Set(e.list.filter((c) => c.lines.length && f(c._cjk)).map(family)).size, native = share.some((x) => x > 0.45) && fam((x) => x > 0.45) >= fam((x) => x < 0.1);
    e.list.forEach((c) => { c._faults ??= textFaults(c); c._roman = native && c.lines.length > 0 && c._cjk < 0.1 && !plainEnglish(c); });
    e.list.forEach((c, i) => { c._sup = sup[i]; c._lonely = anyAgree && sup[i] === 0 && c.lines.length > 0; c._off = offBeat(e, c); });
    return e.list.filter((c) => !e.bad?.includes(c.id)).sort((a, b) => rank(e, a) - rank(e, b)); // without the ones you called wrong
  }
  function showSource(c, many) {
    el.srcw.hidden = !c;
    if (c) el.src.textContent = srcLabel(c) + (many ? "  ⇄" : "");
  }
  function choose(e, t, my, final) {
    if (my !== token) return;
    const list = sorted(e);
    const pinned = ls.get("agl:src:" + t.uri);
    const best = list.find((c) => c.id === pinned) || list[0];
    const waited = performance.now() - e.started > 2500;
    // wait briefly for the best source, so the lyrics don't swap in front of you
    // (and for a second source to confirm it, so a wrong song's words never flash up first)
    if (!final && !e.done && !waited && best && best.id !== pinned && !(best.id === e.pri[0] && best._sup > 0)) return;
    if (!best) { if (final) { curId = ""; curUri = t.uri; build(null, t.dur); showSource(null); } return; }
    showSource(best, list.length > 1);
    if (best.id === curId && curUri === t.uri) { if (!alignFor) setAlign(best, t); return; } // more sources in: the timing may be known better now
    curId = best.id; curUri = t.uri;
    setAlign(best, t);
    build(best, t.dur);
  }
  // "Pretender - OFFICIAL HIGE DANDISM LIVE at STADIUM 2025": the concert's name is the album, shown just below already
  function shortTitle(t) {
    const m = /^(.+?)\s+[-–—]\s+(.+)$/.exec(t.title) || /^(.+?)\s*[(（]([^()（）]+)[)）]$/.exec(t.title), b = m && norm(m[2]), a = norm(t.album || "");
    return b && b.length > 7 && a !== norm(t.title) && a.includes(b) ? m[1] : t.title;
  }
  let shownUri = "", shownPages = "";
  const pagesOf = (t) => [...artistsOf(t).map((a) => a.uri), albumOf(t).uri].join();
  function drawNames(t) {
    const sl = songLang(t.title + t.artist + t.album);
    shownPages = pagesOf(t);
    setLinks(el.artist, artistsOf(t), sl);
    setLinks(el.album, t.album && !sameName(t.album, t.title) ? [albumOf(t)] : [], sl);
  }
  function showTrack(t) {
    const fresh = open && shownUri !== t.uri;
    shownUri = t.uri;
    if (fresh) for (const n of [el.title, el.artist, el.album]) ghost(n, [{ opacity: 1 }, { opacity: 0, translate: "0 -8px" }], { duration: 200 });
    el.title.textContent = shortTitle(t);
    // singles: the album has the song's name, so don't repeat it
    setWords(el.title, shortTitle(t), songLang(t.title + t.artist + t.album));
    drawNames(t);
    swapPicture(el.img, t.img);
    if (!fresh) return;
    [el.title, el.artist, el.album].forEach((n, i) => rise(n, 12, 90 + i * 55));
    checkSoon(0); // a long title gets its size before it is seen, not after
  }
  // Ask every source about a song. Also used for the song that comes next, so it is ready (and checked) before it plays
  // "また会えるから / 다시 만날거니까" is one song with two names, not a medley: the halves are in different scripts
  function bothNames(t) {
    const two = String(t.title).split(/\s+[\/／|｜]\s+/), script = (x) => (HANGUL.test(x) ? "ko" : KANA.test(x) ? "ja" : HAN.test(x) ? "zh" : "la");
    return two.length === 2 && script(two[0]) !== script(two[1]) ? two.map((title) => ({ title, artist: t.artist })) : [];
  }
  /* ---------- lyrics already found ----------
     Kept on this computer, so a song you played before has its words at once, also when a service is down.
     Old answers are still shown, and looked up again quietly for next time. */
  const Saved = (() => {
    const MOST = 600, DAY = 864e5;
    let dbP = null, n = 0;
    const db = () => dbP || (dbP = new Promise((res, rej) => {
      const r = indexedDB.open("afterglow-lyrics", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("songs", { keyPath: "uri" }).createIndex("at", "at");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }));
    const store = async (mode) => (await db()).transaction("songs", mode).objectStore("songs");
    const done = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    return {
      get: (uri) => timeout((async () => done((await store("readonly")).get(uri)))(), 800).catch(() => null),
      old: (x) => x.v !== window.__afterglow || Date.now() - x.at > (x.part ? DAY : 21 * DAY),
      async put(t, e) {
        try {
          if (!e.list.some((c) => c.synced)) return; // nothing in time yet: keep looking
          const list = JSON.parse(JSON.stringify(e.list, (k, v) => (k[0] === "_" ? undefined : v))); // "_": worked out again when needed
          const s = await store("readwrite");
          s.put({ uri: t.uri, at: Date.now(), v: window.__afterglow, part: !!e.missed, cjk: e.pri === PRI_CJK, by: writersFor.get(t.uri), cred: e.cred, list });
          if (n++ % 20) return;
          let over = (await done(s.count())) - MOST;
          if (over > 0) { const c = s.index("at").openCursor(); c.onsuccess = () => { if (c.result && over-- > 0) { c.result.delete(); c.result.continue(); } }; }
        } catch (x) { fault("saved lyrics", x); }
      },
      del: (uri) => store("readwrite").then((s) => { s.delete(uri); }).catch(() => {}),
    };
  })();
  function gather(t) {
    const e = { list: [], done: false, started: performance.now(), pri: isCJK(t.title + t.artist) ? PRI_CJK : PRI };
    const bad = ls.get("agl:bad:" + t.uri);
    if (bad) e.bad = bad.split(",");
    cache.set(t.uri, e);
    if (cache.size > 40) cache.delete(cache.keys().next().value);
    t.isrcP = timeout(getIsrc(t), 3000).catch(() => null);
    t.altsP = (S.altNames ? timeout(S.altNames(t), 4000).catch(() => []) : Promise.resolve([])).then((a) => [...bothNames(t), ...(a || [])]);
    t.altsP.then((a) => {
      if (isCJK((a || []).map((x) => x.title + x.artist).join(""))) e.pri = PRI_CJK;
      if (t.betterImg) { e.img = t.betterImg; if (info()?.uri === t.uri) { swapPicture(el.img, t.betterImg); loadDesign(t.betterImg); } }
    });
    e.job = Saved.get(t.uri).then((was) => {
      if (!was?.list?.length) return search(t, e).then(() => Saved.put(t, e));
      if (was.cjk) e.pri = PRI_CJK;
      if (was.by) writersFor.set(t.uri, was.by);
      e.cred = was.cred;
      e.list = was.list;
      e.done = true;
      if (Saved.old(was)) setTimeout(() => { const f = { list: [], pri: e.pri, started: performance.now() }; search(t, f).then(() => { if (!f.missed || was.part) return Saved.put(t, f); }).catch(() => {}); }, 8000);
    });
    return e;
  }
  // ask every source; what is good enough lands in e.list
  function search(t, e) {
    return Promise.all(SOURCES.map((fn) => { const asked = performance.now(); return timeout(withAlts(fn, t), 16000)
      .then(async (cs) => {
        tally(fn, t.failed?.has(fn) ? "failed" : (cs || []).length ? "found" : "nothing", performance.now() - asked);
        (e.note ||= {})[fn.name.slice(3)] = (cs || []).map((c) => c.id).join() || 0;
        const trad = (cs || []).length && (await wantsTraditional(t));
        for (const c of cs || []) {
          if (t.isVideo && !c.exactVideo) c.align = true; // timed for the song, not this video
          const ok = usable(c, t.isVideo ? 0 : t.dur, t);
          if (trad) toTraditional(c);
          if (ok) e.list.push(c); else if (c.credits?.length) (e.cred ||= []).push(...c.credits); // unusable timing, but the names are still right
        }
      })
      .catch((x) => { if (String(x?.message) === "timeout") { tally(fn, "late", 16000); (t.failed ||= new Set()).add(fn); } else fault("lyrics " + fn.name.slice(3), x); })
      .then(() => e.onPart?.()); }))
      .then(async () => {
        // somebody didn't answer and there is nothing in time with the music yet: ask them once more
        if (t.failed?.size && !e.list.some((c) => c.synced)) {
          await sleep(2500);
          (e.note ||= {}).retried = t.failed.size;
          await Promise.all([...t.failed].map((fn) => timeout(fn({ ...t, dur: t.matchDur || t.dur, loose: !!t.isVideo && !t.matchDur }), 14000).then(async (cs) => {
            const trad = (cs || []).length && (await wantsTraditional(t));
            t.failed.delete(fn);
            for (const c of cs || []) { const ok = usable(c, t.isVideo ? 0 : t.dur, t); if (trad) toTraditional(c); if (ok && !e.list.some((x) => x.id === c.id)) e.list.push(c); }
          }).catch(() => {})));
          e.onPart?.();
        }
        if (!e.list.length && !t.isVideo) {
          const cs = await timeout(srcOther(t), 14000).catch(() => []), trad = cs.length && (await wantsTraditional(t));
          for (const c of cs) { const ok = usable(c, 0, t); if (trad) toTraditional(c); if (ok) e.list.push(c); }
          (e.note ||= {}).Other = cs.length;
        }
        e.missed = !!t.failed?.size; // somebody never answered, so this may not be all there is
        e.done = true;
        ls.set("agl:lyrdiag", JSON.stringify({ at: new Date().toISOString(), title: t.title, sec: Math.round(t.dur / 1000), usable: e.list.length, from: e.note })); // the last song only, for troubleshooting
      });
  }
  async function load() {
    const t = info();
    const my = ++token;
    if (!t) { message("Nothing playing", "Start a song and the lyrics will follow."); return; }
    showTrack(t);
    loadDesign(t.img);
    curId = ""; curUri = "";
    setMarking(false);
    el.voicew.hidden = true;
    let e = cache.get(t.uri);
    if (e?.done && !e.list.length && e.missed) { cache.delete(t.uri); e = null; } // nothing was found while a service, or the internet, was away
    if (e?.img) { swapPicture(el.img, e.img); loadDesign(e.img); }
    if (e?.done) { choose(e, t, my, true); return; }
    loading();
    showSource(null);
    e ||= gather(t);
    e.onPart = () => choose(e, t, my, false);
    setTimeout(() => choose(e, t, my, false), 2600);
    await e.job;
    if (my === token) setTimeout(() => { if (my === token) { noteFaults(); prepareNext(); } }, 6000);
    choose(e, t, my, true);
    if (my === token && built?.c && built.uri === t.uri && !built.c.instrumental && ((!built.duet && duetFor(built.c, t.uri)) || altCount(rowsFor(built.c, t.uri)) > (built.alts || 0))) build(built.c, built.dur);
    try { lyrHook?.(); } catch {}
  }
  addEventListener("online", () => { const e = cache.get(info()?.uri); if (e?.done && !e.list.length && e.missed) load(); });
  function prepareNext() {
    try {
      const n = S.Queue?.nextTracks?.[0]?.contextTrack, m = n?.metadata || {}, dur = Number(m.duration) || 0;
      if (!n?.uri?.startsWith("spotify:track:") || cache.has(n.uri) || !dur || !m.title) return;
      gather({ uri: n.uri, title: m.title, artist: [m.artist_name, ...[1, 2, 3, 4].map((i) => m["artist_name:" + i])].filter(Boolean).join(", "), artistUri: m.artist_uri || "", album: m.album_title || "", albumUri: m.album_uri || "", dur, img: "" });
    } catch {}
  }

  /* ---------- self-check ----------
     After every song is drawn, the page measures itself: words cut in half, lines too wide or too tall, two voices on top
     of each other, a title or the buttons running off the screen. It repairs what it can, and writes the rest down. */
  let checkT = 0, found = { uri: "", kinds: new Set(), left: new Set() };
  const checkSoon = (ms = 350) => { clearTimeout(checkT); checkT = setTimeout(() => (document.fonts?.ready || Promise.resolve()).then(() => { try { checkLayout(); } catch {} }), ms); };
  const shrink = (node, steps, bad) => { // smaller, one step at a time, until it fits
    for (const k of steps) { node.style.fontSize = ""; node.style.fontSize = parseFloat(getComputedStyle(node).fontSize) * k + "px"; if (!bad(node)) return true; }
    node.classList.add("anywrap"); // one endless word: better cut than lost
    if (!pokesOut(node, node.parentElement.getBoundingClientRect())) return true;
    return false;
  };
  const splitWord = (n) => [...n.querySelectorAll(".wd")].some((w) => w.scrollWidth > w.clientWidth + 1 || w.offsetHeight > parseFloat(getComputedStyle(n).fontSize) * 2.1);
  const pokesOut = (n, box) => [...n.querySelectorAll(".wd")].some((w) => { const r = w.getBoundingClientRect(); return r.width && (r.right > box.right + 2 || r.left < box.left - 2); });
  function checkLayout() {
    if (!open || page !== "lyrics" || !el.lyr.clientHeight) return null;
    const uri = info()?.uri || "";
    if (found.uri !== uri) found = { uri, kinds: new Set(), left: new Set() };
    const saw = (kind, fixed) => { found.kinds.add(kind); if (!fixed) found.left.add(kind); };
    // the title block
    const col = el.title.parentElement.getBoundingClientRect();
    const heads = () => { for (const [n, max] of [[el.title, 3], [el.artist, 2], [el.album, 2]]) {
      n.style.fontSize = "";
      n.classList.remove("anywrap");
      const bad = (x) => pokesOut(x, col) || splitWord(x) || x.offsetHeight > parseFloat(getComputedStyle(x).lineHeight) * (max + 0.4);
      if (n.textContent && bad(n)) saw("title", shrink(n, [0.88, 0.78, 0.68, 0.58, 0.5], bad));
    } };
    heads();
    const ctrl = root.querySelector(".agl-ctrl");
    if (ctrl && !root.classList.contains("idle")) {
      root.style.removeProperty("--cover");
      const over = () => ctrl.getBoundingClientRect().bottom - (innerHeight - 12);
      if (over() > 0) { // a smaller cover makes room; the title is fitted again, since it gets narrower too
        for (let k = 0; k < 4 && over() > 0; k++) { root.style.setProperty("--cover", Math.max(150, Math.round(el.title.parentElement.getBoundingClientRect().width - over())) + "px"); heads(); }
        saw("buttons", over() <= 0);
      }
    }
    // the lyrics, at their full size
    root.classList.add("measure");
    const box = el.lines.getBoundingClientRect(), tall = el.lyr.clientHeight * 0.62;
    for (const it of items) {
      const n = it.el;
      if (!n || it.gap || it.blank || !it.text) continue;
      n.style.fontSize = "";
      n.classList.remove("stack", "anywrap");
      const va = n.querySelector(".va"), clash = () => va && [...n.querySelectorAll(".vb")].some((b) => { const p = va.getBoundingClientRect(), q = b.getBoundingClientRect(); return p.right > q.left + 2 && q.right > p.left + 2 && p.bottom > q.top + 2 && q.bottom > p.top + 2; });
      if (clash()) { n.classList.add("stack"); saw("overlap", !clash()); }
      const bad = (x) => pokesOut(x, box) || splitWord(x) || x.offsetHeight > tall;
      if (bad(n)) saw(n.offsetHeight > tall ? "tall line" : "wide line", shrink(n, [0.9, 0.8, 0.7, 0.6, 0.5], bad));
      if (/[（()）]/.test(n.textContent) && !/\(\s*\)|[:;=]-?[()]/.test(n.textContent)) saw("bracket left", false);
    }
    active = -2; snap = true; // sizes may have changed: re-centre, without a move
    root.classList.replace("measure", "still");
    void el.lines.offsetHeight;
    root.classList.remove("still");
    return found;
  }
  window.addEventListener("resize", () => checkSoon(400));
  const keep = (key, rec, max) => { try { const a = JSON.parse(ls.get(key) || "[]"); a.push(rec); ls.set(key, JSON.stringify(a.slice(-max))); } catch {} };
  /* ---------- the problem log ----------
     Kept on this computer only. Nothing is ever sent: "Save problem report" hands it over as text, and the person decides. */
  const told = new Map();
  function fault(where, e) {
    const at = String(e?.stack || "").split("\n").slice(1, 4).map((x) => x.trim()).join(" < ");
    const msg = hide(String(e?.message || e)).slice(0, 220), k = where + msg, n = (told.get(k) || 0) + 1;
    told.set(k, n);
    if (n === 1 || n === 10 || n === 100) keep("agl:faults", { at: new Date().toISOString(), where, msg, ...(at ? { stack: hide(at).slice(0, 400) } : {}), ...(n > 1 ? { times: n } : {}) }, 60);
  }
  // no user names from folder paths, no keys from addresses
  function hide(x) { return String(x).replace(/([A-Za-z]:[\\/]+Users[\\/]+|\/(?:home|Users)\/)[^\\/:\r\n]+/g, "$1…").replace(/([?&](?:api_key|usertoken|token|key|user|sig)=)[^&\s]+/gi, "$1…"); }
  const ours = (x) => /afterglow|chrome-extension:|\/renderer\//i.test(String(x || ""));
  addEventListener("error", (e) => { if (e.message && (ours(e.filename) || ours(e.error?.stack))) fault("page", e.error || e.message); });
  addEventListener("unhandledrejection", (e) => { if (ours(e.reason?.stack)) fault("promise", e.reason); });
  // how each lyrics service does on this computer and network: found / nothing / failed / late, and the time it takes
  let net = {}, netT = 0;
  try { net = JSON.parse(ls.get("agl:net") || "{}"); } catch {}
  function tally(fn, what, ms) {
    const r = (net[fn.name.slice(3)] ||= {});
    r[what] = (r[what] || 0) + 1;
    r.ms = Math.round(r.ms ? r.ms * 0.9 + ms * 0.1 : ms);
    clearTimeout(netT); netT = setTimeout(() => ls.set("agl:net", JSON.stringify(net)), 3000);
  }
  // pictures per second while the lyrics are showing: is it smooth here?
  const pace = { frames: 0, slow: 0, worst: 0 };
  function countFrame(d) {
    if (!d || d > 2000 || document.hidden) return;
    pace.frames++;
    if (d > 50) pace.slow++;
    if (d > pace.worst) pace.worst = Math.round(d);
  }
  function report() {
    const read = (k) => { try { return JSON.parse(ls.get(k) || "null"); } catch { return null; } };
    const lists = [["errors", read("agl:faults")], ["told with Fix", read("agl:reports")], ["noticed by itself", read("agl:checks")]].map(([k, v]) => [k, v || []]);
    const on = (k) => ls.get(k) ?? "-";
    return [
      "Afterglow problem report",
      `Made ${new Date().toISOString()}`,
      `Afterglow ${window.__afterglow} for ${S.hostName || "Spotify " + (S.Platform?.version || S.Platform?.PlatformData?.client_version_triple || "")}`,
      hide(navigator.userAgent),
      `Window ${innerWidth}x${innerHeight} at ${devicePixelRatio}x, screen ${screen.width}x${screen.height}, language ${navigator.language}`,
      "",
      "Inside: errors, songs whose lyrics had a problem, how the lyric services answered, and display settings.",
      "Not inside: accounts, passwords, playlists, listening history or the Last.fm name.",
      "",
      "Settings " + JSON.stringify({ home: on("agl:home"), credits: on("agl:cred"), library: on("agl:lib"), mode: on("agl:mode"), tint: on("agl:tint"), sub: on("agl:sub"), offset: on("agl:offset"), low: Low.mode + (Low.on ? " (on)" : "") }),
      "Smoothness " + JSON.stringify({ frames: pace.frames, slow: pace.slow, worst: pace.worst + " ms" }),
      "Services " + JSON.stringify(net),
      "Last song " + (ls.get("agl:lyrdiag") || "-"),
      "Credits " + (ls.get("agl:creddiag") || "-"),
      "Popularity " + (ls.get("agl:worlddiag") || "-"),
      "Miniplayer " + (ls.get("agl:pipdiag") || "-"),
      ...lists.flatMap(([k, v]) => ["", `== ${k} (${v.length})`, ...v.map((x) => JSON.stringify(x))]),
      "",
    ].join("\n");
  }
  async function saveReport() {
    const text = report(), name = `afterglow-report-${new Date().toISOString().slice(0, 10)}.txt`;
    const tell = (t) => { if (open || !S.showNotification) toast(t, 6000); else S.showNotification(t); };
    try {
      if (S.saveReport) { await S.saveReport(name, text); return tell(`Saved in Downloads as ${name}. Send that file to whoever helps you with Afterglow`); }
      if (S.Platform?.ClipboardAPI?.copy) await S.Platform.ClipboardAPI.copy(text); else await navigator.clipboard.writeText(text);
      tell("Problem report copied. Paste it into a message or a text file");
    } catch (e) { fault("report", e); tell("Couldn't save the report. Try again"); }
  }
  // what this song is like right now, so a problem can be looked into without a screenshot
  function snapshot(kind) {
    const t = info() || {}, e = cache.get(t.uri), now = position() + offset + songOff, i = items.findLastIndex((x) => x.t <= now);
    return {
      at: new Date().toISOString(), kind, uri: t.uri, title: t.title, artist: t.artist, album: t.album, sec: Math.round((t.dur || 0) / 1000), src: curId, pos: Math.round(now),
      near: items.slice(Math.max(0, i - 2), i + 4).filter((x) => x.text).map((x) => [x.t, x.vo, x.text, ...(x.alts || []).map((a) => a.text), ...(x.echo ? ["~" + x.echo.text] : [])]),
      fixed: [...found.kinds].filter((k) => !found.left.has(k)), left: [...found.left], have: (e?.list || []).map((c) => c.id + (c._lonely ? "!alone" : "") + (c._off ? "!time" : "") + (c._roman ? "!roman" : "") + (c._faults?.length ? "!" + c._faults.join("+") : "")), note: e?.note,
      size: innerWidth + "x" + innerHeight, sub: subMode,
    };
  }
  function noteFaults() {
    const t = info(), e = t && cache.get(t.uri);
    if (!e || !e.done) return;
    const none = !built?.c, loose = built?.c && !built.c.synced;
    if (found.uri === t.uri && found.left.size) keep("agl:checks", snapshot("layout"), 80);
    else if (none || loose) keep("agl:checks", snapshot(none ? "no lyrics" : "not in time"), 80);
  }
  /* ---------- "Fix": one click on what's wrong, and the next best answer is tried right away ---------- */
  function fixIt(kind) {
    const t = info(), e = t && cache.get(t.uri);
    el.fixw.classList.remove("open");
    if (!t) return;
    keep("agl:reports", snapshot(kind), 60);
    if (kind === "look") {
      const k = "agl:plain:" + t.uri, was = ls.get(k);
      if (was) ls.del(k); else ls.set(k, "1");
      if (built?.c) build(built.c, built.dur);
      return toast(was ? "Back to the usual layout for this song" : "Simple layout for this song. Noted for a proper fix", 3500);
    }
    if (!e || !sorted(e).length) { ls.del("agl:bad:" + t.uri); cache.delete(t.uri); Saved.del(t.uri); curId = ""; toast("Searching every source again", 3000); return load(); }
    const now = e.list.find((c) => c.id === curId);
    if (kind === "words") {
      e.bad = [...new Set([...(e.bad || []), ...e.list.filter((c) => now && family(c) === family(now)).map((c) => c.id)])];
      ls.set("agl:bad:" + t.uri, e.bad.join());
    }
    // another opinion: different words for "wrong words", a different moment for "out of time"
    const next = sorted(e).find((c) => !(e.bad || []).includes(c.id) && c.id !== curId && (kind === "words" || (c.synced && now && family(c) !== family(now) && !(e.tried || []).includes(c.id))));
    if (kind === "time" && now?.synced && !now.align) { // the same words, at the moment another source gives
      const base = timeShift(e, now), tried = (e.times ||= [0]);
      const at = [0, ...[...gapsOf(e, now).values()].map((x) => x.g)].map((g) => Math.round(g - base)).filter((g) => tried.every((x) => Math.abs(x - g) > 250)).sort((a, b) => Math.abs(a) - Math.abs(b))[0];
      if (at != null) {
        tried.push(at);
        ls.set("agl:shift:" + t.uri, String(at));
        setAlign(now, t); active = -2;
        return toast(`Trying ${(Math.abs(at) / 1000).toFixed(1)} s ${at > 0 ? "later" : "earlier"}, as another source has it. Remembered for this song`, 4000);
      }
      ls.del("agl:shift:" + t.uri);
    }
    if (kind === "time") (e.tried ||= []).push(curId);
    if (next) {
      ls.set("agl:src:" + t.uri, next.id);
      curId = next.id;
      setAlign(next, t);
      build(next, t.dur);
      showSource(next, true);
      return toast("Now using " + next.label + ". Remembered for this song", 3500);
    }
    if (kind === "time" && now?.synced) { now.align = true; setAlign(now, t); return toast("No better timing found. Press \u201cTap when the singing starts\u201d at the first line", 6000); }
    if (kind === "words") { curId = ""; curUri = t.uri; build(null, t.dur); showSource(null); return toast("No other lyrics found, so these are hidden", 3500); }
    toast("Nothing better found. Noted for a proper fix", 3500);
  }

  const showTune = () => { try { tuneLabel(); } catch {} };
  function setAlign(c, t) {
    alignFor = c?.align && (c.synced || c.id === "other-plain") ? t.uri : null;
    songOff = alignFor ? Number(ls.get("agl:off:" + t.uri)) || 0 : 0;
    const e = cache.get(t.uri), set = ls.get("agl:shift:" + t.uri); // a timing you picked with Fix: measured against Kugou, QQ, ...
    if (!alignFor && c?.synced && e) songOff = -(timeShift(e, c) + (Number(set) || 0));
    offset = Number(ls.get("agl:nudge:" + t.uri) ?? ls.get("agl:offset")) || 0;
    showTune();
    if (el.alignw) {
      el.alignw.hidden = !alignFor;
      el.alignw.title = t.isVideo ? "These lyrics are timed for the song, and this music video starts differently. Tap when the first line is sung." : "These words come from another recording of this song. Tap when the first line is sung and they'll follow the music.";
    }
    if (el.align) el.align.textContent = alignFor && songOff ? "Re-sync" : "Tap when the singing starts";
  }
  function alignNow() {
    const t = info();
    if (!alignFor || !t || t.uri !== alignFor) return;
    const timed = curId === "other-plain" && cache.get(t.uri)?.list.find((c) => c.id === "other");
    if (timed) { // words from another recording: from here on they follow the music
      ls.set("agl:src:" + t.uri, timed.id);
      curId = timed.id;
      showSource(timed, true);
      build(timed, t.dur);
    }
    const first = items.find((it) => !it.gap && !it.blank && it.text && it.text.trim());
    if (!first) return;
    songOff = Math.round(first.t - position() - offset + 150);
    ls.set("agl:off:" + t.uri, String(songOff));
    el.align.textContent = "Re-sync";
    active = -2;
    toast(t.isVideo ? "Synced to this video. Remembered for next time" : "Following from here. Remembered for next time");
  }
  function cycleSource() {
    const t = info();
    const e = t && cache.get(t.uri);
    if (!e) return;
    const list = sorted(e);
    if (list.length < 2) { toast("This is the only source with lyrics for this song"); return; }
    const i = list.findIndex((c) => c.id === curId);
    const next = list[(i + 1) % list.length];
    ls.set("agl:src:" + t.uri, next.id);
    curId = next.id;
    showSource(next, true);
    setAlign(next, t);
    build(next, t.dur);
    toast(srcLabel(next));
  }

  /* ================= playback clock ================= */
  // Spotify's getProgress() is an estimate that can drift. The player engine knows the real
  // position: ask it once a second and run a smooth clock in between.
  const clock = { pos: 0, at: 0, ok: false };
  let syncT = 0;
  async function resync() {
    let pos = null;
    const asked = performance.now();
    try {
      const ps = await S.Platform?.PlayerAPI?._contextPlayer?.getPositionState?.({});
      if (ps && ps.position != null) pos = Number(ps.position) + (S.Player.isPlaying() ? Math.min(500, (performance.now() - asked) / 2) : 0);
    } catch {}
    const est = S.Player.getProgress() || 0;
    if (pos == null || !Number.isFinite(pos) || Math.abs(pos - est) > 2500) pos = est; // distrust odd answers
    const now = performance.now();
    if (clock.ok && S.Player.isPlaying()) {
      const predicted = clock.pos + (now - clock.at);
      if (Math.abs(predicted - pos) < 40) return; // close enough: keep gliding, no jitter
    }
    clock.pos = pos; clock.at = now; clock.ok = true;
  }
  const position = () => (!clock.ok ? S.Player.getProgress() || 0 : S.Player.isPlaying() ? clock.pos + (performance.now() - clock.at) : clock.pos);
  function startClock() { clearInterval(syncT); clock.ok = false; resync(); syncT = setInterval(resync, 1000); }
  function stopClock() { clearInterval(syncT); clock.ok = false; } // from here on the player itself is asked
  const reanchor = () => { if (open || deskWin) { clock.ok = false; resync(); } };

  // after a resize the lines move: re-centre the one being sung
  let rsT = 0;
  window.addEventListener("resize", () => { clearTimeout(rsT); rsT = setTimeout(() => { active = -2; snap = true; placePill(); Stage.reset(); }, 80); });

  /* ================= per-frame sync ================= */
  let strayed = false; // you've scrolled away from the line being sung
  const busy = () => performance.now() - userScrollAt < (marking ? 8000 : 3500);
  const tops = () => items.map((it) => it.el.offsetTop);
  const stand = (to) => { at = to; el.lines.classList.remove("hand", "drift"); el.lines.style.transform = `translateY(${-to}px)`; };
  function follow(target, before) {
    goal = target;
    if (busy()) { strayed = true; return; }
    strayed = false;
    glide(Math.max(0, target), before);
  }
  // Every line travels by itself, the next ones a moment later than the one being sung. "before" is where the lines were
  // in the list, if that changed too (the dots of a break take room).
  function glide(to, before) {
    const from = at, now = performance.now(), H = el.lyr.clientHeight;
    stand(to);
    if (still.matches || !H) return glides.clear();
    const mid = Math.max(active, 0), next = items.slice(mid + 1).find((x) => x.t != null), room = next ? Math.max(0, next.t - nowAt()) : 9999;
    const duration = Math.max(340, Math.min(Low.on ? 460 : 840, room * 0.95)), lag = BG.slow() || Low.on ? 0 : Math.min(32, room / 45);
    const moves = items.map((it, i) => {
      const n = it.el, top = n.offsetTop - to, old = (before ? before[i] : n.offsetTop) - from + left(n, now), h = n.offsetHeight;
      return (old < H + 60 && old + h > -60) || (top < H + 60 && top + h > -60) ? old - top : 0;
    });
    moves.forEach((d, i) => move(items[i].el, d, duration, d > 0 ? Math.min(6, Math.max(0, i - mid)) * lag : 0, now));
  }
  const left = (n, now) => { const g = glides.get(n); return g ? g.d * (1 - settle((now - g.t - g.delay) / g.duration)) : 0; };
  function move(n, d, duration, delay, now, more) {
    const g = glides.get(n);
    if (Math.abs(d) < 0.5 && !more) { if (g) { g.a.cancel(); glides.delete(n); } return; }
    const a = n.animate(more ? [{ translate: `0 ${d}px`, ...more, offset: 0 }] : [{ translate: `0 ${d}px` }, { translate: "0 0" }], { duration, delay, easing: SPRING, fill: "backwards" });
    g?.a.cancel();
    glides.set(n, { d, duration, delay, t: now, a });
    a.onfinish = () => { if (glides.get(n)?.a === a) glides.delete(n); };
  }
  // new lyrics, or a jump to another part of the song: the lines come in one after the other
  function arrive(px) {
    if (still.matches) return;
    const H = el.lyr.clientHeight, now = performance.now(), seen = items.filter((it) => { const top = it.el.offsetTop - at; return !it.gap && top < H && top + it.el.offsetHeight > 0; });
    seen.forEach((it, i) => move(it.el, px, 700, Math.min(8, i) * 38, now, { opacity: 0 }));
  }
  const lineTop = (n) => n.offsetTop - el.lyr.clientHeight * 0.3;
  // Opening the page or jumping in the song: be at the right line at once, fully lit
  function jump(target) {
    el.lines.classList.add("snap");
    goal = target;
    strayed = busy();
    if (!strayed) { for (const g of glides.values()) g.a.cancel(); glides.clear(); stand(Math.max(0, target)); }
    void el.lines.offsetHeight;
    requestAnimationFrame(() => requestAnimationFrame(() => el.lines.classList.remove("snap")));
  }
  let seekTo = null; // where the progress bar is being dragged to
  function showTimes(pos, dur) {
    el.t0.textContent = fmt(pos); el.t1.textContent = "-" + fmt(dur - pos);
    el.track.setAttribute("aria-valuemax", Math.round(dur / 1000)); el.track.setAttribute("aria-valuenow", Math.round(pos / 1000)); el.track.setAttribute("aria-valuetext", fmt(pos) + " of " + fmt(dur));
  }
  let lastLook = 0, drift = 0, barSeen = -1, barT = 0;
  function showBar(x) { // a jump in the song slides, normal playing doesn't
    if (barSeen >= 0 && Math.abs(x - barSeen) > 0.012) {
      el.bar.style.transition = "transform .4s cubic-bezier(.2,.7,.2,1)";
      clearTimeout(barT);
      barT = setTimeout(() => { el.bar.style.transition = ""; }, 420);
    }
    barSeen = x;
    el.bar.style.transform = `scaleX(${x})`;
  }
  // a jump made elsewhere (Spotify's own bar, media keys, a phone): don't wait for the next check
  function watchJumps() {
    if (!clock.ok) return;
    if (Math.abs((S.Player.getProgress() || 0) - position()) > 900) { if (++drift === 2) resync(); else if (drift > 12) drift = 0; } else drift = 0;
  }
  function frame(_, d) {
    if (!open) return;
    if (page === "stats") return;
    const tick = performance.now();
    countFrame(d);
    if (page === "video") { if (tick - lastLook > 120) { lastLook = tick; watchJumps(); } return Stage.frame(nowAt()); }
    if (clock.ok && tick - lastLook > 120) {
      lastLook = tick;
      watchJumps();
      // lines above can re-wrap after a font arrives: stay on the line being sung
      const n = synced && items[Math.max(active, 0)]?.el;
      if (n && active > -2 && !strayed && !busy() && Math.abs(lineTop(n) - goal) > 2) stand(Math.max(0, (goal = lineTop(n))));
    }
    const pos = position();
    const dur = S.Player.getDuration() || 0;
    const sec = Math.floor(pos / 1000);
    if (sec !== lastSec) { lastSec = sec; if (seekTo == null) showTimes(pos, dur); }
    const ratio = dur ? pos / dur : 0;
    if (Math.abs(ratio - lastRatio) > 0.0008) { lastRatio = ratio; if (seekTo == null) showBar(ratio); }
    const now = pos + offset + songOff;

    if (items.length && synced) {
      let idx = -1;
      for (let i = 0; i < items.length; i++) { if (items[i].t <= now + LEAD) idx = i; else break; }
      if (idx !== active) {
        const prev = items[active], before = snap ? null : tops();
        if (prev?.words) for (const w of prev.words) if (w.on) { w.on = false; w.s.classList.remove("on"); w.s.style.backgroundPosition = ""; }
        active = idx;
        items.forEach((it, i) => {
          it.el.classList.toggle("active", i === idx);
          if (!it.gap) it.el.dataset.d = (idx < 0 ? i === 0 : Math.abs(i - idx) === 1) ? "1" : "";
        });
        const cur = items[Math.max(idx, 0)]?.el;
        if (cur) {
          const to = lineTop(cur), far = Math.abs(to - goal) > el.lyr.clientHeight, down = to > goal;
          if (snap || far) { const px = arriving ? 26 : far && !snap ? (down ? 40 : -40) : 0; snap = false; arriving = 0; jump(to); if (px && !strayed) arrive(px); }
          else follow(to, before);
        }
      }
      else if (strayed && !busy()) follow(goal); // done scrolling: back to the line being sung, even if it's the last one
      const it = items[idx];
      if (it?.alts) for (const a of it.alts) { const on = now + LEAD >= a.t; if (on !== a.on) { a.on = on; a.el.classList.toggle("on", on); } }
      if (it?.words) {
        for (const w of it.words) {
          const on = now >= w.t;
          if (on === w.on) continue;
          w.on = on;
          if (on && now - w.t > 90) { // joined in the middle: start the fill where the singer is
            w.s.style.transition = "none";
            w.s.style.backgroundPosition = `${100 - Math.min(100, ((now - w.t) / Math.max(1, w.d)) * 100)}% 0`;
            w.s.classList.add("on");
            void w.s.offsetWidth;
            if (now < w.t + w.d) { w.s.style.transition = `background-position ${Math.round(w.t + w.d - now)}ms linear`; w.s.style.backgroundPosition = "0 0"; }
            continue;
          }
          w.s.style.backgroundPosition = "";
          // the browser animates the fade by itself, over the word's own length
          w.s.style.transition = on ? `background-position ${Math.max(120, Math.min(w.d, w.t + w.d - now))}ms linear,transform .6s ease,text-shadow .6s ease` : "none";
          w.s.classList.toggle("on", on);
        }
      } else if (it?.gap) {
        const lit = Math.floor(clamp01((now - it.t) / (it.end - it.t)) * 4);
        if (lit !== it.lit) { it.lit = lit; it.dots.forEach((d, k) => d.classList.toggle("on", lit > k)); }
      }
    } else if (items.length && !synced && dur && performance.now() - lastFollow > 500) {
      lastFollow = performance.now();
      const max = Math.max(0, el.lines.scrollHeight - el.lyr.clientHeight * 0.9), to = Math.max(0, (goal = (pos / dur) * max - el.lyr.clientHeight * 0.1));
      if (busy()) strayed = true;
      else if (arriving || snap) { arriving = 0; snap = false; stand(to); arrive(26); }
      else if (Math.abs(to - at) > 200) { strayed = false; glide(to); }
      else { strayed = false; at = to; el.lines.classList.remove("hand"); el.lines.classList.add("drift"); el.lines.style.transform = `translateY(${-to}px)`; }
    }
  }

  /* ================= shared by the desktop lyrics and the lyric video ================= */
  const nowAt = () => position() + offset + songOff;
  // what's being sung now; -1 before the first line
  function lineAt(now) { let k = -1; for (let i = 0; i < items.length; i++) { if (items[i].t <= now + LEAD) k = i; else break; } return k; }
  // draw a line again somewhere else; returns its timed words, if it has any
  function drawAgain(host, text, words, it) {
    host.textContent = "";
    if (it.el?.lang) host.lang = it.el.lang; else host.removeAttribute("lang");
    host.dir = "auto";
    const ws = words?.length ? words.map((w) => ({ t: w.t, d: w.d, text: w.text, space: w.space })) : null;
    layoutLine(host, ws ? ws.map((w) => ({ text: w.text, space: w.space, w })) : plainTokens(text), (it.el?.lang || "").split("-")[0]);
    return ws;
  }

  /* ================= desktop lyrics ================= */
  // A small window that stays above every other program: the line being sung, and the one after it.
  const canDesk = "documentPictureInPicture" in window;
  const Desk = (() => {
    let d = null, of = null, shown = "", cur = null, playing = null, bar = "", look = 0;
    const CSS = `*{box-sizing:border-box;margin:0}
html,body{height:100%;overflow:hidden;background:#25262b;color:#fff;-webkit-font-smoothing:antialiased;user-select:none;cursor:default}
body{font-family:"Inter","Pretendard Variable","Noto Sans HK",system-ui,sans-serif;font-feature-settings:"cv11","ss03"}
:lang(ja){font-family:"Inter","Zen Kaku Gothic New","Noto Sans JP",sans-serif}:lang(ko){font-family:"Pretendard Variable","Inter",sans-serif}
:lang(zh-Hant){font-family:"Inter","Noto Sans HK",sans-serif}:lang(zh-Hans){font-family:"Inter","Noto Sans SC",sans-serif}
:lang(th){font-family:"Inter","Noto Sans Thai",sans-serif}:lang(ar){font-family:"Noto Sans Arabic","Inter",sans-serif}:lang(he){font-family:"Inter","Noto Sans Hebrew",sans-serif}:lang(hi){font-family:"Inter","Noto Sans Devanagari",sans-serif}
.bg{position:fixed;inset:0;background:var(--bgf,#2a2c33)}.bg::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.06),rgba(0,0,0,.2))}
/* the cover fills the left end and melts into its own colour */
.art{position:fixed;left:0;top:0;bottom:0;width:var(--art);object-fit:cover;-webkit-mask-image:linear-gradient(90deg,#000 55%,transparent);mask-image:linear-gradient(90deg,#000 55%,transparent);transition:opacity .3s}
.art:not([src]),.art[src=""]{opacity:0}
@property --un{syntax:"<number>";inherits:true;initial-value:.42}
main{position:fixed;inset:0 16px 2px calc(var(--art) + 8px);display:flex;flex-direction:column;justify-content:center;gap:2px;text-align:left;transition:opacity .2s,translate .45s var(--sp)}
p{font-weight:700;line-height:1.28;letter-spacing:-.01em;white-space:nowrap;transform-origin:0 0}
p:empty{display:none}
p.wrap{white-space:normal;text-wrap:balance}
p.l{text-align:left;transform-origin:0 0}p.r{text-align:right;transform-origin:100% 0}
.b{opacity:.66;font-weight:600}.b.on{opacity:1}
p.wait{opacity:.66}
.ph,.wd{display:inline-block}.ph{max-width:100%}p:not(.wrap) .ph{width:max-content;max-width:none}.wd{white-space:nowrap}
.w{display:inline-block;white-space:pre-wrap}
p:is([lang^=zh],[lang=ja]) .w{white-space:pre}
.lit .w{color:transparent;background:linear-gradient(90deg,#fff 0 46%,rgba(255,255,255,var(--un)) 54% 100%) 100% 0/235% 100% no-repeat;-webkit-background-clip:text;background-clip:text}
.low .lit .w{background:none;color:rgba(255,255,255,var(--un));transition:none!important}.low .lit .w.on{color:#fff}
nav{position:fixed;inset:0 10px 2px calc(var(--art) + 2px);z-index:2;display:flex;align-items:center;gap:2px;opacity:0;transition:opacity .2s}
nav>*{translate:0 9px;transition:background .15s,opacity .15s,scale .35s var(--sp),translate .25s ease}
html:hover nav,nav:has(:focus-visible){opacity:1}html:hover main,body:has(nav :focus-visible) main{opacity:0;translate:0 -7px}
html:hover nav>*,nav:has(:focus-visible)>*{translate:none;transition:background .15s,opacity .15s,scale .35s var(--sp),translate .5s var(--sp) calc(var(--i)*22ms)}
nav>:active{scale:.86}
@media (prefers-reduced-motion:reduce){main,nav>*{translate:none!important;transition-duration:.01s!important}}
button{appearance:none;border:0;background:none;color:#fff;font:inherit;width:34px;height:34px;flex:none;border-radius:50%;display:grid;place-items:center;cursor:pointer;opacity:.86}
button:hover{background:rgba(255,255,255,.16);opacity:1}button:focus-visible{outline:2px solid #fff;outline-offset:-2px}
button svg{height:12px;width:auto;fill:currentColor}.play svg{height:15px}.full svg{height:13px}.x svg{height:11px}
.src{width:auto;min-width:0;flex:0 1 auto;height:28px;margin:0 4px 0 auto;padding:0 12px;border-radius:14px;background:rgba(255,255,255,.14);font-size:12px;font-weight:600;line-height:28px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.src:hover{background:rgba(255,255,255,.24)}.src:disabled{opacity:.6;cursor:default;background:rgba(255,255,255,.08)}.src[hidden]{display:none}.src[hidden]+.full{margin-left:auto}
.src i{font-style:normal;opacity:.7;margin-left:6px}
@media (max-width:300px){.prev,.full,.src i{display:none}.src{padding:0 9px}}
.bar{position:fixed;left:0;right:0;bottom:0;height:2px;background:rgba(255,255,255,.14)}.bar b{position:absolute;inset:0;background:rgba(255,255,255,.8);transform-origin:0 0;transform:scaleX(0)}`;
    const $ = (s) => d.querySelector(s);
    function fonts() {
      if (!d) return;
      for (const l of document.head.querySelectorAll("link[data-agl-font]")) {
        if ([...d.head.querySelectorAll("link")].some((x) => x.href === l.href)) continue;
        d.head.appendChild(Object.assign(d.createElement("link"), { rel: "stylesheet", href: l.href }));
      }
    }
    function colours() {
      if (!d) return;
      const now = el.bg.style.getPropertyValue("--bgf") || "#2a2c33", was = d.documentElement.style.getPropertyValue("--bgf"), bg = $(".bg");
      if (was === now) return;
      if (was && bg && !still.matches) {
        const old = bg.cloneNode();
        old.style.background = was;
        bg.after(old);
        old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1100, easing: "ease", fill: "forwards" }).onfinish = () => old.remove();
      }
      d.documentElement.style.setProperty("--bgf", now);
    }
    // as large as the window allows: on one row if it can be read that way, on two if not
    function fit(p, size, room) {
      p.classList.remove("wrap");
      p.style.fontSize = size + "px";
      const wide = p.parentNode.clientWidth, w = p.scrollWidth;
      if (w <= wide) return;
      const one = (size * wide) / (w + 2);
      // small letters are drawn a little wider, so measure again
      const single = (v) => { for (let i = 0; i < 4; i++, v *= Math.min(0.99, wide / (p.scrollWidth + 1))) { p.style.fontSize = v.toFixed(1) + "px"; if (p.scrollWidth <= wide) return; } };
      if (one >= size * 0.62 || one >= room * 0.6) return single(one);
      p.classList.add("wrap");
      for (let s = size * 0.86; s > 11; s *= 0.94) { p.style.fontSize = s.toFixed(1) + "px"; if (p.offsetHeight <= room && p.scrollWidth <= wide + 1) break; }
      if (parseFloat(p.style.fontSize) < one) { p.classList.remove("wrap"); single(one); }
    }
    function sizes() {
      const h = deskWin.innerHeight, a = $(".a"), b = $(".b"), two = !!b.textContent;
      d.documentElement.style.setProperty("--art", Math.round(Math.min(h, deskWin.innerWidth * 0.3)) + "px");
      const w = $("main").clientWidth, big = Math.max(15, Math.min(h * (two ? 0.29 : 0.36), w * 0.085));
      fit(a, big, h * (two ? 0.56 : 0.8));
      if (two) fit(b, b.classList.contains("on") ? big * 0.86 : Math.max(12, Math.min(big * 0.62, parseFloat(a.style.fontSize) * 0.78)), Math.max(14, h - 12 - a.offsetHeight));
    }
    const side = (p, it) => { p.classList.toggle("l", !!built?.duet && !it.alts && it.vo === "v1"); p.classList.toggle("r", !!built?.duet && !it.alts && it.vo === "v2"); };
    // Text changes by rolling up: the line that was sung leaves at the top, the next one grows into its place, and the one
    // after that comes in from below
    const spot = (p) => ({ text: p.textContent, x: p.offsetLeft, y: p.offsetTop, w: p.offsetWidth, h: p.offsetHeight, size: parseFloat(p.style.fontSize) || 16, dim: p.classList.contains("on") || p.classList.contains("a") ? 1 : 0.66 });
    function roll(draw) {
      const a = $(".a"), b = $(".b"), first = !a.textContent, wa = spot(a), wb = spot(b);
      if (!first && !still.matches) {
        d.querySelectorAll("main>[aria-hidden]").forEach((x) => x.remove());
        ghost(a, [{ opacity: wa.dim }, { opacity: 0, translate: `0 ${-Math.round(wa.h * 0.75)}px`, scale: 0.94 }], { duration: 300, easing: "cubic-bezier(.3,.1,.4,1)" });
      }
      const grows = () => wb.text && a.textContent === wb.text;
      if (!first && wb.text) { const probe = b.cloneNode(true); draw(); if (!grows() && !still.matches) { leave(probe, wb); } } else draw();
      sizes();
      if (first || still.matches) return;
      const A = spot(a), lit = a.classList.contains("lit"), dim = a.classList.contains("wait") ? 0.66 : 1, o = { duration: 520, easing: SPRING, fill: "backwards" }, right = a.classList.contains("r");
      const un = lit ? [{ "--un": 0.66 }, { "--un": 0.42 }] : [{}, {}];
      if (grows()) a.animate([{ transform: `translate(${right ? wb.x + wb.w - A.x - A.w : wb.x - A.x}px,${wb.y - A.y}px) scale(${(wb.size / A.size).toFixed(3)})`, opacity: lit ? 1 : 0.66, ...un[0] }, { transform: "none", opacity: dim, ...un[1] }], o);
      else a.animate([{ transform: `translateY(${Math.round(A.h * 0.8)}px)`, opacity: 0 }, { transform: "none", opacity: dim }], o);
      if (b.textContent) b.animate([{ transform: `translateY(${Math.round(b.offsetHeight * 0.9)}px)`, opacity: 0 }, { transform: "none", opacity: b.classList.contains("on") ? 1 : 0.66 }], { ...o, delay: 70 });
    }
    function leave(p, at) { // the waiting line, when something else comes next
      p.setAttribute("aria-hidden", "true");
      Object.assign(p.style, { position: "absolute", left: at.x - 1 + "px", top: at.y + "px", width: at.w + 2 + "px" });
      $("main").appendChild(p);
      p.animate([{ opacity: at.dim }, { opacity: 0, translate: "0 -8px" }], { duration: 180, easing: "ease-out", fill: "forwards" }).onfinish = () => p.remove();
    }
    function say(key, a, b) { // the song's name, when there is no line to show
      key += a + b;
      if (shown === key) return;
      shown = key; cur = null;
      const sl = songLang(a + b);
      roll(() => { for (const [n, s] of [["a", a], ["b", b]]) { const p = $("." + n); p.className = n; setWords(p, s, sl); } });
    }
    function line(k, waiting) {
      const it = items[k], key = k + (waiting ? "w" : "");
      if (shown === key) return;
      const same = shown === k + "w"; // it was already waiting there: it only lights up
      shown = key;
      const a = $(".a"), b = $(".b");
      let main, second = null;
      const draw = () => {
        a.className = "a" + (waiting ? " wait" : "");
        side(a, it);
        main = drawAgain(a, it.text, it.raw, it);
        b.className = "b";
        if (it.alts) { b.classList.add("on"); second = drawAgain(b, it.alts[0].text, it.alts[0].words, it); }
        else { const n = items.slice(k + 1).find((x) => x.text); if (n) { drawAgain(b, n.text, null, n); side(b, n); } else b.textContent = ""; }
        a.classList.toggle("lit", !!main && !waiting);
        b.classList.toggle("lit", !!second && !waiting);
      };
      if (same) { draw(); sizes(); if (!still.matches) a.animate([main ? { "--un": 0.66 } : { opacity: 0.66 }, main ? { "--un": 0.42 } : { opacity: 1 }], { duration: 420, easing: "ease" }); }
      else roll(draw);
      const ws = [...(main || []), ...(second || [])];
      cur = ws.length && !waiting ? ws : null;
    }
    function fill(now) {
      for (const w of cur) {
        const on = now >= w.t;
        if (on === !!w.on) continue;
        w.on = on;
        w.s.classList.toggle("on", on);
        w.s.style.transition = "none";
        w.s.style.backgroundPosition = on ? `${100 - Math.min(100, Math.max(0, ((now - w.t) / Math.max(1, w.d)) * 100))}% 0` : "";
        if (!on) continue;
        void w.s.offsetWidth;
        w.s.style.transition = `background-position ${Math.round(Math.max(90, Math.min(w.d, w.t + w.d - now)))}ms linear`;
        w.s.style.backgroundPosition = "0 0";
      }
    }
    // which lyrics these are, and how many others there are to switch to
    let lastSrc = "", ticked = 0;
    function source(t) {
      const b = $(".src"), e = t && cache.get(t.uri), c = built?.uri === t?.uri ? built?.c : null, key = [t?.uri, c?.id, e?.list.length, e?.done].join();
      if (key === lastSrc) return;
      lastSrc = key;
      b.hidden = !c;
      if (!c) return;
      const list = sorted(e || { list: [], pri: [] }), many = list.length > 1;
      b.textContent = String(c.label || "Lyrics").split(" · ")[0];
      if (many) b.appendChild(Object.assign(d.createElement("i"), { textContent: `${Math.max(0, list.findIndex((x) => x.id === c.id)) + 1}/${list.length}` }));
      b.disabled = !many;
      b.title = many ? "Switch to other lyrics for this song" : "The only lyrics found for this song";
    }
    function tick() {
      if (!deskWin) return;
      // this window's own frames: Spotify may be minimised. Paused, five a second are enough
      const next = () => deskWin?.requestAnimationFrame(tick), t = performance.now();
      if (S.Player.isPlaying()) { next(); if (t - ticked < 12.5) return; } else deskWin.setTimeout(next, 200);
      ticked = t;
      if (!open && t - look > 120) { look = t; watchJumps(); }
      const dur = S.Player.getDuration() || 0, x = (dur ? Math.min(1, position() / dur) : 0).toFixed(4), now = nowAt();
      if (x !== bar) { bar = x; $(".bar b").style.transform = `scaleX(${x})`; }
      const pl = !!S.Player.isPlaying();
      if (pl !== playing) { playing = pl; const b = $(".play"), had = b.firstElementChild; b.innerHTML = pl ? ic.pause : ic.play; if (had) pop(b); b.title = pl ? "Pause" : "Play"; b.setAttribute("aria-label", b.title); }
      if (of !== items) { of = items; shown = ""; cur = null; }
      const s = info();
      swapPicture($("img.art:not(.was)"), s ? el.img.getAttribute("src") || "" : "");
      source(s);
      const name = () => say("song ", s ? shortTitle(s) : "Nothing playing", s?.artist || "");
      if (!items.length || !synced) return name();
      const k = lineAt(now);
      if (items[k]?.text) { line(k, false); if (cur) fill(now); return; }
      // before the first line, the song's name; in a break, the line that comes next, waiting
      const n = items.findIndex((y, i) => i > k && y.text);
      if (n < 0 || (k <= 0 && items[n].t - now > 4000)) return name();
      line(n, true);
    }
    function shut() { // a short fade, then the window goes
      const w = deskWin;
      if (!w) return;
      if (still.matches) return w.close();
      d.body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, easing: "ease-in", fill: "forwards" });
      setTimeout(() => w.close(), 120);
    }
    async function show() {
      let w, size = {};
      try { size = JSON.parse(ls.get("agl:mini") || "{}"); } catch {}
      try { w = await window.documentPictureInPicture.requestWindow({ width: size.w || 400, height: size.h || 84, disallowReturnToOpener: true }); }
      catch (e) { fault("desktop lyrics", e); return toast("Couldn't open the mini lyrics"); }
      deskWin = w; d = w.document; of = null; shown = ""; playing = null; bar = ""; lastSrc = "";
      d.title = "Lyrics";
      d.head.appendChild(Object.assign(d.createElement("style"), { textContent: CSS }));
      const bt = (c, label, icon) => `<button class="${c}" title="${label}" aria-label="${label}">${icon}</button>`;
      d.body.innerHTML = `<div class="bg"></div><div><img class="art" alt=""></div><nav>${bt("prev", "Previous", ic.prev)}<button class="play"></button>${bt("next", "Next", ic.next)}<button class="src" hidden></button>${bt("full", "Open the lyrics page", ic.full)}${bt("x", "Close", ic.close)}</nav><main><p class="a"></p><p class="b"></p></main><div class="bar"><b></b></div>`;
      fonts(); colours(); Low.show();
      d.documentElement.style.setProperty("--sp", SPRING);
      d.querySelectorAll("nav>*").forEach((b, i) => b.style.setProperty("--i", i));
      if (!still.matches) {
        d.querySelector("img.art").animate([{ opacity: 0, scale: 1.12, offset: 0 }], { duration: 700, easing: SPRING });
        $("main").animate([{ opacity: 0, translate: "14px 0", offset: 0 }], { duration: 620, delay: 80, easing: SPRING, fill: "backwards" });
      }
      $(".prev").onclick = () => S.Player.back();
      $(".next").onclick = () => S.Player.next();
      $(".play").onclick = () => S.Player.togglePlay();
      $(".src").onclick = () => { cycleSource(); };
      $(".full").onclick = () => { shut(); setOpen(true, "lyrics"); try { window.focus(); } catch {} };
      $(".x").onclick = shut;
      d.addEventListener("keydown", (e) => {
        if (e.key === "Escape" || (e.altKey && e.code === "KeyD")) { e.preventDefault(); shut(); }
        else if (e.code === "Space" && e.target.tagName !== "BUTTON") { e.preventDefault(); S.Player.togglePlay(); }
      });
      let rt = 0;
      w.addEventListener("resize", () => {
        if (deskWin !== w) return;
        sizes();
        clearTimeout(rt);
        rt = setTimeout(() => { if (deskWin === w && w.innerWidth > 100) ls.set("agl:mini", JSON.stringify({ w: w.innerWidth, h: w.innerHeight })); }, 400);
      });
      d.fonts?.addEventListener?.("loadingdone", () => { if (deskWin === w) sizes(); });
      w.addEventListener("pagehide", () => {
        if (deskWin !== w) return;
        deskWin = d = cur = null;
        el.desk.classList.remove("lit");
        document.documentElement.classList.remove("agl-mini-on");
        if (!open) stopClock();
      });
      el.desk.classList.add("lit");
      document.documentElement.classList.add("agl-mini-on");
      if (!open) startClock();
      w.requestAnimationFrame(tick);
    }
    return { fonts, colours, toggle() { if (!canDesk) return; if (deskWin) shut(); else show(); } };
  })();

  /* ================= lyric video ================= */
  // The song as a lyric video. Each song gets one look, from how fast it is sung and the colours of its cover:
  //   still   slow, quiet cover      one or two light serif lines with a lot of air
  //   ink     slow or medium         small white lines beside large ones in the cover's colour, clearing together
  //   drift   medium, vivid cover    serif lines in different sizes, stepping across the screen
  //   poster  fast, vivid cover      a heavy block where every line is as wide as the next
  //   echo    fast, quiet cover      one line, repeated faintly above and below
  // A chorus line stands alone around its main word. Chinese and Japanese run in columns from the right.
  const VFONT = { latin: ["v-serif", '"Source Serif 4"'], "zh-Hant": ["v-hk", '"Noto Serif HK"'], "zh-Hans": ["v-sc", '"Noto Serif SC"'], ja: ["v-jp", '"Noto Serif JP"'], ko: ["v-kr", '"Noto Serif KR"'] };
  Object.assign(FONT_URL, {
    "v-serif": "https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,200..900;1,8..60,200..900&display=swap",
    "v-hk": gf("Noto+Serif+HK"), "v-sc": gf("Noto+Serif+SC"), "v-jp": gf("Noto+Serif+JP"), "v-kr": gf("Noto+Serif+KR"),
    "v-mincho": "https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500;800&display=swap",
  });
  const Stage = (() => {
    let of = null, from = null, look = "ink", pages = [], pageOf = [], cur = -9, sc = null;
    const calm = matchMedia("(prefers-reduced-motion: reduce)"), EASE = "cubic-bezier(.16,.84,.3,1)";
    // how much there is to read: a Chinese, Japanese or Korean character counts for about two letters
    const weight = (s) => [...s].reduce((n, c) => n + (HAN.test(c) || KANA.test(c) || HANGUL.test(c) ? 2 : /\s/.test(c) ? 0.5 : 1), 0);
    const langAt = (it) => it.el?.lang || "";
    const upright = (it) => /^(zh|ja)/.test(langAt(it)) && !/[A-Za-z0-9]/.test(it.text);
    function lookFor(list) {
      let w = 0, ms = 0;
      for (const it of list) if (it.text) { w += weight(it.text); ms += it.raw?.length ? Math.max(300, it.raw.at(-1).t + it.raw.at(-1).d - it.t) : Math.min(it.end - it.t, 7000); }
      const pace = ms ? (w / ms) * 1000 : 0, vivid = (lastDesign?.dom.c || 0) > 0.09;
      return pace < 5.5 ? (vivid ? "ink" : "still") : pace < 10 ? (vivid ? "drift" : "ink") : vivid ? "poster" : "echo";
    }
    // the word a chorus line is about: its longest, and of those the last
    const SMALL = new Set("the and that this with you your for from but not are was were have has had what when where they them then than will just all its it's i'm into over".split(" "));
    function keyWord(text, lang) {
      let words;
      const lg = (lang || "").split("-")[0], cuts = /^(zh|ja)$/.test(lg) && pieces({ text, el: { lang } });
      if (cuts) words = cuts;
      else try { words = [...new Intl.Segmenter(lang || "en", { granularity: "word" }).segment(text)].filter((x) => x.isWordLike).map((x) => x.segment); } catch { words = text.split(/[\s,.!?]+/); }
      const ok = words.filter((x) => !SMALL.has(x.toLowerCase()) && [...x].length <= 12), w = (x) => Math.min(weight(x), 9) + (lg === "ja" && HAN.test(x) ? 3 : 0);
      return ok.reduce((a, b) => (w(b) >= w(a) ? b : a), ok[0] || "");
    }
    // a line's whole words, and whether two lines are built alike: 風吹過山 / 雨打過窗, 帶我飛過海洋 / 帶我走過沙漠, "I was the sea" / "I was the shore"
    function pieces(it) {
      const lg = langAt(it).split("-")[0], ps = it.text.trim().split(/\s+/).filter((x) => norm(x));
      return /^(zh|ja)$/.test(lg) ? ps.flatMap((p) => { const c = [0, ...(breakPoints(p, lg) || []), p.length]; return c.slice(1).map((n, i) => p.slice(c[i], n)); }) : ps;
    }
    function alike(x, y) {
      if (!x?.text || !y?.text || langAt(x) !== langAt(y) || x.alts || y.alts) return false;
      const a = pieces(x).map(norm), b = pieces(y).map(norm), cjk = /^(zh|ja)/.test(langAt(x));
      const p = cjk ? [...a.join("")] : a, q = cjk ? [...b.join("")] : b, n = Math.min(p.length, q.length), far = Math.abs(p.length - q.length);
      if (n < (cjk ? 3 : 2) || far > 1) return false;
      let same = 0, head = 0, tail = 0;
      for (let i = 0; i < n; i++) if (p[i] === q[i]) same++;
      while (head < n && p[head] === q[head]) head++;
      while (tail < n && p.at(-1 - tail) === q.at(-1 - tail)) tail++;
      if (Math.max(head, tail) >= 2 && Math.max(head, tail) >= n * 0.3) return true; // begins or ends the same
      if (far) return false;
      return same >= n * (cjk ? 0.25 : 0.4) || (cjk && a.length > 1 && a.length === b.length && a.every((w, i) => w.length === b[i].length)); // or the same words' lengths, in the same order
    }
    const ROOM = { ink: [4, 100], drift: [3, 84], poster: [4, 110], still: [2, 60], echo: [1, 999] };
    function planFor(list) {
      const times = {};
      let n = 0, again = 0;
      for (const it of list) if (it.text) { const k = norm(it.text); times[k] = (times[k] || 0) + 1; }
      for (const it of list) if (it.text) { n++; if (times[norm(it.text)] > 1) again++; }
      const most = Math.max(0, ...Object.values(times)), all = again > n * 0.6; // nearly everything repeats: only the most sung line is the chorus
      pages = []; pageOf = [];
      let p = null, room = 0, prev = null;
      list.forEach((it, i) => {
        if (!it.text) { p = null; return; }
        const k = norm(it.text), w = weight(it.text), kind = it.alts ? "two" : w <= 40 && (all ? times[k] === most && most > 2 : times[k] > 1) ? "hero" : "verse", up = upright(it);
        // two lines built alike stay on one page: if only the first would fit, both go to the next
        const mate = list[i + 1], split = p && kind === "verse" && p.kind === "verse" && ROOM[look][0] > 1 && !alike(prev, it) && alike(it, mate) && (p.at.length + 2 > ROOM[look][0] || room + w + weight(mate.text) > ROOM[look][1]);
        const joins = !split && p && kind === "verse" && p.kind === "verse" && p.up === up && p.at.length < ROOM[look][0] && room + w <= ROOM[look][1] && it.t - prev.t < 9000;
        if (!joins) { pages.push((p = { kind, up, at: [], n: pages.length })); room = 0; }
        p.at.push(i); room += w; prev = it; pageOf[i] = p;
      });
      // v: which of a look's arrangements a page gets. The next one each time, but the same again for a page built like the one before
      pages.forEach((p, n) => {
        const o = pages[n - 1];
        p.v = !o ? 0 : o.kind === p.kind && o.at.length === p.at.length && p.at.every((i, k) => alike(list[o.at[k]], list[i])) ? o.v : o.v + 1;
      });
    }
    function clear() { if (sc) for (const a of sc.anims) a.cancel(); sc = null; el.stage.textContent = ""; }
    function scene(cls, t0) {
      const n = document.createElement("div");
      n.className = "vd " + cls;
      el.stage.appendChild(n);
      return (sc = { el: n, t0, anims: [], timed: !!(items.length && synced) });
    }
    const play = (node, frames, o) => { const a = node.animate(frames, { fill: "both", ...o }); sc.anims.push(a); return a; };
    // as large as fits, without ever cutting a word
    function fit(node, size, w, h) {
      // a vertical block reports its own width wrong when its columns wrap: ask the lines, and the words, since one long word can stick out of its line
      const size2 = () => { const r = [node, ...node.querySelectorAll(".vd-l,.wd")].map((x) => x.getBoundingClientRect()); return [Math.max(...r.map((x) => x.right)) - Math.min(...r.map((x) => x.left)), Math.max(...r.map((x) => x.bottom)) - Math.min(...r.map((x) => x.top))]; };
      const ok = (v) => { node.style.fontSize = v.toFixed(1) + "px"; const [a, b] = size2(); return a <= w + 1 && b <= h + 1; };
      if (ok(size)) return size;
      let lo = size * 0.1, hi = size;
      for (let i = 0; i < 7; i++) { const mid = (lo + hi) / 2; if (ok(mid)) lo = mid; else hi = mid; }
      ok(lo);
      return lo;
    }
    // how words arrive: [how far they float in, in em; shortest, longest]. Always longer than a syllable, so that one word is still settling while
    // the next comes in and the line moves as one. Only opacity and transform: the graphics card does those by itself, without repainting.
    const IN = { ink: [0.24, 620, 900], still: [0.16, 1000, 1500], drift: [0.32, 760, 1100], poster: [0.4, 520, 760], echo: [0.14, 420, 620] };
    const FADE = [{ opacity: 0 }, { opacity: 1 }], FLOAT = "cubic-bezier(.22,.8,.24,1)";
    // up from below; columns come down the way they are read, and drift comes in from the side
    const from3 = (kind, cols) => { const d = IN[kind][0]; return cols ? `translate3d(0,${-d}em,0)` : kind === "drift" ? `translate3d(${-d}em,0,0)` : `translate3d(0,${d}em,0)`; };
    function bring(host, ws, it, kind) {
      const [, a, b] = IN[kind], t0 = sc.t0, f = calm.matches ? FADE : [{ opacity: 0, transform: from3(kind, !!host.closest(".cols")) }, { opacity: 1, transform: "translate3d(0,0,0)" }];
      // no word timing: the whole line comes in as one soft wave, not a guess at each word
      if (!ws) return [...host.querySelectorAll(".wd")].forEach((p, i) => play(p, f, { delay: Math.max(0, it.t - LEAD - t0) + Math.min(i, 12) * 40, duration: b, easing: FLOAT }));
      for (const w of ws) {
        if (!w.s.isConnected) continue;
        play(w.s, f, { delay: Math.max(0, w.t - t0 - 90), duration: Math.max(a, Math.min(b, w.d * 1.6)), easing: FLOAT });
      }
    }
    const put = (host, cls) => Object.assign(host.appendChild(document.createElement("div")), { className: cls });
    const faces = () => (look === "poster" || look === "echo" ? "" : look === "still" ? " serif book" : " serif");
    // the cover and the names: before the first line, in long breaks, and when there is nothing to animate
    function card(t0, end, note = "") {
      const s = info(), key = (s?.uri || "") + t0 + note;
      const same = sc?.card === key && sc.timed === !!(items.length && synced); // lyrics came in while it was up: leave it
      if (!same) {
        clear();
        scene("card" + faces(), t0).card = key;
        const art = el.img.getAttribute("src"), sl = songLang((s?.title || "") + (s?.artist || ""));
        if (art) sc.el.appendChild(Object.assign(new Image(), { alt: "", src: art }));
        setWords(sc.el.appendChild(document.createElement("h2")), s ? shortTitle(s) : "Nothing playing", sl);
        setWords(sc.el.appendChild(document.createElement("p")), s?.artist || "", sl);
        if (note) sc.el.appendChild(Object.assign(document.createElement("small"), { textContent: note }));
        [...sc.el.children].forEach((n, i) => play(n, calm.matches ? FADE : [{ opacity: 0, transform: "translate3d(0,14px,0)" }, { opacity: 1, transform: "translate3d(0,0,0)" }], { delay: 80 + i * 90, duration: 900, easing: FLOAT }));
      }
      if (Number.isFinite(end)) play(sc.el, [{ opacity: 1 }, { opacity: 0 }], { delay: Math.max(0, end - t0 - LEAD - 380), duration: 380 });
    }
    // [size of the page's type, what each line is: s small, c in the cover's colour, i1-i3 how far it steps in]
    const DRAW = {
      ink: [0.086, [["s", "c i1", "s i2", "c"], ["c", "s i2", "c i1", "s"]]],
      drift: [0.082, [["", "s i2", "c i1"], ["s i1", "", "c i2"], ["c", "i1", "s i3"]]],
      still: [0.046, [["", ""]]],
      poster: [0.2, [["", "c", "", ""], ["c", "", "", "c"]]],
    };
    function verse(p) {
      const W = el.stage.clientWidth, H = el.stage.clientHeight, m = Math.min(W, H * 1.9), duet = !!built?.duet, its = p.at.map((i) => items[i]);
      const cols = p.up, place = cols ? (/still|poster|echo/.test(look) || p.v % 3 === 2 ? " mid" : "") : look === "ink" ? [" left", " low", ""][p.v % 3] : look === "drift" ? [" left", "", " low"][p.v % 3] : "";
      scene(look + faces() + (cols ? " cols" : "") + place, its[0].t - LEAD);
      const body = put(sc.el, "vd-b"), maxW = W * 0.84, maxH = H * 0.74;
      if (look === "echo") return wall(body, its[0], cols, m, W, H);
      const [size, sets] = DRAW[look], set = sets[p.v % sets.length], lines = [];
      // lines built alike share one style: the same size, colour and way of arriving, one under the other
      const group = [], style = [];
      its.forEach((it, i) => group.push(i && alike(its[i - 1], it) ? group[i - 1] : i ? group[i - 1] + 1 : 0));
      group.forEach((g, i) => { const big = group.filter((x) => x === g).length > 1 && /^s/.test(set[g]) && group.at(-1) === 0; style[i] = big ? set.find((x) => !/^s/.test(x)) : set[g]; });
      if (cols) body.style.height = Math.round(maxH) + "px"; else body.style.maxWidth = Math.round(maxW) + "px";
      its.forEach((it, i) => {
        const h = put(body, `vd-l ${its.length === 1 ? "" : style[i]}${duet && it.vo === "v2" ? " r" : ""}${i && group[i] === group[i - 1] ? " as" : ""}`), ws = drawAgain(h, it.text, it.raw, it);
        if (cols && [...it.text.trim()].length <= 5) h.classList.add("short");
        lines.push([h, ws, it]);
        if (it.bg0?.length) { const b = put(body, "vd-l bg"); lines.push([b, drawAgain(b, "", it.bg0, it), it]); }
      });
      if (look === "poster") {
        // every line as long as the longest the block allows
        body.style.fontSize = "100px";
        if (!cols) for (const [h, , it] of lines) { // a long line takes two or three rows rather than going small
          const rows = h.classList.contains("bg") ? 1 : Math.min(3, Math.round(weight(it.text) / 20));
          if (rows > 1) { h.style.width = Math.max(h.offsetWidth / rows / 100 + 1.1, ...[...h.querySelectorAll(".wd")].map((x) => x.offsetWidth / 100)).toFixed(2) + "em"; h.style.whiteSpace = "normal"; }
        }
        const wide = (h) => { const r = [...h.querySelectorAll(".wd")].map((x) => x.getBoundingClientRect()); return cols ? h.offsetHeight : Math.max(...r.map((x) => x.right)) - Math.min(...r.map((x) => x.left)); };
        const len = lines.map(([h]) => wide(h)), most = Math.max(...len);
        lines.forEach(([h], i) => { if (!h.classList.contains("bg")) h.style.fontSize = Math.min(3.2, most / Math.max(1, len[i])).toFixed(3) + "em"; });
      }
      fit(body, m * size, maxW, maxH);
      if (cols) { const r = lines.map(([h]) => h.getBoundingClientRect()); body.style.height = Math.ceil(Math.max(...r.map((x) => x.bottom)) - body.getBoundingClientRect().top) + "px"; }
      for (const [h, ws, it] of lines) bring(h, ws, it, look);
    }
    // one line, and the same line faintly filling the screen, rows sliding past each other
    function wall(body, it, cols, m, W, H) {
      const long = weight(it.text) > 44 || (cols && /\s/.test(it.text.trim())), h = put(body, "vd-l"), ws = drawAgain(h, it.text, it.raw, it);
      if (long) { h.style.whiteSpace = "normal"; h.style.textAlign = "center"; body.style[cols ? "maxHeight" : "maxWidth"] = Math.round((cols ? H : W) * 0.8) + "px"; }
      const px = fit(body, m * 0.1, W * (cols && !long ? 1 : 0.86), H * (cols ? 0.8 : 0.5));
      bring(h, ws, it, "echo");
      if (long) return;
      const step = px * 1.1, rows = Math.min(4, Math.ceil(((cols ? W : H) / 2 - step / 2) / step));
      for (let r = 1; r <= rows; r++) for (const side of [-1, 1]) {
        const g = sc.el.appendChild(h.cloneNode(true)), v = side * r * step, slide = (r % 2 ? 1 : -1) * px * 0.45, at = (x) => (cols ? `translate(${v}px,${x}px)` : `translate(${x}px,${v}px)`);
        g.className = "vd-l o" + (r > 2 ? " far" : "");
        g.style.cssText = `position:absolute;font-size:${px.toFixed(1)}px;${cols ? "writing-mode:vertical-rl;" : ""}`;
        g.setAttribute("aria-hidden", "true");
        g.querySelectorAll(".w").forEach((x) => (x.style.cssText = ""));
        play(g, calm.matches ? [{ transform: at(0) }, { transform: at(0) }] : [{ transform: at(-slide) }, { transform: at(slide) }], { duration: Math.max(800, it.end - it.t) });
        play(g, [{ opacity: 0 }, {}], { delay: 60 * r, duration: 260 });
      }
    }
    // choruses built alike lift the word at the same place: this is its place among the line's words
    function keyPlace(i) {
      const it = items[i], o = pageOf[i - 1], ps = pieces(it).map(norm);
      if (o?.kind === "hero" && alike(items[i - 1], it) && pieces(items[i - 1]).length === ps.length) return keyPlace(i - 1);
      return ps.lastIndexOf(norm(keyWord(it.text, langAt(it))));
    }
    function hero(p) {
      const it = items[p.at[0]], W = el.stage.clientWidth, H = el.stage.clientHeight, m = Math.min(W, H * 1.9), cols = p.up;
      scene("hero " + look + faces() + (cols ? " cols mid" : ""), it.t - LEAD);
      const word = pieces(it)[keyPlace(p.at[0])] || keyWord(it.text, langAt(it)), alone = !word || norm(word) === norm(it.text), body = put(sc.el, "vd-b"), h = put(body, "vd-l"), ws = drawAgain(h, it.text, it.raw, it);
      const key = alone ? null : [...h.querySelectorAll(".wd")].filter((x) => norm(x.textContent) === norm(word)).at(-1);
      body.style[cols ? "maxHeight" : "maxWidth"] = Math.round(cols ? H * 0.7 : W * 0.84) + "px";
      if (key) {
        // the word takes most of the width; the rest of the line stays small around it
        const base = m * 0.05;
        body.style.fontSize = base + "px";
        key.classList.add("key");
        const own = key.getBoundingClientRect(), r = document.createRange();
        r.selectNodeContents(key);
        const now = r.getBoundingClientRect(), len = Math.max(1, cols ? now.height || own.height : now.width || own.width);
        key.style.fontSize = Math.max(1.9, Math.min(cols ? 3 : 4.6, ((cols ? H * 0.6 : W * 0.62) / len))).toFixed(2) + "em";
        fit(body, base, W * 0.84, H * 0.72);
        const inKey = (w) => key.contains(w.s);
        if (!ws) bring(h, null, it, look);
        else { bring(h, ws.filter((w) => !inKey(w)), it, look); bring(key, ws.filter(inKey), it, "still"); } // the big word takes its time
        return;
      }
      // the word alone, or one that can't be lifted out of its line: the line large, the word faint behind it
      const big = alone ? null : put(sc.el.insertBefore(Object.assign(document.createElement("div"), { className: "vd-big" }), body), "");
      if (alone) h.style.color = "var(--vd-c,#fff)";
      fit(body, m * (big ? 0.066 : 0.15), W * 0.84, H * 0.7);
      bring(h, ws, it, look);
      if (!big) return;
      big.textContent = word;
      if (langAt(it)) big.lang = langAt(it);
      fit(big, H * 0.82, W * 0.94, H * 0.94);
      play(big, [{ opacity: 0 }, {}], { duration: 700, easing: EASE });
    }
    function pair(p) {
      const it = items[p.at[0]], W = el.stage.clientWidth, H = el.stage.clientHeight, m = Math.min(W, H * 1.9);
      scene("two " + look + faces(), it.t - LEAD);
      const body = put(sc.el, "vd-b" + (it.vo === "v2" ? " turn" : "")), a = put(body, "vd-l va"), b = put(body, "vd-l vb");
      const rows = [[a, drawAgain(a, it.text, it.raw, it)], [b, drawAgain(b, it.alts[0].text, it.alts[0].words, it)]];
      for (const [h, ws] of rows) { h.style.whiteSpace = "normal"; h.style.maxWidth = Math.round(W * 0.38) + "px"; fit(h, m * 0.06, W * 0.38, H * 0.6); bring(h, ws, it, look); }
    }
    function draw(p) {
      clear();
      (p.kind === "two" ? pair : p.kind === "hero" ? hero : verse)(p);
      // (the song's last line is followed by the closing card before its own end)
      const k = p.at.at(-1), last = items[k], end = Math.min(last.end, items[k + 1]?.t ?? Infinity), long = Math.max(300, end - LEAD - sc.t0), out = Math.min(460, (end - last.t) * 0.25);
      // romanised or translated lines come along, one line at a time
      for (const i of p.at) [...(items[i].el?.querySelectorAll(".sub") || [])].forEach((s) => {
        const c = sc.el.appendChild(s.cloneNode(true)), d = Math.max(300, items[i].end - items[i].t);
        c.className = "vd-s";
        play(c, [{ opacity: 0 }, { opacity: 0.85, offset: Math.min(0.2, 200 / d) }, { opacity: 0.85, offset: 1 - Math.min(0.2, 160 / d) }, { opacity: 0 }], { delay: items[i].t - LEAD - sc.t0, duration: d });
      });
      // the page clears as one, just before the next
      play(sc.el, calm.matches ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: "translate3d(0,0,0)" }, { opacity: 0, transform: p.up ? "translate3d(1.6vh,0,0)" : "translate3d(0,-1.6vh,0)" }], { delay: long - out, duration: out, easing: "cubic-bezier(.45,0,.75,.6)" });
      sc.page = p;
    }
    function show(k) {
      const c = built?.uri === info()?.uri ? built?.c : null;
      if (!items.length || !synced) return card(0, Infinity, c?.instrumental ? "Instrumental" : items.some((x) => x.text) ? "These lyrics have no timing, so they can't be animated" : "");
      if (k <= 0 && !items[k]?.text) return card(0, items.find((x) => x.text)?.t ?? Infinity);
      if (!items[k].text) return card(items[k].t - LEAD, items[k + 1]?.text ? items[k].end : Infinity);
      if (sc?.page !== pageOf[k]) draw(pageOf[k]);
    }
    // the typefaces this song needs; drawn again once they are here, since sizes depend on them
    function faceLoad() {
      if (!faces()) return;
      const by = {}, mine = of;
      for (const it of items) if (it.text) { const lg = VFONT[langAt(it)] ? langAt(it) : "latin"; by[lg] = (by[lg] || "") + it.text; if (lg !== "latin") by.latin ||= "a"; }
      if (look === "still" && by.ja) ensureFont("v-mincho");
      const jobs = Object.entries(by).map(async ([lg, text]) => {
        const [key, fam] = VFONT[lg];
        ensureFont(key);
        const link = document.querySelector(`link[data-agl-font="${key}"]`);
        if (link && !link.sheet) await new Promise((r) => { link.addEventListener("load", r, { once: true }); link.addEventListener("error", r, { once: true }); });
        const chars = [...new Set(text)].join("");
        await Promise.all([500, 900].map((w) => document.fonts.load(`${w} 60px ${fam}`, chars)));
      });
      timeout(Promise.all(jobs), 8000).then(() => { if (of === mine && page === "video" && sc?.page) { sc.page = null; cur = -9; } }, () => {});
    }
    function frame(now) {
      if (of !== items || from !== lastDesign) {
        const was = look, fresh = of !== items;
        of = items; from = lastDesign;
        const { c, h } = from?.acc || { c: 0 }; // a light tint of the cover's strongest colour, always readable on the page
        el.stage.style.setProperty("--vd-c", c > 0.035 ? Col.hex(Col.lch(0.9, Math.max(0.07, Math.min(0.12, c)), h)) : "#fff");
        look = lookFor(items);
        if (fresh || was !== look) { planFor(items); cur = -9; if (sc) sc.page = null; faceLoad(); }
      }
      const k = items.length && synced ? lineAt(now) : -1;
      if (k !== cur) { const was = cur; cur = k; if (!(was === -1 && k === 0 && !items[0].text)) show(k); }
      if (!sc?.timed) return;
      // the animations follow the song's clock: seeking, pausing and late joins all land on the right moment
      // a small difference is made up by running a little faster or slower, which nobody sees; only a real jump in the song jumps here too
      const on = !!S.Player.isPlaying(), want = Math.max(0, now - sc.t0), lead = sc.anims.find((a) => a.playState === "running" && a.currentTime != null);
      const off = lead ? want - lead.currentTime : 0, jump = !lead || Math.abs(off) > 450, rate = Math.abs(off) < 25 ? 1 : 1 + Math.max(-0.2, Math.min(0.2, off / 700));
      const turn = !jump && Math.abs(rate - (sc.rate || 1)) > 0.03;
      if (turn) sc.rate = rate;
      for (const a of sc.anims) {
        const end = a.effect.getComputedTiming().endTime, at = Math.min(want, end);
        if (a.currentTime == null || (jump && Math.abs(a.currentTime - at) > 25)) a.currentTime = at;
        else if (turn && a.playState === "running") a.updatePlaybackRate(rate);
        if (!on) { if (a.playState === "running") a.pause(); } else if (a.playState === "paused" && at < end) a.play();
      }
    }
    return { frame, reset() { cur = -9; if (sc) sc.card = sc.page = null; }, stop() { clear(); cur = -9; }, get look() { return look; }, set look(v) { look = v; planFor(items); cur = -9; if (sc) sc.page = null; faceLoad(); }, get pages() { return pages; }, alike };
  })();

  /* ================= lyric cards ================= */
  // Pick a few lines and get a picture of them in the album's colours.
  const CARD = { square: [1080, 1080], story: [1080, 1920], wide: [1600, 900] };
  const CARD_MAX = 6;
  const FONT_OF = { ja: `Inter, "Zen Kaku Gothic New", "Noto Sans JP"`, ko: `"Pretendard Variable", Inter`, "zh-Hant": `Inter, "Noto Sans HK"`, "zh-Hans": `Inter, "Noto Sans SC"`, th: `Inter, "Noto Sans Thai"`, ar: `"Noto Sans Arabic", Inter`, he: `Inter, "Noto Sans Hebrew"`, hi: `Inter, "Noto Sans Devanagari"` };
  const famOf = (lg) => (FONT_OF[lg] || `Inter, "Noto Sans HK", "Pretendard Variable"`) + ", sans-serif";
  const noRuby = (s) => String(s).replace(/\u2983[^\u2984]*\u2984/g, "");
  const linesOf = (it) => [it.text, ...(it.alts || []).map((a) => a.text)].map(noRuby);
  let cardPick = new Set(), cardShape = CARD[ls.get("agl:card")] ? ls.get("agl:card") : "square", cardLines = [], cardTok = 0;
  function openCard() {
    cardLines = items.filter((it) => it.text);
    if (!cardLines.length) return toast("No lyrics to make a card from");
    const sung = synced ? items.slice(0, Math.max(0, lineAt(nowAt())) + 1).reverse().find((x) => x.text) : null;
    const at = Math.max(0, cardLines.indexOf(sung));
    cardPick = new Set(cardLines[at + 1] ? [at, at + 1] : [at]);
    el.cardList.textContent = "";
    const sl = songLang(cardLines.map((x) => x.text).join(""));
    cardLines.forEach((it, i) => {
      const b = document.createElement("button");
      b.className = "agl-b cd-l";
      b.dataset.i = i;
      b.textContent = linesOf(it).join(" / ");
      setLang(b, it.text, sl);
      el.cardList.appendChild(b);
    });
    el.card.hidden = false;
    paintCard();
    const first = el.cardList.children[at];
    el.cardList.scrollTop = first.offsetTop - el.cardList.clientHeight / 3;
    first.focus({ preventScroll: true });
  }
  function closeCard() { if (el.card.hidden) return false; el.card.hidden = true; el.cardView.textContent = ""; return true; }
  function paintCard() {
    [...el.cardList.children].forEach((b, i) => { b.classList.toggle("on", cardPick.has(i)); b.setAttribute("aria-pressed", String(cardPick.has(i))); });
    for (const b of el.card.querySelectorAll("[data-shape]")) b.classList.toggle("on", b.dataset.shape === cardShape);
    drawCard().catch((e) => fault("lyric card", e));
  }
  // break a line the way the lyrics page does: between phrases, then between whole words, in rows of similar length
  function cardRows(x, text, lang, wide) {
    const size = (str) => x.measureText(str).width;
    const phrases = text.trim().split(/\s+/).map((p) => {
      const cuts = [0, ...[...(breakPoints(p, lang) || [])].filter((n) => n > 0 && n < p.length).sort((a, b) => a - b), p.length];
      return { p, words: cuts.slice(1).map((c, i) => p.slice(cuts[i], c)) };
    });
    const wrap = (w) => {
      const rows = [];
      let r = "";
      for (const { p, words } of phrases) {
        if (size(r + (r ? " " : "") + p) <= w) { r += (r ? " " : "") + p; continue; }
        if (r) rows.push(r);
        r = "";
        for (const b of words) { if (r && size(r + b) > w) { rows.push(r); r = b; } else r += b; } // a phrase wider than a whole row
      }
      if (r) rows.push(r);
      return rows;
    };
    let best = wrap(wide);
    const n = best.length;
    if (n > 1) for (let w = wide * 0.96; w > wide * 0.5; w *= 0.96) { const r = wrap(w); if (r.length > n || r.some((s) => size(s) > w)) break; best = r; }
    return best;
  }
  async function drawCard() {
    const my = ++cardTok, t = info() || {}, [W, H] = CARD[cardShape], picked = [...cardPick].sort((a, b) => a - b).map((i) => cardLines[i]), cover = el.img.getAttribute("src");
    const im = cover && (await new Promise((res) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = () => res(null); i.src = cover; }));
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const x = cv.getContext("2d"), least = Math.min(W, H), pad = Math.round(least * 0.085);
    const texts = picked.flatMap((it) => linesOf(it).map((s) => ({ s, lg: it.el?.lang || "" })));
    const title = t.title ? shortTitle(t) : "", artist = t.artist || "", sl = songLang(title + artist + (t.album || "")), tl = langOf(title, sl), al = langOf(artist, sl);
    const want = [...texts.map((l) => [700, l.lg, l.s]), [700, tl, title], [500, al, artist]].filter((w) => w[2]);
    try { await timeout(Promise.all(want.map(([w, lg, s]) => document.fonts.load(`${w} 60px ${famOf(lg)}`, s))), 4000); } catch {}
    if (my !== cardTok) return;
    // the same colours as the page behind
    const f = lastDesign?.fields || [[42, 44, 51], [60, 62, 72], [50, 52, 62], [70, 70, 80]];
    x.fillStyle = Col.hex(f[0]);
    x.fillRect(0, 0, W, H);
    for (const [i, cx, cy, r] of [[1, 0.15, 0.2, 0.85], [2, 0.88, 0.75, 0.9], [3, 0.75, 0.08, 0.6]]) {
      const g = x.createRadialGradient(W * cx, H * cy, 0, W * cx, H * cy, Math.max(W, H) * r), c = (f[i] || f[0]).map(Math.round).join();
      g.addColorStop(0, `rgba(${c},1)`); g.addColorStop(0.5, `rgba(${c},.45)`); g.addColorStop(1, `rgba(${c},0)`);
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
    }
    x.fillStyle = "rgba(0,0,0,.12)";
    x.fillRect(0, 0, W, H);
    // who it's by, along the bottom
    const art = Math.round(least * 0.12), by = H - pad - art;
    let tx = pad;
    if (im) {
      const s = Math.min(im.width, im.height);
      x.save(); x.beginPath(); x.roundRect(pad, by, art, art, art * 0.09); x.clip();
      x.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, pad, by, art, art);
      x.restore();
      tx += art + Math.round(art * 0.22);
    }
    x.fillStyle = "#fff";
    x.font = `700 ${Math.round(art * 0.29)}px ${famOf(tl)}`;
    x.fillText(fitText(x, title, W - pad - tx), tx, by + art * 0.44);
    x.font = `500 ${Math.round(art * 0.23)}px ${famOf(al)}`;
    x.fillStyle = "rgba(255,255,255,.84)";
    x.fillText(fitText(x, artist, W - pad - tx), tx, by + art * 0.78);
    // the words: as large as fits the space above
    const room = by - pad * 2, wide = W - pad * 2;
    let size = least * 0.105, rows = [], high = 0, first = 0, whole = true;
    const lay = () => {
      rows = []; high = 0; whole = true;
      for (const l of texts) {
        x.font = `700 ${size}px ${famOf(l.lg)}`;
        if (l.s.trim().split(/\s+/).some((p) => x.measureText(p).width > wide)) whole = false;
        cardRows(x, l.s, l.lg.split("-")[0], wide).forEach((s, i) => { high += size * (i ? 1.26 : rows.length ? 1.72 : 1); rows.push({ s, lg: l.lg, y: high, w: x.measureText(s).width }); });
      }
      return high <= room && rows.every((r) => r.w <= wide);
    };
    for (; size > 18; size *= 0.95) {
      if (!lay()) continue;
      first ||= size;
      if (whole) break;
      if (size < first * 0.68) { size = first; lay(); break; } // keeping every phrase in one piece would make it too small
    }
    const top = pad + Math.max(0, (room - high) * 0.5);
    x.fillStyle = "#fff";
    for (const r of rows) {
      const rtl = r.lg === "ar" || r.lg === "he";
      x.font = `700 ${size}px ${famOf(r.lg)}`;
      x.textAlign = rtl ? "right" : "left";
      x.direction = rtl ? "rtl" : "ltr";
      x.fillText(r.s, rtl ? W - pad : pad, top + r.y - size * 0.14);
    }
    cv.className = "cd-c";
    cv.setAttribute("role", "img");
    cv.setAttribute("aria-label", texts.map((l) => l.s).join(" / "));
    el.cardView.replaceChildren(cv);
  }
  el.card.addEventListener("click", (e) => {
    if (e.target === el.card) return void closeCard();
    const l = e.target.closest(".cd-l"), sh = e.target.closest("[data-shape]")?.dataset.shape, act = e.target.closest("[data-card]")?.dataset.card;
    if (l) {
      const i = Number(l.dataset.i);
      if (cardPick.has(i)) { if (cardPick.size > 1) cardPick.delete(i); }
      else if (cardPick.size >= CARD_MAX) return toast(`Up to ${CARD_MAX} lines fit on a card`);
      else cardPick.add(i);
      paintCard();
    } else if (sh) { cardShape = sh; ls.set("agl:card", sh); paintCard(); }
    else if (act === "close") closeCard();
    else if (act) {
      const cv = el.cardView.querySelector("canvas");
      if (cv) giveImage(cv, act === "copy", `${(info()?.title || "").replace(/[\\/:*?"<>|]+/g, " ").trim().slice(0, 60)} lyrics.png`.trim(), "Card");
    }
  });

  /* ================= play counter (this computer) ================= */
  // Every song you play for 30 s or more (or half of a short song) is saved in a small local database.
  const Log = (() => {
    let dbP = null;
    const db = () => dbP || (dbP = new Promise((res, rej) => {
      const r = indexedDB.open("afterglow", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("plays", { autoIncrement: true }).createIndex("ts", "ts");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }));
    const mem = []; // used only if the database can't be opened
    async function add(p) {
      try { const d = await db(); d.transaction("plays", "readwrite").objectStore("plays").add(p); } catch { mem.push(p); }
    }
    async function since(ts) {
      let d;
      try { d = await db(); } catch { return mem.filter((p) => p.ts >= ts); }
      return new Promise((res) => {
        const out = [];
        const req = d.transaction("plays").objectStore("plays").index("ts").openCursor(IDBKeyRange.lowerBound(ts));
        req.onsuccess = () => { const c = req.result; if (c) { out.push(c.value); c.continue(); } else res(out); };
        req.onerror = () => res(out);
      });
    }
    return { add, since };
  })();
  let listening = null, tickAt = performance.now();
  setInterval(() => {
    const now = performance.now();
    if (listening && S.Player.isPlaying()) listening.ms += Math.min(now - tickAt, 2000);
    tickAt = now;
  }, 1000);
  function commitPlay() {
    const p = listening;
    listening = null;
    if (p && p.ms >= Math.min(30000, (p.dur || 60000) * 0.5)) Log.add({ ...p.meta, ts: Date.now(), ms: Math.round(p.ms) }).catch(() => {});
  }
  function startPlay() {
    commitPlay();
    const t = info();
    if (t && t.uri.startsWith("spotify:track:")) listening = { dur: t.dur, ms: 0, meta: { uri: t.uri, name: t.title, artist: t.artist, artistUri: t.artistUri, album: t.album, albumUri: t.albumUri, img: t.img } };
  }
  window.addEventListener("beforeunload", commitPlay);

  /* ================= stats data ================= */
  const st = {
    kind: ls.get("agl:st:kind") || "tracks", range: ls.get("agl:st:range") || "short", from: ls.get("agl:st:from") || "spotify",
    size: Number(ls.get("agl:st:size")) || 3, cap: ls.get("agl:st:cap") !== "0",
  };
  const KIND = { tracks: "songs", artists: "artists", albums: "albums" };
  const RANGE = { short: "last 4 weeks", medium: "last 6 months", long: "last year" };
  const DAYS = { short: 28, medium: 182, long: 365 };
  async function accessToken() {
    const P = S.Platform;
    try { const t = P?.Session?.accessToken; if (t) return t; } catch {}
    try { const s = await P?.AuthorizationAPI?.getState?.(); if (s?.token?.accessToken) return s.token.accessToken; } catch {}
    try { const t = P?.AuthorizationAPI?._state?.token?.accessToken; if (t) return t; } catch {}
    return null;
  }
  async function webApi(path) {
    let err = "failed";
    const tk = await accessToken();
    if (tk) {
      try {
        const r = await fetch("https://api.spotify.com/v1/" + path, { headers: { Authorization: "Bearer " + tk } });
        if (r.ok) return await r.json();
        if (r.status === 429) err = "busy";
      } catch {}
    }
    try {
      const j = await S.CosmosAsync.get("https://api.spotify.com/v1/" + path);
      if (j && !j.error) return j;
      if (j?.error?.status === 429) err = "busy";
    } catch {}
    throw new Error(err);
  }
  const pickImg = (imgs, big) => { const a = (imgs || []).slice().sort((x, y) => (y.width || 0) - (x.width || 0)); return big ? a[0]?.url : (a.find((i) => (i.width || 300) <= 320) || a[0])?.url; };
  async function topFromSpotify(kind, range) {
    const key = `agl:top:${kind === "artists" ? "artists" : "tracks"}:${range}`;
    let rec = null;
    try { rec = JSON.parse(ls.get(key) || "null"); } catch {}
    let raw = rec && Date.now() - rec.at < 3 * 3600e3 ? rec.list : null; // Spotify updates these about once a day
    if (!raw) {
      try {
        const tr = { short: "short_term", medium: "medium_term", long: "long_term" }[range];
        if (kind === "artists") {
          const j = await webApi(`me/top/artists?time_range=${tr}&limit=50`);
          raw = (j.items || []).map((a) => ({ name: a.name, sub: (a.genres || []).slice(0, 2).join(" · "), genres: a.genres || [], img: pickImg(a.images), big: pickImg(a.images, true), uri: a.uri }));
        } else {
          const j = await webApi(`me/top/tracks?time_range=${tr}&limit=50`);
          raw = (j.items || []).map((t) => ({ name: t.name, sub: t.artists.map((a) => a.name).join(", "), img: pickImg(t.album?.images), big: pickImg(t.album?.images, true), uri: t.uri, album: t.album?.name, albumUri: t.album?.uri, albumArtist: t.album?.artists?.[0]?.name || t.artists[0]?.name }));
        }
        ls.set(key, JSON.stringify({ at: Date.now(), list: raw }));
      } catch (e) {
        if (rec) raw = rec.list; // old numbers beat no numbers
        else throw e;
      }
    }
    if (kind !== "albums") return raw;
    // Albums: Spotify has no "top albums", so score each album by how high its songs rank
    const m = new Map();
    raw.forEach((t, i) => {
      if (!t.albumUri) return;
      const e = m.get(t.albumUri) || { name: t.album, sub: t.albumArtist, img: t.img, big: t.big, uri: t.albumUri, score: 0, n: 0 };
      e.score += 51 - i;
      e.n++;
      m.set(t.albumUri, e);
    });
    return [...m.values()].sort((a, b) => b.score - a.score).map((a) => ({ ...a, meta: a.n > 1 ? `${a.n} songs` : "" }));
  }
  async function topFromDevice(kind, range) {
    const plays = await Log.since(Date.now() - DAYS[range] * 864e5);
    const m = new Map();
    for (const p of plays) {
      const main = (p.artist || "").split(",")[0].trim();
      const key = kind === "tracks" ? p.uri : kind === "artists" ? p.artistUri || main : p.albumUri || p.album;
      let e = m.get(key);
      if (!e) m.set(key, (e = {
        name: kind === "tracks" ? p.name : kind === "artists" ? main : p.album,
        sub: kind === "tracks" ? p.artist : kind === "albums" ? main : "",
        img: p.img, big: p.img, uri: kind === "tracks" ? p.uri : kind === "artists" ? p.artistUri : p.albumUri, plays: 0, ms: 0,
      }));
      e.plays++;
      e.ms += p.ms || 0;
    }
    const list = [...m.values()].sort((a, b) => b.plays - a.plays || b.ms - a.ms).slice(0, 50);
    for (const e of list) e.meta = `${e.plays} ${e.plays === 1 ? "play" : "plays"}`;
    return { list, total: plays.length, ms: plays.reduce((n, p) => n + (p.ms || 0), 0), first: plays[0]?.ts };
  }
  const hm = (ms) => { const m = Math.round(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };

  /* ---------- Last.fm: the whole scrobble history, read with the user's own API key ---------- */
  const LFM_USER = ""; // filled in on the connect form
  const LFM_PERIOD = { short: "1month", medium: "6month", long: "12month" };
  const LFM_STAR = /2a96cbd8b46e442fc41c2b86b821562f/; // Last.fm's empty-star placeholder
  const lfmCfg = () => { try { return JSON.parse(ls.get("agl:lastfm") || "null"); } catch { return null; } };
  const lfmPic = (imgs, big) => { const u = (imgs || []).filter((i) => i["#text"] && !LFM_STAR.test(i["#text"])); return (big ? u[u.length - 1] : u[Math.min(2, u.length - 1)])?.["#text"] || ""; };
  const lfmErr = (msg, setup) => Object.assign(new Error(msg), { setup });
  async function lfmCall(params) {
    const c = lfmCfg();
    if (!c?.user || !c?.key) throw lfmErr("", true);
    let r, j = null;
    try { r = await fetch("https://ws.audioscrobbler.com/2.0/?" + qs({ ...params, user: c.user, api_key: c.key, format: "json" })); j = await r.json().catch(() => null); }
    catch { throw lfmErr("Couldn't reach Last.fm. Check your internet connection."); }
    if (j?.error === 10 || j?.error === 26) throw lfmErr("Last.fm doesn't accept that API key. Copy it again from last.fm/api/accounts.", true);
    if (j?.error === 6) throw lfmErr(`Last.fm can't find the user "${c.user}".`, true);
    if (j?.error === 17) throw lfmErr(`${c.user}'s listening history is hidden. Untick "Hide recent listening information" in Last.fm's privacy settings.`, true);
    if (j?.error || !r.ok) throw lfmErr(j?.message || "Last.fm is busy. Try again in a minute.");
    return j;
  }
  async function lfmTopCore(kind, range) {
    const c = lfmCfg();
    const key = `agl:lfm:${kind}:${range}`;
    try { const rec = JSON.parse(ls.get(key) || "null"); if (rec && Date.now() - rec.at < 20 * 60e3 && rec.user === c?.user) return rec.list.map((x) => ({ ...x })); } catch {}
    const method = { tracks: "user.gettoptracks", artists: "user.gettopartists", albums: "user.gettopalbums" }[kind];
    const j = await lfmCall({ method, period: LFM_PERIOD[range], limit: 50 });
    const rows = j?.toptracks?.track || j?.topartists?.artist || j?.topalbums?.album || [];
    const list = rows.map((x) => {
      const plays = Number(x.playcount) || 0;
      return { name: x.name, sub: kind === "artists" ? "" : x.artist?.name || x.artist?.["#text"] || "", img: lfmPic(x.image), big: lfmPic(x.image, true), uri: "", meta: `${plays} ${plays === 1 ? "play" : "plays"}` };
    });
    ls.set(key, JSON.stringify({ at: Date.now(), user: c.user, list }));
    return list;
  }
  async function lfmTotal() {
    const c = lfmCfg();
    try { const rec = JSON.parse(ls.get("agl:lfm:info") || "null"); if (rec && rec.user === c?.user && Date.now() - rec.at < 3600e3) return rec.n; } catch {}
    const j = await lfmCall({ method: "user.getinfo" });
    const n = Number(j?.user?.playcount) || 0;
    ls.set("agl:lfm:info", JSON.stringify({ at: Date.now(), user: c.user, n }));
    return n;
  }
  const lastfmTop = S.lastfmTop || lfmTopCore;

  // Last.fm names → the same song, artist or album on Spotify, for covers and so a click plays it. Remembered.
  const lfmMatch = (() => { try { return JSON.parse(ls.get("agl:lfmmatch") || "{}"); } catch { return {}; } })();
  let lfmMatchT = 0;
  async function spotifyFind(kind, name, by) {
    const type = { tracks: "track", artists: "artist", albums: "album" }[kind];
    const tries = kind === "artists" ? [`artist:"${name}"`, name] : [`${type}:"${name}" artist:"${by}"`, `${name} ${by}`];
    for (const q of tries) {
      const j = await webApi(`search?type=${type}&limit=5&q=${encodeURIComponent(q)}`);
      const items = j?.[type + "s"]?.items || [];
      const x = items.find((i) => sameName(i.name, name)) || (kind === "artists" ? null : items.find((i) => (i.artists || []).some((a) => sameName(a.name, by))));
      if (x) { const imgs = kind === "tracks" ? x.album?.images : x.images; return { uri: x.uri, img: pickImg(imgs) || "", big: pickImg(imgs, true) || "" }; }
    }
    return null;
  }
  async function matchOnSpotify(list, kind) {
    let changed = false;
    const todo = list.slice(0, 50).filter((it) => !it.uri);
    for (let i = 0; i < todo.length; i += 4) {
      await Promise.all(todo.slice(i, i + 4).map(async (it) => {
        const k = kind + "|" + it.name + "|" + (it.sub || "");
        if (!(k in lfmMatch)) { try { lfmMatch[k] = await spotifyFind(kind, it.name, (it.sub || "").split(",")[0].trim()); } catch { return; } }
        const m = lfmMatch[k];
        if (m) { it.uri = m.uri; if (m.img) { it.img = m.img; it.big = m.big; } changed = true; }
      }));
    }
    clearTimeout(lfmMatchT);
    lfmMatchT = setTimeout(() => { const ks = Object.keys(lfmMatch); ks.slice(0, Math.max(0, ks.length - 3000)).forEach((k) => delete lfmMatch[k]); ls.set("agl:lfmmatch", JSON.stringify(lfmMatch)); }, 500);
    return changed;
  }

  /* ================= stats view ================= */
  let stData = [], stTok = 0;
  function syncSegs() {
    for (const seg of root.querySelectorAll(".agl-stats .agl-seg[data-g]")) {
      const g = seg.dataset.g;
      const val = g === "cap" ? (st.cap ? "1" : "0") : String(st[g]);
      for (const b of seg.children) b.classList.toggle("on", b.dataset.v === val);
    }
  }
  function drawCollage() {
    const n = st.size;
    el.collage.style.setProperty("--n", n);
    el.collage.classList.toggle("clean", !st.cap);
    el.collage.textContent = "";
    for (let i = 0; i < n * n; i++) {
      const it = stData[i];
      const f = document.createElement("figure");
      f.className = "st-tile";
      f.style.margin = "0";
      if (it) {
        const im = document.createElement("img");
        im.alt = "";
        im.loading = "lazy";
        im.src = n >= 4 ? it.img || it.big : it.big || it.img;
        const cap = document.createElement("figcaption");
        const b = document.createElement("b");
        b.textContent = it.name;
        setLang(b, it.name, songLang(it.name));
        cap.appendChild(b);
        if (it.sub) { const s = document.createElement("small"); s.textContent = it.sub; setLang(s, it.sub, songLang(it.sub)); cap.appendChild(s); }
        f.append(im, cap);
        f.title = it.sub ? `${it.name} · ${it.sub}` : it.name;
        if (it.uri) f.onclick = () => S.Player.playUri?.(it.uri);
      }
      el.collage.appendChild(f);
    }
  }
  function drawList() {
    el.list.textContent = "";
    stData.forEach((it, i) => {
      const li = document.createElement("li");
      li.className = "st-row" + (st.kind === "artists" ? " artist" : "");
      li.innerHTML = `<span class="n">${i + 1}</span><img alt="" loading="lazy" src="${esc(it.img || "")}"><div><b></b><small></small></div><span class="m">${esc(it.meta || "")}</span>`;
      const b = li.querySelector("b"), s = li.querySelector("small");
      b.textContent = it.name;
      setLang(b, it.name, songLang(it.name));
      s.textContent = it.sub || "";
      setLang(s, it.sub, songLang(it.sub || ""));
      if (it.uri) { li.onclick = () => S.Player.playUri?.(it.uri); li.title = "Play"; }
      el.list.appendChild(li);
    });
  }
  function emptyList(a, b) {
    el.list.innerHTML = `<li class="st-empty">${esc(a)}<small>${esc(b)}</small></li>`;
  }
  // Connect Last.fm: a username and the user's own API key
  function lfmSetup(problem) {
    stTok++;
    const c = lfmCfg() || {};
    stData = []; drawCollage();
    el.stSub.textContent = "Connect Last.fm";
    el.list.innerHTML = `<li class="st-empty st-lfm">Connect your Last.fm
      <small>${esc(problem || "Afterglow reads your top songs, artists and albums with your own Last.fm API key, which needs Last.fm Pro. It only reads, and the key stays on this computer.")}</small>
      <label>Username<input class="lf-user" spellcheck="false" autocomplete="off" value="${esc(c.user || LFM_USER)}"></label>
      <label>API key<input class="lf-key" spellcheck="false" autocomplete="off" placeholder="32 letters and numbers" value="${esc(c.key || "")}"></label>
      <div class="lf-row"><button class="agl-b lf-save">Connect</button><a class="lf-get" href="https://www.last.fm/api/account/create" target="_blank" rel="noopener">Get an API key (needs Pro)</a></div>
      <small class="lf-help">On that page, any app name works (e.g. Afterglow); leave the callback empty. Copy the "API key", not the "Shared secret".</small></li>`;
    const u = el.list.querySelector(".lf-user"), k = el.list.querySelector(".lf-key"), save = el.list.querySelector(".lf-save");
    for (const i of [u, k]) i.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") save.click(); });
    save.onclick = () => {
      const user = u.value.trim(), key = k.value.trim();
      if (!user) return u.focus();
      if (!/^[0-9a-f]{32}$/i.test(key)) { k.focus(); k.classList.add("bad"); return; }
      ls.set("agl:lastfm", JSON.stringify({ user, key }));
      for (const kd of ["tracks", "artists", "albums"]) for (const r of ["short", "medium", "long"]) ls.del(`agl:lfm:${kd}:${r}`);
      ls.del("agl:lfm:info");
      renderStats();
    };
    (c.user ? k : u).focus();
  }
  async function renderStats() {
    // Last.fm only lets paying (Pro) members' keys read a history since December 2026, so it's offered only if a key is saved
    const lfm = !!(S.lastfmTop || lfmCfg()?.key);
    const lb = root.querySelector('[data-g="from"] [data-v="lastfm"]');
    if (lb) { lb.hidden = !lfm; lb.style.display = lfm ? "" : "none"; }
    if (!lfm && st.from === "lastfm") st.from = root.querySelector('[data-g="from"] [data-v="spotify"]') ? "spotify" : "device";
    syncSegs();
    const my = ++stTok;
    el.stTitle.textContent = `Top ${KIND[st.kind]} · ${RANGE[st.range]}`;
    el.stSub.textContent = "Loading…";
    try {
      let list, sub;
      if (st.from === "spotify") {
        list = await topFromSpotify(st.kind, st.range);
        sub = "From Spotify's record of your listening";
        if (st.kind === "artists") {
          const g = new Map();
          list.forEach((a, i) => (a.genres || []).forEach((x) => g.set(x, (g.get(x) || 0) + (51 - i))));
          const top = [...g.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]);
          if (top.length) sub = "Mostly " + top.join(", ");
        }
      } else if (st.from === "lastfm") {
        list = await lastfmTop(st.kind, st.range);
        const c = lfmCfg();
        sub = c?.user ? `From ${c.user}'s Last.fm scrobbles` : "From your Last.fm scrobbles";
        if (!S.lastfmTop) { try { const n = await lfmTotal(); if (n) sub += ` · ${n.toLocaleString()} in total`; } catch {} }
      } else {
        const r = await topFromDevice(st.kind, st.range);
        list = r.list;
        sub = r.total ? `${r.total} ${r.total === 1 ? "play" : "plays"} · ${hm(r.ms)} listened on this computer` : "";
      }
      if (my !== stTok) return;
      stData = list;
      el.stSub.textContent = sub;
      if (st.from === "lastfm" && !S.lastfmTop) {
        const b = document.createElement("button");
        b.className = "st-lfm-edit"; b.textContent = "Change account";
        b.onclick = () => lfmSetup();
        el.stSub.append(" · ", b);
      }
      drawCollage();
      if (list.length) {
        drawList();
        // covers and links: Last.fm has no song covers, and video stills have black bars
        const enrich = S.enrichArt || (st.from === "lastfm" ? matchOnSpotify : null);
        if (enrich) enrich(list, st.kind).then((changed) => { if (changed && my === stTok) { drawCollage(); drawList(); } }).catch(() => {});
      } else if (st.from === "device") emptyList("No plays counted yet", "Afterglow counts every song you play for 30 seconds or more, starting now.");
      else if (st.from === "lastfm") emptyList("No scrobbles in this period", `Last.fm has nothing for the ${RANGE[st.range]}.`);
      else emptyList("Nothing here yet", "Spotify needs a little more listening for this period.");
    } catch (e) {
      if (my !== stTok) return;
      stData = [];
      el.stSub.textContent = "";
      drawCollage();
      if (st.from === "device") emptyList("Couldn't read your play counts", "Try reopening Spotify.");
      else if (st.from === "lastfm" && e.setup && !S.lastfmTop) lfmSetup(e.message);
      else if (st.from === "lastfm") emptyList("Couldn't read Last.fm", e.message || "Check the username and API key.");
      else emptyList(e.message === "busy" ? "Spotify is busy right now" : "Couldn't reach Spotify", "Try again in a minute, or switch to Play counts.");
    }
  }
  const fitText = (x, s, w) => { s = String(s || ""); if (x.measureText(s).width <= w) return s; while (s.length > 1 && x.measureText(s + "…").width > w) s = s.slice(0, -1); return s + "…"; };
  async function exportCollage(copy) {
    if (!stData.length) return toast("Nothing to make an image from yet");
    toast(copy ? "Making your collage…" : "Saving your collage…");
    const n = st.size, cell = 400;
    const cv = document.createElement("canvas");
    cv.width = cv.height = n * cell;
    const x = cv.getContext("2d");
    x.fillStyle = "#111";
    x.fillRect(0, 0, cv.width, cv.height);
    const its = stData.slice(0, n * n);
    const imgs = await Promise.all(its.map((it) => new Promise((res) => {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = it.big || it.img;
    })));
    try { await document.fonts?.ready; } catch {}
    const FAM = `Inter, "Pretendard Variable", "Noto Sans HK", "Noto Sans JP", "Noto Sans SC", sans-serif`;
    its.forEach((it, i) => {
      const X = (i % n) * cell, Y = Math.floor(i / n) * cell, im = imgs[i];
      if (im) { const s = Math.min(im.width, im.height); x.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, X, Y, cell, cell); }
      if (!st.cap) return;
      const g = x.createLinearGradient(0, Y + cell * 0.5, 0, Y + cell);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, "rgba(0,0,0,.78)");
      x.fillStyle = g;
      x.fillRect(X, Y + cell * 0.5, cell, cell * 0.5);
      x.fillStyle = "#fff";
      x.font = `650 27px ${FAM}`;
      x.fillText(fitText(x, it.name, cell - 40), X + 20, Y + cell - (it.sub ? 54 : 24));
      if (it.sub) { x.font = `500 21px ${FAM}`; x.fillStyle = "rgba(255,255,255,.86)"; x.fillText(fitText(x, it.sub, cell - 40), X + 20, Y + cell - 22); }
    });
    await giveImage(cv, copy, `afterglow-top-${st.kind}-${st.range}.png`, "Collage");
  }
  async function giveImage(cv, copy, name, what) {
    let blob;
    try { blob = await new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("blob"))), "image/png")); }
    catch { return toast("Couldn't create the image"); }
    if (copy) {
      try { await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]); toast(what + " copied. Paste it anywhere"); }
      catch { toast("Couldn't copy. Try Save"); }
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 15000);
  }

  /* ================= opening, closing, controls ================= */
  let idleT = 0;
  function wake() {
    root.classList.remove("idle");
    document.body.classList.remove("agl-idle");
    clearTimeout(idleT);
    if (page === "stats") return; // the stats page never hides its controls
    idleT = setTimeout(() => {
      if (!open || page === "stats" || !el.card.hidden) return;
      if (root.querySelector(".agl-fixw.open,.agl-q:hover,.agl-cv:hover,.agl-up:hover,.agl-from:hover,.agl-top:hover,.agl-win:hover,.agl-foot:hover,.agl-ctrl:hover")) return wake(); // not while you're on a button
      // how far down the cover and names move to be centred once the controls are gone
      const art = root.querySelector(".agl-art"), last = el.album.textContent ? el.album : el.artist;
      if (art && last) {
        const r = root.getBoundingClientRect(), top = art.getBoundingClientRect().top, bottom = last.getBoundingClientRect().bottom;
        root.style.setProperty("--idle-shift", Math.round(r.top + r.height / 2 - (top + bottom) / 2) + "px");
      }
      root.classList.add("idle");
      document.body.classList.add("agl-idle");
    }, 2500);
  }
  root.addEventListener("mousemove", wake);
  root.addEventListener("mousedown", wake);
  const pop = (b) => { if (!still.matches) b.firstElementChild?.animate([{ scale: 0.6, opacity: 0.2, offset: 0 }], { duration: 340, easing: SPRING }); };
  const playIcon = () => { const now = S.Player.isPlaying() ? ic.pause : ic.play; if (el.play._now === now) return; const first = !el.play._now; el.play._now = now; el.play.innerHTML = now; if (!first && open) pop(el.play); };
  const pill = root.querySelector(".agl-pill");
  function placePill(slide) {
    const b = root.querySelector(".agl-top [data-page].on");
    if (!b?.offsetWidth) return;
    pill.classList.toggle("go", !!slide && pill.classList.contains("on"));
    pill.style.width = b.offsetWidth + "px";
    pill.style.transform = `translateX(${b.offsetLeft}px)`;
    pill.classList.add("on");
  }
  document.fonts?.addEventListener?.("loadingdone", () => { if (open) placePill(); });
  addEventListener("resize", () => { if (open) placePill(); }); // the tabs are narrower in a narrow window
  // the small cover in the player bar: the big one grows out of it, and goes back into it
  const barCover = () => {
    for (const n of document.querySelectorAll('[data-testid="now-playing-widget"] img,[data-testid="CoverSlotCollapsed__container"] img,ytmusic-player-bar img')) {
      const r = n.getBoundingClientRect();
      if (r.width > 24 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight) return r;
    }
    return null;
  };
  function flight() { // from the big cover's place to the small one's
    const a = root.querySelector(".agl-art"), to = a.getBoundingClientRect(), from = el.img.getAttribute("src") && barCover();
    return from && to.width ? `translate(${(from.left + from.width / 2 - to.left - to.width / 2).toFixed(1)}px,${(from.top + from.height / 2 - to.top - to.height / 2).toFixed(1)}px) scale(${(from.width / to.width).toFixed(4)})` : "";
  }
  function enterPage() {
    if (still.matches || page !== "lyrics") return;
    const art = root.querySelector(".agl-art"), side = art.parentElement;
    side.style.transition = "none"; // it may have been closed while the controls were hidden
    void side.offsetWidth;
    const f = flight();
    side.style.transition = "";
    art.animate([f ? { transform: f } : { transform: "translateY(26px) scale(.93)", opacity: 0 }, { transform: "none" }], { duration: 760, easing: SPRING });
    [el.title, el.artist, el.album, root.querySelector(".agl-seek")].forEach((n, i) => rise(n, 16, 120 + i * 50, 680));
  }
  function leavePage() {
    if (still.matches || page !== "lyrics" || document.fullscreenElement === root) return;
    const f = flight();
    if (f) root.querySelector(".agl-art").animate([{ transform: "none" }, { transform: f }], { duration: 300, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }).onfinish = (e) => setTimeout(() => e.target.cancel(), 60);
  }
  // In and out of full screen: fade out, let the window change size, settle, then come back already in the right place
  let turnT = 0, turnStop = 0, turnFrom = 0;
  function turned() {
    clearTimeout(turnT); clearTimeout(turnStop);
    if (!root.classList.contains("turning")) return;
    active = -2; snap = true; arriving = 0;
    placePill();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      root.classList.remove("turning");
      if (turnFrom) { turnFrom = 0; arriving = 1; active = -2; snap = true; return enterPage(); }
      const p = root.querySelector(".agl-page.on");
      if (p && !still.matches) p.animate([{ scale: 0.975 }, { scale: 1 }], { duration: 620, easing: SPRING });
    }));
  }
  const waitTurn = () => { clearTimeout(turnT); turnT = setTimeout(turned, 90); };
  const turning = () => { root.classList.add("turning"); clearTimeout(turnStop); turnStop = setTimeout(turned, 1100); };
  function goFull() {
    const on = !document.fullscreenElement;
    if (still.matches) return void (on ? root.requestFullscreen() : document.exitFullscreen()).catch(() => {});
    turning();
    setTimeout(() => (on ? root.requestFullscreen() : document.exitFullscreen()).catch(turned), 110);
  }
  document.addEventListener("fullscreenchange", () => { if (!open || still.matches) return; turning(); waitTurn(); }); // Esc leaves full screen without asking us
  window.addEventListener("resize", () => { if (root.classList.contains("turning")) waitTurn(); });
  /* ---------- the queue: what plays next, and the rest of the list ---------- */
  // "マッチとピーナッツ - Match to Peanut": show the song's own name, not both
  const ownHalf = (title, artist) => {
    const m = /^(.+?)\s+[-–—]\s+(.+)$/.exec(title);
    if (!m || nonLatin(m[1]) === nonLatin(m[2])) return title;
    const own = nonLatin(m[1]) ? m[1] : m[2];
    return norm(artist || "").includes(norm(own)) ? title : own;
  };
  const named = new Map(); // Spotify leaves out the names of songs far down a long list
  function queueNow() { // { from, once, items: [{ key, title, artist, img, len, now, gone, play }] }
    if (S.queue) {
      const r = S.queue();
      const mix = /^(.+?)\s+mix$/i.exec(r?.from || "");
      return r && { from: mix ? ownHalf(mix[1], "") + " mix" : r.from, once: r.once, items: r.items.map((x) => ({ ...x, title: S.ytTitles ? ownHalf(x.title, x.artist) : x.title, play: () => S.playQueue(x.i) })) };
    }
    const t = info(), items = [];
    if (t) items.push({ key: "now" + t.uri, title: t.title, artist: t.artist, img: t.img, len: fmt(t.dur), now: true, play: () => S.Player.togglePlay() });
    (S.Queue?.nextTracks || []).forEach((n, i) => {
      const c = n?.contextTrack, m = { ...named.get(c?.uri), ...c?.metadata };
      if (!c?.uri || !/^spotify:(track|episode|local):/.test(c.uri) || m.hidden === "true") return;
      items.push({ key: i + c.uri, uri: c.uri, title: m.title || "", artist: [m.artist_name, ...[1, 2, 3].map((k) => m["artist_name:" + k])].filter(Boolean).join(", ") || m.album_artist_name || "", img: imgUrl(m.image_url || m.image_small_url || ""), len: Number(m.duration) ? fmt(Number(m.duration)) : "", queued: n.provider === "queue", play: () => S.Platform.PlayerAPI.skipToNext({ uri: c.uri, uid: c.uid || null }) });
    });
    const d = S.Player.data;
    return { from: d?.context?.metadata?.context_description || "", once: S.Player.getRepeat?.() === 2, items };
  }
  let naming = 0;
  function nameSongs() { // ask Spotify for the missing names, once per song
    const todo = [...new Set((S.Queue?.nextTracks || []).map((n) => n?.contextTrack).filter((c) => c?.uri?.startsWith("spotify:track:") && !c.metadata?.title && !named.has(c.uri)).map((c) => c.uri))].slice(0, 50);
    if (S.queue || naming || !todo.length) return;
    naming = 1;
    (async () => {
      for (const u of todo) named.set(u, {});
      const r = await S.GraphQL.Request(gqlDef("decorateContextTracks"), { uris: todo });
      for (const x of r?.data?.tracks || []) if (x?.uri && x.name) named.set(x.uri, { title: x.name, artist_name: (x.artists?.items || []).map((a) => a.profile?.name).filter(Boolean).join(", "), image_url: pickCover(x.albumOfTrack?.coverArt?.sources), duration: x.duration?.totalMilliseconds });
    })().catch(() => {}).finally(() => { naming = 0; if (named.size > 400) named.clear(); drawQueue(); });
  }
  const pickCover = (src) => (src || []).slice().sort((a, b) => Math.abs((a.width || 300) - 200) - Math.abs((b.width || 300) - 200))[0]?.url || "";
  // the playlist, album or artist this song is playing from: { kind, name, uri }
  const listNames = new Map();
  function playingFrom() {
    const t = info();
    if (!t) return null;
    const album = { kind: "Album", ...albumOf(t) };
    if (S.playingFrom) return S.playingFrom() || album;
    const c = S.Player.data?.context, uri = c?.uri || S.Player.data?.context_uri || "", p = uri.split(":"), type = p[1] === "user" ? p[3] : p[1];
    const said = c?.metadata?.context_description || listNames.get(uri) || "";
    if (type === "collection") return { kind: "Playlist", name: p[2] === "your-episodes" ? "Your Episodes" : said || "Liked Songs", uri };
    if (type === "album") return { kind: "Album", name: said || t.album, uri };
    if (type === "artist") return { kind: "Artist", name: said || t.artists.find((a) => a.uri === uri)?.name || t.artist, uri };
    if (type === "show") return { kind: "Podcast", name: said || t.album, uri };
    if (type === "playlist" && !said && !listNames.has(uri)) { // Spotify doesn't always say the name: ask once
      listNames.set(uri, "");
      Promise.resolve().then(() => S.Platform.PlaylistAPI.getMetadata(uri)).then((m) => { listNames.set(uri, m?.name || ""); showFrom(); }).catch(() => {});
    }
    return said ? { kind: type === "playlist" ? "Playlist" : "Playing from", name: said, uri } : album;
  }
  let fromKey = "";
  function showFrom() {
    const f = playingFrom(), on = !!f?.name && page === "lyrics", key = on ? f.kind + f.name + f.uri : "";
    if (key === fromKey) return;
    fromKey = key;
    el.from.classList.toggle("on", on);
    el.from.querySelector("small").textContent = on ? f.kind : "";
    setLinks(el.from.querySelector("b"), on ? [f] : [], on ? songLang(f.name) : "en");
  }
  let qKey = null, qAt = 0, qItems = [];
  function drawQueue() {
    if (!open || view !== "queue") return;
    qAt = performance.now();
    const r = queueNow(), list = (r?.items || []).filter((x) => x.title), key = (r?.from || "") + list.map((x) => x.key + x.title + !!x.now + x.img).join("\n");
    nameSongs();
    if (key === qKey) return;
    const first = !qKey, top = el.ql.scrollTop;
    qKey = key; qItems = list;
    const at = list.findIndex((x) => x.now), left = list.length - at - 1;
    const h = el.q.querySelector("h2");
    const src = r?.from && playingFrom();
    setLinks(h, [{ name: r?.from || "Queue", uri: src && src.name === r.from ? src.uri : "" }], songLang(r?.from || "Queue"));
    el.q.querySelector("p").textContent = !list.length ? "" : left ? `${left} song${left === 1 ? "" : "s"} to come` : "This is the last song";
    el.ql.replaceChildren(...list.map((x, i) => {
      const b = document.createElement("button"), sl = songLang(x.title + x.artist);
      b.className = "agl-b aq" + (x.now ? " now" : at > 0 && i < at ? " gone" : "");
      b.dataset.i = i;
      b.title = x.now ? "Playing now" : "Play " + x.title;
      b.innerHTML = `<span class="pic"><img alt="" loading="lazy" decoding="async"><span>${x.now ? eq : ic.play}</span></span><span style="min-width:0"><b></b><small></small></span><time></time>`;
      const im = b.querySelector("img");
      im.onerror = () => im.remove();
      if (x.img) im.src = x.img; else im.remove();
      const n = b.querySelector("b"), a = b.querySelector("small");
      n.textContent = x.title; setLang(n, x.title, sl);
      a.textContent = x.artist; setLang(a, x.artist, sl);
      b.querySelector("time").textContent = x.len || "";
      return b;
    }));
    if (!list.length) el.ql.innerHTML = '<p class="aq-none">Nothing is queued. Play an album or a playlist and its songs appear here.</p>';
    const now = el.ql.children[at];
    if (first) el.ql.scrollTop = at > 0 && now ? now.offsetTop - el.ql.offsetTop - 6 : 0;
    else el.ql.scrollTop = top;
  }
  el.ql.addEventListener("click", (e) => {
    const b = e.target.closest(".aq"), x = qItems[b?.dataset.i];
    if (!x || x.now) return;
    Promise.resolve().then(x.play).catch(() => toast("Couldn't play that song"));
    el.ql.querySelectorAll(".aq.now").forEach((n) => n.classList.remove("now"));
    b.classList.add("now"); b.querySelector(".pic>span").innerHTML = eq;
    setTimeout(() => { qKey ||= "?"; drawQueue(); }, 1200);
  });
  // the next song shows itself for the last seconds of this one
  const UP_FOR = 20000;
  let upNext = null, upKey = "";
  function checkNext() {
    if (view === "queue" && performance.now() - qAt > 1500) drawQueue();
    showFrom();
    const t = info();
    if (t && t.uri === shownUri && pagesOf(t) !== shownPages) drawNames(t); // YouTube Music says where the names lead a moment later
    const dur = S.Player.getDuration() || 0, left = dur - position();
    let show = open && page !== "stats" && (view === "lyrics" || (view === "credits" && document.fullscreenElement === root)) && el.card.hidden && dur > 60000 && left > 600 && left < UP_FOR;
    if (show) {
      const r = queueNow(), i = r && !r.once ? r.items.findIndex((x) => x.now) : -1, n = i >= 0 ? r.items.slice(i + 1).find((x) => x.title) : null;
      if (n && n.key + n.title !== upKey) {
        upKey = n.key + n.title;
        const im = el.up.querySelector("img"), b = el.up.querySelector("b"), a = el.up.querySelector("i"), sl = songLang(n.title + n.artist);
        if (n.img) im.src = n.img; else im.removeAttribute("src");
        b.textContent = n.title; setLang(b, n.title, sl);
        a.textContent = n.artist; setLang(a, n.artist, sl);
      }
      upNext = n;
      show = !!n;
    }
    if (el.up.classList.contains("on") !== show) { el.up.classList.toggle("on", show); el.up.inert = !show; el.up.tabIndex = show ? 0 : -1; }
  }
  setInterval(() => { if (open && !document.hidden) checkNext(); }, 500);
  el.up.addEventListener("click", () => { Promise.resolve().then(() => upNext?.play()).catch(() => S.Player.next()); el.up.classList.remove("on"); });
  const credInPage = () => open && view === "credits";

  // lyrics, queue and credits share one page: the cover stays, the right half changes
  let view = "lyrics";
  const where = () => (page === "lyrics" ? view : page);
  function setView(v) {
    view = v;
    el.pLyrics.classList.toggle("v-queue", v === "queue");
    el.pLyrics.classList.toggle("v-credits", v === "credits");
    el.q.inert = v !== "queue";
    el.cv.inert = v !== "credits";
    if (v === "queue") { qKey = null; drawQueue(); }
    if (v === "credits") { if (credEl.parentNode !== el.cv) { el.cv.appendChild(credEl); credShown = true; credLoad(); } else if (credUri !== (info()?.uri || "")) credLoad(); }
    else if (credEl.parentNode === el.cv) { credEl.remove(); credShown = false; }
    checkNext();
  }
  function setPage(tab) {
    const sub = tab === "queue" || tab === "credits", p = sub ? "lyrics" : tab;
    page = p;
    setView(sub ? tab : "lyrics");
    el.pLyrics.classList.toggle("on", p === "lyrics");
    el.pStats.classList.toggle("on", p === "stats");
    el.pVideo.classList.toggle("on", p === "video");
    if (p === "video") Stage.reset(); else Stage.stop();
    closeCard();
    for (const b of root.querySelectorAll(".agl-top [data-page]")) b.classList.toggle("on", b.dataset.page === tab);
    placePill(open);
    if (p === "stats") renderStats();
    else { lastSec = -1; lastRatio = -1; active = -2; snap = true; }
    wake();
    lyrButton.active = open && tab === "lyrics";
  }
  function setOpen(v, p, toFull) {
    if (p) setPage(p);
    if (v === open) { lyrButton.active = open && where() === "lyrics"; return; }
    if (!v) leavePage();
    open = v;
    if (v) setView(view); // what it shows may have changed while it was closed
    root.classList.toggle("open", v);
    document.body.classList.toggle("agl-open", v);
    root.setAttribute("aria-hidden", String(!v));
    lyrButton.active = v && where() === "lyrics";
    Beat.drop("page");
    if (v) {
      BG.start();
      nativeButtons(false);
      playIcon();
      startClock();
      wake();
      lastSec = -1; lastRatio = -1; active = -2; snap = true; userScrollAt = -1e6;
      const t = info();
      if (!t || t.uri !== curUri) load();
      else loadDesign(t.img);
      Beat.add("page", frame);
      arriving = 1;
      placePill();
      if (toFull && !still.matches) { turnFrom = 1; turning(); } else enterPage();
    } else {
      setTimeout(() => { if (!open) BG.stop(); }, 320);
      root.classList.remove("turning"); turnFrom = 0;
      nativeButtons(true);
      if (!deskWin) stopClock();
      Stage.stop();
      closeCard();
      if (document.fullscreenElement === root) document.exitFullscreen().catch(() => {});
    }
  }
  const toggle = (p) => (open && where() === p ? setOpen(false) : setOpen(true, p));
  var tuneLabel = () => { el.tv.textContent = offset === 0 ? "In sync" : `${(Math.abs(offset) / 1000).toFixed(2)}s ${offset > 0 ? "earlier" : "later"}`; };
  const nudge = (d, all) => {
    offset = Math.max(-3000, Math.min(3000, offset + d));
    const u = info()?.uri;
    if (all) { ls.set("agl:offset", String(offset)); if (u) ls.del("agl:nudge:" + u); toast("Every song", 1200); } // Bluetooth headphones are late for all of them
    else if (u) ls.set("agl:nudge:" + u, String(offset)); // this song only
    active = -2;
    tuneLabel();
  };
  tuneLabel();
  el.desk.hidden = !canDesk;
  el.subb.textContent = SUB_LABEL[subMode];
  root.addEventListener("click", (e) => {
    const pg = e.target.closest("[data-page]")?.dataset.page;
    if (pg) return setPage(pg);
    const seg = e.target.closest(".agl-seg[data-g] [data-v]");
    if (seg) {
      const g = seg.parentElement.dataset.g, v = seg.dataset.v;
      if (g === "size") st.size = Number(v);
      else if (g === "cap") st.cap = v === "1";
      else st[g] = v;
      ls.set("agl:st:" + g, v);
      if (g === "size" || g === "cap") { syncSegs(); drawCollage(); } else renderStats();
      return;
    }
    const a = e.target.closest("[data-a]")?.dataset.a, fx = e.target.closest("[data-fix]")?.dataset.fix;
    if (fx === "report") { el.fixw.classList.remove("open"); return void saveReport(); }
    if (fx === "low") return Low.next();
    if (fx) return fixIt(fx);
    if (a !== "fix") el.fixw.classList.remove("open");
    if (a === "close") setOpen(false);
    else if (a === "prev") S.Player.back();
    else if (a === "next") S.Player.next();
    else if (a === "play") S.Player.togglePlay();
    else if (a === "src") cycleSource();
    else if (a === "desk") Desk.toggle();
    else if (a === "card") openCard();
    else if (a === "fix") el.fixw.classList.toggle("open");
    else if (a === "align") alignNow();
    else if (a === "sub") cycleSubs();
    else if (a === "voices") { setMarking(!marking); if (marking) toast("Click a line: left, right, together. Shift+click fills the lines in between", 5000); }
    else if (a === "unmark") clearMarks();
    else if (a === "earlier") nudge(50, e.shiftKey);
    else if (a === "later") nudge(-50, e.shiftKey);
    else if (a === "copy") exportCollage(true);
    else if (a === "save") exportCollage(false);
    else if (a === "full") goFull();
  });
  const seekRow = el.track.parentElement, seekMs = (ms) => { S.Player.seek(Math.max(1000, Math.round(ms))); setTimeout(reanchor, 150); };
  const dragTo = (e) => { const r = el.track.getBoundingClientRect(), d = S.Player.getDuration() || 0; seekTo = clamp01((e.clientX - r.left) / r.width); barSeen = seekTo; el.bar.style.transform = `scaleX(${seekTo})`; showTimes(seekTo * d, d); };
  seekRow.addEventListener("pointerdown", (e) => {
    const r = el.track.getBoundingClientRect();
    if (e.button || !S.Player.getDuration() || e.clientX < r.left - 6 || e.clientX > r.right + 6) return;
    seekRow.setPointerCapture(e.pointerId);
    seekRow.classList.add("drag");
    dragTo(e);
  });
  seekRow.addEventListener("pointermove", (e) => { if (seekTo != null) { wake(); dragTo(e); } });
  const dropSeek = (go) => { if (seekTo == null) return; const to = seekTo * S.Player.getDuration(); seekTo = null; seekRow.classList.remove("drag"); lastSec = lastRatio = -1; if (go) seekMs(to); };
  seekRow.addEventListener("pointerup", () => dropSeek(true));
  seekRow.addEventListener("pointercancel", () => dropSeek(false));
  el.track.addEventListener("keydown", (e) => {
    const by = { ArrowLeft: -5000, ArrowDown: -5000, ArrowRight: 5000, ArrowUp: 5000 }[e.key], d = S.Player.getDuration() || 0;
    if (e.altKey || e.ctrlKey || !d || (!by && e.key !== "Home")) return;
    e.preventDefault(); e.stopPropagation();
    seekMs(by ? Math.min(d - 1000, position() + by) : 0);
  });
  // Tab stays in Afterglow while it covers the page
  function keepTab(e) {
    const box = el.card.hidden ? root : el.card;
    const all = [...box.querySelectorAll("button,input,a[href],[tabindex]")].filter((n) => n.tabIndex >= 0 && !n.disabled && !n.closest("[inert]") && n.checkVisibility?.({ visibilityProperty: true }) !== false);
    if (!all.length) return;
    const i = all.indexOf(document.activeElement), end = e.shiftKey ? 0 : all.length - 1;
    if (i >= 0 && i !== end) return;
    if (i < 0 && box.contains(document.activeElement)) return;
    e.preventDefault();
    all[e.shiftKey ? all.length - 1 : 0].focus();
  }
  el.lyr.addEventListener("wheel", (e) => {
    userScrollAt = performance.now();
    strayed = true;
    at = Math.max(0, Math.min(Math.max(0, el.lines.scrollHeight - el.lyr.clientHeight * 0.5), at + e.deltaY));
    el.lines.classList.remove("drift");
    el.lines.classList.add("hand");
    el.lines.style.transform = `translateY(${-at}px)`;
  }, { passive: true });
  document.addEventListener("keydown", (e) => {
    if (e.altKey && (e.key === "l" || e.key === "L")) { e.preventDefault(); toggle("lyrics"); return; }
    if (e.altKey && (e.key === "s" || e.key === "S")) { e.preventDefault(); toggle("stats"); return; }
    if (e.altKey && e.code === "KeyV") { e.preventDefault(); toggle("video"); return; }
    if (e.altKey && !e.ctrlKey && e.code === "KeyQ") { e.preventDefault(); toggle("queue"); return; }
    if (e.altKey && !e.ctrlKey && e.code === "KeyC") { e.preventDefault(); toggle("credits"); return; }
    // in a browser Alt+D belongs to the address bar, unless Afterglow is open
    if (canDesk && e.altKey && e.code === "KeyD" && (open || deskWin || !S.hostName)) { e.preventDefault(); Desk.toggle(); return; }
    if (!open) return;
    wake();
    if (e.key === "Tab" && !e.altKey && !e.ctrlKey) return keepTab(e);
    if (e.key === "Escape" && closeCard()) return void e.preventDefault();
    if (e.key === "Escape" && !document.fullscreenElement) { if (marking) setMarking(false); else setOpen(false); }
    if (e.altKey && e.code === "BracketLeft") nudge(-50, e.shiftKey);
    if (e.altKey && e.code === "BracketRight") nudge(50, e.shiftKey);
    if (e.altKey && (e.key === "t" || e.key === "T")) { e.preventDefault(); cycleSubs(); }
  }, true);

  // Fetch lyrics and colours as soon as a song starts, so opening the view is instant.
  S.Player.addEventListener("songchange", () => { lastSec = -1; startPlay(); reanchor(); load(); if (open) { drawQueue(); if (view === "credits") credLoad(); checkNext(); } });
  S.Player.addEventListener("onplaypause", () => { if (open) { playIcon(); reanchor(); } });
  let lastProg = 0;
  S.Player.addEventListener("onprogress", () => {
    const p = S.Player.getProgress() || 0;
    if (Math.abs(p - lastProg) > 2500) reanchor(); // the user jumped somewhere
    lastProg = p;
  });

  /* ================= credits ================= */
  // Who made the song. In Spotify this replaces the Now Playing view on the right; on the lyrics page it is the Credits tab.
  const nonLatin = (s) => HAN.test(s) || KANA.test(s) || HANGUL.test(s);
  const creditLang = (s) => (KANA.test(s) ? "ja" : HANGUL.test(s) ? "ko" : HAN.test(s) ? "zh" : "en");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const eq = '<span class="ag-eq" aria-hidden="true"><i></i><i></i><i></i></span>';

  const panelCss = document.createElement("style");
  panelCss.textContent = `
.ag-eq{display:inline-flex;align-items:flex-end;gap:2px;width:14px;height:12px;flex:none}
.ag-eq i{flex:1;height:100%;border-radius:1px;background:var(--spice-button);transform-origin:bottom;animation:ag-eq .9s ease-in-out infinite}
.ag-eq i:nth-child(2){animation-delay:-.3s}.ag-eq i:nth-child(3){animation-delay:-.6s}
body.ag-paused .ag-eq i,body.agl-open .ag-eq i{animation-play-state:paused}body.agl-open:not(.ag-paused) #agl .ag-eq i{animation-play-state:running}
@keyframes ag-eq{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}
.ag-panel{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;background:var(--spice-main);color:var(--spice-text);border-radius:8px;overflow:hidden;-webkit-font-smoothing:antialiased;contain:strict}
.ag-panel *{box-sizing:border-box}
.ag-panel [hidden]{display:none!important}
.ag-panel button{font:inherit;color:inherit;appearance:none;border:0;background:none;cursor:pointer;padding:0}
.ag-panel :focus-visible,#agl-feed :focus-visible{outline:2px solid var(--spice-button);outline-offset:2px}
.ag-scroll{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:rgba(var(--spice-rgb-text),.2) transparent}
.ag-ib{width:32px;height:32px;display:grid;place-items:center;border-radius:50%;color:var(--spice-subtext);transition:background .15s,color .15s}
.ag-ib:hover{background:rgba(var(--spice-rgb-text),.08);color:var(--spice-text)}
.ag-ib svg{width:16px;height:16px;fill:currentColor}
@media (prefers-reduced-motion:reduce){.ag-eq i{animation:none;transform:scaleY(.6)}.ag-panel *,#agl-feed *{transition:none!important}}`;
  document.head.appendChild(panelCss);
  const syncPaused = () => document.body.classList.toggle("ag-paused", !S.Player.isPlaying());
  S.Player.addEventListener("onplaypause", syncPaused);
  syncPaused();

  /* ---------- Home: Now Playing card ---------- */
  const homeCss = document.createElement("style");
  homeCss.textContent = `
#agl-hero,#agl-feed{grid-column:1/-1;justify-self:stretch;align-self:start;width:100%;max-width:none;min-width:0}
#agl-hero{margin:8px 0 36px;color:var(--spice-text);-webkit-font-smoothing:antialiased}
#agl-hero *{box-sizing:border-box}
#agl-hero button{font:inherit;color:inherit}
#agl-hero .ah-greet{font-size:12px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--spice-subtext);margin:0 0 14px}
#agl-hero .ah-hero{display:grid;grid-template-columns:auto minmax(0,1fr);gap:clamp(22px,3vw,44px);align-items:center;padding:clamp(18px,2.2vw,28px);border-radius:24px;background:radial-gradient(120% 150% at 0% 0%,rgba(var(--spice-rgb-button),.17),transparent 62%),var(--spice-highlight)}
#agl-hero .ah-cover{appearance:none;border:0;padding:0;cursor:pointer;width:clamp(140px,16vw,230px);aspect-ratio:1;border-radius:16px;overflow:hidden;background:var(--spice-highlight-elevated);box-shadow:0 22px 48px -22px rgba(var(--spice-rgb-button),.6);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
#agl-hero .ah-cover:hover{transform:scale(1.02)}
#agl-hero .ah-cover img{width:100%;height:100%;object-fit:cover;display:block}
#agl-hero .ah-cover img:not([src]),#agl-hero .ah-cover img[src=""]{visibility:hidden}
#agl-hero .ah-kicker{font-size:12px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--spice-button)}
#agl-hero .ah-title{margin:8px 0 0;padding:.05em 0 .16em;font-size:clamp(28px,3.4vw,52px);line-height:1.12;font-weight:800;letter-spacing:-.035em;text-wrap:balance;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#agl-hero .ah-artist{font-size:clamp(15px,1.3vw,19px);font-weight:550;color:var(--spice-subtext);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#agl-hero .ah-lyric{min-height:1.35em;margin:16px 0 0;font-size:clamp(16px,1.4vw,20px);font-weight:650;line-height:1.35;text-wrap:balance;transition:opacity .35s ease,transform .35s ease}
#agl-hero .ah-lyric.swap{opacity:0;transform:translateY(6px)}
#agl-hero .ah-ctrl{display:flex;align-items:center;gap:8px;margin-top:18px}
#agl-hero .ah-ctrl button{appearance:none;border:0;cursor:pointer;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:transparent;transition:background .15s,transform .15s}
#agl-hero .ah-ctrl button:hover{background:rgba(var(--spice-rgb-text),.08)}
#agl-hero .ah-ctrl svg{width:18px;height:13px;fill:currentColor}
#agl-hero .ah-ctrl .ah-pp{width:48px;height:48px;background:var(--spice-button);color:var(--spice-alt-text)}
#agl-hero .ah-ctrl .ah-pp:hover{background:var(--spice-button-active);transform:scale(1.04)}
#agl-hero .ah-ctrl .ah-pp svg{width:17px;height:17px}
#agl-hero .ah-ctrl .ah-pill{width:auto;height:34px;padding:0 16px;margin-left:6px;border-radius:999px;font-size:13px;font-weight:650;background:rgba(var(--spice-rgb-text),.07)}
#agl-hero .ah-prog{height:3px;max-width:420px;margin-top:20px;border-radius:2px;overflow:hidden;background:rgba(var(--spice-rgb-text),.1)}
#agl-hero .ah-prog i{display:block;height:100%;background:var(--spice-button);transform-origin:left;transform:scaleX(0);transition:transform .25s linear}
#agl-hero .ah-idle .ah-ctrl,#agl-hero .ah-idle .ah-prog,#agl-hero .ah-idle .ah-kicker{display:none}
#agl-hero :focus-visible{outline:2px solid var(--spice-button);outline-offset:2px}
#agl-hero{container-type:inline-size}
@container (max-width:470px){#agl-hero .ah-hero{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){#agl-hero *{transition:none !important}}

/* Spotify's recommendations, redrawn */
body.agl-feed [data-testid="home-page"] .main-gridContainer-homepageContent>:not(#agl-hero):not(#agl-feed){display:none!important}
#agl-feed{color:var(--spice-text);-webkit-font-smoothing:antialiased;padding-bottom:40px}
#agl-feed *{box-sizing:border-box}
#agl-feed button{font:inherit;color:inherit;appearance:none;border:0;background:none;cursor:pointer;padding:0}
#agl-feed{container-type:inline-size}
#agl-feed .af-quick{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 44px}
#agl-feed .af-q{position:relative;display:flex;align-items:center;gap:14px;height:64px;padding-right:14px;border-radius:14px;overflow:hidden;text-align:left;background:rgba(var(--spice-rgb-text),.045);transition:background .15s}
#agl-feed .af-q:hover{background:rgba(var(--spice-rgb-text),.085)}
#agl-feed .af-q img,#agl-feed .af-q .af-ph{width:64px;height:64px;object-fit:cover;flex:none;background:var(--spice-highlight-elevated)}
#agl-feed .af-q b{flex:1;min-width:0;font-size:14px;font-weight:650;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
#agl-feed .af-q .af-go{position:absolute;right:10px;top:15px;width:34px;height:34px;opacity:0;transform:scale(.9)}
#agl-feed .af-q:hover .af-go,#agl-feed .af-q:focus-within .af-go{opacity:1;transform:none}
#agl-feed .af-q.on b{color:var(--spice-button)}
#agl-feed .af-sec{margin:0 0 40px}
#agl-feed .af-head{display:flex;align-items:center;gap:6px;margin:0 0 16px}
#agl-feed .af-head h2{flex:1;min-width:0;margin:0;font-size:22px;font-weight:750;letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#agl-feed .af-all{font-size:13px;font-weight:650;color:var(--spice-subtext);padding:6px 10px;border-radius:999px}
#agl-feed .af-all:hover{color:var(--spice-text);background:rgba(var(--spice-rgb-text),.07)}
#agl-feed .af-arrow{width:32px;height:32px;display:grid;place-items:center;border-radius:50%;color:var(--spice-subtext);transition:background .15s,color .15s,opacity .15s}
#agl-feed .af-arrow:hover{background:rgba(var(--spice-rgb-text),.08);color:var(--spice-text)}
#agl-feed .af-arrow:disabled{opacity:.3;pointer-events:none}
#agl-feed .af-arrow svg{width:14px;height:14px;fill:currentColor}
#agl-feed .af-row{display:grid;grid-auto-flow:column;grid-auto-columns:var(--w,172px);gap:20px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;scrollbar-width:none;padding:4px 2px 6px;margin:-4px -2px 0}
#agl-feed .af-row::-webkit-scrollbar{display:none}
#agl-feed .af-sec.big .af-row{--w:224px}
#agl-feed .af-card{scroll-snap-align:start;text-align:left;min-width:0}
#agl-feed .af-art{position:relative;aspect-ratio:1;border-radius:14px;overflow:hidden;background:var(--spice-highlight-elevated);transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s}
#agl-feed .af-art img{width:100%;height:100%;object-fit:cover;display:block}
#agl-feed .af-card.round .af-art{border-radius:50%}
#agl-feed .af-card:hover .af-art{transform:translateY(-4px);box-shadow:0 18px 32px -18px rgba(var(--spice-rgb-button),.55)}
#agl-feed .af-go{position:absolute;right:10px;bottom:10px;width:42px;height:42px;display:grid;place-items:center;border-radius:50%;background:var(--spice-button);color:var(--spice-alt-text);box-shadow:0 8px 18px -8px rgba(0,0,0,.45);opacity:0;transform:translateY(6px);transition:opacity .2s,transform .2s}
#agl-feed .af-go svg{width:15px;height:15px;fill:currentColor}
#agl-feed .af-card:hover .af-go,#agl-feed .af-card:focus-within .af-go{opacity:1;transform:none}
#agl-feed .af-card.round .af-go{right:6px;bottom:6px}
#agl-feed .af-t{margin-top:12px;font-size:14.5px;font-weight:650;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#agl-feed .af-card.on .af-t{color:var(--spice-button)}
#agl-feed .af-s{margin-top:4px;font-size:12.5px;line-height:1.4;color:var(--spice-subtext);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#agl-feed .af-card.round .af-t,#agl-feed .af-card.round .af-s{text-align:center}
@container (max-width:860px){#agl-feed .af-quick{grid-template-columns:repeat(2,minmax(0,1fr))}}`;
  document.head.appendChild(homeCss);
  const heroEl = document.createElement("section");
  heroEl.id = "agl-hero";
  heroEl.innerHTML = `<div class="ah-greet"></div>
<div class="ah-hero">
  <button class="ah-cover" data-h="lyrics" title="Lyrics"><img alt="" decoding="async"></button>
  <div class="ah-now">
    <div class="ah-kicker">Now playing</div>
    <h1 class="ah-title"></h1>
    <div class="ah-artist"></div>
    <p class="ah-lyric"></p>
    <div class="ah-ctrl"><button data-h="prev" title="Previous">${ic.prev}</button><button class="ah-pp" data-h="play" title="Play/Pause">${ic.play}</button><button data-h="next" title="Next">${ic.next}</button><button class="ah-pill" data-h="lyrics">Lyrics</button></div>
    <div class="ah-prog"><i></i></div>
  </div>
</div>`;
  const hq = (s) => heroEl.querySelector(s);
  const H = { hero: hq(".ah-hero"), img: hq(".ah-cover img"), title: hq(".ah-title"), artist: hq(".ah-artist"), lyric: hq(".ah-lyric"), pp: hq(".ah-pp"), prog: hq(".ah-prog i"), greet: hq(".ah-greet") };
  let homeOn = ls.get("agl:home") !== "0", heroShown = false, homeTick = 0, homeLine = null;
  const greeting = () => { const h = new Date().getHours(); return h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; };
  function heroUpdate() {
    const t = info();
    H.hero.classList.toggle("ah-idle", !t);
    if (H.img.getAttribute("src") !== (t?.img || "")) H.img.src = t?.img || "";
    setWords(H.title, t ? shortTitle(t) : "Nothing playing", t ? songLang(t.title + t.artist) : "en");
    setLinks(H.artist, t ? artistsOf(t) : [{ name: "Pick something below." }], t ? songLang(t.title + t.artist) : "en");
    H.pp.innerHTML = S.Player.isPlaying() ? ic.pause : ic.play;
    homeLine = null;
    H.lyric.textContent = "";
  }
  function heroTick() {
    if (document.hidden || open) return; // covered by the lyrics page: nobody sees it
    const t = info(), dur = S.Player.getDuration() || 0, pos = position();
    H.prog.style.transform = `scaleX(${dur ? Math.min(1, pos / dur) : 0})`;
    // the line being sung now, when the lyrics for this song are timed
    let line = "";
    const c = built?.c;
    if (t && c?.synced && built.uri === t.uri) {
      const now = pos + offset + songOff + LEAD;
      for (const it of items) { if (it.gap || it.blank) continue; if (it.t <= now) line = it.text || ""; else break; } // as shown in the lyrics: without brackets
      if (isGapText(line)) line = "";
    }
    if (line !== homeLine) {
      homeLine = line;
      H.lyric.classList.add("swap");
      setTimeout(() => { if (homeLine === line) { setWords(H.lyric, line, songLang(line)); H.lyric.classList.remove("swap"); } }, 180);
    }
  }
  heroEl.addEventListener("click", (e) => {
    const h = e.target.closest("[data-h]")?.dataset.h;
    if (h === "lyrics") setOpen(true, "lyrics");
    else if (h === "play") S.Player.togglePlay();
    else if (h === "next") S.Player.next();
    else if (h === "prev") S.Player.back();
  });

  /* ---------- Home: Spotify's recommendations, redrawn ---------- */
  const feedEl = document.createElement("div");
  feedEl.id = "agl-feed";
  let feed = null, feedAt = 0, feedBusy = false, feedFail = 0;
  try { feed = JSON.parse(ls.get("agl:feed") || "null"); } catch {} // last time's Home, until the new one is here
  function feedItem(it) {
    const w = it?.content?.data || it?.data;
    const uri = it?.uri || w?.uri;
    if (!w || !uri) return null;
    const type = uri.split(":")[1];
    const name = w.name || w.profile?.name || "";
    if (!name) return null;
    const img = pickSrc(w.images?.items?.[0]?.sources || w.coverArt?.sources || w.visuals?.avatarImage?.sources || w.albumOfTrack?.coverArt?.sources || w.album?.coverArt?.sources);
    const names = (x) => (x?.items || []).map((a) => a.profile?.name).filter(Boolean).join(", ");
    const sub = type === "playlist" ? stripHtml(w.description) || w.ownerV2?.data?.name || ""
      : type === "album" ? names(w.artists) : type === "track" ? names(w.artists) || names(w.firstArtist)
      : type === "artist" ? "Artist" : type === "show" ? w.publisher?.name || "Podcast" : "";
    return { uri, type, name, img, sub };
  }
  // a short note of what Spotify sent back, kept so a failed Home can be diagnosed
  const feedNote = (o) => { try { ls.set("agl:diag", JSON.stringify({ at: new Date().toISOString(), ...o }).slice(0, 1500)); } catch {} };
  const feedVars = () => [
    // exactly what Spotify's own Home asks for (1.3.14)
    { includeHomeChapterVideoCards: false, homeEndUserIntegration: "INTEGRATION_DESKTOP", timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, sp_t: "", facet: "", sectionItemsLimit: 14, includeEpisodeContentRatingsV2: false },
    { homeEndUserIntegration: "INTEGRATION_DESKTOP", timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, sp_t: "", facet: "", sectionItemsLimit: 10 },
  ];
  function feedParse(r) {
    const home = r?.data?.home;
    const secs = home?.sectionContainer?.sections?.items || [];
    return secs.map((s) => ({
      title: s?.data?.title?.transformedLabel || s?.data?.title?.text || s?.data?.title?.translatedBaseText || "",
      kind: s?.data?.__typename || "",
      uri: s?.uri || "",
      items: (s?.sectionItems?.items || []).map(feedItem).filter(Boolean),
    })).filter((s) => s.items.length);
  }
  async function feedLoad(force) {
    if (feedBusy || (!force && feed && Date.now() - feedAt < 300000)) return;
    const def = S.GraphQL?.Definitions?.home;
    if (!def || !S.GraphQL?.Request) { feedFail++; feedNote({ step: "no-definition", hasDefs: !!S.GraphQL?.Definitions, hasReq: !!S.GraphQL?.Request }); return; }
    feedBusy = true;
    let note = null, same = false;
    for (const vars of feedVars()) {
      try {
        const r = await S.GraphQL.Request(def, vars);
        const out = feedParse(r);
        if (out.length) {
          same = JSON.stringify(out) === JSON.stringify(feed);
          feed = out; feedAt = Date.now(); feedFail = 0; note = null;
          ls.set("agl:feed", JSON.stringify(out));
          break;
        }
        const sec0 = r?.data?.home?.sectionContainer?.sections?.items?.[0];
        const it0 = sec0?.sectionItems?.items?.[0];
        note = { step: "empty", keys: Object.keys(r || {}), err: String(r?.errors?.[0]?.message || "").slice(0, 200), homeKeys: Object.keys(r?.data?.home || {}), nSec: r?.data?.home?.sectionContainer?.sections?.items?.length, sec0: sec0 && { keys: Object.keys(sec0), data: Object.keys(sec0.data || {}), type: sec0.data?.__typename, items: sec0.sectionItems?.items?.length }, it0: it0 && { keys: Object.keys(it0), content: Object.keys(it0.content || {}), data: Object.keys(it0.content?.data || {}).slice(0, 12) } };
      } catch (e) { note = { step: "threw", msg: String(e?.message || e).slice(0, 300) }; }
    }
    if (note) { feedFail++; feedNote(note); fault("home", note.step || "no sections"); }
    else feedNote({ step: "ok", sections: feed.length });
    feedBusy = false;
    if (!same) feedRender();
  }
  const playBtn = (uri) => `<span class="af-go" role="button" tabindex="-1" data-play="${esc(uri)}" title="Play">${ic.play}</span>`;
  function feedRender() {
    const on = !!(homeOn && feed && heroShown);
    document.body.classList.toggle("agl-feed", on);
    if (!on) { feedEl.textContent = ""; return; }
    const cur = ctxUri();
    let html = "", big = false;
    for (const s of feed) {
      if (/Short/i.test(s.kind) || (!s.title && s.items.length <= 8 && !html)) {
        html += `<div class="af-quick">${s.items.slice(0, 8).map((it) => `<button class="af-q${it.uri === cur ? " on" : ""}" data-go="${esc(it.uri)}">${it.img ? `<img src="${esc(it.img)}" alt="" loading="lazy" decoding="async">` : '<span class="af-ph"></span>'}<b>${esc(it.name)}</b>${it.uri === cur ? eq : playBtn(it.uri)}</button>`).join("")}</div>`;
        continue;
      }
      if (!s.title) continue;
      const cls = !big ? " big" : "";
      big = true;
      const id = s.uri.split(":").pop();
      html += `<section class="af-sec${cls}"><div class="af-head"><h2>${esc(s.title)}</h2>${id && s.uri.includes(":section:") ? `<button class="af-all" data-path="/section/${esc(id)}">Show all</button>` : ""}<button class="af-arrow" data-dir="-1" title="Back" disabled>${pic.back}</button><button class="af-arrow" data-dir="1" title="More">${pic.fwd}</button></div><div class="af-row">${s.items.map((it) => `<button class="af-card${it.type === "artist" ? " round" : ""}${it.uri === cur ? " on" : ""}" data-go="${esc(it.uri)}" title="${esc(it.name)}"><div class="af-art">${it.img ? `<img src="${esc(it.img)}" alt="" loading="lazy" decoding="async">` : ""}${playBtn(it.uri)}</div><div class="af-t">${esc(it.name)}</div>${it.sub ? `<div class="af-s">${esc(it.sub)}</div>` : ""}</button>`).join("")}</div></section>`;
    }
    feedEl.innerHTML = html;
    feedEl.querySelectorAll(".af-row").forEach(arrowState);
  }
  function arrowState(row) {
    const b = row.previousElementSibling?.querySelectorAll(".af-arrow");
    if (!b?.length) return;
    b[0].disabled = row.scrollLeft < 4;
    b[1].disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4;
  }
  feedEl.addEventListener("scroll", (e) => { if (e.target.classList?.contains("af-row")) arrowState(e.target); }, true);
  feedEl.addEventListener("click", (e) => {
    const p = e.target.closest("[data-play]");
    if (p) { e.stopPropagation(); S.Player.playUri?.(p.dataset.play); return; }
    const a = e.target.closest(".af-arrow");
    if (a) { const row = a.closest(".af-sec").querySelector(".af-row"); row.scrollBy({ left: Number(a.dataset.dir) * row.clientWidth * 0.9 }); return; }
    const sa = e.target.closest("[data-path]");
    if (sa) { try { S.Platform.History.push(sa.dataset.path); } catch {} return; }
    const g = e.target.closest("[data-go]");
    if (g) go(g.dataset.go);
  });
  feedEl.addEventListener("dblclick", (e) => { const g = e.target.closest("[data-go]"); if (g) S.Player.playUri?.(g.dataset.go); });

  function placeHome() {
    const host = homeOn ? document.querySelector('[data-testid="home-page"] .main-gridContainer-homepageContent') : null;
    if (host) {
      if (host.firstElementChild !== heroEl) host.insertBefore(heroEl, host.firstChild);
      if (heroEl.nextElementSibling !== feedEl) heroEl.after(feedEl);
      if (!heroShown) {
        heroShown = true;
        H.greet.textContent = greeting();
        heroUpdate();
        heroTick();
        homeTick = setInterval(heroTick, 250);
        feedRender();
        if (feedFail < 3) feedLoad();
      } else if (!feed && !feedBusy && feedFail < 3 && Date.now() - (heroEl._retry || 0) > 8000) {
        heroEl._retry = Date.now();
        feedLoad();
      }
    } else if (heroShown || heroEl.isConnected) {
      heroShown = false;
      clearInterval(homeTick);
      heroEl.remove();
      feedEl.remove();
      document.body.classList.remove("agl-feed");
    }
  }

  const credCss = document.createElement("style");
  credCss.textContent = `
#agl-cred .ac-in{padding:22px 22px 28px}
#agl-cred .ac-top{display:flex;gap:14px;align-items:center}
#agl-cred .ac-cover{width:60px;height:60px;border-radius:12px;object-fit:cover;flex:none;background:var(--spice-highlight-elevated);box-shadow:0 14px 26px -16px rgba(var(--spice-rgb-button),.7)}
#agl-cred .ac-cover:not([src]),#agl-cred .ac-cover[src=""]{visibility:hidden}
#agl-cred .ac-tt{min-width:0}
#agl-cred .ac-title{font-size:17px;font-weight:750;line-height:1.25;letter-spacing:-.01em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-wrap:balance}
#agl-cred .ac-artist{margin-top:3px;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#agl-cred .ac-album{margin-top:2px;font-size:12px;color:var(--spice-subtext);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#agl-cred .ac-kick{display:flex;align-items:center;gap:10px;margin:26px 0 6px;font-size:11px;font-weight:750;letter-spacing:.12em;text-transform:uppercase;color:var(--spice-button)}
#agl-cred .ac-kick::after{content:"";flex:1;height:1px;background:rgba(var(--spice-rgb-text),.1)}
#agl-cred .ac-row{display:grid;grid-template-columns:88px minmax(0,1fr);gap:12px;padding:14px 0;border-bottom:1px solid rgba(var(--spice-rgb-text),.07)}
#agl-cred .ac-row:last-child{border-bottom:0}
#agl-cred .ac-role b{display:block;word-break:keep-all;font-size:14px;font-weight:750;line-height:1.3}
#agl-cred .ac-role span{display:block;margin-top:2px;font-size:10.5px;line-height:1.3;letter-spacing:.02em;color:var(--spice-subtext)}
#agl-cred .ac-names{display:flex;flex-direction:column;gap:9px;min-width:0}
#agl-cred .ac-n{display:block;text-align:left;min-width:0}
#agl-cred .ac-n .nat{display:block;font-size:15px;font-weight:650;line-height:1.3;overflow-wrap:anywhere}
#agl-cred .ac-n .lat{display:block;margin-top:1px;font-size:12px;line-height:1.3;color:var(--spice-subtext);overflow-wrap:anywhere}
#agl-cred a.ac-n,#agl-cred button.ac-n{cursor:pointer;text-decoration:none;color:inherit}
#agl-cred button.ac-n:hover .nat{text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
#agl-cred .ac-more{align-self:flex-start;font-size:12px;font-weight:650;color:var(--spice-subtext);padding:4px 0}
#agl-cred .ac-more:hover{color:var(--spice-text)}
#agl-cred .ac-foot{margin-top:22px;font-size:11.5px;line-height:1.55;color:var(--spice-subtext)}
#agl-cred .ac-foot p{margin:0 0 4px}
#agl-cred .ac-world{margin-top:20px}
#agl-cred .ac-world:empty{display:none}
#agl-cred .aw-n{font-size:26px;font-weight:750;letter-spacing:-.03em;line-height:1.1;font-variant-numeric:tabular-nums;color:var(--spice-text)}
#agl-cred .aw-s{margin-top:3px;font-size:12.5px;line-height:1.45;color:var(--spice-subtext)}
#agl-cred .aw-bar{height:4px;border-radius:4px;margin:14px 0 6px;background:rgba(var(--spice-rgb-text),.1);overflow:hidden}
#agl-cred .aw-bar i{display:block;height:100%;border-radius:4px;background:var(--spice-text)}
#agl-cred .aw-l{margin-top:14px;display:grid;gap:7px}
#agl-cred .aw-p{display:flex;justify-content:space-between;gap:14px;font-size:12.5px;line-height:1.45;color:var(--spice-subtext)}
#agl-cred .aw-p b{font-weight:600;color:var(--spice-text)}
#agl-cred .aw-p span{text-align:right;font-variant-numeric:tabular-nums}
#agl-cred .aw-a{margin-top:14px;font-size:13.5px;font-weight:600;line-height:1.4;color:var(--spice-text)}
#agl-cred .ac-empty{padding:18px 0;font-size:13.5px;line-height:1.5;color:var(--spice-subtext)}
#agl-cred .ac-sk{height:12px;border-radius:6px;margin:16px 0;background:rgba(var(--spice-rgb-text),.07);animation:ac-sk 1.2s ease-in-out infinite alternate}
@keyframes ac-sk{to{opacity:.45}}`;
  document.head.appendChild(credCss);
  const credEl = document.createElement("aside");
  credEl.id = "agl-cred";
  credEl.className = "ag-panel";
  credEl.innerHTML = `<div class="ag-scroll"><div class="ac-in">
  <div class="ac-top"><img class="ac-cover" alt=""><div class="ac-tt"><div class="ac-title"></div><div class="ac-artist"></div><div class="ac-album"></div></div></div>
  <div class="ac-world"></div>
  <div class="ac-kick">Credits</div>
  <div class="ac-body"></div>
  <div class="ac-foot"></div>
</div></div>`;
  const C = { cover: credEl.querySelector(".ac-cover"), title: credEl.querySelector(".ac-title"), artist: credEl.querySelector(".ac-artist"), album: credEl.querySelector(".ac-album"), body: credEl.querySelector(".ac-body"), foot: credEl.querySelector(".ac-foot"), world: credEl.querySelector(".ac-world") };
  let credOn = ls.get("agl:cred") !== "0", credShown = false, credTok = 0, credUri = "", credData = null, credOpenOther = false;
  const ROLES = ["perf", "lyr", "comp", "write", "arr", "prod", "other"];
  const ROLE_EN = { perf: "Performed by", lyr: "Lyrics by", comp: "Composed by", write: "Written by", arr: "Arranged by", prod: "Produced by", other: "Also on this track" };
  const ROLE_NAT = {
    zh: { perf: "主唱", lyr: "作詞", comp: "作曲", write: "詞曲", arr: "編曲", prod: "監製", other: "其他" },
    ja: { perf: "歌", lyr: "作詞", comp: "作曲", write: "作詞作曲", arr: "編曲", prod: "プロデュース", other: "その他" },
    ko: { perf: "노래", lyr: "작사", comp: "작곡", write: "작사·작곡", arr: "편곡", prod: "프로듀서", other: "그 외" },
    en: { perf: "Artist", lyr: "Lyrics", comp: "Music", write: "Writers", arr: "Arranger", prod: "Producer", other: "More" },
  };
  function roleKey(r) {
    r = String(r || "").toLowerCase().trim();
    if (!r) return "";
    if (/backing|background|和声|和聲|和音|chorus|choir|コーラス|코러스/.test(r)) return "other";
    if (/vocal (produc|arrang|engineer|edit)|配唱|assistant|助理|协力|協力|co-?ordinat|[统統][筹籌]|[执執]行/.test(r)) return "other";
    if (/main artist|featur|^artists?$|vocal|perform|singer|主唱|演唱|歌手|^歌$|노래/.test(r)) return "perf";
    if (/lyric|^words$|[作填][詞词]|^詞$|^词$|작사/.test(r)) return "lyr";
    if (/compos|^music( by)?$|作曲|^曲$|작곡/.test(r)) return "comp";
    if (/writer|songwriter|written/.test(r)) return "write";
    if (/arrang|^[编編]$|編曲|编曲|편곡/.test(r)) return /string|brass|horn|提琴|弦|管/.test(r) ? "other" : "arr";
    if (/produc(er|ed)|^[监監制製]$|監製|监制|製作人|制作人|プロデュ|프로듀/.test(r)) return "prod";
    return "other";
  }
  // one label can name several jobs: "词/曲", "作曲 & 編曲", "Lyrics and Music by"
  function roleKeys(label) {
    const l = label.trim();
    if (/^(作?[词詞]\s*作?曲|作?曲\s*作?[词詞]|作詞・作曲)/.test(l)) return ["lyr", "comp"];
    return [...new Set(l.split(/\s*(?:[\/&＆、,，+・]|\band\b)\s*/i).filter(Boolean).map(roleKey))].filter((k) => k && k !== "perf");
  }
  /* ---------- how popular the song is, worldwide (Spotify's own numbers) ---------- */
  // Spotify only registers a query once the page that uses it has been opened, so make the missing ones ourselves
  const GQL = {
    getTrack: "e7b1bf4e95cb3d733d48b442f93006e9712fd504e8b88d7a82e6e3bac9306a6b",
    queryArtistOverview: "eafb1620d783ece118e72fbfede2b0064483e029d3c1aafafa1c2de0e25a89e7",
    decorateContextTracks: "383de00240775c39a6afe0b1055dc562b2a3930894201f9762f3fc32a74971c7",
    queryTrackCreditsGroupedModal: "c5ac6204bd7548b8c191923166af82bd119ae3ac6d775354d56ed0dbe54bba3d",
  };
  function gqlDef(name) {
    const D = S.GraphQL?.Definitions || {};
    if (D[name]) return D[name];
    const any = D.getTrack || D.home || Object.values(D)[0];
    try { return any && GQL[name] ? new any.constructor(name, "query", GQL[name], null) : null; } catch { return null; }
  }
  const worldMemo = new Map();
  async function worldStats(t) {
    if (worldMemo.has(t.uri)) return worldMemo.get(t.uri);
    if (S.world) { const w = await S.world(t); if (w) worldMemo.set(t.uri, w); return w; }
    const w = { plays: null, pop: null, artists: [] }, note = {};
    const ask = async (name, vars) => {
      const def = gqlDef(name);
      if (!def) { note[name] = "no-definition"; return null; }
      try { const r = await S.GraphQL.Request(def, vars); if (r?.errors?.length) note[name] = String(r.errors[0]?.message).slice(0, 120); return r?.data || null; } catch (e) { note[name] = String(e?.message || e).slice(0, 120); return null; }
    };
    const arts = (S.Player.data?.item?.artists || []).filter((a) => /^spotify:artist:/.test(a.uri || "")).slice(0, 2);
    await Promise.all([
      ask("getTrack", { uri: t.uri, includeVideoAssociationItems: false, includeMusicVideoPreviews: false }).then((d) => { const n = Number(d?.trackUnion?.playcount); if (n >= 0 && d?.trackUnion?.playcount != null) w.plays = n; }),
      trackMeta(t.uri.split(":")[2]).then((m) => { if (m?.popularity != null) w.pop = m.popularity; note.isrc = !!m?.isrc; }).catch((e) => { note.meta = String(e?.message || e).slice(0, 80); }),
      ...arts.map(async (a, i) => {
        const x = (await ask("queryArtistOverview", { uri: a.uri, locale: "", preReleaseV2: false, includeMusicVideoPreviews: false }))?.artistUnion;
        if (x?.stats) w.artists[i] = { name: a.name || x.profile?.name || "", month: Number(x.stats.monthlyListeners) || 0, rank: Number(x.stats.worldRank) || 0, cities: (x.stats.topCities?.items || []).map((c) => c.city).filter(Boolean).slice(0, 3) };
      }),
    ]);
    w.artists = w.artists.filter(Boolean);
    ls.set("agl:worlddiag", JSON.stringify({ at: new Date().toISOString(), title: t.title, plays: w.plays, pop: w.pop, artists: w.artists, note })); // the last song only, for troubleshooting
    if (w.plays != null || w.pop != null) { worldMemo.set(t.uri, w); if (worldMemo.size > 60) worldMemo.delete(worldMemo.keys().next().value); }
    return w;
  }
  /* The other platforms that publish a number for each song. YouTube turns away requests from Spotify's page, and Apple
     Music, Amazon and Tidal don't publish any. The numbers count different things, so they are shown as they are. */
  const restMemo = new Map();
  async function elsewhere(t) {
    if (restMemo.has(t.uri)) return restMemo.get(t.uri);
    const n = (v) => { const m = /^([\d.]+)\s*([wW万亿]?)/.exec(String(v ?? "")); return m ? Number(m[1]) * (m[2] === "亿" ? 1e8 : m[2] ? 1e4 : 1) : 0; };
    const deezer = async () => {
      const isrc = (await trackMeta(t.uri.split(":")[2]).catch(() => null))?.isrc;
      let x = isrc ? await cget("https://api.deezer.com/track/isrc:" + isrc) : null;
      if (!x?.rank) x = bestHit((await cget("https://api.deezer.com/search?limit=10&q=" + encodeURIComponent(`${coreTitle(t.title)} ${t.artist.split(",")[0]}`)))?.data, t, (d) => ({ title: d.title, artist: d.artist?.name, ms: d.duration * 1000 }));
      return x?.rank ? { name: "Deezer", text: `${Math.min(100, Math.round(x.rank / 1e4))} out of 100 popularity` } : null;
    };
    const qq = async () => {
      const { hit } = await qqFind(t);
      if (!hit?.id) return null;
      const d = await qqAsk("music.musicasset.SongFavRead", "GetSongFansNumberById", { v_songId: [hit.id] }), show = d?.m_show?.[hit.id], k = n(show) || d?.m_numbers?.[hit.id];
      return k ? { name: "QQ Music", text: `${short(k)}${/\+/.test(show || "") ? "+" : ""} favourites` } : null;
    };
    const netease = async () => {
      const { t: u, singer } = await withNative(t);
      const r = await cget("https://music.163.com/api/search/get?type=1&limit=20&s=" + encodeURIComponent(`${simplified(coreTitle(t.title))} ${simplified(singer)}`));
      const hit = bestHit((r?.result?.songs || []).filter((x) => sameVersion(x.name, t.title) && sameArtist((x.artists || []).map((a) => a.name).join(" "), u)), u, (x) => ({ title: x.name, artist: (x.artists || []).map((a) => a.name).join(" "), ms: x.duration }));
      const k = hit && (await cget(`https://music.163.com/api/v1/resource/comments/R_SO_4_${hit.id}?limit=1`))?.total;
      return k ? { name: "NetEase", text: `${k.toLocaleString("en")} comment${k === 1 ? "" : "s"}` } : null;
    };
    const list = (await Promise.all([qq, netease, deezer].map((f) => timeout(f(), 15000).catch(() => null)))).filter(Boolean);
    if (list.length) { restMemo.set(t.uri, list); if (restMemo.size > 60) restMemo.delete(restMemo.keys().next().value); }
    return list;
  }
  const restHtml = (list) => (list || []).map((x) => `<div class="aw-p"><b>${esc(x.name)}</b><span>${esc(x.text)}</span></div>`).join("");
  const short = (n) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
  function worldHtml(w, rest) {
    if (!w && !rest?.length) return "";
    w ||= { plays: null, pop: null, artists: [] };
    let h = "";
    // Spotify shows no number under 1,000 plays
    if (w.plays != null) h += `<div class="aw-n">${w.plays < 1000 ? "Under 1,000" : w.plays.toLocaleString("en")}</div><div class="aw-s">${w.where || "plays worldwide on Spotify"}</div>`;
    if (w.pop != null) h += `<div class="aw-bar" role="img" aria-label="Popularity ${w.pop} out of 100"><i style="width:${Math.max(1, Math.min(100, w.pop))}%"></i></div><div class="aw-s" title="Spotify's own score. It mostly counts recent plays, so an old hit can score low.">Popularity right now: ${w.pop} out of 100</div>`;
    if (rest?.length) h += `<div class="aw-l">${restHtml(rest)}</div>`;
    for (const a of w.artists) if (a.month) h += `<div class="aw-a">${esc(a.name)}</div><div class="aw-s">${short(a.month)} monthly listeners${a.rank ? `, no. ${a.rank.toLocaleString("en")} in the world` : ""}${a.cities.length ? `<br>Most in ${esc(a.cities.join(", "))}` : ""}</div>`;
    return h && `<div class="ac-kick" style="margin-top:0">Around the world</div>` + h;
  }
  async function spotifyCredits(uri, t, lang) {
    if (S.credits) return (await S.credits(t, lang).catch(() => null)) || { list: [], sources: [] };
    const list = [];
    let sources = [];
    try {
      const def = gqlDef("queryTrackCreditsGroupedModal") || S.GraphQL?.Definitions?.queryTrackCreditsModal;
      if (def) {
        const r = await S.GraphQL.Request(def, { trackUri: uri, contributorsLimit: 100, contributorsOffset: 0, enableAiDisclosure: false, enhancedCreditsEnabled: true });
        const ct = r?.data?.trackUnion?.creditsTrait;
        for (const it of ct?.contributors?.items || []) if (it?.name) list.push({ name: it.name, role: it.role || "", group: it.roleGroup?.name || "", uri: it.uri || it.reference?.uri || "" });
        sources = (ct?.sources?.items || []).map((s) => s?.name).filter(Boolean);
      }
    } catch {}
    if (!list.length) {
      try {
        const j = await cget(`https://spclient.wg.spotify.com/track-credits-view/v0/experimental/${uri.split(":")[2]}/credits`);
        for (const g of j?.roleCredits || []) for (const a of g.artists || []) {
          const subs = a.subroles?.length ? a.subroles : [g.roleTitle];
          for (const s of subs) list.push({ name: a.name, role: s, group: g.roleTitle, uri: a.uri || "" });
        }
        if (!sources.length) sources = j?.sourceNames || [];
      } catch {}
    }
    return { list, sources };
  }
  // credit lines that came with the lyrics (作詞：林夕 …), already in the original script
  const COMPANY = /歌名|[专專]辑|專輯|\b(artist|title|album|op|sp|isrc|label|publish\w*|studio)\b|室|公司|[发發]行|出品|版[权權]|宣[传傳]|推[广廣]|封面/i; // rights and rooms, not people
  function parseCredits(lines) {
    const out = [], seen = new Set();
    for (const line of lines) {
      const m = LABELLED.exec(line) || BY_LINE.exec(line);
      if (!m || COMPANY.test(m[1])) continue;
      for (const k of roleKeys(m[1])) for (const n of m[2].replace(/\s*@[^\/、;；]*/g, "").split(/\s*[\/、,，&＆;；|]\s*/)) {
        const raw = n.trim();
        // "麦浚龙 (Juno Mak)" and "林俊杰 JJ LIN" give both spellings
        const two = /^([\p{Script=Han}·]{2,8})\s*[（(]?\s*([A-Za-z][\w .'’-]*?)\s*[)）]?$/u.exec(raw);
        const name = two ? two[1] : raw.replace(/[（(].*?[)）]/g, "").trim();
        const key = k + "|" + simplified(name).toLowerCase().replace(/\s+/g, "");
        if (name.length > 1 && name.length <= 40 && !seen.has(key)) { seen.add(key); out.push({ name, lat: two?.[2] || "", role: m[1].trim(), k, uri: "" }); }
      }
    }
    return out;
  }
  function lyricCredits(uri) {
    const e = cache.get(uri);
    return parseCredits([...new Set([...(built?.uri === uri ? built.c?.credits || [] : []), ...(e?.list || []).flatMap((c) => c.credits || []), ...(e?.cred || [])])]);
  }
  // Still no lyricist or composer? They wrote the song, not just this recording: ask about its other recordings, then MusicBrainz
  const moreMemo = new Map();
  function moreCredits(t, lang) {
    if (moreMemo.has(t.uri)) return moreMemo.get(t.uri);
    const run = (async () => {
      const out = [];
      const has = (k) => out.some((x) => x.k === k);
      try {
        const q = await qqFind(t);
        const same = [...q.seen.values()].filter((x) => (x.singer || []).some((z) => norm(z.name) === norm(q.singer) || norm(q.t.artist).includes(norm(z.name))));
        for (const x of same.slice(0, 3)) {
          const cs = parseCredits(takeCredits(await qqLyric(x.mid).catch(() => [])).credits);
          for (const c of cs) if ((c.k === "lyr" || c.k === "comp" || x === q.hit) && !out.some((o) => o.k === c.k && o.name === c.name)) out.push({ ...c, src: "QQ Music" });
          if (has("lyr") && has("comp")) break;
          await sleep(500);
        }
        if (out.length && lang === "zh-Hant" && (await converters())) for (const c of out) if (HAN.test(c.name)) c.name = toHK(c.name);
      } catch {}
      if (has("lyr") && has("comp")) return out;
      if (!has("lyr") && !has("comp") && writersFor.get(t.uri)?.length) return [...out, ...writersFor.get(t.uri).map((name) => ({ name, lat: "", role: "Writer", k: "write", uri: "", src: "Musixmatch" }))];
      try {
        const MB = "https://musicbrainz.org/ws/2/";
        const isrc = await getIsrc(t).catch(() => null);
        let id = isrc && (await getJson(`${MB}isrc/${isrc}?fmt=json`))?.recordings?.[0]?.id, exact = !!id;
        if (!id) {
          await sleep(1100);
          const clean = (x) => x.replace(/["\\]/g, ""), first = t.artist.split(",")[0].trim();
          const r = await getJson(`${MB}recording/?fmt=json&limit=10&query=${encodeURIComponent(`recording:"${clean(coreTitle(cleanTitle(t.title)))}" AND artist:"${clean(first)}"`)}`);
          id = (r?.recordings || []).find((x) => sameTitle(x.title, t.title) && (x["artist-credit"] || []).some((a) => [a.name, a.artist?.name, ...(a.artist?.aliases || []).map((z) => z.name)].some((z) => norm(z || "") === norm(first))))?.id;
        }
        if (id) {
          await sleep(1100);
          const r = await getJson(`${MB}recording/${id}?inc=artist-rels+work-rels+work-level-rels&fmt=json`);
          const K = { lyricist: "lyr", composer: "comp", writer: "write", arranger: "arr", producer: "prod" };
          const rels = [...(r?.relations || []).filter((x) => x.work).flatMap((x) => x.work.relations || []), ...(exact ? r?.relations || [] : [])];
          for (const x of rels) if (x.artist && K[x.type] && !out.some((o) => o.k === K[x.type] && o.name === x.artist.name)) out.push({ name: x.artist.name, lat: "", role: x.type, k: K[x.type], uri: "", src: "MusicBrainz" });
        }
      } catch {}
      return out;
    })();
    moreMemo.set(t.uri, run);
    if (moreMemo.size > 60) moreMemo.delete(moreMemo.keys().next().value);
    return run;
  }
  /* Names in their original script (Louis Koo → 古天樂, Faye Wong → 王菲, Daiki Tsuneta → 常田大希).
     Wikidata first (it knows the Hong Kong spelling), MusicBrainz if Wikidata has nothing.
     Requests are spaced out and retried when a site is busy; every answer is remembered. */
  const nameMemo = (() => { try { return JSON.parse(ls.get("agl:names7") || "{}"); } catch { return {}; } })();
  let nameQueue = Promise.resolve(), nameSaveT = 0;
  ls.del("agl:mbnames"); ls.del("agl:names2"); ls.del("agl:names3"); ls.del("agl:names4"); ls.del("agl:names5"); ls.del("agl:names6"); for (const k of Object.keys(localStorage)) if (k.startsWith("agltmp:")) ls.del(k); // older, less careful lookups
  const MUSIC = /singer|musician|composer|lyricist|songwriter|band|group|rapper|producer|actor|actress|idol|arranger|\bdj\b|duo|vocalist|artist|pianist|guitarist|drummer|bassist|cantopop|mandopop|j-pop|k-pop|entertainer|television personality|record producer|unit/i;
  const NOT_PERSON = /\b(album|single|song|discography|film|episode|television series|video game|tour|award)s?\b/i; // whole words: "singer-songwriter" is a person
  const LANG_PREF = {
    "zh-Hant": ["zh-hk", "zh-hant", "zh-tw", "zh-mo", "zh", "yue", "zh-hans", "zh-cn", "ja"],
    "zh-Hans": ["zh-cn", "zh-hans", "zh", "zh-sg", "zh-hk", "zh-hant", "zh-tw", "ja"],
    ja: ["ja", "zh-hant", "zh-hk", "zh", "ko"],
    ko: ["ko", "ja", "zh-hant", "zh"],
    "": ["ja", "zh-hk", "zh-hant", "zh-tw", "ko", "zh"],
  };
  // "Steffunn勳" is not an original-script name; "林家謙" and "常田大希" are
  const mostlyNative = (v) => { const t = String(v).replace(/[\s·・.]/g, ""); return t.length > 0 && [...t].filter((ch) => nonLatin(ch)).length / [...t].length >= 0.6; };
  async function getJson(url, tries = 3) {
    for (let i = 0; i < tries; i++) {
      try {
        const r = await fetch(url, { headers: { Accept: "application/json" } });
        if (r.ok) return await r.json();
        if (r.status !== 429 && r.status !== 503) return null; // a real "no"
      } catch {}
      await sleep(1500 * 2 ** i); // busy: wait and try again
    }
    throw new Error("busy");
  }
  async function wikidataNative(name, lang) {
    const base = "https://www.wikidata.org/w/api.php?format=json&origin=*&";
    const s = await getJson(base + new URLSearchParams({ action: "wbsearchentities", search: name, language: "en", uselang: "en", type: "item", limit: "7" }));
    const n = name.toLowerCase();
    const ok = (s?.search || []).filter((x) => MUSIC.test(x.description || "") && !NOT_PERSON.test(x.description || ""));
    // someone whose main name this is beats someone who only uses it as a nickname
    const byLabel = ok.filter((x) => String(x.label || "").toLowerCase() === n);
    const hits = byLabel.length ? byLabel : ok.filter((x) => [x.match?.text, ...(x.aliases || [])].some((v) => String(v || "").toLowerCase() === n));
    if (!hits.length) return "";
    await sleep(250);
    const pref = LANG_PREF[lang] || LANG_PREF[""];
    const e = await getJson(base + new URLSearchParams({ action: "wbgetentities", ids: hits.slice(0, 2).map((x) => x.id).join("|"), props: "labels", languages: pref.join("|") }));
    for (const h of hits.slice(0, 2)) {
      const labels = e?.entities?.[h.id]?.labels || {};
      for (const p of pref) { const v = labels[p]?.value; if (v && mostlyNative(v)) return v; }
    }
    return "";
  }
  async function musicbrainzNative(name, lang) {
    const q = name.replace(/["\\]/g, "");
    const j = await getJson(`https://musicbrainz.org/ws/2/artist/?query=${encodeURIComponent(`artist:"${q}" OR alias:"${q}" OR sortname:"${q}"`)}&fmt=json&limit=8`);
    const n = q.toLowerCase().replace(/\s+/g, " ").trim();
    const flip = (s) => { const p = String(s || "").split(/,\s*/); return (p.length === 2 ? p[1] + " " + p[0] : s || "").toLowerCase(); };
    const pref = (LANG_PREF[lang] || LANG_PREF[""]).map((x) => x.replace(/-(\w+)$/, (m, r) => "_" + (r.length === 4 ? r[0].toUpperCase() + r.slice(1) : r.toUpperCase())));
    let best = "", bestScore = -1;
    const arts = j?.artists || [];
    const isMain = (a) => String(a.name || "").toLowerCase() === n || flip(a["sort-name"]) === n || (a.aliases || []).some((x) => x.primary && String(x.name || "").toLowerCase() === n);
    // if someone has this as their main name, only they count
    const anyMain = arts.some(isMain);
    for (const a of arts) {
      if (anyMain && !isMain(a)) continue;
      const main = String(a.name || "").toLowerCase() === n || flip(a["sort-name"]) === n || (a.aliases || []).some((x) => x.primary && String(x.name || "").toLowerCase() === n);
      const alias = (a.aliases || []).some((x) => String(x.name || "").toLowerCase() === n);
      if (!main && !alias) continue;
      let nat = mostlyNative(a.name) ? a.name : "";
      if (!nat) {
        const al = (a.aliases || []).filter((x) => mostlyNative(x.name));
        for (const p of pref) { const f = al.find((x) => x.locale === p) || (p === "zh" ? al.find((x) => /^zh/.test(x.locale || "")) : null); if (f) { nat = f.name; break; } }
      }
      // someone whose main name this is beats someone who only uses it as a nickname
      const score = (main ? 1000 : 0) + (a.score ?? 0);
      if (nat && score > bestScore) { best = nat; bestScore = score; }
    }
    return best;
  }
  // Lyrics can't wait behind a queue of credits, so the singer is looked up at once (Wikidata only)
  nativeHook = async (name, lang) => {
    const k = (lang || "") + "|" + name.toLowerCase();
    const own = SINGERS[name.toLowerCase()];
    if (nameFits(own, lang)) return own;
    if (nameMemo[k]) return nameMemo[k];
    let v = await wikidataNative(name, lang);
    if (!nameFits(v, lang)) v = "";
    if (v) { nameMemo[k] = v; ls.set("agl:names7", JSON.stringify(nameMemo)); }
    return v;
  };
  function nativeName(name, lang) {
    const k = (lang || "") + "|" + name.toLowerCase();
    const own = SINGERS[name.toLowerCase()];
    if (nameFits(own, lang)) return Promise.resolve(own);
    if (k in nameMemo) return Promise.resolve(nameMemo[k]);
    const run = nameQueue.then(async () => {
      if (k in nameMemo) return nameMemo[k];
      let v = "", busy = false;
      try { v = await wikidataNative(name, lang); } catch { busy = true; }
      // MusicBrainz only when Wikidata answered and had no one (not when it was just busy)
      if (!v && !busy) { await sleep(1100); try { v = await musicbrainzNative(name, lang); } catch { busy = true; } }
      if (!nameFits(v, lang)) v = "";
      // a Cantonese song gets Hong Kong characters, but only for names written fully in Simplified (张贝芝 → 張貝芝; 范梓謙 stays)
      if (v && lang === "zh-Hant") { try { if (await converters() && toS(v) === v) v = toHK(v); } catch {} }
      if (v || !busy) { // remember answers, not outages
        nameMemo[k] = v;
        clearTimeout(nameSaveT);
        nameSaveT = setTimeout(() => ls.set("agl:names7", JSON.stringify(nameMemo)), 800);
      }
      return v;
    });
    nameQueue = run.then(() => sleep(900), () => sleep(900)); // gentle: about one name a second
    return run;
  }
  function credGroups(d) {
    const g = Object.fromEntries(ROLES.map((k) => [k, []]));
    const add = (k, e, nat) => {
      if (!g[k]) return;
      const key = e.name.toLowerCase();
      let x = g[k].find((v) => v.key === key || (v.nat && v.nat === e.name));
      if (!x) g[k].push((x = { key, name: e.name, nat: nat || (nonLatin(e.name) ? e.name : ""), uri: "", roles: [] }));
      if (e.uri && !x.uri) x.uri = e.uri;
      if (e.role && !x.roles.includes(e.role)) x.roles.push(e.role);
    };
    for (const e of d.list) add(roleKey(e.role) || roleKey(e.group) || "other", e);
    // the lyric source's credits are more specific and already in the original script
    const lyr = d.lyr;
    for (const k of ["lyr", "comp", "arr", "prod"]) {
      const mine = lyr.filter((e) => e.k === k);
      if (!mine.length) continue;
      if (!g[k].length || g[k].every((x) => !nonLatin(x.name))) {
        const old = g[k];
        g[k] = [];
        for (const e of mine) add(k, e, e.name);
        for (const x of g[k]) {
          const o = old.find((v) => v.nat === x.name), lat = mine.find((e) => e.name === x.name)?.lat;
          if (o) { x.name = o.name; x.uri = o.uri; } else if (lat) x.name = lat;
        }
      }
    }
    const spot = new Set(g.other.map((x) => x.key));
    for (const e of lyr) if (e.k === "other" && !spot.has(e.name.toLowerCase())) add("other", e, nonLatin(e.name) ? e.name : "");
    for (const k of ["lyr", "comp", "write", "arr", "prod"]) {
      if (g[k].length || (k === "write" && (g.lyr.length || g.comp.length))) continue;
      for (const e of d.more || []) if (e.k === k) { add(k, e, nonLatin(e.name) ? e.name : ""); if (e.lat) g[k][g[k].length - 1].name = e.lat; }
    }
        if (!g.perf.length && d.t) for (const a of S.Player.data?.item?.artists || []) add("perf", { name: a.name, uri: a.uri, role: "" });
    // original-script names already found
    for (const k of ROLES) for (const x of g[k]) if (!x.nat && d.nat[x.key]) x.nat = d.nat[x.key];
    // 藤井風 and 藤井 風 are one person: one spelling everywhere, and no "written by" for someone already named for the words or the music
    const bare = (v) => String(v || "").toLowerCase().replace(/[\s·・.]+/g, "");
    const known = Object.entries(d.nat).map(([lat, nat]) => [bare(nat), nat, lat]);
    for (const k of ROLES) for (const x of g[k]) { const f = x.nat && known.find((v) => v[0] === bare(x.nat)); if (f) { x.nat = f[1]; if (nonLatin(x.name)) x.name = d.list.find((e) => e.name.toLowerCase() === f[2])?.name || x.name; } }
    const one = (x, v) => v.key === x.key || bare(v.nat || v.name) === bare(x.nat || x.name);
    if (g.lyr.length || g.comp.length) g.write = g.write.filter((x) => ![...g.lyr, ...g.comp].some((v) => one(x, v)));
    return g;
  }
  function nameHtml(x, k) {
    const nat = x.nat || (nonLatin(x.name) ? x.name : "");
    const big = nat || x.name;
    const small = k === "other" ? x.roles.join(", ") : nat && nat !== x.name ? x.name : "";
    const tag = x.uri && x.uri.startsWith("spotify:artist:") ? "button" : "div";
    return `<${tag} class="ac-n" data-key="${esc(x.key)}"${tag === "button" ? ` data-go="${esc(x.uri)}" title="Open artist"` : ""}><span class="nat">${esc(big)}</span>${small ? `<span class="lat">${esc(small)}</span>` : ""}</${tag}>`;
  }
  function credRender() {
    const d = credData;
    if (!d) return;
    const g = credGroups(d);
    const lang = d.lang;
    const labels = ROLE_NAT[lang] || ROLE_NAT.en;
    let html = "";
    for (const k of ROLES) {
      const xs = g[k];
      if (!xs.length) continue;
      const shown = k === "other" && !credOpenOther ? xs.slice(0, 5) : xs;
      html += `<div class="ac-row"><div class="ac-role"><b>${esc(labels[k])}</b>${lang !== "en" || labels[k] !== ROLE_EN[k] ? `<span>${esc(ROLE_EN[k])}</span>` : ""}</div><div class="ac-names">${shown.map((x) => nameHtml(x, k)).join("")}${shown.length < xs.length ? `<button class="ac-more" data-more="1">Show ${xs.length - shown.length} more</button>` : ""}</div></div>`;
    }
    if (g.perf.length) setLinks(C.artist, g.perf.map((x) => ({ name: x.nat || x.name, uri: x.uri || (g.perf.length === 1 ? artistsOf(d.t)[0].uri : "") })), d.nameLang);
    C.body.innerHTML = html || `<div class="ac-empty">Nobody has listed the credits for this song yet.</div>`;
    const via = S.credits ? (d.list.length ? ["YouTube Music"] : []) : ["Spotify"];
    if (d.lyr.length) via.push("the lyrics");
    for (const e of d.more || []) if (!via.includes(e.src)) via.push(e.src);
    if (d.usedNames) via.push("Wikidata/MusicBrainz");
    C.foot.innerHTML = `${d.sources.length ? `<p>℗ ${esc(d.sources.join(" · "))}</p>` : ""}${via.length ? `<p>Credits from ${via.length > 1 ? via.slice(0, -1).join(", ") + " and " + via[via.length - 1] : via[0]}.</p>` : ""}`;
    C.world.innerHTML = worldHtml(d.world, d.rest);
    // fill in original-script names as they arrive
    if (lang === "en" && !nonLatin(d.t.title + d.t.artist)) return;
    const tok = credTok;
    for (const k of ROLES) for (const x of g[k]) {
      if (x.nat || nonLatin(x.name)) continue;
      nativeName(x.name, d.nameLang).then((nat) => {
        if (!nat || tok !== credTok) return;
        for (const e of d.list) if (e.name.toLowerCase() === x.key) e.nat = nat;
        d.nat[x.key] = nat;
        d.usedNames = true;
        clearTimeout(d.t2);
        d.t2 = setTimeout(credRender, 120);
      });
    }
  }
  async function credLoad() {
    const t = info();
    const tok = ++credTok;
    credOpenOther = false;
    credUri = t?.uri || "";
    C.cover.src = t?.img || "";
    setWords(C.title, t ? shortTitle(t) : "Nothing playing", t ? songLang(t.title + t.artist) : "en");
    setLinks(C.artist, t ? artistsOf(t) : [], t ? songLang(t.title + t.artist) : "en");
    setLinks(C.album, t?.album && !sameName(t.album, t.title) ? [albumOf(t)] : [], t ? songLang(t.album) : "en");
    C.foot.textContent = "";
    C.world.textContent = "";
    credData = null;
    if (!t || !(S.credits || t.uri.startsWith("spotify:track:"))) { C.body.innerHTML = `<div class="ac-empty">${t ? "Credits are only available for songs." : "Play a song to see who made it."}</div>`; return; }
    C.body.innerHTML = '<div class="ac-sk" style="width:60%"></div><div class="ac-sk" style="width:85%"></div><div class="ac-sk" style="width:70%"></div><div class="ac-sk" style="width:50%"></div>';
    const words = () => (built?.uri === t.uri ? (built.c?.lines || []).slice(0, 12).map((l) => l.text).join(" ") : "");
    const sp = await spotifyCredits(t.uri, t, songLang(t.title + " " + t.artist + " " + words()));
    if (tok !== credTok) return;
    const lyrText = words();
    credData = { t, list: sp.list, sources: sp.sources, lyr: lyricCredits(t.uri), lang: creditLang(t.title + " " + t.artist + " " + lyrText), nat: sp.nat || {}, usedNames: false, nameLang: songLang(t.title + " " + t.artist + " " + lyrText) };
    credRender();
    worldStats(t).then((w) => { if (tok === credTok && credData) { credData.world = w; C.world.innerHTML = worldHtml(w, credData.rest); } }).catch(() => {});
    elsewhere(t).then((r) => { if (tok === credTok && credData && r.length) { credData.rest = r; C.world.innerHTML = worldHtml(credData.world, r); } }).catch(() => {});
    // once every lyric source has answered, look further for whoever is still missing
    for (let i = 0; i < 40 && tok === credTok && !cache.get(t.uri)?.done; i++) await sleep(500);
    if (tok !== credTok || !credData) return;
    credData.lyr = lyricCredits(t.uri);
    const g = credGroups(credData);
    if (!g.lyr.length || !g.comp.length) {
      const more = await moreCredits(t, credData.nameLang);
      if (tok !== credTok || !credData) return;
      credData.more = more;
    }
    credRender();
    const h = credGroups(credData);
    ls.set("agl:creddiag", JSON.stringify({ at: new Date().toISOString(), title: t.title, spotify: credData.list.length, lyrics: credData.lyr.length, more: (credData.more || []).map((x) => x.src + ":" + x.k).join(), shown: ROLES.map((k) => k + h[k].length).join(" ") })); // the last song only, for troubleshooting
  }
  // lyrics often arrive after the credits: add their credit lines when they do
  lyrHook = () => {
    if (!credData || !credShown || built?.uri !== credUri) return;
    const l = lyricCredits(credUri);
    const lyrText = (built.c?.lines || []).slice(0, 12).map((x) => x.text).join(" ");
    const lang = creditLang(credData.t.title + " " + credData.t.artist + " " + lyrText);
    const nameLang = songLang(credData.t.title + " " + credData.t.artist + " " + lyrText);
    if (l.length !== credData.lyr.length || lang !== credData.lang || nameLang !== credData.nameLang) { if (S.credits && nameLang !== credData.nameLang) return void credLoad(); credData.lyr = l; credData.lang = lang; credData.nameLang = nameLang; credRender(); }
  };
  credEl.addEventListener("click", (e) => {
    if (e.target.closest("[data-more]")) { credOpenOther = true; credRender(); return; }
    const g = e.target.closest("[data-go]");
    if (g) openPage(g.dataset.go);
  });
  /* ================= Afterglow Home, Credits and Library ================= */
  // Three panels that sit inside Spotify's own layout:
  //   Home     - a Now Playing card plus Spotify's recommendations, redrawn
  //   Credits  - replaces Spotify's Now Playing view on the right
  //   Library  - replaces Your Library on the left
  // Each one hides itself and gives Spotify's own panel back if its data can't load.
  const pic = {
    search: '<svg viewBox="0 0 16 16"><path d="M7 1.75a5.25 5.25 0 1 0 0 10.5 5.25 5.25 0 0 0 0-10.5M.25 7a6.75 6.75 0 1 1 12.096 4.12l3.184 3.185a.75.75 0 1 1-1.06 1.06L11.304 12.2A6.75 6.75 0 0 1 .25 7"/></svg>',
    plus: '<svg viewBox="0 0 16 16"><path d="M8 1.25a.75.75 0 0 1 .75.75v5.25H14a.75.75 0 0 1 0 1.5H8.75V14a.75.75 0 0 1-1.5 0V8.75H2a.75.75 0 0 1 0-1.5h5.25V2A.75.75 0 0 1 8 1.25"/></svg>',
    back: '<svg viewBox="0 0 16 16"><path d="M10.53 2.47a.75.75 0 0 1 0 1.06L6.06 8l4.47 4.47a.75.75 0 1 1-1.06 1.06l-5-5a.75.75 0 0 1 0-1.06l5-5a.75.75 0 0 1 1.06 0"/></svg>',
    fwd: '<svg viewBox="0 0 16 16"><path d="M5.47 2.47a.75.75 0 0 1 1.06 0l5 5a.75.75 0 0 1 0 1.06l-5 5a.75.75 0 1 1-1.06-1.06L9.94 8 5.47 3.53a.75.75 0 0 1 0-1.06"/></svg>',
    folder: '<svg viewBox="0 0 16 16"><path d="M1.5 3.25c0-.69.56-1.25 1.25-1.25h3.6c.33 0 .65.13.88.37l1.02 1.01h5c.69 0 1.25.56 1.25 1.25v7.62c0 .69-.56 1.25-1.25 1.25H2.75c-.69 0-1.25-.56-1.25-1.25z"/></svg>',
    sort: '<svg viewBox="0 0 16 16"><path d="M2 3.25h12a.75.75 0 0 1 0 1.5H2a.75.75 0 0 1 0-1.5m0 4h8a.75.75 0 0 1 0 1.5H2a.75.75 0 0 1 0-1.5m0 4h4a.75.75 0 0 1 0 1.5H2a.75.75 0 0 1 0-1.5"/></svg>',
    tick: '<svg viewBox="0 0 16 16"><path d="M13.53 4.22a.75.75 0 0 1 0 1.06l-6.5 6.5a.75.75 0 0 1-1.06 0l-3.5-3.5a.75.75 0 0 1 1.06-1.06L6.5 10.19l5.97-5.97a.75.75 0 0 1 1.06 0"/></svg>',
    pin: '<svg viewBox="0 0 16 16"><path d="M8.82.84a1 1 0 0 1 1.41 0l4.93 4.93a1 1 0 0 1 0 1.41l-1.1 1.1a1 1 0 0 1-1.06.23l-.73-.27-2.4 2.4.3 2.37a1 1 0 0 1-.29.84l-.62.62a1 1 0 0 1-1.41 0L5.5 12.12l-3.47 3.47a.75.75 0 0 1-1.06-1.06L4.44 11 2.1 8.68a1 1 0 0 1 0-1.41l.62-.62a1 1 0 0 1 .84-.29l2.37.3 2.4-2.4-.27-.73a1 1 0 0 1 .23-1.06z"/></svg>',
  };
  const stripHtml = (s) => String(s || "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').trim();
  const ctxUri = () => S.Player.data?.context?.uri || S.Player.data?.context_uri || "";
  function toPath(uri) {
    try { const p = S.URI?.fromString?.(uri)?.toURLPath?.(true); if (p) return p.startsWith("/") ? p : "/" + p; } catch {}
    const a = String(uri).split(":");
    if (a[1] === "user" && a[3] === "collection") return "/collection/tracks";
    if (a[1] === "collection") return a[2] === "your-episodes" ? "/collection/episodes" : "/collection/tracks";
    return "/" + a[1] + "/" + a[2];
  }
  const go = (uri) => { try { S.Platform.History.push(toPath(uri)); } catch {} };
  function pickSrc(src) {
    const list = (src || []).filter((x) => x?.url);
    if (!list.length) return "";
    const best = list.slice().sort((a, b) => Math.abs((a.width || 300) - 300) - Math.abs((b.width || 300) - 300))[0];
    return imgUrl(best.url);
  }
  /* ---------- Credits in Spotify's right side bar ---------- */
  const npvClass = "Dm_tXf4_OMK2m7UbfxgV"; // Spotify's class for "right panel shows Now Playing"
  function placeCred() {
    if (credInPage()) return;
    const rs = document.querySelector(".Root__right-sidebar");
    const npv = rs && rs.offsetWidth > 120 && (rs.classList.contains(npvClass) || rs.querySelector(".main-nowPlayingView-panel")); // the Queue shares the other main-nowPlayingView-* names
    if (credOn && npv) {
      if (getComputedStyle(rs).position === "static") rs.style.position = "relative";
      if (credEl.parentNode !== rs) rs.appendChild(credEl);
      if (!credShown) { credShown = true; credLoad(); }
      else if (credUri !== (info()?.uri || "")) credLoad();
    } else if (credEl.isConnected) {
      credEl.remove();
      credShown = false;
    }
  }

  /* ---------- Library (replaces Your Library) ---------- */
  const libCss = document.createElement("style");
  libCss.textContent = `
.Root__nav-bar .LayoutResizer__resize-bar{z-index:8}
#agl-lib .al-head{display:flex;align-items:center;gap:4px;padding:16px 12px 6px 20px}
#agl-lib .al-head h2{flex:1;min-width:0;margin:0;font-size:16px;font-weight:750;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#agl-lib .al-back{margin-left:-8px}
#agl-lib .al-find{margin:6px 14px 2px;display:none}
#agl-lib.searching .al-find{display:block}
#agl-lib .al-find input{width:100%;height:34px;border:0;border-radius:10px;padding:0 12px;font:inherit;font-size:13px;color:var(--spice-text);background:rgba(var(--spice-rgb-text),.06);outline:0}
#agl-lib .al-find input:focus{background:rgba(var(--spice-rgb-text),.09)}
#agl-lib .al-tabs{display:flex;gap:4px;padding:8px 14px 6px;overflow-x:auto;scrollbar-width:none}
#agl-lib .al-tabs button{height:28px;padding:0 11px;border-radius:999px;font-size:12.5px;font-weight:650;color:var(--spice-subtext);white-space:nowrap;transition:background .15s,color .15s}
#agl-lib .al-tabs button:hover{color:var(--spice-text)}
#agl-lib .al-tabs button.on{background:var(--spice-text);color:var(--spice-main)}
#agl-lib .al-pins{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px 10px;padding:10px 14px 14px;margin-bottom:4px;border-bottom:1px solid rgba(var(--spice-rgb-text),.07)}
#agl-lib .al-pin{min-width:0;text-align:center}
#agl-lib .al-pin .al-img{width:100%;height:auto;aspect-ratio:1;border-radius:12px}
#agl-lib .al-pin span{display:block;margin-top:6px;font-size:11.5px;font-weight:600;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#agl-lib .al-pin.on span{color:var(--spice-button)}
#agl-lib .al-list{padding:4px 8px 16px}
#agl-lib .al-row{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:6px;border-radius:12px;text-align:left;transition:background .12s}
#agl-lib .al-row:hover,#agl-lib .al-pin:hover .al-img{background-color:rgba(var(--spice-rgb-text),.06)}
#agl-lib .al-row:hover{background:rgba(var(--spice-rgb-text),.06)}
#agl-lib .al-img{width:44px;height:44px;flex:none;border-radius:9px;object-fit:cover;background:var(--spice-highlight-elevated);display:grid;place-items:center;color:var(--spice-subtext);overflow:hidden}
#agl-lib .al-img svg{width:40%;height:40%;fill:currentColor}
#agl-lib .al-img.fold,#agl-lib .al-pin:hover .al-img.fold{background:none;display:grid;margin-top:0;overflow:visible;transition:color .15s}
#agl-lib .al-img.fold svg{width:78%;height:78%}
#agl-lib .al-pin:hover .al-img.fold,#agl-lib .al-row:hover .al-img.fold{color:var(--spice-text)}
#agl-lib .round .al-img{border-radius:50%}
#agl-lib .al-tx{flex:1;min-width:0}
#agl-lib .al-tx b{display:block;font-size:14px;font-weight:600;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#agl-lib .al-tx span{display:flex;align-items:center;gap:5px;margin-top:2px;font-size:12px;line-height:1.3;color:var(--spice-subtext);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#agl-lib .al-tx span svg{width:10px;height:10px;fill:var(--spice-button);flex:none}
#agl-lib .al-row.on b{color:var(--spice-button)}
#agl-lib .al-row .ag-eq{margin-right:8px}
#agl-lib .al-go{width:30px;height:30px;flex:none;display:grid;place-items:center;border-radius:50%;background:var(--spice-button);color:var(--spice-alt-text);opacity:0;transform:scale(.85);transition:opacity .15s,transform .15s}
#agl-lib .al-go svg{width:12px;height:12px;fill:currentColor}
#agl-lib .al-row:hover .al-go,#agl-lib .al-row:focus-visible .al-go{opacity:1;transform:none}
#agl-lib .al-empty{padding:24px 14px;font-size:13px;color:var(--spice-subtext);text-align:center}
#agl-lib [draggable=true]{-webkit-user-drag:element}
#agl-lib .al-img{-webkit-user-drag:none}
#agl-lib .moving{opacity:.4}
#agl-lib .into{background:rgba(var(--spice-rgb-text),.1)!important;box-shadow:inset 0 0 0 1.5px var(--spice-button)}
#agl-lib .al-pin.into{border-radius:12px}
#agl-lib .al-head .into{color:var(--spice-text)}
#agl-lib .al-row.before::before,#agl-lib .al-row.after::before{content:"";position:absolute;left:6px;right:6px;height:2px;border-radius:2px;background:var(--spice-button);pointer-events:none}
#agl-lib .al-row.before::before{top:-1px}
#agl-lib .al-row.after::before{bottom:-1px}
#agl-lib .al-pin{position:relative}
#agl-lib .al-pin.before::before,#agl-lib .al-pin.after::before{content:"";position:absolute;top:0;bottom:20px;width:2px;border-radius:2px;background:var(--spice-button);pointer-events:none}
#agl-lib .al-pin.before::before{left:-6px}
#agl-lib .al-pin.after::before{right:-6px}
#agl-lib .landed{animation:al-land 1.4s ease-out}
@keyframes al-land{from{background:rgba(var(--spice-rgb-text),.16)}}
#agl-drag{position:fixed;left:-999px;top:0;max-width:220px;padding:7px 12px;border-radius:9px;font:600 12.5px/1.3 var(--encore-body-font-stack,inherit);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:var(--spice-text);color:var(--spice-main)}
#agl-menu{position:fixed;z-index:9999;min-width:208px;max-width:280px;max-height:min(420px,calc(100vh - 24px));overflow-y:auto;scrollbar-width:thin;padding:5px;border-radius:12px;background:var(--spice-card,var(--spice-main));background:color-mix(in srgb,var(--spice-main) 92%,var(--spice-text));color:var(--spice-text);box-shadow:0 12px 36px rgba(0,0,0,.34),0 0 0 1px rgba(var(--spice-rgb-text),.07);font-size:13px;animation:al-in .12s ease-out}
@keyframes al-in{from{opacity:0;transform:translateY(-3px)}}
#agl-menu button{display:flex;align-items:center;gap:10px;width:100%;min-height:34px;padding:7px 10px;border:0;border-radius:8px;background:none;color:inherit;font:inherit;font-weight:550;text-align:left;cursor:pointer;appearance:none}
#agl-menu button>span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#agl-menu button:hover,#agl-menu button:focus-visible{background:rgba(var(--spice-rgb-text),.08)}
#agl-menu button:focus{outline:0}
#agl-menu button svg{width:12px;height:12px;flex:none;fill:currentColor;opacity:.6}
#agl-menu button.warn{color:#e5484d}
#agl-menu hr{height:1px;margin:5px 8px;border:0;background:rgba(var(--spice-rgb-text),.08)}
#agl-menu p{margin:0;padding:8px 10px 6px;font-size:12.5px;line-height:1.45;color:var(--spice-subtext);overflow-wrap:anywhere}
#agl-menu input{display:block;box-sizing:border-box;width:calc(100% - 12px);height:36px;margin:2px 6px 6px;padding:0 11px;border:0;border-radius:9px;font:inherit;color:var(--spice-text);background:rgba(var(--spice-rgb-text),.07);outline:0}
#agl-menu input:focus{box-shadow:inset 0 0 0 1.5px var(--spice-button)}
@media (prefers-reduced-motion:reduce){#agl-menu,#agl-lib .landed{animation:none}}
/* a narrow library: covers only */
#agl-lib.mini .al-head h2,#agl-lib.mini .al-tabs,#agl-lib.mini .al-find,#agl-lib.mini .al-tx,#agl-lib.mini .al-go,#agl-lib.mini .ag-eq,#agl-lib.mini .al-pins,#agl-lib.mini [data-l="search"],#agl-lib.mini [data-l="sort"]{display:none}
#agl-lib.mini .al-head{justify-content:center;padding:14px 0 6px}
#agl-lib.mini .al-list{padding:4px 0 16px}
#agl-lib.mini .al-row{justify-content:center;padding:6px 0}
#agl-lib.mini .al-row.on .al-img{box-shadow:0 0 0 2px var(--spice-button)}`;
  document.head.appendChild(libCss);
  const libEl = document.createElement("nav");
  libEl.id = "agl-lib";
  libEl.className = "ag-panel";
  libEl.setAttribute("aria-label", "Library");
  libEl.innerHTML = `<div class="al-head"><button class="ag-ib al-back" data-l="up" title="Back" hidden>${pic.back}</button><h2>Library</h2><button class="ag-ib" data-l="search" title="Search your library">${pic.search}</button><button class="ag-ib" data-l="sort" title="Sort">${pic.sort}</button><button class="ag-ib" data-l="create" title="Create playlist or folder">${pic.plus}</button></div>
<div class="al-find"><input type="search" placeholder="Search your library" spellcheck="false"></div>
<div class="al-tabs" role="tablist"><button class="on" data-f="">All</button><button data-f="playlist">Playlists</button><button data-f="album">Albums</button><button data-f="artist">Artists</button><button data-f="show">Podcasts</button></div>
<div class="ag-scroll"><div class="al-pins"></div><div class="al-list"></div></div>`;
  const L = { title: libEl.querySelector(".al-head h2"), up: libEl.querySelector(".al-back"), find: libEl.querySelector(".al-find input"), tabs: libEl.querySelector(".al-tabs"), pins: libEl.querySelector(".al-pins"), list: libEl.querySelector(".al-list"), scroll: libEl.querySelector(".ag-scroll") };
  let libOn = ls.get("agl:lib") !== "0", libShown = false, libItems = null, libFolder = null, libFilter = "", libQuery = "", libBusy = false, libDirty = false, libMe = "", libTree = null, libUp = [];
  let libSort = ls.get("agl:libsort") || "recent"; // recent | mine | name
  // a folder has the same id under more than one spelling of its address
  const libId = (u) => (/:folder:/.test(u) ? "f:" + u.split(":").pop() : u);
  // Spotify's own order of playlists and folders: where each one sits
  async function libTreeLoad() {
    const api = S.Platform?.RootlistAPI;
    if (!api?.getContents) return null;
    try {
      const root = await api.getContents(), m = new Map(), folders = [];
      (function walk(list, parent, depth) {
        (list || []).forEach((it, i) => {
          if (!it?.uri) return;
          const isF = it.type === "folder";
          m.set(libId(it.uri), { uri: it.uri, name: it.name, parent, n: m.size, next: list[i + 1]?.uri || null, prev: list[i - 1]?.uri || null, folder: isF, kids: isF ? (it.items || []).filter((x) => x?.uri).map((x) => x.uri) : null });
          if (isF) { folders.push({ uri: it.uri, name: it.name, depth }); walk(it.items, it.uri, depth + 1); }
        });
      })(root?.items, null, 0);
      return (libTree = { m, folders, at: (u) => m.get(libId(u)) });
    } catch (e) { libFault("order", e); return (libTree = null); }
  }
  const libFault = (what, e) => fault("library: " + what, e);
  const say = (t) => { try { S.showNotification(t); } catch {} };
  const libImg = (it) => imgUrl(it.images?.[0]?.url || it.image?.url || it.imgUrl || "");
  const libType = (it) => String(it.type || it.uri?.split(":")[1] || "").toLowerCase();
  async function libFetch(folderUri) {
    const api = S.Platform?.LibraryAPI;
    if (!api?.getContents) throw new Error("no LibraryAPI");
    const all = [];
    for (let off = 0; off < 2000; off += 200) {
      const r = await api.getContents({ offset: off, limit: 200, ...(folderUri ? { folderUri } : {}) });
      const items = r?.items || [];
      all.push(...items);
      if (items.length < 200 || all.length >= (r?.totalLength ?? Infinity)) break;
    }
    return all;
  }
  async function libLoad() {
    if (libBusy) { libDirty = true; return; }
    libBusy = true;
    try {
      [libItems] = await Promise.all([libFetch(libFolder?.uri), libTreeLoad()]);
      if (!libFolder) {
        // the user's own name: whoever owns most of the playlists
        const n = {};
        for (const it of libItems) { const o = it.owner?.displayName || it.owner?.name; if (libType(it) === "playlist" && o) n[o] = (n[o] || 0) + 1; }
        libMe = Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] || libMe;
      }
      libRender();
    } catch (e) {
      fault("library", e);
      if (libFolder) { libFolder = null; libUp.length = 0; L.title.textContent = "Library"; L.up.hidden = true; libDirty = true; } // the folder is gone
      else {
        libItems = null;
        libOn = false; // give Spotify's own library back
        placeLib();
      }
    }
    libBusy = false;
    if (libDirty) { libDirty = false; libLoad(); }
  }
  function libSub(it) {
    const t = libType(it);
    const owner = it.owner?.displayName || it.owner?.name || "";
    if (t === "folder") {
      const n = it.numberOfPlaylists ?? it.items?.length, f = (libTree?.at(it.uri)?.kids || []).filter((u) => /:folder:/.test(u)).length, some = (k, w) => `${k} ${w}${k === 1 ? "" : "s"}`;
      return n == null ? "Folder" : [n && some(n, "playlist"), f && some(f, "folder")].filter(Boolean).join(", ") || "Empty folder";
    }
    if (t === "playlist") return owner && owner !== libMe ? "Playlist · " + owner : "Playlist";
    if (t === "album") return "Album · " + ((it.artists || []).map((a) => a.name || a.profile?.name).filter(Boolean).join(", ") || "");
    if (t === "artist") return "Artist";
    if (t === "show") return "Podcast" + (it.publisher ? " · " + (it.publisher.name || it.publisher) : "");
    if (t === "audiobook" || t === "book") return "Audiobook";
    if (/collection|track/.test(t) || /:collection$/.test(it.uri || "")) return "Playlist";
    return "";
  }
  function libThumb(it, cls = "al-img") {
    const src = libImg(it);
    return src ? `<img class="${cls}" src="${esc(src)}" alt="" loading="lazy" decoding="async">` : `<span class="${cls}${libType(it) === "folder" ? " fold" : ""}">${libType(it) === "folder" ? pic.folder : ""}</span>`;
  }
  function libRender() {
    if (!libItems) return;
    const cur = ctxUri();
    const had = libEl.contains(document.activeElement) && document.activeElement.dataset.uri; // keep the keyboard's place
    const q = libQuery.trim().toLowerCase();
    let items = libItems.filter((it) => it?.uri && it.name !== undefined);
    if (libFilter) items = items.filter((it) => libType(it) === libFilter || (libFilter === "playlist" && libType(it) === "folder"));
    if (q) items = items.filter((it) => String(it.name).toLowerCase().includes(q) || libSub(it).toLowerCase().includes(q));
    if (!libFolder) { const have = new Set(libItems.map(libType)); L.tabs.querySelectorAll("[data-f]").forEach((b) => { const f = b.dataset.f; b.hidden = !!f && !have.has(f) && !(f === "playlist" && have.has("folder")); }); }
    if (libSort === "name") items = items.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), undefined, { numeric: true, sensitivity: "base" }));
    else if (libSort === "mine") {
      // playlists and folders as ordered in Spotify (the phone shows the same), then the rest as ordered here
      let order = []; try { order = JSON.parse(ls.get("agl:liborder") || "[]"); } catch {}
      const at = (it) => { const n = libTree?.at(it.uri); return n ? n.n : 1e6 + order.indexOf(it.uri); };
      items = items.map((it, i) => [at(it), i, it]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
    }
    const pins = !q && !libFilter && !libFolder ? items.filter((it) => it.pinned).slice(0, 8) : [];
    const rest = items.filter((it) => !pins.includes(it));
    L.pins.hidden = pins.length < 2;
    L.pins.innerHTML = pins.length < 2 ? "" : pins.map((it) => `<button draggable="true" class="al-pin${it.uri === cur ? " on" : ""}${libType(it) === "artist" ? " round" : ""}" data-uri="${esc(it.uri)}" data-type="${esc(libType(it))}" title="${esc(it.name)}">${libThumb(it)}<span>${esc(it.name)}</span></button>`).join("");
    const list = pins.length < 2 ? items : rest;
    L.list.innerHTML = list.length ? list.map((it) => {
      const t = libType(it), on = it.uri === cur;
      return `<div draggable="true" class="al-row${on ? " on" : ""}${t === "artist" ? " round" : ""}" role="button" tabindex="0" data-uri="${esc(it.uri)}" data-type="${esc(t)}" title="${esc(it.name)}">${libThumb(it)}<div class="al-tx"><b>${esc(it.name)}</b><span>${it.pinned ? pic.pin : ""}${esc(libSub(it))}</span></div>${on ? eq : t !== "folder" ? `<span class="al-go" data-play="${esc(it.uri)}" title="Play">${ic.play}</span>` : ""}</div>`;
    }).join("") : `<div class="al-empty">${q ? "Nothing matches “" + esc(libQuery) + "”." : "Nothing here yet."}</div>`;
    if (had) [...libEl.querySelectorAll("[data-uri]")].find((x) => x.dataset.uri === had)?.focus({ preventScroll: true });
  }
  function libShow(f) {
    libFolder = f;
    L.title.textContent = f ? f.name || "Folder" : "Library";
    L.up.hidden = !f;
    L.scroll.scrollTop = 0;
    libLoad();
  }
  function libOpen(uri, type, name) {
    if (type === "folder") { if (libFolder) libUp.push(libFolder); libShow({ uri, name }); return; }
    go(uri);
  }
  function libSetSort(v) { libSort = v; ls.set("agl:libsort", v); libRender(); }

  /* ----- moving things: the same calls Spotify's own library makes ----- */
  // "into" a folder is "after" it in Spotify's terms; there is no way to say "right after a folder", only "before the next one"
  async function libPut(uri, where, to) {
    const api = S.Platform?.RootlistAPI, tree = await libTreeLoad();
    if (!api?.move || !tree) return say("Spotify can't move playlists right now");
    const me = tree.at(uri), goal = to && tree.at(to);
    if (me?.folder && to) for (let p = goal; p; p = p.parent && tree.at(p.parent)) if (libId(p.uri) === libId(uri)) return say("A folder can't go inside itself");
    const step = async (u, loc) => {
      const n = tree.at(u);
      if (!n) await api.add([u], loc);
      else if (n.folder && api.moveFolder) await api.moveFolder({ uri: u }, loc);
      else await api.move([{ uri: u }], loc);
    };
    let home = goal?.parent || null; // the folder it should end up in
    try {
      if (where === "into") { home = to; await step(uri, { after: { uri: to } }); }
      else if (where === "out") { home = null; await step(uri, { before: "start" }); }
      else if (where === "before") await step(uri, { before: { uri: to } });
      else if (!goal?.folder) await step(uri, { after: { uri: to } });
      else if (goal.next && libId(goal.next) !== libId(uri)) await step(uri, { before: { uri: goal.next } });
      else if (!goal.next) { await step(uri, { before: { uri: to } }); await step(to, { before: { uri } }); }
      // Spotify reports a refused move as an event, not as an error: look
      const now = (await libTreeLoad())?.at(uri);
      if (!now || (now.parent ? libId(now.parent) : null) !== (home ? libId(home) : null)) throw new Error("not moved: " + where);
      if (where === "into") say(`Moved to ${goal?.name || "the folder"}`);
      else if (where === "out") say("Moved out of the folder");
    } catch (e) { libFault("move " + where, e); say("Spotify didn't move it. Try again in a moment."); }
    await libLoad();
    libLanded(uri);
  }
  function libLanded(uri) {
    const r = [...L.list.children].find((x) => x.dataset.uri === uri);
    if (!r) return;
    const b = r.getBoundingClientRect(), v = L.scroll.getBoundingClientRect();
    if (b.top < v.top || b.bottom > v.bottom) r.scrollIntoView({ block: "center" });
    r.classList.add("landed");
    setTimeout(() => r.classList.remove("landed"), 1500);
  }
  // albums, artists and podcasts have no order of their own in Spotify: kept here
  function libPutLocal(uri, where, to) {
    const list = [...L.list.children].map((x) => x.dataset.uri).filter((u) => u && u !== uri && !libTree?.at(u));
    const old = (() => { try { return JSON.parse(ls.get("agl:liborder") || "[]"); } catch { return []; } })();
    list.splice(Math.max(0, list.indexOf(to)) + (where === "after" ? 1 : 0), 0, uri);
    // the ones not shown right now (another tab) keep their places
    const shown = new Set(list), out = [];
    let i = 0;
    for (const u of old) out.push(shown.has(u) ? list[i++] : u);
    ls.set("agl:liborder", JSON.stringify([...out, ...list.slice(i)].slice(0, 3000)));
    libSort = "mine"; ls.set("agl:libsort", libSort);
    libRender();
    libLanded(uri);
  }
  async function libPin(uri, on, loc) {
    const api = S.Platform?.LibraryAPI;
    try {
      if (on) await api.pin(uri, loc); else await api.unpin(uri);
      await libLoad();
      const it = libItems?.find((x) => x.uri === uri);
      if (on && it && !it.pinned) say("Spotify has no room for more pins. Unpin one first.");
    } catch (e) { libFault(on ? "pin" : "unpin", e); say(on ? "Couldn't pin it" : "Couldn't unpin it"); }
  }

  /* ----- dragging ----- */
  let dragUri = null, dragType = "", dropAt = null;
  const libMark = (n, c) => {
    if (dropAt?.n === n && dropAt?.c === c) return;
    dropAt?.n.classList.remove("before", "after", "into");
    dropAt = n ? { n, c } : null;
    n?.classList.add(c);
  };
  const dragChip = document.createElement("div");
  dragChip.id = "agl-drag";
  libEl.addEventListener("dragstart", (e) => {
    const r = e.target.closest?.("[data-uri]");
    if (!r) return;
    e.stopPropagation();
    libMenuClose();
    dragUri = r.dataset.uri; dragType = r.dataset.type;
    dragChip.textContent = r.title;
    document.body.appendChild(dragChip);
    e.dataTransfer.effectAllowed = "copyMove";
    e.dataTransfer.setData("text/x-afterglow", dragUri);
    try { e.dataTransfer.setDragImage(dragChip, -8, 12); } catch {}
    setTimeout(() => r.classList.add("moving"));
  });
  const dragStop = () => { libMark(null); dragUri = null; dragChip.remove(); libEl.querySelectorAll(".moving").forEach((x) => x.classList.remove("moving")); };
  libEl.addEventListener("dragend", dragStop);
  // what would happen if it were let go here
  function libTarget(e) {
    const up = e.target.closest?.(".al-back"), n = up || e.target.closest?.("[data-uri]");
    if (!dragUri) { // songs dragged in from a playlist, an album or the search
      if (!n || up || ![...(e.dataTransfer?.types || [])].includes("text/uri-list")) return null;
      const it = libItems?.find((x) => x.uri === n.dataset.uri);
      const ok = n.dataset.type === "playlist" && (libOwn(it) || it?.canAddTo || /:collection$/.test(n.dataset.uri));
      return ok ? { n, c: "into", act: "songs" } : null;
    }
    const mine = !!libTree?.at(dragUri) || dragType === "playlist" && !/:collection/.test(dragUri);
    if (up) return mine && libFolder ? { n, c: "into", act: "out" } : null;
    if (!n || n.dataset.uri === dragUri) return null;
    const b = n.getBoundingClientRect(), isPin = n.matches(".al-pin"), to = n.dataset.uri;
    const f = isPin ? (e.clientX - b.left) / b.width : (e.clientY - b.top) / b.height;
    if (mine && n.dataset.type === "folder" && f > 0.25 && f < 0.75) return { n, c: "into", act: "into", to };
    const c = f < 0.5 ? "before" : "after";
    if (isPin) return { n, c, act: "pin", to };
    if (mine !== !!libTree?.at(to)) return null; // playlists stay among playlists, albums among albums
    return { n, c, act: mine ? "row" : "local", to };
  }
  libEl.addEventListener("dragover", (e) => {
    const t = libTarget(e);
    e.stopPropagation();
    if (!t) return libMark(null);
    e.preventDefault();
    e.dataTransfer.dropEffect = t.act === "songs" ? "copy" : "move";
    libMark(t.n, t.c);
  });
  libEl.addEventListener("dragleave", (e) => { if (!libEl.contains(e.relatedTarget)) libMark(null); });
  libEl.addEventListener("drop", (e) => {
    const t = libTarget(e), uri = dragUri;
    e.stopPropagation();
    if (t) e.preventDefault();
    const links = t?.act === "songs" ? e.dataTransfer.getData("text/uri-list") || e.dataTransfer.getData("text/plain") : "";
    dragStop();
    if (!t) return;
    if (t.act === "songs") return libAddSongs(t.n.dataset.uri, t.n.title, links);
    if (t.act === "into" || t.act === "out") return libPut(uri, t.act, t.to);
    if (t.act === "pin") return libPin(uri, true, { [t.c]: { uri: t.to } });
    if (t.act === "local") return libPutLocal(uri, t.c, t.to);
    if (libSort !== "mine") { libSort = "mine"; ls.set("agl:libsort", libSort); say("Library is now in your own order"); }
    libPut(uri, t.c, t.to);
  });
  async function libAddSongs(to, name, links) {
    const uris = [...links.matchAll(/(track|episode)[/:]([A-Za-z0-9]{22})/g)].map((m) => `spotify:${m[1]}:${m[2]}`);
    if (!uris.length) return say("Only songs can go into a playlist");
    try {
      if (/:collection$/.test(to)) await S.Platform.LibraryAPI.add({ uris });
      else await S.Platform.PlaylistAPI.add(to, uris, { after: "end" });
      say(`Added ${uris.length === 1 ? "1 song" : uris.length + " songs"} to ${name}`);
    } catch (e) { libFault("add songs", e); say("Couldn't add to " + name); }
  }

  /* ----- right-click menu ----- */
  const libOwn = (it) => !!it && (it.isOwnedBySelf ?? ((it.owner?.displayName || it.owner?.name) === libMe));
  let menuEl = null, menuBack = null;
  function libMenuClose() {
    if (!menuEl) return;
    menuEl.remove(); menuEl = null;
    removeEventListener("pointerdown", menuOut, true); removeEventListener("blur", libMenuClose); removeEventListener("resize", libMenuClose);
    if (menuBack?.isConnected) menuBack.focus({ preventScroll: true });
  }
  const menuOut = (e) => { if (!menuEl?.contains(e.target)) { menuBack = null; libMenuClose(); } };
  // rows: [label, action, {warn, icon, stay}] or "-" or {text} or {input, value, ok}
  function libMenu(x, y, rows) {
    const fresh = !menuEl;
    if (fresh) {
      menuBack = document.activeElement?.closest?.("#agl-lib") ? document.activeElement : null;
      menuEl = document.createElement("div");
      menuEl.id = "agl-menu";
      menuEl.setAttribute("role", "menu");
      menuEl.addEventListener("contextmenu", (e) => e.preventDefault());
      menuEl.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (!menuEl) return; // a name was just entered
        const b = [...menuEl.querySelectorAll("button,input")], i = b.indexOf(document.activeElement);
        if (e.key === "Escape") { e.preventDefault(); libMenuClose(); }
        else if (e.key === "ArrowDown") { e.preventDefault(); b[(i + 1) % b.length]?.focus(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); b[(i - 1 + b.length) % b.length]?.focus(); }
      });
      document.body.appendChild(menuEl);
      addEventListener("pointerdown", menuOut, true); addEventListener("blur", libMenuClose); addEventListener("resize", libMenuClose);
      menuEl._at = [x, y];
    }
    [x, y] = menuEl._at;
    menuEl.replaceChildren(...rows.filter(Boolean).map((r) => {
      if (r === "-") return document.createElement("hr");
      if (r.text) { const p = document.createElement("p"); p.textContent = r.text; return p; }
      if (r.input) {
        const n = document.createElement("input");
        n.value = r.value || ""; n.placeholder = r.input; n.spellcheck = false; n.maxLength = 100; n.setAttribute("aria-label", r.input);
        n.addEventListener("keydown", (e) => { if (e.key === "Enter" && n.value.trim()) { const v = n.value.trim(); libMenuClose(); r.ok(v); } });
        return n;
      }
      const b = document.createElement("button"), t = document.createElement("span"), o = r[2] || {};
      b.setAttribute("role", "menuitem");
      t.textContent = r[0];
      b.appendChild(t);
      if (o.icon) b.insertAdjacentHTML("beforeend", o.icon);
      if (o.warn) b.className = "warn";
      b.onclick = () => { if (!o.stay) libMenuClose(); r[1](); };
      return b;
    }));
    menuEl.scrollTop = 0;
    const w = menuEl.offsetWidth, h = menuEl.offsetHeight;
    menuEl.style.left = Math.max(8, Math.min(x, innerWidth - w - 8)) + "px";
    menuEl.style.top = Math.max(8, Math.min(y, innerHeight - h - 8)) + "px";
    const inp = menuEl.querySelector("input");
    if (inp) { inp.focus(); inp.select(); } else menuEl.querySelector("button")?.focus({ preventScroll: true });
  }
  const libAsk = (label, value, ok) => {
    libMenu(0, 0, [{ text: label }, { input: label, value, ok }, ["Save", () => {}, { stay: true }]]);
    const b = menuEl.querySelector("button"), n = menuEl.querySelector("input");
    b.onclick = () => { const v = n.value.trim(); if (!v) return n.focus(); libMenuClose(); ok(v); };
  };
  const libTry = (what, fn, done) => async () => { try { await fn(); if (done) say(done); } catch (e) { libFault(what, e); say("Spotify couldn't do that"); } libLoad(); };
  // the folder being looked at, or the top
  const libHere = () => (libFolder ? { after: { uri: libFolder.uri } } : { before: "start" });
  const libNew = (loc = libHere(), first) => [
    ["New playlist", () => libAsk("Playlist name", "", (v) => libTry("new playlist", async () => { const u = await S.Platform.RootlistAPI.createPlaylist(v, loc); if (first && u) await S.Platform.PlaylistAPI.add(u, first, { after: "end" }); if (u) go(u); })()), { stay: true }],
    ["New folder", () => libAsk("Folder name", "", (v) => libTry("new folder", () => S.Platform.RootlistAPI.createFolder(v, loc))()), { stay: true }],
  ];
  const libSorts = () => [["Recently played", "recent"], ["Your own order", "mine"], ["A to Z", "name"]].map(([t, v]) => [t, () => libSetSort(v), { icon: libSort === v ? pic.tick : "" }]);
  async function libQueue(uri, type, name) {
    let list = [];
    if (type === "album") {
      const r = await S.GraphQL.Request(gqlDef("queryAlbumTracks"), { uri, offset: 0, limit: 300 });
      list = (r?.data?.albumUnion?.tracksV2 || r?.data?.albumUnion?.tracks)?.items?.map((x) => x.track?.uri) || [];
    } else if (/:collection$/.test(uri)) list = (await S.Platform.LibraryAPI.getTracks({ limit: 300, offset: 0 }))?.items?.map((x) => x.uri) || [];
    else list = (await S.Platform.PlaylistAPI.getContents(uri, { limit: 300, offset: 0 }))?.items?.filter((x) => x.isPlayable !== false).map((x) => x.uri) || [];
    list = list.filter(Boolean);
    if (!list.length) throw new Error("no songs for the queue");
    await S.addToQueue(list.map((u) => ({ uri: u })));
    say(`Added ${list.length === 1 ? "1 song" : list.length + " songs"} from ${name} to the queue`);
  }
  async function libItemMenu(x, y, uri, type, name) {
    const it = libItems?.find((i) => i.uri === uri), tree = libTree || (await libTreeLoad()), node = tree?.at(uri);
    const own = libOwn(it), liked = /:collection/.test(uri), folder = type === "folder", root = S.Platform?.RootlistAPI;
    const canMove = !!root?.move && (!!node || (type === "playlist" && !liked));
    const places = () => {
      const inside = (u) => { for (let p = tree.at(u); p; p = p.parent && tree.at(p.parent)) if (libId(p.uri) === libId(uri)) return true; return false; };
      const list = (tree?.folders || []).filter((f) => !(folder && inside(f.uri)) && !(node?.parent && libId(node.parent) === libId(f.uri)));
      libMenu(0, 0, [
        ["Back", () => main(), { stay: true, icon: "" }], "-",
        node?.parent && ["Out of " + (tree.at(node.parent)?.name || "the folder"), () => libPut(uri, "out")],
        ...list.map((f) => ["\u2003".repeat(f.depth) + f.name, () => libPut(uri, "into", f.uri)]),
        (node?.parent || list.length) && "-",
        ["New folder", () => libAsk("Folder name", "", (v) => libTry("new folder", async () => { const r = await root.createFolder(v, node ? { before: { uri } } : { before: "start" }); if (r?.uri) await libPut(uri, "into", r.uri); })()), { stay: true }],
      ]);
    };
    const link = () => { const t = "https://open.spotify.com" + (liked ? "/collection/tracks" : "/" + uri.split(":").slice(-2).join("/")); return S.Platform?.ClipboardAPI?.copy ? S.Platform.ClipboardAPI.copy(t) : navigator.clipboard.writeText(t); };
    const rename = () => libAsk(folder ? "Folder name" : "Playlist name", name, (v) => v !== name && libTry("rename", () => (folder ? root.renameFolder({ uri }, v) : S.Platform.PlaylistAPI.setAttributes(uri, { name: v })))());
    const gone = () => {
      const n = node?.kids?.length || 0;
      if (!folder) return libMenu(0, 0, [{ text: `Delete “${name}”? Spotify keeps deleted playlists for 90 days, and you can bring them back on spotify.com.` }, ["Keep it", () => {}], ["Delete playlist", libTry("delete playlist", () => root.remove([{ uri }]), "Playlist deleted"), { warn: true }]]);
      libMenu(0, 0, [{ text: n ? `Remove the folder “${name}”? Its ${n === 1 ? "playlist" : n + " playlists"} will move out of it and stay in your library.` : `Remove the empty folder “${name}”?` }, ["Keep it", () => {}], ["Remove folder", libTry("remove folder", async () => {
        // never take playlists along: everything is moved out first, and the folder only goes once it is seen to be empty
        for (const u of tree.at(uri)?.kids || []) { const f = tree.at(u)?.folder; if (f && root.moveFolder) await root.moveFolder({ uri: u }, { before: { uri } }); else await root.move([{ uri: u }], { before: { uri } }); }
        const now = (await libTreeLoad())?.at(uri);
        if (!now || now.kids.length) throw new Error("folder not empty");
        await root.removeFolder(now.uri);
        if (libFolder && libId(libFolder.uri) === libId(uri)) libShow(libUp.pop() || null);
      }), { warn: true }]]);
    };
    const main = () => libMenu(x, y, [
      ["Play", () => S.Player.playUri?.(uri)],
      !folder && /^(playlist|album)$/.test(type) && !!S.addToQueue && ["Add to queue", async () => { try { await libQueue(uri, type, name); } catch (e) { libFault("queue", e); say("Couldn't add it to the queue"); } }],
      "-",
      S.Platform?.LibraryAPI?.pin && it?.canPin !== false && [it?.pinned ? "Unpin" : "Pin to top", () => libPin(uri, !it?.pinned)],
      canMove && ["Move to folder", places, { stay: true, icon: pic.fwd }],
      folder && root?.createPlaylist && ["New playlist inside", () => libNew({ after: { uri } })[0][1](), { stay: true }],
      ((folder && root?.renameFolder) || (type === "playlist" && own && !liked && S.Platform?.PlaylistAPI?.setAttributes)) && ["Rename", rename, { stay: true }],
      !folder && ["Copy link", libTry("copy link", link, "Link copied")],
      !liked && "-",
      folder && root?.removeFolder && ["Remove folder", gone, { stay: true, warn: true }],
      type === "playlist" && own && !liked && root?.remove && ["Delete playlist", gone, { stay: true, warn: true }],
      type === "playlist" && !own && !liked && node && root?.remove && ["Remove from library", libTry("remove", () => root.remove([{ uri }]), "Removed from your library"), { warn: true }],
      /^(album|artist|show|audiobook|book)$/.test(type) && S.Platform?.LibraryAPI?.remove && [type === "artist" ? "Unfollow" : "Remove from library", libTry("remove", () => S.Platform.LibraryAPI.remove({ uris: [uri] }), type === "artist" ? "Unfollowed" : "Removed from your library"), { warn: true }],
    ]);
    main();
  }
  libEl.addEventListener("contextmenu", (e) => {
    if (e.target.closest("input")) return;
    e.preventDefault();
    e.stopPropagation();
    const r = e.target.closest("[data-uri]");
    let { clientX: x, clientY: y } = e;
    if (r && !x && !y) { const b = r.getBoundingClientRect(); x = b.left + 24; y = b.bottom; } // opened from the keyboard
    libMenuClose();
    if (r) { r.focus({ preventScroll: true }); libItemMenu(x, y, r.dataset.uri, r.dataset.type, r.title); }
    else libMenu(x, y, [...(S.Platform?.RootlistAPI?.createPlaylist ? [...libNew(), "-"] : []), ...libSorts()]);
  });
  libEl.addEventListener("click", (e) => {
    const p = e.target.closest("[data-play]");
    if (p) { e.stopPropagation(); S.Player.playUri?.(p.dataset.play); return; }
    const b = e.target.closest("[data-l]")?.dataset.l;
    if (b === "up") { libShow(libUp.pop() || null); return; }
    if (b === "sort") { const r = e.target.closest("[data-l]").getBoundingClientRect(); libMenu(r.left, r.bottom + 4, libSorts()); return; }
    if (b === "search") { libEl.classList.toggle("searching"); if (libEl.classList.contains("searching")) L.find.focus(); else { L.find.value = ""; libQuery = ""; libRender(); } return; }
    if (b === "create" && S.Platform?.RootlistAPI?.createPlaylist) { const r = e.target.closest("[data-l]").getBoundingClientRect(); libMenu(r.left, r.bottom + 4, libNew()); return; }
    if (b === "create") { const n = document.querySelector('.Root__nav-bar [aria-label="Create"], .Root__nav-bar button[aria-label*="Create" i]'); if (n) n.click(); return; }
    const f = e.target.closest("[data-f]");
    if (f) { libFilter = f.dataset.f; L.tabs.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === f)); libRender(); return; }
    const r = e.target.closest("[data-uri]");
    if (r) libOpen(r.dataset.uri, r.dataset.type, r.title);
  });
  libEl.addEventListener("dblclick", (e) => { const r = e.target.closest("[data-uri]"); if (r && r.dataset.type !== "folder") S.Player.playUri?.(r.dataset.uri); });
  libEl.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches?.(".al-row")) e.target.click();
    // Alt+Up / Alt+Down moves it, as dragging does
    if (e.altKey && /^Arrow(Up|Down)$/.test(e.key) && e.target.matches?.(".al-row")) {
      e.preventDefault(); e.stopPropagation();
      const r = e.target, up = e.key === "ArrowUp", to = up ? r.previousElementSibling : r.nextElementSibling, u = r.dataset.uri;
      if (!to || libSort !== "mine") return libSort !== "mine" && say("Choose “Your own order” in the sort menu first");
      const a = !!libTree?.at(u), b = !!libTree?.at(to.dataset.uri);
      if (a !== b) return;
      (a ? libPut(u, up ? "before" : "after", to.dataset.uri) : libPutLocal(u, up ? "before" : "after", to.dataset.uri));
    } });
  L.find.addEventListener("input", () => { libQuery = L.find.value; libRender(); });
  L.find.addEventListener("keydown", (e) => { if (e.key === "Escape") { L.find.value = ""; libQuery = ""; libEl.classList.remove("searching"); libRender(); } });
  new ResizeObserver(() => libEl.classList.toggle("mini", libEl.offsetWidth > 0 && libEl.offsetWidth < 170)).observe(libEl);
  try {
    const ev = S.Platform?.LibraryAPI?.getEvents?.();
    const onUpd = () => { if (libShown) { clearTimeout(libEl._t); libEl._t = setTimeout(libLoad, 400); } };
    ev?.addListener?.("update", onUpd);
    ev?.addListener?.("operation_complete", onUpd);
    S.Platform?.RootlistAPI?.getEvents?.()?.addListener?.("update", onUpd);
  } catch {}
  function placeLib() {
    const nb = document.querySelector(".Root__nav-bar");
    if (libOn && nb) {
      if (libEl.parentNode !== nb) nb.appendChild(libEl);
      if (!libShown) { libShown = true; libLoad(); }
    } else if (libEl.isConnected) {
      libMenuClose();
      libEl.remove();
      libShown = false;
    }
  }

  /* ---------- keep all three in place ---------- */
  let placeT = 0;
  const placeAll = () => { placeHome(); placeCred(); placeLib(); };
  const schedulePlace = () => { placeT ||= setTimeout(() => { placeT = 0; placeAll(); }, 120); };
  // a page of ours that isn't in yet goes in before the next frame is drawn
  const missing = () => (homeOn && !heroEl.isConnected && document.querySelector('[data-testid="home-page"] .main-gridContainer-homepageContent')) || (libOn && !libEl.isConnected && document.querySelector(".Root__nav-bar"));
  (function watch() {
    const top = document.querySelector(".Root__top-container") || document.querySelector(".Root__main-view");
    if (!top) return setTimeout(watch, 50);
    new MutationObserver(() => (missing() ? placeAll() : schedulePlace())).observe(top, { childList: true, subtree: true });
    const rs = document.querySelector(".Root__right-sidebar");
    let settleT = 0;
    if (rs) new MutationObserver(() => { schedulePlace(); clearTimeout(settleT); settleT = setTimeout(placeAll, 700); }).observe(rs, { attributes: true, attributeFilter: ["class", "style"] });
    placeAll();
    window.__aglBoot.remove(); // ours is in
  })();
  try { S.Platform?.History?.listen?.(schedulePlace); } catch {}

  /* ---------- miniplayer ----------
     Spicetify makes the miniplayer's own script use "Spicetify", but that window doesn't have one, so the script stops
     on its first lines. Give it the one thing it asks for. */
  try {
    const pip = window.documentPictureInPicture;
    if (pip) {
      const note = (o) => ls.set("agl:pipdiag", JSON.stringify({ at: new Date().toISOString(), ...o }));
      const ready = (w) => { if (w && !w.Spicetify) w.Spicetify = { GraphQL: { Definitions: {} } }; return w; };
      const ask = pip.requestWindow.bind(pip);
      pip.requestWindow = (o) => ask(o).then(ready, (e) => { note({ refused: String(e) }); throw e; });
      pip.addEventListener("enter", (e) => {
        const w = ready(e.window), errors = [];
        w.addEventListener("error", (x) => errors.push(String(x.message || x.target?.src || x.target?.href || x).slice(0, 160)), true);
        setTimeout(() => { try { note({ opened: true, errors: errors.slice(0, 5), text: (w.document.body.innerText || "").length, buttons: w.document.querySelectorAll("button").length, styles: w.document.styleSheets.length }); } catch {} }, 4000);
      });
    }
  } catch {}
  S.Player.addEventListener("songchange", () => {
    if (heroShown) heroUpdate();
    if (credShown) credLoad();
    if (libShown) libRender();
    if (heroShown && feed) feedRender();
  });
  S.Player.addEventListener("onplaypause", () => { if (heroShown) H.pp.innerHTML = S.Player.isPlaying() ? ic.pause : ic.play; });
  try {
    if (S.Menu?.Item) {
      const toggle = (label, key, get, set) => new S.Menu.Item(label, get(), (self) => { set(!get()); ls.set(key, get() ? "1" : "0"); self.setState(get()); placeAll(); }).register();
      toggle("Afterglow Home", "agl:home", () => homeOn, (v) => { homeOn = v; });
      toggle("Afterglow Credits panel", "agl:cred", () => credOn, (v) => { credOn = v; });
      new S.Menu.Item("Afterglow: save problem report", false, () => saveReport()).register();
      toggle("Afterglow Library", "agl:lib", () => libOn, (v) => { libOn = v; });
    }
  } catch {}

  /* ================= entrances ================= */
  const lyrButton = new S.Playbar.Button("Lyrics", ic.lyr, () => toggle("lyrics"), false, false, false);
  lyrButton.register();
  // one way in for each: Lyrics lives in the playbar, Stats at the top
  try {
    if (S.Topbar?.Button) {
      new S.Topbar.Button("Stats", ic.stats, () => toggle("stats"));
      modeBtn = new S.Topbar.Button(light ? "Dark mode" : "Light mode", light ? ic.moon : ic.sun, () => setMode(!light));
    }
  } catch {}
  const entryCss = document.createElement("style");
  entryCss.textContent = '[data-testid="lyrics-button"]{display:none !important}'; // Spotify's own, which would only open this again
  // Spotify's miniplayer button opens the mini lyrics instead, and is lit while they are open
  if (canDesk) entryCss.textContent += 'html.agl-mini-on [data-testid="pip-toggle-button"],html.agl-mini-on [data-testid="pip-toggle-button"] svg{color:var(--spice-button,#1ed760) !important;fill:currentColor !important}';
  document.head.appendChild(entryCss);
  document.addEventListener("click", (e) => {
    if (e.target.closest?.('[data-testid="lyrics-button"]')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      toggle("lyrics");
    } else if (canDesk && e.target.closest?.('[data-testid="pip-toggle-button"]')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      Desk.toggle();
    } else if (e.target.closest?.('[data-testid="fullscreen-mode-button"]')) {
      // Spotify's full-screen view: show Afterglow full screen instead
      e.preventDefault();
      e.stopImmediatePropagation();
      const full = !document.fullscreenElement;
      setOpen(true, "lyrics", full);
      if (full) root.requestFullscreen().catch(turned);
    }
  }, true);
  if (S.Player.data?.item) { startPlay(); load(); }
  window.Afterglow = { open: (p) => setOpen(true, p || "lyrics"), close: () => setOpen(false), report, saveReport };
})();
