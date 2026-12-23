# Installs the Afterglow extension into Spicetify and applies it (Spotify restarts).
# To remove it later, run uninstall-afterglow.ps1.
$ErrorActionPreference = 'Stop'
if (-not (Get-Command spicetify -ErrorAction SilentlyContinue)) { throw 'Spicetify was not found. Install it first: https://spicetify.app' }
$data = spicetify path userdata
$dest = Join-Path $data 'Extensions'
New-Item -ItemType Directory -Force $dest | Out-Null
Copy-Item (Join-Path $PSScriptRoot 'afterglow-lyrics.js') $dest -Force
Write-Host "Copied to $dest"
$line = Select-String -Path (Join-Path $data 'config-xpui.ini') -Pattern '^extensions\s*=' | Select-Object -First 1
if (-not $line -or $line.Line -notmatch 'afterglow-lyrics\.js') { spicetify config extensions afterglow-lyrics.js }
spicetify apply
if ($LASTEXITCODE -ne 0) { spicetify backup apply } # a fresh Spicetify has no backup of Spotify yet
# A Spotify update removes everything Spicetify did: look for that and put it back
try { & (Join-Path $PSScriptRoot 'afterglow-keep.ps1') -On; Write-Host 'Afterglow will come back by itself after a Spotify update' }
catch { Write-Host "Afterglow can't watch for Spotify updates here. If it disappears after one, run: spicetify backup apply" }
