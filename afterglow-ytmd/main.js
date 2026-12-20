// Afterglow for YouTube Music Desktop (ytmdesktop): the app's main process.
// - Talks to ytmdesktop's Companion Server (http://127.0.0.1:9863) for what's playing and for play/pause/seek.
// - Fetches lyrics for the window (lyrics services don't accept requests from web pages).
// - Writes the album-coloured theme to a CSS file that ytmdesktop's "Custom CSS" setting watches.
const { app, BrowserWindow, ipcMain, shell, clipboard, globalShortcut, Tray, Menu } = require("electron");
const path = require("path");
const fs = require("fs");
const { io } = require("socket.io-client");
const ytm = require("./ytm");

if (process.env.AGL_DATA) { app.setPath("userData", process.env.AGL_DATA); app.setPath("downloads", process.env.AGL_DATA); } // tests only
// The newer Skia Graphite renderer crashes the GPU process on some Windows graphics drivers:
// use the long-proven renderer instead (same look, no crashes).
app.commandLine.appendSwitch("disable-features", "SkiaGraphite");
const HOST = process.env.AGL_YTMD || "http://127.0.0.1:9863"; // tests can point elsewhere
const API = HOST + "/api/v1";
const APP_INFO = { appId: "afterglow", appName: "Afterglow", appVersion: app.getVersion() };
const dataDir = app.getPath("userData");
const cfgFile = path.join(dataDir, "settings.json");
const cssFile = path.join(dataDir, "ytmdesktop-theme.css");
const ALLOWED = /^https:\/\/([a-z0-9-]+\.)*(lrclib\.net|musixmatch\.com|kugou\.com|y\.qq\.com|deezer\.com|googleusercontent\.com|ytimg\.com|ggpht\.com|audioscrobbler\.com|translate\.googleapis\.com|githubusercontent\.com)\//i;

let win = null;
/* ---------------- what went wrong outside the window (kept on this computer, part of "Save problem report") ---------------- */
const logFile = path.join(dataDir, "problems.json");
let problems = [];
try { problems = JSON.parse(fs.readFileSync(logFile, "utf8")); } catch {}
const problem = (where, e) => {
  const msg = String(e?.stack || e?.message || e).replace(/([A-Za-z]:[\\/]+Users[\\/]+)[^\\/\s:]+/g, "$1…").slice(0, 500);
  if (problems.at(-1)?.msg === msg && problems.at(-1)?.where === where) return;
  problems = [...problems, { at: new Date().toISOString(), where, msg }].slice(-60);
  try { fs.mkdirSync(dataDir, { recursive: true }); fs.writeFileSync(logFile, JSON.stringify(problems)); } catch {}
};
process.on("uncaughtException", (e) => problem("app", e));
process.on("unhandledRejection", (e) => problem("app promise", e));
app.on("child-process-gone", (_e, d) => problem("helper process " + d.type, d.reason + " " + d.exitCode));
const ownPart = () => ["", `== app (${problems.length}), ytmdesktop: ${status.state} ${status.detail || ""}, Electron ${process.versions.electron}, ${process.platform} ${require("os").release()}`, ...problems.map((x) => JSON.stringify(x)), ""].join("\n");
const writeReport = (name, text) => {
  const f = path.join(app.getPath("downloads"), String(name).replace(/[^\w.-]/g, "") || "afterglow-report.txt");
  fs.writeFileSync(f, text + ownPart());
  if (!process.env.AGL_DATA) shell.showItemInFolder(f);
  return true;
};
let cfg = {};
try { cfg = JSON.parse(fs.readFileSync(cfgFile, "utf8")); } catch {}
const saveCfg = () => { try { fs.mkdirSync(dataDir, { recursive: true }); fs.writeFileSync(cfgFile, JSON.stringify(cfg, null, 2)); } catch {} };
if (!fs.existsSync(cssFile)) { try { fs.mkdirSync(dataDir, { recursive: true }); fs.writeFileSync(cssFile, "/* Afterglow writes album colours here. */\n"); } catch {} }

/* ---------------- ytmdesktop connection ---------------- */
let status = { state: "starting", detail: "" };
let socket = null, lastState = null, authBusy = false, retryT = 0;
const send = (ch, v) => { if (win && !win.isDestroyed()) win.webContents.send(ch, v); };
let approvedAt = 0;
const setStatus = (state, detail = "", code = "") => {
  // fresh: just approved, so remind to switch "Enable companion authorization" off (ytmdesktop 2.1.0 crashes if it stays on 5 minutes)
  status = { state, detail, code, cssFile, fresh: Date.now() - approvedAt < 10 * 60e3 };
  send("agl:status", status);
};

