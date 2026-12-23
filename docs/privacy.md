# What leaves your computer

Afterglow has no server, no account and no analytics. To find lyrics, credits and colours, it sends the song's title, artist, album, length or ID to these services:

| Service | Used for |
| --- | --- |
| Spotify | Lyrics, credits, stats, play counts (Spotify version) |
| YouTube Music | Lyrics, credits, plays and original-language titles (YouTube Music version) |
| Musixmatch, Deezer, Kugou, QQ Music, LRCLIB, AMLL TTML DB (GitHub) | Lyrics |
| QQ Music, NetEase Cloud Music, Deezer | Popularity (Spotify version) |
| MusicBrainz, Wikidata | Original-language names |
| Google Translate | Lyric lines, only when you turn on romanisation or translation |
| Last.fm | Only if you connect it. Your key stays on your computer and is sent only to Last.fm |
| Google Fonts, jsDelivr | Fonts, and the Chinese script converter |

In the Spotify version, requests to some of these sites go through Spicetify's own relay (`cors-proxy.spicetify.app`), because Spotify blocks direct ones.

In the browser version, YouTube Music's own page reads your library to draw the side bar. The list is kept in your browser and goes nowhere else.

Settings, marks, play counts and the lyrics already found (the last 600 songs) are stored only on your computer. So is the problem log. It is never sent by itself: *Save problem report* makes a text you can read first and send to whoever you like. It lists errors, the songs whose lyrics had a problem, how the lyric services answered and display settings, but no account, playlists or listening history.
