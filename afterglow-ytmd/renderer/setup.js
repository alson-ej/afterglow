// Afterglow for ytmdesktop: the connection guide, shown until ytmdesktop is connected
// (and any time from the "?" button), plus the one-time step for album colours inside ytmdesktop.
(() => {
  const A = window.agl;
  const box = document.getElementById("setup");
  const card = box.querySelector(".card");
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let status = { state: "starting" }, pinned = false, freshSeen = false;

  const theme = (file) => `
    <hr><h3>Album colours inside ytmdesktop (once)</h3>
    <p>In ytmdesktop: <b>Settings → Appearance → Custom CSS</b>, switch it on and choose this file. Afterglow rewrites it for every song.</p>
    <div class="path">${esc(file || "")}</div>
    <div class="row"><button data-x="copy">Copy file path</button><button data-x="reveal">Show the file</button></div>`;

  const steps = {
    starting: () => `<h2>Connecting…</h2><p>Looking for YouTube Music Desktop on this computer.</p>`,
    "no-server": () => `<h2>Connect to YouTube Music Desktop</h2>
      <ol>
        <li>Open <b>YouTube Music Desktop</b> (ytmdesktop).</li>
        <li>Open its <b>Settings → Integrations</b> and switch on <b>Companion server</b>.</li>
      </ol>
      <div class="wait"><i></i>Waiting for ytmdesktop</div>`,
    "auth-disabled": () => `<h2>Allow Afterglow to connect</h2>
      <ol>
        <li>In ytmdesktop, open <b>Settings → Integrations</b>.</li>
        <li>Switch on <b>Enable companion authorization</b>. (It switches itself off after a few minutes, which is normal.)</li>
        <li>ytmdesktop will then ask whether to allow Afterglow: click <b>Allow</b>.</li>
      </ol>
      <div class="wait"><i></i>Waiting for permission</div>`,
    approve: (s) => `<h2>Approve Afterglow in ytmdesktop</h2>
      <p>ytmdesktop is showing a request from Afterglow. Check that its code matches this one, then click <b>Allow</b>.</p>
      <div class="code">${esc(s.code)}</div>
      <div class="wait"><i></i>Waiting for you to click Allow</div>`,
    denied: () => `<h2>Afterglow wasn't allowed</h2>
      <p>To try again, switch on <b>Enable companion authorization</b> in ytmdesktop's <b>Settings → Integrations</b>, then click Allow when it asks.</p>
      <div class="wait"><i></i>Trying again shortly</div>`,
    connected: (s) => `<h2>Connected to ytmdesktop</h2>
      ${s.fresh ? `<p class="warn"><b>One more click:</b> in ytmdesktop's <b>Settings → Integrations</b>, switch <b>Enable companion authorization</b> back <b>off</b> now. Afterglow stays connected, and ytmdesktop 2.1.0 has a bug that crashes it if that switch is left on for 5 minutes.</p>` : ""}
      <p>Play anything in ytmdesktop and its lyrics appear here. <b>Alt+L</b> lyrics, <b>Alt+S</b> stats, <b>Alt+[</b> / <b>Alt+]</b> nudge timing, <b>F11</b> full screen.</p>
      <div class="row"><button class="primary" data-x="close">Done</button></div>`,
  };

  function render() {
    const s = status || {};
    const html = (steps[s.state] || steps.starting)(s) + theme(s.cssFile) + (s.state === "connected" ? "" : `<div class="row" style="margin-top:14px"><button data-x="retry">Try again now</button>${pinned ? '<button data-x="close">Close</button>' : ""}</div>`);
    card.innerHTML = html;
    const firstRun = !A.selftest && !localStorage.getItem("agl:setup-done");
    box.classList.toggle("show", pinned || s.state !== "connected" || firstRun || (s.fresh && !freshSeen));
  }
  card.addEventListener("click", async (e) => {
    const x = e.target.closest("[data-x]")?.dataset.x;
    if (x === "copy") { await A.copy(status.cssFile || ""); e.target.textContent = "Copied"; }
    else if (x === "reveal") A.revealCss();
    else if (x === "retry") A.retry();
    else if (x === "close") { pinned = false; if (status.fresh) freshSeen = true; try { localStorage.setItem("agl:setup-done", "1"); } catch {} render(); }
  });
  document.getElementById("help-btn").addEventListener("click", () => { pinned = !pinned; render(); });
  A.onStatus((s) => { status = s; render(); });
  A.status().then((s) => { if (s) { status = s; render(); } });
  render();

  // F11: full screen (the window, not just the page)
  document.addEventListener("keydown", (e) => {
    if (e.key === "F11") { e.preventDefault(); (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); }
  });
  window.Afterglow?.open("lyrics");
})();
