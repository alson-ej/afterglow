# Afterglow

Synced lyrics, full credits, listening stats and album-art colours for **Spotify** and **YouTube Music** on Windows.

![The lyrics page: a duet with one singer on the left, the other on the right, and shared lines in the centre](docs/lyrics.png)

![Afterglow's Home, Library and Credits in Spotify](docs/home.png)

*Both pictures show a made-up song with demo data.*

| Version | For | Folder |
| --- | --- | --- |
| **Afterglow for Spotify** | The Spotify desktop app, through [Spicetify](https://spicetify.app) | `afterglow-lyrics.js`, `theme/` |
| **Afterglow for YouTube Music** | music.youtube.com in Chrome or Edge | `afterglow-ytm/` |
| **Afterglow for ytmdesktop** | A window next to [YouTube Music Desktop](https://github.com/ytmdesktop/ytmdesktop) | `afterglow-ytmd/` |

## What it does

### Lyrics (all versions)

- **In time with the song.** Word by word when a source has real word timing, otherwise line by line. Word timing is never made up.
- **Several sources, checked against each other.** Wrong songs, translations and credit lines are filtered out, and the timings are compared so one source that is off doesn't put the lyrics out of sync.
- **Original names.** Songs listed under an English or romanised title are also searched under their original Chinese, Japanese or Korean names.
- **Live versions.** If nobody has lyrics for that exact recording, the words from another recording are shown. They are not timed until you tap where the singing starts.
- **Duets.** One singer on the left, the other on the right, shared lines in the centre, and backing voices on their own line.
- **Voices.** Mark who sings which line yourself. It is remembered for that song.
- **Fix.** Say what is wrong (*Wrong words*, *Out of time*, *Looks wrong*) and Afterglow tries the next best answer and remembers it. *Save problem report* collects what went wrong into text you can send to someone who can help.
- **Self-check.** The page measures itself after each song and repairs cut words, lines that are too wide and overlapping voices.
- **Romanisation and translation** under each line, if you want them.
- **A suitable font for each script**, and lines that break at phrases, not inside words.
- **A slow, flowing background** made from the album colours. The text colour is chosen to stay readable.

### Stats (all versions)

- Top songs, artists and albums, with a 3×3, 4×4 or 5×5 cover collage you can copy or save.
- Plays counted on your computer. In Spotify, also Spotify's own top lists.
- Last.fm history in the Spotify and ytmdesktop versions. This needs your own API key, and Last.fm now requires a Pro account for it.

### Only in the Spotify version

- **Home**: a Now Playing card with the line being sung, and Spotify's recommendations in a calmer layout.
- **Credits**: performers, lyricist, composer, arranger, producer and more, in the original language where it can be found.
- **Around the world**: Spotify plays and monthly listeners, plus QQ Music, NetEase and Deezer figures when they exist. Apple Music, Amazon Music and Tidal publish no such numbers, and YouTube's can't be read reliably, so they are not shown.
- **Library**: a simpler list with search, folders and pins. Drag to rearrange, to pin, or into a folder; drop songs on a playlist to add them; right-click for everything else. Sort by recent, your own order, or A to Z.
- **Theme**: Spotify takes on the colours of the album, in light or dark mode.

### Only in the YouTube Music versions

- YouTube Music (or ytmdesktop) itself takes on the album colours.
- ytmdesktop version: an always-on-top mini lyrics strip, global shortcuts, and import of your history from Google Takeout.

## Install

### Spotify

You need the Spotify desktop app (not the Microsoft Store version) and [Spicetify](https://spicetify.app/docs/getting-started).

1. Download this repository (**Code > Download ZIP**) and unzip it.
2. In that folder, open PowerShell and run one of these. Spotify restarts by itself.

   Lyrics, stats, Home, Credits, Library **and** the theme:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\install-afterglow-theme.ps1
   ```

   The same without changing your theme:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\install-afterglow-lyrics.ps1
   ```

To remove it and get your old theme back:

```powershell
powershell -ExecutionPolicy Bypass -File .\uninstall-afterglow.ps1
```

If Afterglow disappears after a Spotify update, run `spicetify backup apply`.

### YouTube Music in Chrome or Edge

1. Open `chrome://extensions` or `edge://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose the `afterglow-ytm` folder.
3. Open or reload music.youtube.com.

More detail: [HOW TO INSTALL.txt](afterglow-ytm/HOW%20TO%20INSTALL.txt).

### YouTube Music Desktop (ytmdesktop 2)

With [Node.js](https://nodejs.org) installed:

```powershell
cd afterglow-ytmd
npm install
npm start
```

`npm run package` makes a folder with `Afterglow.exe` that runs without Node.js.

ytmdesktop must allow Afterglow once. Follow [HOW TO SET UP.txt](afterglow-ytmd/HOW%20TO%20SET%20UP.txt), especially the step about switching companion authorization off again.

## Shortcuts

| Keys | What they do |
| --- | --- |
| `Alt+L` | Lyrics |
| `Alt+S` | Stats |
| `Alt+T` | Romanisation and translation: off, one, or both |
| `Alt+[` and `Alt+]` | This song's lyrics later or earlier |
| `Alt+Shift+[` and `Alt+Shift+]` | The same for every song, for example with Bluetooth headphones |
| `Esc` | Close |
| `Alt+M`, `F11` | Mini lyrics, full screen (ytmdesktop version) |
| `Ctrl+Shift+L`, `Ctrl+Shift+S` | Lyrics, stats from any app (ytmdesktop version) |

Click a line to jump to it.

## What leaves your computer

Afterglow has no server, no account and no analytics. To find lyrics, credits and colours, it sends the song's title, artist, album, length or ID to these services:

| Service | Used for |
| --- | --- |
| Spotify | Lyrics, credits, stats, play counts (Spotify version) |
| YouTube Music | Lyrics and original-language titles (YouTube Music versions) |
| Musixmatch, Deezer, Kugou, QQ Music, LRCLIB, AMLL TTML DB (GitHub) | Lyrics |
| QQ Music, NetEase Cloud Music, Deezer | Popularity (Spotify version) |
| MusicBrainz, Wikidata | Original-language names (Spotify version) |
| Google Translate | Lyric lines, only when you turn on romanisation or translation |
| Last.fm | Only if you connect it. Your key stays on your computer and is sent only to Last.fm |
| Google Fonts, jsDelivr | Fonts, and the Chinese script converter |

In the Spotify version, requests to some of these sites go through Spicetify's own relay (`cors-proxy.spicetify.app`), because Spotify blocks direct ones.

Settings, marks and play counts are stored only on your computer. So is the problem log. It is never sent by itself: *Save problem report* makes a text you can read first and send to whoever you like. It lists errors, the songs whose lyrics had a problem, how the lyric services answered and display settings, but no account, playlists or listening history.

## Known limits

- Some songs have no lyrics anywhere, or no timed ones.
- When only one source has timing and it is off, Afterglow can't know. Use **Later / Earlier** or **Fix**.
- Several lyric services have no official public API. They can change or stop working at any time.
- Spotify updates can break parts of Spicetify and Afterglow.
- Tested on Windows 11 only.

## Development

`afterglow-lyrics.js` is the source for all three versions. The two `content.js` files are generated from it, so don't edit them by hand:

```powershell
python build-ytm.py ext
python build-ytm.py app
```

Each must print `built …`. Anything else means the old file was left in place.

## Legal

Afterglow is an unofficial fan project. It is not affiliated with or endorsed by Spotify, YouTube, Google, Spicetify, ytmdesktop, Last.fm or any lyrics service. Their names belong to their owners. Lyrics belong to their rights holders. This repository contains none.

Code: [MIT](LICENSE). Other people's work: [THIRD-PARTY.md](THIRD-PARTY.md). Changes: [CHANGELOG.md](CHANGELOG.md).
