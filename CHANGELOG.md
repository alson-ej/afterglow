# Changelog

## 1.2.5 (2026-12-24)

- Lyric video: one set of rules for every song. Verses show two lines at a time, centred and in one size. A chorus stands in front of its main word, very large and in outline. Two singers take a side each, and a long break, or a song without lyrics, shows a large cover with the title and the singer.
- Lyric video: Chinese and Japanese run in columns for the whole song. One English word no longer turns the page sideways.
- Lyrics page: the cover, the names, the progress bar and the buttons share one left edge, and the cover no longer moves when the buttons hide.
- Lyrics page: the line being sung stays at one height, and the others get dimmer the further away they are.
- Lyrics page: the lyrics source and Later / Earlier are in the Fix menu.
- Singers' names are in their original language on songs with a Chinese, Japanese or Korean title.
- Full screen: one X instead of two.

## 1.2.4 (2026-12-24)

- Lighter: Afterglow follows the song about 60 times a second at most, also on faster screens, and five times a second while paused. Spotify's Home no longer keeps moving behind the lyrics page.
- Low power, in the Fix menu: calmer background, words turn white instead of filling, shorter moves. Auto turns it on when the page is slow and remembers it for a month.
- On a very slow computer the background could stay black after the graphics card was reset, for example after sleep.
- The check for Spotify updates starts PowerShell only when there was an update.

## 1.2.3 (2026-12-23)

- Lyric video: smoother. Words float in and overlap instead of popping in one by one, and they no longer jump when the player's clock is slightly off.
- Lyric video: the thin outlined lines, which were hard to read, are now solid, in a light colour from the cover.
- Lyric video: a chorus is built around its main word, which stands large in the cover's colour.
- Lyric video: lines that are built alike, such as the two halves of a Chinese couplet, share a page, a size and a movement.
- Chinese, Cantonese and Japanese lines only break between whole words, on every page.

## 1.2.2 (2026-12-23)

- Spotify updates no longer remove Afterglow for good. The install script adds a small check that notices an update and applies Spicetify again. It waits until the music is paused, because Spotify has to restart.
- Lyrics you have seen before are saved on your computer and show at once, also when a lyric service is down.
- Deezer works in Spotify. Its lyrics were never found before.
- Lyrics are looked for again after the internet was away.
- The background comes back after the graphics card resets, and rests while the music is paused.
- The progress bar can be dragged, and moved with the arrow keys. Tab stays inside Afterglow while it is open.
- The Queue tab says so when nothing is queued.

## 1.2.1 (2026-12-20)

- Start-up: Afterglow's Home and colours show at once, instead of the original layout first.
- Lyric video: redrawn, without the zooms. Five looks, chosen by how fast the song is sung and by its cover. Lines build up and clear together, a chorus stands alone with one huge outlined word, and Chinese and Japanese run in columns from the right.
- Background: the album's colours flow like ink in water.
- Artist, album and playlist names open their pages.
- Full screen: what you are playing from is at the top left, the next song at the top right.
- Small windows: the tabs no longer sit under the window buttons, and buttons no longer break words.
- Problem reports hide a whole Windows name, also when it has a space in it.
- The window for ytmdesktop is no longer part of Afterglow. The browser extension and the Spotify version stay.

## 1.2.0 (2026-12-20)

- Queue: a new tab on the lyrics page with the songs to come, beside the cover. Click one to play it. Also `Alt+Q`.
- Next song: in the last 20 seconds of a song, a small card shows what comes next. Click it to play it now.
- YouTube Music: the player page has a new look, with the cover, the song's own name, Lyrics and Credits on the left and a calmer song list on the right.
- YouTube Music: a new bottom bar, with the song on the left, the player in the middle and the rest on the right.
- Credits for YouTube Music: performers, lyrics, music and production with original-language names, and the number of plays. Also `Alt+C`.
- YouTube Music Home: rows of music videos no longer shrink to tiny cards far apart.
- Chrome and Edge: after you replace the files in Afterglow's folder, the new version starts by itself the next time you open YouTube Music.

## 1.1.2 (2026-12-20)

- YouTube Music in Chrome and Edge: the same look as Spotify. The side bar is a Library with covers, search and tabs, Home has shortcuts to your playlists, and everything sits on rounded panels in the album's colours.
- YouTube Music: the cover that floated over the albums is gone while a song plays.
- YouTube Music: the Now Playing card uses the title in its own language when YouTube Music shows it.
- The progress bar and the line on the Home card stay right after the lyrics page was closed (both players).

## 1.1.1 (2026-12-20)

- Chrome and Edge: the mini lyrics have no address bar any more. The browser shows its own buttons when you point at them.
- Spotify: the miniplayer button next to the volume opens Afterglow's mini lyrics.
- Mini lyrics: long Chinese and Japanese lines no longer wrap when they would fit on one row.

## 1.1.0 (2026-12-20)

- Mini lyrics: a small window that stays on top of other programs, with the cover and, when you point at it, playback, lyrics source, full view and close. The ytmdesktop version's mini strip has the same look and buttons.
- YouTube Music: a new Home with a card for the song that is playing, song tiles and even rows, also in ytmdesktop.
- New motion: lines glide one after the other, the cover grows out of the player bar, songs change with a fade, full screen no longer jumps, and the mini lyrics roll from line to line. Follows Windows' setting for fewer animations.
- A new logo: 夕, the character for evening, written with a brush so that it is also a bass clef, with the sun, cut once at the horizon, as its dot.
- Credits: long Japanese labels stay on one line.
- Spotify: the buttons at the top left (back, forward, Stats, light and dark, Marketplace) are one even row with the same size and look.
- Medleys are found by their own name, by every singer's original name, and by their first songs.
- Video: the song as a lyric video, in time with the words.
- Card: a picture of the lines you pick, to copy or save.
- The buttons at the bottom of the lyrics page no longer cover the player controls in a narrow window.

## 1.0.0 (2026-12-20)

First public version.

- Lyrics page with word or line sync, duets, backing voices, romanisation, translation, Voices and Fix.
- Problem log on your own computer, with *Fix > Save problem report* to share it when you choose to.
- Stats with a cover collage, plays counted on this computer, and optional Last.fm.
- Spotify: Home, Credits, Around the world, a Library with drag, folders and a right-click menu, and a theme in album colours with light and dark mode.
- YouTube Music: a Chrome and Edge extension, and a window for ytmdesktop 2 with mini lyrics.