async function api(p, opts = {}) {
  const r = await fetch(API + p, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(cfg.token ? { Authorization: cfg.token } : {}), ...(opts.headers || {}) },
    signal: opts.signal || AbortSignal.timeout(opts.wait || 4000),
  });
  let body = null;
  try { body = await r.json(); } catch {}
  return { status: r.status, body };
}

async function connect() {
  clearTimeout(retryT);
  if (socket) { socket.removeAllListeners(); socket.disconnect(); socket = null; }
  // 1. is ytmdesktop running with its Companion Server on?
  let probe;
  try { probe = await api("/state"); }
  catch { setStatus("no-server"); retryT = setTimeout(connect, 3000); return; }
  // 2. do we have permission?
  if (probe.status === 401 || probe.status === 403 || !cfg.token) {
    cfg.token = null; saveCfg();
    return authorize();
  }
  if (probe.status !== 200) { setStatus("no-server", "HTTP " + probe.status); retryT = setTimeout(connect, 3000); return; }
  lastState = probe.body;
  send("agl:state", lastState);
  // 3. live updates
  socket = io(HOST + "/api/v1/realtime", { transports: ["websocket"], auth: { token: cfg.token }, reconnection: true, reconnectionDelay: 1000 });
  socket.on("connect", () => setStatus("connected"));
  socket.on("state-update", (s) => { lastState = s; send("agl:state", s); });
  socket.on("connect_error", async (e) => {
    if (/unauthor|token/i.test(String(e?.message))) { cfg.token = null; saveCfg(); socket.disconnect(); authorize(); }
    else setStatus("no-server", String(e?.message || ""));
  });
  socket.on("disconnect", () => setStatus("no-server"));
}

async function authorize() {
  if (authBusy) return;
  authBusy = true;
  try {
    const rc = await api("/auth/requestcode", { method: "POST", body: JSON.stringify(APP_INFO) });
    if (rc.status !== 200 || !rc.body?.code) {
      // ytmdesktop only accepts new apps while "Enable companion authorization" is switched on
      setStatus("auth-disabled", rc.body?.message || "");
      authBusy = false;
      retryT = setTimeout(connect, 4000);
      return;
    }
    setStatus("approve", "", rc.body.code);
    const tk = await api("/auth/request", { method: "POST", body: JSON.stringify({ appId: APP_INFO.appId, code: rc.body.code }), wait: 5 * 60 * 1000 });
    authBusy = false;
    if (tk.status === 200 && tk.body?.token) { cfg.token = tk.body.token; saveCfg(); approvedAt = Date.now(); return connect(); }
    setStatus("denied", tk.body?.message || "");
    retryT = setTimeout(connect, 6000);
  } catch (e) {
    authBusy = false;
    setStatus("no-server", String(e?.message || ""));
    retryT = setTimeout(connect, 3000);
  }
}

async function command(cmd, data) {
  if (!cfg.token) return false;
  try { const r = await api("/command", { method: "POST", body: JSON.stringify(data === undefined ? { command: cmd } : { command: cmd, data }) }); return r.status === 204 || r.status === 200; }
  catch { return false; }
}

