// Afterglow for ytmdesktop: things only the app has.
// - History: import years of YouTube Music plays from Google Takeout, or connect Last.fm.
// - Mini mode: a small always-on-top strip showing the line being sung.
(() => {
  const A = window.agl;
  const root = document.getElementById("agl");
  if (!A || !root) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const refreshStats = () => root.querySelector('.agl-top [data-page="stats"]')?.click();

  /* ================= listening history ================= */
  const dlg = document.createElement("div");
  dlg.id = "history";
  dlg.innerHTML = `<div class="card">
    <h2>Your listening history</h2>
    <p>Afterglow counts what you play from now on. Bring in what you played before, so your top songs are right from day one.</p>
    <h3>YouTube Music history (Google Takeout)</h3>
    <ol>
      <li>Open <a href="https://takeout.google.com/" target="_blank">takeout.google.com</a>, click <b>Deselect all</b>, then tick <b>YouTube and YouTube Music</b>.</li>
      <li>Click <b>All YouTube data included</b> and keep only <b>history</b>. Click <b>Multiple formats</b> and set history to <b>JSON</b>.</li>
      <li>Create the export, download and unzip it, then choose <b>watch-history.json</b> below (in Takeout › YouTube and YouTube Music › history).</li>
    </ol>
    <div class="row"><button class="primary" data-h="pick">Choose watch-history.json</button><input type="file" accept=".json,.html" hidden></div>
    <p class="note" data-h="imp"></p>
    <hr>
    <h3>Last.fm</h3>
    <p>If ytmdesktop scrobbles to Last.fm (its <b>Settings › Integrations › Last.fm</b>), Afterglow can show those charts. Last.fm needs an API key (its history now requires Last.fm Pro): <a href="https://www.last.fm/api/account/create" target="_blank">create one here</a> (any name works), then paste it below.</p>
    <div class="row"><input data-h="user" placeholder="Last.fm username" autocomplete="off" spellcheck="false"><input data-h="key" placeholder="API key" autocomplete="off" spellcheck="false"></div>
    <div class="row"><button data-h="save">Save</button><span class="note" data-h="lfm"></span></div>
    <div class="row end"><button data-h="close">Done</button></div>
  </div>`;
  document.body.appendChild(dlg);
  const H = (k) => dlg.querySelector(`[data-h="${k}"]`);
  const file = dlg.querySelector("input[type=file]");
  try { const c = JSON.parse(localStorage.getItem("agl:lastfm") || "null"); if (c) { H("user").value = c.user || ""; H("key").value = c.key || ""; } } catch {}
  const showImp = () => { const n = Number(localStorage.getItem("agl:takeout") || 0); H("imp").textContent = n ? `${n.toLocaleString()} plays imported. Choose a newer export any time to replace them.` : ""; };
  showImp();

  function openDb() {
    return new Promise((res, rej) => {
      const r = indexedDB.open("afterglow", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("plays", { autoIncrement: true }).createIndex("ts", "ts");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  // Takeout's JSON: [{header:"YouTube Music", title:"Watched X", titleUrl:"...watch?v=ID", subtitles:[{name:"Artist - Topic"}], time:"2025-..."}]
  function parseJson(text) {
    const arr = JSON.parse(text);
    const out = [];
    for (const x of Array.isArray(arr) ? arr : []) {
      if (!/YouTube Music/i.test(x.header || "") && !(x.products || []).some((p) => /YouTube Music/i.test(p))) continue;
      const id = /[?&]v=([\w-]{11})/.exec(x.titleUrl || "")?.[1];
      const ts = Date.parse(x.time);
      if (!id || !ts) continue;
      out.push({ id, name: String(x.title || "").replace(/^Watched\s+/i, ""), artist: String(x.subtitles?.[0]?.name || "").replace(/\s*-\s*Topic$/i, ""), ts });
    }
    return out;
  }
  // Takeout's HTML (if JSON wasn't chosen): best effort
  function parseHtml(text) {
    const doc = new DOMParser().parseFromString(text, "text/html");
    const out = [];
    for (const cell of doc.querySelectorAll(".outer-cell")) {
      if (!/YouTube Music/i.test(cell.querySelector(".header-cell")?.textContent || "")) continue;
      const body = cell.querySelector(".content-cell");
      const links = body?.querySelectorAll("a") || [];
      const id = /[?&]v=([\w-]{11})/.exec(links[0]?.href || "")?.[1];
      const lines = (body?.innerText || "").split("\n").map((s) => s.trim()).filter(Boolean);
      const ts = Date.parse(lines[lines.length - 1]?.replace(/\s[A-Z]{2,5}$/, ""));
      if (!id || !ts) continue;
      out.push({ id, name: links[0].textContent.trim(), artist: (links[1]?.textContent || "").replace(/\s*-\s*Topic$/i, "").trim(), ts });
    }
    return out;
  }
  async function importTakeout(f) {
    H("imp").textContent = "Reading…";
    const text = await f.text();
    let plays = [];
    try { plays = /^\s*[[{]/.test(text) ? parseJson(text) : parseHtml(text); } catch { plays = []; }
    if (!plays.length) { H("imp").textContent = "No YouTube Music plays found in that file. Check it's watch-history.json from the YouTube and YouTube Music export."; return; }
    const db = await openDb();
    // replace any earlier import, keep the plays Afterglow counted itself
    await new Promise((res) => {
      const tx = db.transaction("plays", "readwrite");
      const cur = tx.objectStore("plays").openCursor();
      cur.onsuccess = () => { const c = cur.result; if (!c) return; if (c.value.src === "takeout") c.delete(); c.continue(); };
      tx.oncomplete = res; tx.onerror = res;
    });
    await new Promise((res) => {
      const tx = db.transaction("plays", "readwrite");
      const st = tx.objectStore("plays");
      for (const p of plays) st.add({ uri: "ytm:" + p.id, name: p.name, artist: p.artist, artistUri: "", album: "", albumUri: "", img: `https://i.ytimg.com/vi/${p.id}/mqdefault.jpg`, ts: p.ts, ms: 180000, src: "takeout" });
      tx.oncomplete = res; tx.onerror = res;
    });
    localStorage.setItem("agl:takeout", String(plays.length));
    const first = new Date(Math.min(...plays.map((p) => p.ts))), last = new Date(Math.max(...plays.map((p) => p.ts)));
    H("imp").textContent = `Imported ${plays.length.toLocaleString()} plays (${first.toLocaleDateString()} – ${last.toLocaleDateString()}).`;
    refreshStats();
  }
  dlg.addEventListener("click", (e) => {
    const k = e.target.closest("[data-h]")?.dataset.h;
    if (k === "pick") file.click();
    else if (k === "close" || e.target === dlg) dlg.classList.remove("show");
    else if (k === "save") {
      const user = H("user").value.trim(), key = H("key").value.trim();
      if (user && !/^[a-f0-9]{32}$/i.test(key)) { H("lfm").textContent = "That API key doesn't look right: it's 32 letters and numbers."; return; }
      localStorage.setItem("agl:lastfm", JSON.stringify(user ? { user, key } : null));
      for (const k2 of Object.keys(localStorage)) if (k2.startsWith("agl:lfm:")) localStorage.removeItem(k2);
      H("lfm").textContent = user ? "Saved. Pick Last.fm on the stats page." : "Removed.";
      refreshStats();
    }
  });
  file.addEventListener("change", () => { if (file.files[0]) importTakeout(file.files[0]).catch((err) => { H("imp").textContent = "Couldn't read that file: " + err.message; }); file.value = ""; });
  // a "History" button next to Copy image / Save on the stats page
  const tools = root.querySelector(".st-tools");
  if (tools) {
    const chip = document.createElement("div");
    chip.className = "agl-chip";
    chip.innerHTML = '<button class="agl-b" title="Import your YouTube Music history or connect Last.fm">History…</button>';
    chip.firstChild.onclick = () => { showImp(); dlg.classList.add("show"); };
    tools.prepend(chip);
  }

  /* ================= mini mode ================= */
  const MINI_IC = '<svg viewBox="0 0 16 16"><path d="M1.5 3A1.5 1.5 0 0 1 3 1.5h10A1.5 1.5 0 0 1 14.5 3v3.2h-1.4V3a.1.1 0 0 0-.1-.1H3a.1.1 0 0 0-.1.1v10c0 .06.04.1.1.1h3.6v1.4H3A1.5 1.5 0 0 1 1.5 13V3zm7.6 6.2c0-.66.54-1.2 1.2-1.2h3.5c.66 0 1.2.54 1.2 1.2v3.6c0 .66-.54 1.2-1.2 1.2h-3.5c-.66 0-1.2-.54-1.2-1.2V9.2z"/></svg>';
  const win = root.querySelector(".agl-win");
  if (win) {
    const b = document.createElement("button");
    b.className = "agl-b agl-ic";
    b.title = "Mini lyrics, always on top (Alt+M)";
    b.innerHTML = MINI_IC;
    b.onclick = () => setMini(true);
    win.prepend(b);
  }
  // the cover moves the window; pointing at the words shows the buttons (Windows gives no hover over a part that moves the window)
  const bar = document.createElement("div");
  bar.id = "mini";
  const pic = (d) => `<svg viewBox="0 0 16 16"><path d="${d}"/></svg>`;
  bar.innerHTML = `<img class="m-art" alt="" title="Drag to move"><div class="m-ctl">
    <button data-m="prev" title="Previous"></button><button data-m="play" title="Play/Pause"></button><button data-m="next" title="Next"></button>
    <button data-m="src" title="Try the next lyrics source"></button>
    <button data-m="full" title="Back to the full window (Alt+M)">${pic("M9 1.5h5.5V7h-1.5V4.06L9.53 7.53 8.47 6.47l3.47-3.47H9V1.5zM1.5 9H3v2.94l3.47-3.47 1.06 1.06L4.06 13H7v1.5H1.5V9z")}</button>
    <button data-m="close" title="Close (Afterglow stays in the tray)">${pic("M3.5 2.4 8 6.9l4.5-4.5 1.1 1.1L9.1 8l4.5 4.5-1.1 1.1L8 9.1l-4.5 4.5-1.1-1.1L6.9 8 2.4 3.5z")}</button></div>`;
  document.body.appendChild(bar);
  const real = (a) => root.querySelector(`[data-a="${a}"]`), M = (k) => bar.querySelector(`[data-m="${k}"]`);
  bar.addEventListener("click", (e) => {
    const k = e.target.closest("[data-m]")?.dataset.m;
    if (k === "full") setMini(false);
    else if (k === "close") window.close();
    else if (k) { real(k)?.click(); setTimeout(paint, 60); }
  });
  function paint() {
    if (!mini) return;
    for (const k of ["prev", "play", "next"]) { const h = real(k)?.innerHTML || ""; if (M(k)._h !== h) M(k).innerHTML = M(k)._h = h; }
    const s = real("src"), name = (s?.textContent || "").replace(/^Lyrics:\s*/, "").replace(/\s*⇄\s*$/, "").split(" · ")[0].trim();
    M("src").hidden = !name || !!s.closest("[hidden]"); if (M("src").textContent !== name) M("src").textContent = name;
    M("src").disabled = !/⇄/.test(s?.textContent || "");
    const art = root.querySelector(".agl-art img")?.getAttribute("src") || "", a = bar.querySelector(".m-art");
    if ((a.getAttribute("src") || "") !== art) art ? a.setAttribute("src", art) : a.removeAttribute("src");
  }
  setInterval(paint, 500);
  let mini = false;
  async function setMini(on) {
    mini = on;
    document.body.classList.toggle("agl-mini", on);
    if (on) root.querySelector('.agl-top [data-page="lyrics"]')?.click();
    paint();
    await A.mini(on);
    // the lyrics follow the active line by position: re-centre after the size change
    setTimeout(() => window.dispatchEvent(new Event("resize")), 60);
  }
  A.onStartMini(() => setMini(true));
  A.onToggleMini((v) => setMini(v));
  A.onPage((p) => { if (p === "stats" && mini) setMini(false); root.querySelector(`.agl-top [data-page="${p}"]`)?.click(); });
  // asking for stats (button or Alt+S) brings the full window back
  root.addEventListener("click", (e) => { if (mini && e.target.closest('[data-page="stats"]')) setMini(false); }, true);
  document.addEventListener("keydown", (e) => { if (mini && e.altKey && (e.key === "s" || e.key === "S")) setMini(false); }, true);
  document.addEventListener("keydown", (e) => {
    if (e.altKey && (e.key === "m" || e.key === "M")) { e.preventDefault(); setMini(!mini); }
  }, true);
})();
