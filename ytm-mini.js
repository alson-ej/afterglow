  /* ================= mini lyrics in the browser ================= */
  // A web page's own small window always gets a bar with the site's address. The browser's video window doesn't, so here
  // the mini lyrics are a live picture: the cover, the line being sung and the one after it, drawn as frames of a video.
  // The browser adds its own buttons when you point at it (previous, pause, next, back to the tab, close).
  const canDesk = !!document.pictureInPictureEnabled && "MediaStreamTrackGenerator" in window && !S.noDesk;
  const Desk = (() => {
    const W = 368, H = 160, ART = H, X = 128, ROOM = W - X - 18, UN = 0.42; // browsers don't make this window lower than about 160
    let cv = null, cx = null, out = null, video = null, box = null, timer = 0, k = 0;
    let of = null, shown = "", A = null, B = null, gone = [], dirty = true, sent = 0, last = 0, hold = 0, up = false, bar = -1, look = 0, until = 0;
    let pic = null, was = null, picAt = -1e6, picSrc = null, tint = null, tintWas = null, tintAt = -1e6;

    /* ---------- measuring: the page lays the words out, so lines break as carefully as on the lyrics page ---------- */
    const CSS = `.agl-mini{position:fixed;left:-9999px;top:0;width:${ROOM}px;visibility:hidden;pointer-events:none;contain:layout style;font-family:"Inter","Pretendard Variable","Noto Sans HK",system-ui,sans-serif}
.agl-mini p{all:unset;display:block;position:absolute;left:0;top:0;width:${ROOM}px;font-family:"Inter","Pretendard Variable","Noto Sans HK",system-ui,sans-serif;font-weight:700;line-height:1.26;letter-spacing:-.01em;white-space:nowrap}
.agl-mini p:lang(ja){font-family:"Inter","Zen Kaku Gothic New","Noto Sans JP",sans-serif}.agl-mini p:lang(ko){font-family:"Pretendard Variable","Inter",sans-serif}
.agl-mini p:lang(zh-Hant){font-family:"Inter","Noto Sans HK",sans-serif}.agl-mini p:lang(zh-Hans){font-family:"Inter","Noto Sans SC",sans-serif}
.agl-mini p:lang(th){font-family:"Inter","Noto Sans Thai",sans-serif}.agl-mini p:lang(ar){font-family:"Noto Sans Arabic","Inter",sans-serif}.agl-mini p:lang(he){font-family:"Inter","Noto Sans Hebrew",sans-serif}.agl-mini p:lang(hi){font-family:"Inter","Noto Sans Devanagari",sans-serif}
.agl-mini p.b{font-weight:600}.agl-mini p.r{text-align:right}.agl-mini p.wrap{white-space:normal;text-wrap:balance}
.agl-mini .ph,.agl-mini .wd{display:inline-block}.agl-mini .ph{max-width:100%}.agl-mini p:not(.wrap) .ph{width:max-content;max-width:none}.agl-mini .wd{white-space:nowrap}.agl-mini .w{display:inline-block;white-space:pre-wrap}`;
    // the largest size that fits: one row if that is nearly full size, else two or three even rows
    function fit(p, size, room) {
      const set = (v) => { p.style.fontSize = v.toFixed(1) + "px"; }, over = () => p.scrollWidth > ROOM + 1;
      p.classList.remove("wrap");
      set(size);
      if (!over()) return;
      const one = (size * ROOM) / (p.scrollWidth + 2);
      if (one >= size * 0.84) { for (let v = one; v > 9; v *= 0.985) { set(v); if (!over()) return; } }
      p.classList.add("wrap");
      let v = size;
      for (; v > 10; v *= 0.95) { set(v); if (p.offsetHeight <= room && !over()) break; }
      // a word or two alone on the last row: a little smaller, and they join the others
      for (let u = v; u > v * 0.72; u *= 0.97) { set(u); if (!over() && !lonely(p)) return; }
      set(v);
    }
    function lonely(p) {
      const rows = new Map();
      for (const wd of p.querySelectorAll(".wd")) { const r = wd.getBoundingClientRect(), k = Math.round(r.bottom / 4), o = rows.get(k) || rows.get(k - 1) || rows.get(k + 1); if (o) { o.l = Math.min(o.l, r.left); o.r = Math.max(o.r, r.right); } else rows.set(k, { l: r.left, r: r.right }); }
      const w = [...rows.values()].map((o) => o.r - o.l);
      return w.length > 1 && w[w.length - 1] < Math.max(...w) * 0.4;
    }
    // what to draw for a line: each piece of text with its place, and its time if it has one
    function read(p, words) {
      const at = p.getBoundingClientRect(), st = getComputedStyle(p), parts = [], of = new Map((words || []).map((w) => [w.s, w]));
      const put = (text, r, w, size) => { if (text.trim()) parts.push({ text, x: r.left - at.left, y: r.top - at.top, w: r.width, t: w?.t, d: w?.d, size }); };
      const range = document.createRange();
      for (const wd of p.querySelectorAll(".wd")) {
        if (wd.querySelector("ruby")) {
          const walk = document.createTreeWalker(wd, NodeFilter.SHOW_TEXT);
          for (let n; (n = walk.nextNode()); ) { range.selectNodeContents(n); put(n.data, range.getBoundingClientRect(), null, parseFloat(getComputedStyle(n.parentNode).fontSize)); }
        } else if (wd.querySelector(".w")) for (const s of wd.querySelectorAll(".w")) { range.selectNodeContents(s); put(s.textContent, range.getBoundingClientRect(), of.get(s)); }
        else { range.selectNodeContents(wd); put(wd.textContent, range.getBoundingClientRect()); }
      }
      const size = parseFloat(st.fontSize), family = st.fontFamily, weight = st.fontWeight;
      return { text: p.textContent, parts, size, h: p.offsetHeight, right: p.classList.contains("r"), rtl: st.direction === "rtl", font: (v) => `${weight} ${v}px ${family}`, spacing: st.letterSpacing };
    }
    function make(cls, size, room, fill) {
      const p = document.createElement("p");
      p.className = cls;
      box.appendChild(p);
      const words = fill(p);
      if (!p.textContent) { p.remove(); return null; }
      fit(p, size, room);
      const l = read(p, words);
      p.remove();
      return l;
    }
    const side = (it) => (built?.duet && !it.alts && it.vo === "v2" ? " r" : "");

    /* ---------- changing from line to line: the same roll as everywhere else ---------- */
    // a is drawn large, b under it. The line that was sung leaves at the top and the next one grows into its place.
    function change(a, b, dimA, dimB, keep) {
      const now = performance.now(), quiet = still.matches || !A, gap = b ? 7 : 0;
      const top = Math.round((H - a.h - (b ? b.h + gap : 0)) / 2) - 1;
      const next = { ...a, y: top, dim: dimA, at: now }, under = b && { ...b, y: top + a.h + gap, dim: dimB, at: now };
      if (keep && A) { next.from = { y: 0, s: 1, o: A.dim, plain: true }; if (under) under.at = -1e6; } // it was waiting there: it only lights up
      else if (!quiet) {
        const grows = B && B.text === a.text;
        gone.push({ ...A, left: now });
        if (B && !grows) gone.push({ ...B, left: now });
        next.from = grows ? { y: B.y - top, s: B.size / a.size, o: B.dim } : { y: a.h * 0.8, s: 1, o: 0 };
        if (under) under.from = { y: under.h * 0.9, s: 1, o: 0, delay: 70 };
      }
      A = next; B = under; dirty = true;
      until = now + 700;
    }
    function say(key, a, b) { // the song's name, when there is no line to show
      key += a + b;
      if (shown === key) return;
      shown = key;
      const sl = songLang(a + b), words = (s) => (p) => { setWords(p, s, sl); };
      change(make("a", 23, 92, words(a)) || blank, b ? make("b", 15, 40, words(b)) : null, 1, 0.66);
    }
    const blank = { text: "", parts: [], size: 20, h: 24, font: (v) => v + "px sans-serif", spacing: "0px" };
    function line(i, waiting) {
      const it = items[i], key = i + (waiting ? "w" : "");
      if (shown === key) return;
      const same = shown === i + "w";
      shown = key;
      const again = (text, raw, x) => (p) => drawAgain(p, text, raw, x);
      const a = make("a" + side(it), 25, it.alts ? 68 : 96, again(it.text, it.raw, it)) || blank;
      let b = null;
      if (it.alts) b = make("b", 21, 60, again(it.alts[0].text, it.alts[0].words, it));
      else { const n = items.slice(i + 1).find((x) => x.text); if (n) b = make("b" + side(n), 14, Math.max(18, H - 34 - a.h), again(n.text, null, n)); }
      a.lit = !waiting; if (b) b.lit = !!it.alts && !waiting;
      change(a, b, waiting ? 0.66 : 1, it.alts ? 1 : 0.66, same);
    }

    /* ---------- drawing ---------- */
    const mix = (a, b, x) => a + (b - a) * x;
    function text(l, now, t) {
      let y = l.y, s = 1, o = l.dim;
      if (l.left) { const x = Math.min(1, (now - l.left) / 280); if (x >= 1) return; y -= l.h * 0.7 * x * x; s = 1 - 0.06 * x; o *= 1 - x; }
      else if (l.from) {
        const x = Math.max(0, now - l.at - (l.from.delay || 0)) / (l.from.plain ? 420 : 560), e = l.from.plain ? Math.min(1, x) : settle(x);
        y += l.from.y * (1 - e); s = mix(l.from.s, 1, e); o = mix(l.from.o, l.dim, Math.min(1, e * 1.1));
      }
      if (o <= 0.004) return;
      cx.save();
      cx.globalAlpha = o;
      cx.translate(X + (l.right ? ROOM : 0), y);
      cx.scale(s, s);
      if (l.right) cx.translate(-ROOM, 0);
      cx.letterSpacing = l.spacing;
      cx.direction = l.rtl ? "rtl" : "ltr";
      cx.textAlign = "left";
      let font = 0, up = 0;
      for (const p of l.parts) {
        const size = p.size || l.size;
        if (size !== font) { cx.font = l.font(size); font = size; up = cx.measureText("永A").fontBoundingBoxAscent; }
        let fill = "#fff";
        if (p.t != null && l.lit && !l.left) {
          const x = (t - p.t) / Math.max(90, p.d);
          if (x <= 0) fill = `rgba(255,255,255,${UN})`;
          else if (x < 1) {
            const soft = Math.min(0.5, (l.size * 0.35) / Math.max(1, p.w)), e = x * (1 + soft) - soft, g = cx.createLinearGradient(l.rtl ? p.x + p.w : p.x, 0, l.rtl ? p.x : p.x + p.w, 0);
            g.addColorStop(Math.max(0, Math.min(1, e)), "#fff");
            g.addColorStop(Math.max(0, Math.min(1, e + soft)), `rgba(255,255,255,${mix(1, UN, Math.min(1, (1 - Math.max(0, e)) / soft))})`);
            fill = g;
          }
        }
        cx.fillStyle = fill;
        cx.fillText(p.text, p.x, p.y + up);
      }
      cx.restore();
    }
    function ground(c, o) { // the album's colours, as on the lyrics page
      cx.globalAlpha = o;
      cx.fillStyle = c[0];
      cx.fillRect(0, 0, W, H);
      for (const [i, x, y, rx, ry] of [[3, 0.7, 0.15, 0.5, 0.6], [2, 0.8, 0.7, 0.6, 0.7], [1, 0.2, 0.25, 0.6, 0.7]]) {
        cx.save();
        cx.translate(x * W, y * H); cx.scale(rx * W, ry * H);
        const g = cx.createRadialGradient(0, 0, 0, 0, 0, 1);
        g.addColorStop(0, c[i]); g.addColorStop(1, c[i] + "00");
        cx.fillStyle = g;
        cx.fillRect(-3, -3, 6, 6);
        cx.restore();
      }
      cx.globalAlpha = 1;
    }
    // The cover melts into the colours: its faded copy is made once, not for every frame
    function melt(im) {
      const c = document.createElement("canvas"), x = c.getContext("2d"), n = Math.min(im.naturalWidth, im.naturalHeight);
      c.width = c.height = Math.round((ART * k) / 8);
      x.imageSmoothingQuality = "high";
      x.drawImage(im, (im.naturalWidth - n) / 2, (im.naturalHeight - n) / 2, n, n, 0, 0, c.width, c.height);
      x.globalCompositeOperation = "destination-in";
      const g = x.createLinearGradient(0, 0, c.width, 0);
      for (let i = 0; i <= 8; i++) { const e = i / 8; g.addColorStop(0.34 + 0.6 * e, `rgba(0,0,0,${1 - e * e * (3 - 2 * e)})`); }
      x.fillStyle = g;
      x.fillRect(0, 0, c.width, c.height);
      return c;
    }
    function cover(src) {
      if (src === picSrc) return;
      picSrc = src;
      const show = (c) => { if (picSrc !== src) return; was = pic; pic = c; picAt = performance.now(); until = picAt + 900; dirty = true; };
      if (!src) return show(null);
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => { if (cv) { const c = melt(im); c.im = im; show(c); } };
      im.onerror = () => show(null);
      im.src = src;
    }
    function paint(now, t, x) {
      cx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
      const f = Math.min(1, (now - tintAt) / 1100);
      if (f < 1 && tintWas) { ground(tintWas, 1); ground(tint, f); } else ground(tint, 1);
      const e = Math.min(1, (now - picAt) / 650), z = 1 + 0.05 * (1 - settle((now - picAt) / 900));
      cx.imageSmoothingQuality = "high";
      if (was && e < 1) { cx.globalAlpha = 1 - e; cx.drawImage(was, 0, 0, ART, ART); }
      if (pic) { cx.globalAlpha = e; cx.drawImage(pic, (-(z - 1) * ART) / 2, (-(z - 1) * ART) / 2, ART * z, ART * z); }
      cx.globalAlpha = 1;
      cx.fillStyle = "rgba(0,0,0,.12)";
      cx.fillRect(0, 0, W, H);
      gone = gone.filter((l) => now - l.left < 280);
      for (const l of gone) text(l, now, t);
      if (B) text(B, now, t);
      if (A) text(A, now, t);
      cx.fillStyle = "rgba(255,255,255,.16)"; cx.fillRect(0, H - 2, W, 2);
      cx.fillStyle = "rgba(255,255,255,.8)"; cx.fillRect(0, H - 2, W * x, 2);
      const frame = new VideoFrame(cv, { timestamp: Math.round(now * 1000) });
      out.write(frame).catch(() => {});
      sent = now;
    }
    const singing = (l, t) => l?.lit && l.parts.some((p) => p.t != null && t >= p.t - 40 && t <= p.t + Math.max(90, p.d) + 80);
    function tick() {
      if (!deskWin) return;
      const now = performance.now(), t = nowAt();
      if ((!open || document.hidden) && now - look > 120) { look = now; watchJumps(); }
      if (of !== items) { of = items; shown = ""; }
      const s = info(), dur = S.Player.getDuration() || 0, x = dur ? Math.min(1, position() / dur) : 0;
      cover(s ? el.img.getAttribute("src") || "" : "");
      const name = () => say("song ", s ? shortTitle(s) : "Nothing playing", s?.artist || "");
      if (!items.length || !synced) name();
      else {
        const i = lineAt(t);
        if (items[i]?.text) line(i, false);
        else { // before the first line, the song's name; in a break, the line that comes next, waiting
          const n = items.findIndex((y, j) => j > i && y.text);
          if (n < 0 || (i <= 0 && items[n].t - t > 4000)) name(); else line(n, true);
        }
      }
      // a new frame only when something moved, and one a second so the picture never goes stale
      const on = S.Player.isPlaying();
      if (dirty || now < until || Math.abs(x - bar) > 0.002 || Math.abs(t - last) > 400 || (on && (singing(A, t) || singing(B, t) || now - sent > 1000))) { dirty = false; bar = x; last = t; paint(now, t, x); if (!on) hold = now + 300; }
      // The browser's own button shows, and switches, whether this picture is playing: keep it the same as the song.
      // While the song is paused the picture only runs for as long as it takes to show a change.
      if (up) { const run = on || now < hold; if (run && video.paused) video.play().catch(() => {}); else if (!run && !video.paused) video.pause(); }
    }

    /* ---------- the window ---------- */
    function colours() {
      const c = (lastDesign?.fields || []).slice(0, 4).map(Col.hex);
      while (c.length < 4) c.push(c[0] || "#2a2c33");
      if (tint && c.join() === tint.join()) return;
      tintWas = still.matches ? null : tint; tint = c; tintAt = tintWas ? performance.now() : -1e6;
      until = performance.now() + 1200; dirty = true;
    }
    const again = () => { if (deskWin) { shown = ""; A = B = null; gone = []; dirty = true; } }; // a font arrived: measure again
    // two pixels for every one the window has (it scales the picture, and that keeps the letters sharp), always in exactly the same shape, or the browser would resize the window
    function sharp(h) {
      const n = Math.max(20, Math.min(60, Math.ceil((h * (window.devicePixelRatio || 1) * 8) / H) * 2));
      if (n === k) return;
      k = n; cv.width = (W / 8) * n; cv.height = (H / 8) * n;
      if (pic?.im) { const im = pic.im; pic = melt(im); pic.im = im; }
      dirty = true;
    }
    function shut() { if (document.pictureInPictureElement === video && video) document.exitPictureInPicture().catch(() => {}); else closed(); }
    function closed() {
      if (!deskWin) return;
      clearInterval(timer); up = false;
      out?.close().catch(() => {});
      video.srcObject = null;
      box.remove();
      deskWin = cv = cx = out = video = box = pic = was = picSrc = tint = A = B = null;
      gone = []; k = 0;
      document.fonts?.removeEventListener?.("loadingdone", again);
      el.desk.classList.remove("lit");
      if (!open) stopClock();
    }
    async function show() {
      try {
        const track = new MediaStreamTrackGenerator({ kind: "video" }), v = document.createElement("video");
        cv = document.createElement("canvas"); cx = cv.getContext("2d", { alpha: false });
        out = track.writable.getWriter();
        box = document.createElement("div"); box.className = "agl-mini"; box.setAttribute("aria-hidden", "true");
        box.appendChild(Object.assign(document.createElement("style"), { textContent: CSS }));
        document.body.appendChild(box);
        video = v; deskWin = v; of = null; shown = ""; bar = -1; sent = 0;
        v.muted = true; v.srcObject = new MediaStream([track]);
        sharp(H); colours();
        if (!open) startClock();
        document.fonts?.addEventListener?.("loadingdone", again);
        const ready = new Promise((r) => v.addEventListener("loadedmetadata", r, { once: true }));
        tick();
        timer = setInterval(tick, 33); // a timer, because a tab in the background has no animation frames
        await ready;
        await v.play();
        const w = await v.requestPictureInPicture();
        v.addEventListener("leavepictureinpicture", closed, { once: true });
        let rt = 0;
        up = true;
        sharp(w.height);
        w.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (video === v) sharp(w.height); }, 250); });
        el.desk.classList.add("lit");
      } catch (e) { closed(); fault("desktop lyrics", e); toast("Couldn't open the mini lyrics"); }
    }
    return { fonts() {}, colours, toggle() { if (!canDesk) return; if (deskWin) shut(); else show(); } };
  })();