/* ---------------- window ---------------- */
function createWindow() {
  const b = cfg.bounds || {};
  win = new BrowserWindow({
    width: b.width || 1180, height: b.height || 760, x: b.x, y: b.y,
    minWidth: 640, minHeight: 440,
    backgroundColor: "#141018",
    title: "Afterglow",
    icon: path.join(__dirname, "icons", "icon.png"),
    titleBarStyle: "hidden",
    titleBarOverlay: { color: "#00000000", symbolColor: "#ffffff", height: 44 },
    show: false,
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, sandbox: false, backgroundThrottling: true },
  });
  if (cfg.maximized && !cfg.mini) win.maximize();
  const startMini = cfg.mini; cfg.mini = false;
  if (startMini) win.webContents.once("did-finish-load", () => send("agl:start-mini", true));
  win.loadFile(path.join(__dirname, "renderer", "index.html"));
  win.once("ready-to-show", () => { if (!process.env.AGL_SELFTEST) win.show(); });
  const remember = () => {
    if (win.isMinimized()) return;
    if (cfg.mini) cfg.miniBox = win.getBounds();
    else { if (!win.isMaximized()) cfg.bounds = win.getBounds(); cfg.maximized = win.isMaximized(); }
    saveCfg();
  };
  win.webContents.on("render-process-gone", (_e, d) => { problem("window", d.reason + " " + d.exitCode); if (d.reason !== "clean-exit" && !quitting) setTimeout(() => { if (!win.isDestroyed()) win.reload(); }, 800); });
  win.webContents.on("unresponsive", () => problem("window", "not responding"));
  win.on("resize", remember);
  win.on("move", remember);
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: "deny" }; });
  win.webContents.on("did-finish-load", () => { send("agl:status", status); if (lastState) send("agl:state", lastState); });
  // Test reporting (only when AGL_DEBUG_DIR is set): a screenshot and what the window shows, every few seconds
  if (process.env.AGL_DEBUG_DIR) {
    const dir = process.env.AGL_DEBUG_DIR;
    fs.mkdirSync(dir, { recursive: true });
    setInterval(async () => {
      try {
        const info = await win.webContents.executeJavaScript(`JSON.stringify({t:new Date().toISOString(),title:document.querySelector('.agl-title')?.textContent,artist:document.querySelector('.agl-artist')?.textContent,src:document.querySelector('.agl-src')?.textContent,align:!document.querySelector('.agl-alignw')?.hidden,active:document.querySelector('.agl-line.active')?.textContent,lines:document.querySelectorAll('.agl-line').length,clock:document.querySelector('.agl-t0')?.textContent,art:document.querySelector('.agl-art img')?.src,setup:document.querySelector('#setup.show h2')?.textContent||null})`);
        fs.writeFileSync(path.join(dir, "status.json"), JSON.stringify({ status, page: JSON.parse(info), video: lastState?.video ? { id: lastState.video.id, title: lastState.video.title, author: lastState.video.author, type: lastState.video.videoType, dur: lastState.video.durationSeconds } : null, progress: lastState?.player?.videoProgress, trackState: lastState?.player?.trackState }, null, 1));
        const img = await win.webContents.capturePage();
        fs.writeFileSync(path.join(dir, "window.png"), img.toPNG());
      } catch (e) { fs.writeFileSync(path.join(dir, "error.txt"), String(e?.stack || e)); }
    }, 4000);
  }
  if (process.env.AGL_SELFTEST) {
    win.webContents.on("console-message", (e) => console.log("[page]", e.message || ""));
    if (process.env.AGL_SELFTEST_SCRIPT) setTimeout(() => win.webContents.executeJavaScript(fs.readFileSync(process.env.AGL_SELFTEST_SCRIPT, "utf8")).then((r) => console.log("[audit]", r)).catch((e) => console.log("[audit-error]", e.message)), Number(process.env.AGL_SELFTEST_SCRIPT_AT) || 6000);
    setTimeout(() => win.webContents.executeJavaScript(`JSON.stringify({src:document.querySelector('.agl-src')?.textContent, align:!document.querySelector('.agl-alignw')?.hidden, alignText:document.querySelector('.agl-align')?.textContent, active:document.querySelector('.agl-line.active')?.textContent, lines:document.querySelectorAll('.agl-line').length, title:document.querySelector('.agl-title')?.textContent})`).then((r) => console.log("[check]", r)).catch(() => {}), (Number(process.env.AGL_SELFTEST_MS) || 7000) - 500);
    setTimeout(async () => {
      try { const img = await win.webContents.capturePage(); fs.writeFileSync(process.env.AGL_SELFTEST, img.toPNG()); } catch (e) { console.error(e); }
      app.quit();
    }, Number(process.env.AGL_SELFTEST_MS) || 7000);
  }
}

ipcMain.handle("agl:fetch", async (_e, req) => {
  if (!ALLOWED.test(req?.url || "")) return { error: "not allowed" };
  try {
    const r = await fetch(req.url, { method: req.method || "GET", headers: req.headers || {}, body: req.body, signal: AbortSignal.timeout(10000) });
    return { status: r.status, text: await r.text() };
  } catch (e) { return { error: String(e?.message || e) }; }
});
ipcMain.handle("agl:command", (_e, c, d) => command(c, d));
ipcMain.handle("agl:status", () => status);
ipcMain.handle("agl:ytm-lyrics", (_e, id) => ytm.lyrics(id).catch(() => ({ timed: null, plain: null })));
ipcMain.handle("agl:ytm-names", (_e, id) => ytm.names(id).catch(() => ({ names: [] })));
ipcMain.handle("agl:ytm-song", (_e, title, artist) => ytm.songVersion(title, artist).catch(() => null));
ipcMain.handle("agl:ytm-credits", (_e, id, lang) => ytm.credits(id, lang).catch(() => null));
ipcMain.handle("agl:ytm-plays", (_e, id) => ytm.plays(id).catch(() => 0));
ipcMain.handle("agl:ytm-art", (_e, id) => ytm.art(id).catch(() => ""));
// Mini mode: a small always-on-top strip with the current line, for gaming, work or a second screen
let fullBounds = null;
ipcMain.handle("agl:mini", (_e, on) => {
  if (!win) return false;
  if (on) {
    if (!cfg.mini) fullBounds = win.isMaximized() ? null : win.getBounds();
    if (win.isMaximized()) win.unmaximize();
    if (win.isFullScreen()) win.setFullScreen(false);
    win.setMinimumSize(300, 72);
    const m = cfg.miniBox || { width: 420, height: 88 };
    win.setBounds({ ...win.getBounds(), ...m });
    win.setAlwaysOnTop(true, "floating");
    try { win.setTitleBarOverlay({ color: "#00000000", symbolColor: "#00000000", height: 1 }); } catch {}
  } else {
    cfg.miniBox = win.getBounds();
    win.setAlwaysOnTop(false);
    win.setMinimumSize(640, 440);
    win.setBounds(fullBounds || cfg.bounds || { width: 1180, height: 760 });
    try { win.setTitleBarOverlay({ color: "#00000000", symbolColor: "#ffffff", height: 44 }); } catch {}
  }
  cfg.mini = !!on;
  saveCfg();
  return true;
});
ipcMain.handle("agl:mini-state", () => !!cfg.mini);
ipcMain.handle("agl:write-css", (_e, text) => { try { fs.writeFileSync(cssFile, String(text)); return true; } catch { return false; } });
ipcMain.handle("agl:save-report", (_e, name, text) => { try { return writeReport(name, String(text)); } catch (e) { problem("report", e); return false; } });
ipcMain.handle("agl:copy", (_e, text) => { clipboard.writeText(String(text)); return true; });
ipcMain.handle("agl:reveal-css", () => { shell.showItemInFolder(cssFile); return true; });
ipcMain.handle("agl:retry", () => { connect(); return true; });
ipcMain.handle("agl:titlebar", (_e, color) => { try { win.setTitleBarOverlay({ color: "#00000000", symbolColor: color || "#ffffff", height: 44 }); } catch {} return true; });

