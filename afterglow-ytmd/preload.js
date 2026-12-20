// The only doors between the Afterglow window and the rest of the computer.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("agl", {
  selftest: !!process.env.AGL_SELFTEST,
  onState: (cb) => ipcRenderer.on("agl:state", (_e, s) => cb(s)),
  onStatus: (cb) => ipcRenderer.on("agl:status", (_e, s) => cb(s)),
  status: () => ipcRenderer.invoke("agl:status"),
  command: (c, d) => ipcRenderer.invoke("agl:command", c, d),
  fetch: (req) => ipcRenderer.invoke("agl:fetch", req),
  ytmLyrics: (id) => ipcRenderer.invoke("agl:ytm-lyrics", id),
  ytmNames: (id) => ipcRenderer.invoke("agl:ytm-names", id),
  ytmSong: (title, artist) => ipcRenderer.invoke("agl:ytm-song", title, artist),
  ytmCredits: (id, lang) => ipcRenderer.invoke("agl:ytm-credits", id, lang),
  ytmPlays: (id) => ipcRenderer.invoke("agl:ytm-plays", id),
  ytmArt: (id) => ipcRenderer.invoke("agl:ytm-art", id),
  mini: (on) => ipcRenderer.invoke("agl:mini", on),
  onPage: (cb) => ipcRenderer.on("agl:page", (_e, p) => cb(p)),
  onToggleMini: (cb) => ipcRenderer.on("agl:toggle-mini", (_e, v) => cb(v)),
  onStartMini: (cb) => ipcRenderer.on("agl:start-mini", () => cb()),
  writeCss: (text) => ipcRenderer.invoke("agl:write-css", text),
  saveReport: (name, text) => ipcRenderer.invoke("agl:save-report", name, text),
  copy: (text) => ipcRenderer.invoke("agl:copy", text),
  revealCss: () => ipcRenderer.invoke("agl:reveal-css"),
  retry: () => ipcRenderer.invoke("agl:retry"),
  titlebar: (color) => ipcRenderer.invoke("agl:titlebar", color),
});
