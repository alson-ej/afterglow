# Builds afterglow-ytm/content.js from the Spicetify extension (afterglow-lyrics.js),
# so both versions share the lyrics, colour and stats code. Run again after changing the Spotify version.
import re, pathlib, sys

here = pathlib.Path(__file__).parent
# "ext": the Chrome/Edge extension. "app": the Afterglow window for YouTube Music Desktop (ytmdesktop).
TARGET = sys.argv[1] if len(sys.argv) > 1 else "ext"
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
cut("// Afterglow ", "  /* ================= styles", """// Afterglow 1.1.1 for YouTube Music: synced lyrics, listening stats and album-art colours.
// Built from the Spotify (Spicetify) version by build-ytm.py: change that file, then rebuild.
// Lyrics: the speech-bubble buttons or Alt+L. Stats: the chart button in the top bar, or Alt+S. Esc closes.
(function Afterglow() {
  const S = window.__aglYTM;
  if (!S || !document.body) { setTimeout(Afterglow, 300); return; }
  if (window.__afterglow) return;
  window.__afterglow = "1.1.1";

""")

# 2. song details come from the adapter
cut("  function info() {", "  /* ================= markup", """  const info = () => S.Player.info();

""")

# 3. colours for YouTube Music (always dark) instead of Spotify's theme variables
if TARGET == "app":
    cut("  // Light or dark: the user's choice", "  function applyDesign(dz) {", """  let light = false, modeBtn = null, modeItem = null;
  function setMode() {}
  // ytmdesktop runs YouTube Music in its own window: send it the album colours as a CSS file.
  function applyTint() {
    if (!tintOn || !lastDesign) return;
    const d = lastDesign, h = d.dom.h, c = Math.min(d.dom.c, 0.12);
    const t = (L, k) => Col.hex(Col.lch(L, c * k, h));
    const acc = Col.hex(Col.lch(0.78, Math.max(0.1, Math.min(d.acc.c * 1.1, 0.17)), d.acc.h));
    S.writeTheme({ page: t(0.17, 0.5), bar: t(0.215, 0.5), raised: t(0.24, 0.5), acc, img: designFor, home: __HOME_CSS__ });
  }
""")
else:
  cut("  // Light or dark: the user's choice", "  function applyDesign(dz) {", """  let light = false, modeBtn = null, modeItem = null;
  function setMode() {}
  // YouTube Music draws its pages, side bar, top bar and player bar from a few colour variables:
  // give them deep tints of the album colour, keeping text white and readable.
  function applyTint() {
    if (!tintOn || !lastDesign) { themeStyle.remove(); return; }
    const d = lastDesign, h = d.dom.h, c = Math.min(d.dom.c, 0.12);
    const t = (L, k) => Col.hex(Col.lch(L, c * k, h));
    const acc = Col.lch(0.78, Math.max(0.1, Math.min(d.acc.c * 1.1, 0.17)), d.acc.h);
    const page = t(0.17, 0.5), bar = t(0.215, 0.5), raised = t(0.24, 0.5), top = t(0.27, 0.55);
    themeStyle.textContent = `html:root{--ytmusic-general-background-a:${page};--ytmusic-general-background-c:${page};--ytmusic-brand-background-solid:${raised};--ytmusic-player-bar-background:${bar};--yt-spec-base-background:${page};--yt-spec-raised-background:${raised};--yt-spec-menu-background:${raised};--yt-spec-brand-background-solid:${page};--paper-slider-active-color:${Col.hex(acc)};--paper-slider-knob-color:${Col.hex(acc)};--agl-acc:${Col.hex(acc)}}
body{background:linear-gradient(${top},${page}) 0 0/100% 520px no-repeat ${page} !important}
ytmusic-player-page{background:transparent !important}
.ytMusicMiniPlayerProgressBar{--yt-sys-color-baseline--static-brand-red:${Col.hex(acc)} !important;--yt-sys-color-baseline--static-magenta:${Col.hex(acc)} !important}
.ytMusicMiniPlayerProgressBar::-webkit-slider-thumb{background-color:${Col.hex(acc)} !important}
#progress-bar.ytmusic-player-bar,#progress-bar{--paper-slider-active-color:${Col.hex(acc)};--paper-slider-knob-color:${Col.hex(acc)}}
html,body,ytmusic-app-layout,#nav-bar-background,#guide-wrapper,#mini-guide-background,ytmusic-miniplayer{transition:background-color .8s ease}`;
    if (!themeStyle.isConnected) document.head.appendChild(themeStyle);
    ls.set("agl:yt:theme", themeStyle.textContent);
  }
""")

