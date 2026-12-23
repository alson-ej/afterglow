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

A Spotify update removes everything Spicetify did. The install script therefore adds a small task to Windows, *Afterglow keep*, that looks for this every two minutes and applies Spicetify again once the music is paused. Spotify restarts when it does. If that fails, it also updates Spicetify. A brand-new Spotify may need a newer Spicetify first: after three tries it stops, and `afterglow-keep.log` in Spicetify's folder says why. You can always run `spicetify backup apply` yourself.

To turn the task off:

```powershell
powershell -ExecutionPolicy Bypass -File .\afterglow-keep.ps1 -Off
```

## YouTube Music in Chrome or Edge

1. Download `Afterglow-for-YouTube-Music.zip` from [Releases](../../../releases/latest) and unzip it somewhere it can stay.
2. Open `chrome://extensions` or `edge://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped folder (the one with `manifest.json` in it). In this repository it is `afterglow-ytm`.
4. Open or reload music.youtube.com.

To update, replace the files in that folder and open YouTube Music again. Coming from 1.1.2 or older, also click the reload arrow on Afterglow's card in the extensions page once.

More detail: [HOW TO INSTALL.txt](../afterglow-ytm/HOW%20TO%20INSTALL.txt).

## Development

`afterglow-lyrics.js` is the source for both versions. `afterglow-ytm/content.js` is generated from it, so don't edit it by hand:

```powershell
python build-ytm.py
```

It must print `built …`. Anything else means the old file was left in place. GitHub repeats this check on every push (`.github/workflows/check.yml`).
