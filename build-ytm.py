# Builds afterglow-ytm/content.js from the Spicetify extension (afterglow-lyrics.js),
# so both versions share the lyrics, colour and stats code. Run again after changing the Spotify version.
import re, pathlib, sys

here = pathlib.Path(__file__).parent
s = (here / "afterglow-lyrics.js").read_text(encoding="utf-8")


def rep(a, b, count=1):
    global s
    n = s.count(a)
    if n != count:
        sys.exit(f"build-ytm: expected {count} of {a[:70]!r}, found {n}")
    s = s.replace(a, b)


def cut(start, end, new):
    """Replace everything from the line containing `start` up to (not including) `end`."""
    global s
    i, j = s.find(start), s.find(end)
    if i < 0 or j < 0 or j < i:
        sys.exit(f"build-ytm: section {start[:50]!r} .. {end[:50]!r} not found")
    i = s.rfind("\n", 0, i) + 1
    j = s.rfind("\n", 0, j) + 1
    s = s[:i] + new + s[j:]


# 1. header: use the YouTube Music adapter instead of Spicetify
cut("// Afterglow ", "  /* ================= styles", """// Afterglow 1.2.1 for YouTube Music: synced lyrics, listening stats and album-art colours.
// Built from the Spotify (Spicetify) version by build-ytm.py: change that file, then rebuild.
// Lyrics: the speech-bubble buttons or Alt+L. Stats: the chart button in the top bar, or Alt+S. Esc closes.
(function Afterglow() {
  const S = window.__aglYTM;
  if (!S || !document.body) { setTimeout(Afterglow, 30); return; }
  if (window.__afterglow) return;
  window.__afterglow = "1.2.1";

""")

# 2. song details come from the adapter
cut("  function info() {", "  /* ================= markup", """  const info = () => S.Player.info();

""")

# the palette itself is the Spotify version's
PALETTE = s[s.index("  const contrast = (a, b)"):s.index("  // Spotify paints page headers")]

# 3. colours for YouTube Music (always dark) instead of Spotify's theme variables
cut("  // Light or dark: the user's choice", "  function applyDesign(dz) {", """  let light = false, modeBtn = null, modeItem = null;
  function setMode() {}
__PALETTE__  // The same colours as in Spotify's dark mode (--spice-*), and YouTube Music's own variables set from them.
  function applyTint() {
    const kept = !lastDesign && ls.get("agl:yt:theme"); // before the first song, the colours of the last one
    if (kept && kept.includes("--spice-main")) { themeStyle.textContent = kept; document.head.appendChild(themeStyle); return; }
    const v = palette(lastDesign || designFrom(null), false), x = (k) => Col.hex(v[k]), acc = x("button");
    themeStyle.textContent = `html:root{${spotifyVars(v)}--agl-acc:${acc};--ytmusic-general-background-a:${x("main")};--ytmusic-general-background-c:${x("main")};--ytmusic-brand-background-solid:${x("main-elevated")};--ytmusic-player-bar-background:${x("sidebar")};--yt-spec-base-background:${x("main")};--yt-spec-raised-background:${x("main-elevated")};--yt-spec-menu-background:${x("highlight-elevated")};--yt-spec-brand-background-solid:${x("main")};--paper-slider-active-color:${acc};--paper-slider-knob-color:${acc}}
ytmusic-player-page{background:transparent !important}
.ytMusicMiniPlayerProgressBar{--yt-sys-color-baseline--static-brand-red:${acc} !important;--yt-sys-color-baseline--static-magenta:${acc} !important}
.ytMusicMiniPlayerProgressBar::-webkit-slider-thumb{background-color:${acc} !important}
#progress-bar.ytmusic-player-bar,#progress-bar{--paper-slider-active-color:${acc};--paper-slider-knob-color:${acc}}
html,body,ytmusic-app-layout,#nav-bar-background,#player-bar-background,ytmusic-player-bar,#guide-wrapper,#mini-guide-background,ytmusic-miniplayer{transition:background-color .8s ease}
#agl-frame{transition:box-shadow .8s ease}`;
    if (!themeStyle.isConnected) document.head.appendChild(themeStyle);
    if (lastDesign) ls.set("agl:yt:theme", themeStyle.textContent);
  }
  applyTint(); // the page needs its colours before the first song too
""".replace("__PALETTE__", PALETTE))

# 3b. YouTube Music is always dark: no light/dark button
rep('''      modeBtn = new S.Topbar.Button(light ? "Dark mode" : "Light mode", light ? ic.moon : ic.sun, () => setMode(!light));
''', "")

# 4. no Spotify window buttons on YouTube Music
cut("  /* ================= Spotify's own window buttons", "  /* ================= lyrics sources", """  function nativeButtons() {}

""")

# 4b. YouTube Music has its own home page: the extension puts a card on it and lays out its shelves
import json
def home_css(home, fonts='"Microsoft YaHei UI"'):
    c = re.sub(r"/\*.*?\*/\s*", "", (here / "ytm-home.css").read_text(encoding="utf-8"), flags=re.S)
    return json.dumps(c.replace('"Microsoft YaHei UI"', fonts).replace("$HOME", home).replace("$B", "ytmusic-browse-response"), ensure_ascii=False)
cut("  /* ================= Afterglow Home", "  /* ================= entrances",
    (here / "ytm-library.js").read_text(encoding="utf-8") + (here / "ytm-player.js").read_text(encoding="utf-8") + (here / "ytm-home.js").read_text(encoding="utf-8").replace("__HOME_CSS__", home_css("html.agl-home ytmusic-browse-response#browse-page", '"Noto Sans HK","Pretendard Variable","Yu Gothic UI","Microsoft YaHei UI"')))

# 4c. the browser extension draws its mini lyrics in the browser's video window, which has no address bar
cut("  /* ================= desktop lyrics =", "  /* ================= lyric video =", (here / "ytm-mini.js").read_text(encoding="utf-8"))

# 5. the Chinese converter is bundled with the extension
cut("  const loadCC = () => ccP", "  let toS = null, toHK = null;", """  const loadCC = () => ccP || (ccP = S.loadOpenCC());
""")

# 5b. a title in its own language, when YouTube Music shows it next to the English one
rep("  function shortTitle(t) {\n", "  function shortTitle(t) {\n    const own = S.ownTitle?.(t);\n    if (own) return own;\n")

# 6. count YouTube Music plays
rep('if (t && t.uri.startsWith("spotify:track:")) listening', "if (t && t.uri) listening")

# 7. stats: no account API on YouTube Music, so play counts from this computer
rep('from: ls.get("agl:st:from") || "spotify",', 'from: "device",')
rep('"Try reopening Spotify."', '"Try reloading YouTube Music."')
rep(".agl-seg{display:inline-flex;", ".agl-seg[hidden]{display:none !important}\n.agl-seg{display:inline-flex;")
rep('<div class="agl-seg" data-g="from">', '<div class="agl-seg" data-g="from" hidden>')
rep('"x-user-agent": "afterglow-lyrics (spicetify extension)"', '"x-user-agent": "afterglow-lyrics (youtube music extension)"')

# 8. YouTube Music has its own keyboard shortcuts on plain keys; ours all use Alt, so nothing clashes.

out = here / "afterglow-ytm/content.js"
out.write_text(s, encoding="utf-8")
print("built", out, len(s.splitlines()), "lines")