/* ---------------- opening Afterglow from anywhere (ytmdesktop can't host our button) ---------------- */
let tray = null, quitting = false;
function showPage(page) {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
  if (page) send("agl:page", page);
}
function togglePage(page) {
  if (win && win.isVisible() && win.isFocused() && !win.isMinimized()) win.hide();
  else showPage(page);
}
function setupAccess() {
  const keys = [["CommandOrControl+Shift+L", () => togglePage("lyrics")], ["CommandOrControl+Shift+S", () => togglePage("stats")]];
  cfg.hotkeys = keys.filter(([k, f]) => { try { return globalShortcut.register(k, f); } catch { return false; } }).map(([k]) => k);
  try {
    tray = new Tray(path.join(__dirname, "icons", "icon.ico"));
    tray.setToolTip("Afterglow: Ctrl+Shift+L lyrics, Ctrl+Shift+S stats");
    tray.on("click", () => togglePage("lyrics"));
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: "Lyrics", accelerator: "CommandOrControl+Shift+L", click: () => showPage("lyrics") },
      { label: "Stats", accelerator: "CommandOrControl+Shift+S", click: () => showPage("stats") },
      { label: "Mini lyrics", click: () => { showPage(); send("agl:toggle-mini", true); } },
      { label: "Save problem report", click: async () => {
        // works even when the window itself is broken
        const text = await Promise.race([win.webContents.executeJavaScript("window.Afterglow?.report() || ''").catch(() => ""), new Promise((r) => setTimeout(r, 3000, ""))]);
        try { writeReport(`afterglow-report-${new Date().toISOString().slice(0, 10)}.txt`, text || "Afterglow problem report (the window didn't answer)\n"); } catch (e) { problem("report", e); }
      } },
      { type: "separator" },
      { label: "Quit Afterglow", click: () => { quitting = true; app.quit(); } },
    ]));
  } catch {}
  // closing the window keeps Afterglow in the tray, so the shortcuts keep working
  win.on("close", (e) => {
    if (quitting || process.env.AGL_SELFTEST) return;
    e.preventDefault();
    win.hide();
    if (!cfg.trayTipShown && tray) {
      cfg.trayTipShown = true; saveCfg();
      try { tray.displayBalloon({ title: "Afterglow is still here", content: "Press Ctrl+Shift+L for lyrics any time, or click the tray icon. Right-click it to quit." }); } catch {}
    }
  });
}
// "Now playing" on ytmdesktop's home page is only true while Afterglow runs
function dropNowPlaying() {
  try { const s = fs.readFileSync(cssFile, "utf8"), n = s.replace(/\/\* now playing \*\/[\s\S]*?\/\* end \*\/\n?/g, ""); if (n !== s) fs.writeFileSync(cssFile, n); } catch {}
}
app.on("before-quit", () => { quitting = true; dropNowPlaying(); });
app.on("will-quit", () => globalShortcut.unregisterAll());

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => showPage("lyrics"));
  app.whenReady().then(() => { createWindow(); setupAccess(); connect(); });
  app.on("window-all-closed", () => app.quit());
}
