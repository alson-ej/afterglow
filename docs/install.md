# Install

Ready-made downloads are on the [Releases](../../../releases/latest) page. Windows only.

## Spotify

You need the Spotify desktop app (not the Microsoft Store version) and [Spicetify](https://spicetify.app/docs/getting-started).

1. Download `Afterglow-for-Spotify.zip` from [Releases](../../../releases/latest) and unzip it. (Or download this repository with **Code > Download ZIP**.)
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

## YouTube Music in Chrome or Edge

1. Download `Afterglow-for-YouTube-Music.zip` from [Releases](../../../releases/latest) and unzip it somewhere it can stay.
2. Open `chrome://extensions` or `edge://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped folder (the one with `manifest.json` in it). In this repository it is `afterglow-ytm`.
4. Open or reload music.youtube.com.

To update, replace the files in that folder and open YouTube Music again. Coming from 1.1.2 or older, also click the reload arrow on Afterglow's card in the extensions page once.

More detail: [HOW TO INSTALL.txt](../afterglow-ytm/HOW%20TO%20INSTALL.txt).

## YouTube Music Desktop (ytmdesktop 2)

Download `Afterglow-for-ytmdesktop.zip` from [Releases](../../../releases/latest), unzip it and run `Afterglow.exe`. It isn't signed, so Windows may ask you to confirm (**More info > Run anyway**).

Or run it from this repository with [Node.js](https://nodejs.org) installed:

```powershell
cd afterglow-ytmd
npm install
npm start
```

`npm run package` makes a folder with `Afterglow.exe` that runs without Node.js.

ytmdesktop must allow Afterglow once. Follow [HOW TO SET UP.txt](../afterglow-ytmd/HOW%20TO%20SET%20UP.txt), especially the step about switching companion authorization off again.

## Development

`afterglow-lyrics.js` is the source for all three versions. The two `content.js` files are generated from it, so don't edit them by hand:

```powershell
python build-ytm.py ext
python build-ytm.py app
```

Each must print `built …`. Anything else means the old file was left in place. GitHub repeats this check on every push (`.github/workflows/check.yml`).
