  /* ================= the same frame, Library and shortcuts as in the Spotify version ================= */
  // The library comes from YouTube Music's own page (bridge.js asks it), so it needs no sign-in of its own.
  // Signed out there is nothing to show, and YouTube Music's own side bar stays.
  const Lib = (() => {
    const pic = {
      home: '<svg viewBox="0 0 24 24"><path d="M12 3.1 3 10.3V20a1 1 0 0 0 1 1h5.5v-6h5v6H20a1 1 0 0 0 1-1v-9.7z"/></svg>',
      explore: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m0 1.7a7.3 7.3 0 1 1 0 14.6 7.3 7.3 0 0 1 0-14.6m4.4 2.9-6 2.4-2.4 6 6-2.4zM12 11a1 1 0 1 1 0 2 1 1 0 0 1 0-2"/></svg>',
      search: '<svg viewBox="0 0 16 16"><path d="M7 1.75a5.25 5.25 0 1 0 0 10.5 5.25 5.25 0 0 0 0-10.5M.25 7a6.75 6.75 0 1 1 12.096 4.12l3.184 3.185a.75.75 0 1 1-1.06 1.06L11.304 12.2A6.75 6.75 0 0 1 .25 7"/></svg>',
      plus: '<svg viewBox="0 0 16 16"><path d="M8 1.25a.75.75 0 0 1 .75.75v5.25H14a.75.75 0 0 1 0 1.5H8.75V14a.75.75 0 0 1-1.5 0V8.75H2a.75.75 0 0 1 0-1.5h5.25V2A.75.75 0 0 1 8 1.25"/></svg>',
      note: '<svg viewBox="0 0 16 16"><path d="M6 2.6 13.5 1v9.6a2.4 2.4 0 1 1-1.5-2.2V4.6l-4.5 1v6.5A2.4 2.4 0 1 1 6 9.9z"/></svg>',
    };
    const css = document.createElement("style");
    css.textContent = `
/* ---------- frame: rounded panels on the tinted frame, as in Spotify ---------- */
html.ay-wide ytmusic-app:not([guide-collapsed]){--ytmusic-guide-width:clamp(240px,19.5vw,296px) !important}
/* YouTube Music has two layouts: in one the page scrolls, in the other #content does */
html,ytmusic-app-layout>#content{scrollbar-color:rgba(var(--spice-rgb-text),.22) var(--spice-sidebar);scrollbar-width:thin}
body,ytmusic-app-layout>#content>*{scrollbar-color:auto}
body{background:var(--spice-main) !important}
#nav-bar-background,#player-bar-background,ytmusic-player-bar,#mini-guide-background{background:var(--spice-sidebar) !important;border:0 !important;opacity:1 !important}
html:has(>body.agl-open){scrollbar-width:none}
#nav-bar-divider,#guide-wrapper #divider{display:none !important}
#guide-wrapper{background:var(--spice-sidebar) !important;border:0 !important}
#agl-frame{position:fixed;z-index:3;top:64px;left:calc(var(--ay-side,296px) + 8px);right:calc(8px + var(--ay-scroll,0px));bottom:8px;border-radius:8px;box-shadow:0 0 0 40px var(--spice-sidebar);clip-path:inset(-8px);pointer-events:none}
html.ay-bar #agl-frame{bottom:72px}
html.ay-page #agl-frame{display:none}
ytmusic-search-box .search-box{border:0 !important;border-radius:999px !important;background:rgba(var(--spice-rgb-text),.08) !important;transition:background .15s}
ytmusic-search-box .search-box:hover{background:rgba(var(--spice-rgb-text),.12) !important}
ytmusic-search-box[opened] .search-box{border-radius:20px 20px 0 0 !important;background:var(--spice-highlight-elevated) !important}
/* signed out: YouTube Music's own list, on the same panel */
html.ay-wide:not(.ay-lib) #guide-wrapper::before{content:"";position:absolute;top:64px;left:8px;right:0;height:calc(100vh - 72px);border-radius:8px;background:var(--spice-main)}
html.ay-wide.ay-bar:not(.ay-lib) #guide-wrapper::before{height:calc(100vh - 136px)}
html.ay-wide:not(.ay-lib) #guide-content{position:relative}
html.ay-wide:not(.ay-lib) #guide-content ytmusic-guide-section-renderer{margin-left:8px}
html.ay-wide:not(.ay-lib) ytmusic-guide-signin-promo-renderer{display:block;margin-top:20px}
/* ---------- Library ---------- */
html.ay-lib #guide-content{visibility:hidden}
#agl-ylib{display:none}
html.ay-lib #agl-ylib{position:absolute;z-index:2;top:64px;left:8px;right:0;height:calc(100vh - 72px);display:flex;flex-direction:column;gap:8px;color:var(--spice-text);font-family:Inter,"Segoe UI","Noto Sans HK","Pretendard Variable","Yu Gothic UI","Microsoft YaHei UI",sans-serif;-webkit-font-smoothing:antialiased}
html.ay-lib.ay-bar #agl-ylib{height:calc(100vh - 136px)}
#agl-ylib *{box-sizing:border-box}
#agl-ylib [hidden]{display:none !important}
#agl-ylib button,#agl-yhero button{font:inherit;color:inherit;appearance:none;border:0;background:none;cursor:pointer;padding:0}
#agl-ylib .yl-nav,#agl-ylib .yl-box{background:var(--spice-main);border-radius:8px;overflow:hidden}
#agl-ylib .yl-nav{flex:none;padding:8px}
#agl-ylib .yl-nav button{display:flex;align-items:center;gap:16px;width:100%;height:40px;padding:0 12px;border-radius:12px;font-size:14px;font-weight:650;color:var(--spice-subtext);transition:background .12s,color .12s}
#agl-ylib .yl-nav button:hover{color:var(--spice-text);background:rgba(var(--spice-rgb-text),.06)}
#agl-ylib .yl-nav button.on{color:var(--spice-text)}
#agl-ylib .yl-nav svg{width:22px;height:22px;fill:currentColor}
#agl-ylib .yl-box{flex:1;min-height:0;display:flex;flex-direction:column}
#agl-ylib .yl-head{display:flex;align-items:center;gap:4px;padding:14px 12px 6px 20px}
#agl-ylib .yl-head h2{flex:1;min-width:0;margin:0;font-size:16px;font-weight:750;letter-spacing:-.01em;line-height:1.3}
#agl-ylib .yl-head h2 button:hover{color:var(--spice-button)}
#agl-ylib .yl-ib{width:32px;height:32px;display:grid;place-items:center;border-radius:50%;color:var(--spice-subtext);transition:background .15s,color .15s}
#agl-ylib .yl-ib:hover{background:rgba(var(--spice-rgb-text),.08);color:var(--spice-text)}
#agl-ylib .yl-ib svg{width:16px;height:16px;fill:currentColor}
#agl-ylib .yl-find{display:none;margin:6px 14px 2px}
#agl-ylib.searching .yl-find{display:block}
#agl-ylib .yl-find input{width:100%;height:34px;border:0;border-radius:10px;padding:0 12px;font:inherit;font-size:13px;color:var(--spice-text);background:rgba(var(--spice-rgb-text),.06);outline:0}
#agl-ylib .yl-find input:focus{background:rgba(var(--spice-rgb-text),.1)}
#agl-ylib .yl-tabs{display:flex;gap:4px;padding:8px 14px 6px;overflow-x:auto;scrollbar-width:none;flex:none}
#agl-ylib .yl-tabs button{height:28px;padding:0 11px;border-radius:999px;font-size:12.5px;font-weight:650;color:var(--spice-subtext);white-space:nowrap;flex:none;transition:background .15s,color .15s}
#agl-ylib .yl-tabs button:hover{color:var(--spice-text)}
#agl-ylib .yl-tabs button.on{background:var(--spice-text);color:var(--spice-main)}
#agl-ylib .yl-list{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:4px 8px 16px;scrollbar-gutter:stable}
#agl-ylib .yl-list::-webkit-scrollbar{width:8px}
#agl-ylib .yl-list::-webkit-scrollbar-thumb{border-radius:8px;border:2px solid transparent;background:rgba(var(--spice-rgb-text),.2) content-box}
#agl-ylib .yl-row{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:6px;border-radius:12px;text-align:left;cursor:pointer;transition:background .12s;content-visibility:auto;contain-intrinsic-size:auto 56px}
#agl-ylib .yl-row:hover,#agl-ylib .yl-row.here{background:rgba(var(--spice-rgb-text),.06)}
#agl-ylib .yl-img{width:44px;height:44px;flex:none;border-radius:9px;overflow:hidden;display:grid;place-items:center;background:var(--spice-highlight-elevated);color:var(--spice-subtext)}
#agl-ylib .yl-img svg{width:40%;height:40%;fill:currentColor}
#agl-ylib .yl-img img{width:100%;height:100%;object-fit:cover;display:block}
#agl-ylib .round .yl-img{border-radius:50%}
#agl-ylib .yl-tx{flex:1;min-width:0}
#agl-ylib .yl-tx b{display:block;font-size:14px;font-weight:600;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#agl-ylib .yl-tx span{display:block;margin-top:2px;font-size:12px;line-height:1.3;color:var(--spice-subtext);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#agl-ylib .playing b{color:var(--spice-button)}
:is(#agl-ylib,#agl-yhero) .yl-go{display:grid;place-items:center;flex:none;border-radius:50%;background:var(--spice-button);color:var(--spice-alt-text);opacity:0;transform:scale(.88);transition:opacity .15s,transform .15s}
.yl-go svg{fill:currentColor}
#agl-ylib .yl-go{position:absolute;right:10px;top:13px;width:30px;height:30px}#agl-ylib .yl-go svg{width:12px;height:12px}
:is(#agl-ylib .yl-row,#agl-yhero .yq):is(:hover,:focus-within) .yl-go{opacity:1;transform:none}
#agl-ylib .yl-row:has(.yl-go):is(:hover,:focus-within) .yl-tx{padding-right:38px}
#agl-ylib .yl-empty{padding:24px 14px;font-size:13px;color:var(--spice-subtext);text-align:center}
/* ---------- shortcuts under the Now Playing card ---------- */
#agl-yhero .yh-quick{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:36px 0 0}
#agl-yhero .yh-card[hidden]~.yh-quick{margin-top:0}
#agl-yhero .yq{position:relative;display:flex;align-items:center;gap:14px;height:64px;padding-right:14px;border-radius:14px;overflow:hidden;text-align:left;cursor:pointer;background:rgba(var(--spice-rgb-text),.045);transition:background .15s}
#agl-yhero .yq:hover{background:rgba(var(--spice-rgb-text),.085)}
#agl-yhero .yq .yl-img{width:64px;height:64px;flex:none;display:grid;place-items:center;background:var(--spice-highlight-elevated);color:var(--spice-subtext)}
#agl-yhero .yq .yl-img svg{width:24px;height:24px;fill:currentColor}
#agl-yhero .yq .yl-img img{width:100%;height:100%;object-fit:cover;display:block}
#agl-yhero .yq b{flex:1;min-width:0;font-size:14px;font-weight:650;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
#agl-yhero .yq.playing b{color:var(--spice-button)}
#agl-yhero .yq .yl-go{position:absolute;right:10px;top:15px;width:34px;height:34px}#agl-yhero .yq .yl-go svg{width:13px;height:13px}
@container (max-width:860px){#agl-yhero .yh-quick{grid-template-columns:repeat(2,minmax(0,1fr))}}
#agl-ylib :focus-visible,#agl-yhero .yq:focus-visible{outline:2px solid var(--spice-button);outline-offset:-2px}
@media (prefers-reduced-motion:reduce){#agl-ylib *,.yl-go{transition:none !important}}`;
    document.head.appendChild(css);

    const frame = document.createElement("div");
    frame.id = "agl-frame";
    document.body.appendChild(frame);
    const el = document.createElement("nav");
    el.id = "agl-ylib";
    el.setAttribute("aria-label", "Library");
    el.innerHTML = `<div class="yl-nav"><button data-l="home">${pic.home}Home</button><button data-l="explore">${pic.explore}Explore</button></div>
<div class="yl-box"><div class="yl-head"><h2><button data-l="library" title="Open the library page">Library</button></h2><button class="yl-ib" data-l="search" title="Search your library" aria-label="Search your library">${pic.search}</button><button class="yl-ib" data-l="new" title="New playlist" aria-label="New playlist">${pic.plus}</button></div>
<div class="yl-find"><input type="search" placeholder="Search your library" aria-label="Search your library" spellcheck="false"></div>
<div class="yl-tabs"><button class="on" data-f="">All</button><button data-f="playlist">Playlists</button><button data-f="album">Albums</button><button data-f="artist">Artists</button><button data-f="show">Podcasts</button></div>
<div class="yl-list"></div></div>`;
    const list = el.querySelector(".yl-list"), find = el.querySelector("input"), quick = document.createElement("div");
    quick.className = "yh-quick";
    quick.hidden = true;
    let data = null, sideWas = "", scrollWas = 0, filter = "", at = 0, drawn = "", marks = "";
    try { data = JSON.parse(ls.get("agl:yt:lib") || "null"); } catch {}
    const send = (name, arg) => document.dispatchEvent(new CustomEvent("agl-cmd", { detail: JSON.stringify({ name, arg }) }));
    const KIND = { playlist: "Playlist", album: "Album", artist: "Artist", show: "Podcast" };
    // "Playlist · Alson", whatever YouTube Music puts in that line
    function about(x) {
      const parts = String(x.sub || "").split(/\s*[•·]\s*/).filter(Boolean);
      const kind = /^(playlist|auto playlist|album|single|ep|artist|podcast|profile)$/i.test(parts[0] || "") ? parts.shift() : KIND[x.kind];
      return kind + (x.kind !== "artist" && parts[0] ? " · " + parts[0] : "");
    }
    function picture(x) {
      const b = document.createElement("span"), none = () => { b.innerHTML = pic.note; };
      b.className = "yl-img";
      if (!x.img) { none(); return b; }
      const i = document.createElement("img");
      i.alt = ""; i.loading = "lazy"; i.decoding = "async"; i.onerror = none; i.src = x.img;
      b.appendChild(i);
      return b;
    }
    function row(x, tile) {
      const r = document.createElement("div"), b = document.createElement("b");
      r.className = (tile ? "yq" : "yl-row") + (x.kind === "artist" && !tile ? " round" : "");
      r.tabIndex = 0; r.setAttribute("role", "link"); r.dataset.id = x.id; r.dataset.pl = x.pl || "";
      b.textContent = b.title = x.title;
      r.appendChild(picture(x));
      if (tile) r.appendChild(b);
      else { const t = document.createElement("span"), s = document.createElement("span"); t.className = "yl-tx"; s.textContent = about(x); t.append(b, s); r.appendChild(t); }
      if (x.pl) { const g = document.createElement("button"); g.className = "yl-go"; g.dataset.play = x.id; g.title = "Play"; g.setAttribute("aria-label", "Play " + x.title); g.innerHTML = ic.play; r.appendChild(g); }
      return r;
    }
    function draw() {
      const all = data || [], q = norm(find.value);
      const show = all.filter((x) => (!filter || x.kind === filter) && (!q || norm(x.title + x.sub).includes(q)));
      const key = filter + "\n" + q + "\n" + show.map((x) => x.id + x.title + x.img).join();
      if (key === drawn) return;
      drawn = key; marks = "";
      const top = list.scrollTop;
      list.replaceChildren(...show.map((x) => row(x)));
      if (!show.length) list.appendChild(Object.assign(document.createElement("p"), { className: "yl-empty", textContent: q ? "Nothing in your library matches that." : "Nothing here yet." }));
      list.scrollTop = top;
      el.querySelectorAll(".yl-tabs [data-f]").forEach((b) => { b.hidden = !!b.dataset.f && !all.some((x) => x.kind === b.dataset.f); });
      const tiles = all.slice(0, 8), key8 = tiles.map((x) => x.id + x.title + x.img).join();
      if (quick.dataset.key !== key8) { quick.dataset.key = key8; quick.replaceChildren(...tiles.map((x) => row(x, true))); }
      quick.hidden = tiles.length < 2;
      mark();
    }
    function mark() { // the page that is open, and the list that is playing
      const p = location.pathname, here = p === "/playlist" ? "VL" + new URLSearchParams(location.search).get("list") : p.split("/").pop(), playing = S.playingList?.() || "", key = p + "|" + here + "|" + playing;
      if (key === marks) return;
      marks = key;
      for (const r of [...list.children, ...quick.children]) {
        if (!r.dataset.id) continue;
        r.classList.toggle("here", !!here && (r.dataset.id === here || (!!r.dataset.pl && here === "VL" + r.dataset.pl)));
        r.classList.toggle("playing", !!playing && (r.dataset.pl === playing || r.dataset.id === "VL" + playing));
      }
      el.querySelector('[data-l="home"]').classList.toggle("on", p === "/");
      el.querySelector('[data-l="explore"]').classList.toggle("on", p === "/explore");
    }
    function ask() { at = Date.now(); send("library"); }
    document.addEventListener("agl-lib", (e) => {
      let r; try { r = JSON.parse(e.detail); } catch { return; }
      if (r.out) { data = null; ls.del("agl:yt:lib"); drawn = ""; list.replaceChildren(); quick.hidden = true; return place(); }
      if (!r.list?.length) return; // couldn't be read this time: keep what there was
      data = r.list;
      ls.set("agl:yt:lib", JSON.stringify(data));
      place(); draw();
    });
    function place() {
      const D = document.documentElement, app = document.querySelector("ytmusic-app-layout"), drawer = document.querySelector("tp-yt-app-drawer#guide"), wrap = document.querySelector("#guide-wrapper");
      if (!app || !wrap) return;
      const wide = !!drawer?.hasAttribute("opened") && drawer.hasAttribute("persistent"), mini = document.querySelector("ytmusic-app #mini-guide, #mini-guide-renderer");
      D.classList.toggle("ay-bar", app.hasAttribute("player-visible"));
      D.classList.toggle("ay-page", /PLAYER_PAGE_OPEN|FULLSCREEN|THEATER/.test(app.getAttribute("player-ui-state") || ""));
      D.classList.toggle("ay-wide", wide);
      const side = Math.round((wide ? wrap : mini)?.getBoundingClientRect().width || 0) + "px";
      if (side !== sideWas) D.style.setProperty("--ay-side", (sideWas = side));
      const box = app.querySelector(":scope > #content"), scroll = box ? box.offsetWidth - box.clientWidth : 0;
      if (scroll !== scrollWas) D.style.setProperty("--ay-scroll", (scrollWas = scroll) + "px");
      D.classList.toggle("ay-lib", !!data?.length);
      if (!data?.length) return;
      if (el.parentNode !== wrap) { wrap.appendChild(el); draw(); }
      mark();
    }
    function press(e) {
      const play = e.target.closest("[data-play]"), r = e.target.closest("[data-id]"), b = e.target.closest("[data-l]")?.dataset.l, f = e.target.closest("[data-f]");
      if (play) return send("playlist", play.dataset.play);
      if (r) return send("open", r.dataset.id);
      if (f) { filter = f.dataset.f; el.querySelectorAll("[data-f]").forEach((x) => x.classList.toggle("on", x === f)); list.scrollTop = 0; return draw(); }
      if (b === "home") send("open", "FEmusic_home");
      else if (b === "explore") send("open", "FEmusic_explore");
      else if (b === "library") send("open", "FEmusic_library_landing");
      else if (b === "new") { document.querySelector("ytmusic-guide-section-renderer #buttons button")?.click(); setTimeout(ask, 15000); }
      else if (b === "search") { const on = el.classList.toggle("searching"); if (on) find.focus(); else { find.value = ""; draw(); } }
    }
    for (const x of [el, quick]) {
      x.addEventListener("click", press);
      x.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.dataset.id) { e.preventDefault(); send("open", e.target.dataset.id); } });
    }
    find.addEventListener("input", draw);
    find.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Escape") { find.value = ""; el.classList.remove("searching"); draw(); } });
    window.addEventListener("resize", () => setTimeout(place, 60));
    // the library can change at any time: look again now and then, and after going to another page
    setInterval(() => { if (document.hidden) return; place(); if (at && Date.now() - at > 10 * 60e3) ask(); }, 500);
    document.addEventListener("yt-navigate-finish", () => { place(); if (Date.now() - at > 60e3) ask(); });
    place();
    setTimeout(ask, 1500);
    if (data?.length) draw();
    return { quick };
  })();