# 3b. YouTube Music is always dark: no light/dark button
rep('''      modeBtn = new S.Topbar.Button(light ? "Dark mode" : "Light mode", light ? ic.moon : ic.sun, () => setMode(!light));
''', "")

# 4. no Spotify window buttons on YouTube Music
cut("  /* ================= Spotify's own window buttons", "  /* ================= lyrics sources", """  function nativeButtons() {}

""")

# 4b. YouTube Music has its own home page: the extension puts a card on it, and both versions lay out its shelves
import json
def home_css(home):
    c = re.sub(r"/\*.*?\*/\s*", "", (here / "ytm-home.css").read_text(encoding="utf-8"), flags=re.S)
    return json.dumps(c.replace("$HOME", home).replace("$B", "ytmusic-browse-response"), ensure_ascii=False)
if TARGET == "app":  # no script can run inside ytmdesktop's page: there the home page is recognised by its mood buttons
    rep("__HOME_CSS__", home_css("ytmusic-browse-response#browse-page:has(>.background-gradient>#content-wrapper>ytmusic-section-list-renderer>#header>ytmusic-chip-cloud-renderer)"))
cut("  /* ================= Afterglow Home", "  /* ================= entrances",
    "" if TARGET == "app" else (here / "ytm-home.js").read_text(encoding="utf-8").replace("__HOME_CSS__", home_css("html.agl-home ytmusic-browse-response#browse-page")))

# 4c. the browser extension draws its mini lyrics in the browser's video window, which has no address bar
if TARGET != "app":
    cut("  /* ================= desktop lyrics =", "  /* ================= lyric video =", (here / "ytm-mini.js").read_text(encoding="utf-8"))

# 5. the Chinese converter is bundled with the extension
cut("  const loadCC = () => ccP", "  let toS = null, toHK = null;", """  const loadCC = () => ccP || (ccP = S.loadOpenCC());
""")

# 6. count YouTube Music plays
rep('if (t && t.uri.startsWith("spotify:track:")) listening', "if (t && t.uri) listening")

# 7. stats: no account API on YouTube Music, so play counts from this computer
if TARGET == "app":
    rep('from: ls.get("agl:st:from") || "spotify",', 'from: ls.get("agl:st:from") === "lastfm" ? "lastfm" : "device",')
    rep('<button class="agl-b on" data-v="spotify" title="Spotify\'s own record of what you play most">Spotify</button><button class="agl-b" data-v="lastfm" title="Your Last.fm scrobbles">Last.fm</button><button class="agl-b" data-v="device" title="Every play counted by Afterglow on this computer">Play counts</button>',
        '<button class="agl-b" data-v="device" title="Every play counted on this computer, plus any YouTube Music history you imported">This computer</button><button class="agl-b" data-v="lastfm" title="Your Last.fm scrobbles (ytmdesktop can scrobble to Last.fm)">Last.fm</button>')
else:
    rep('from: ls.get("agl:st:from") || "spotify",', 'from: "device",')
rep('"Try reopening Spotify."', '"Try reloading YouTube Music."')
rep(".agl-seg{display:inline-flex;", ".agl-seg[hidden]{display:none !important}\n.agl-seg{display:inline-flex;")
if TARGET != "app":
    rep('<div class="agl-seg" data-g="from">', '<div class="agl-seg" data-g="from" hidden>')
rep('"x-user-agent": "afterglow-lyrics (spicetify extension)"', '"x-user-agent": "afterglow-lyrics (youtube music extension)"')

# 8. YouTube Music has its own keyboard shortcuts on plain keys; ours all use Alt, so nothing clashes.

if TARGET == "app":
    # the whole window is Afterglow: it never closes, and the close button minimises nothing
    rep("  function setOpen(v, p, toFull) {\n", "  function setOpen(v, p, toFull) {\n    if (!v && open) return; // the app window is always Afterglow\n")

out = here / ("afterglow-ytmd/renderer/content.js" if TARGET == "app" else "afterglow-ytm/content.js")
out.write_text(s, encoding="utf-8")
if TARGET != "app":  # YouTube Music's own lyrics and song names: one file for both versions
    (here / "afterglow-ytm/ytm.js").write_text((here / "afterglow-ytmd/ytm.js").read_text(encoding="utf-8"), encoding="utf-8")
print("built", out, len(s.splitlines()), "lines")
