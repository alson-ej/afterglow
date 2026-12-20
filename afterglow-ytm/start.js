// Runs before YouTube Music draws anything: last time's colours, and a Home that waits for Afterglow's layout
// instead of showing the original first. If Afterglow doesn't start, the original comes back.
(() => {
  const D = document.documentElement, css = document.createElement("style");
  let kept = "";
  try { kept = localStorage.getItem("agl:yt:theme") || ""; } catch {}
  css.id = "agl-start";
  css.textContent = (kept.includes("--spice-main") ? kept : "") + "\nhtml.agl-wait ytmusic-browse-response#browse-page{visibility:hidden!important}";
  D.appendChild(css);
  if (location.pathname === "/") D.classList.add("agl-wait");
  setTimeout(() => { D.classList.remove("agl-wait"); css.remove(); }, 6000);
})();
