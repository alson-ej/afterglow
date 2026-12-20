# Installs the Afterglow theme and the Afterglow extension, then applies both (Spotify restarts).
# The theme you use now is remembered, and uninstall-afterglow.ps1 puts it back.
$ErrorActionPreference = 'Stop'
if (-not (Get-Command spicetify -ErrorAction SilentlyContinue)) { throw 'Spicetify was not found. Install it first: https://spicetify.app' }
$data = spicetify path userdata
$dest = Join-Path $data 'Themes\Afterglow'
New-Item -ItemType Directory -Force $dest | Out-Null
Copy-Item (Join-Path $PSScriptRoot 'theme\Afterglow\*') $dest -Force
Write-Host "Theme copied to $dest"
$cfg = Join-Path $data 'config-xpui.ini'
$before = Join-Path $data 'afterglow-before.txt'
$theme = Select-String -Path $cfg -Pattern '^current_theme\s*=\s*(.*)$' | Select-Object -First 1
if ($theme -and $theme.Matches[0].Groups[1].Value.Trim() -ne 'Afterglow') {
  # keep the settings this script changes
  $keys = 'current_theme', 'color_scheme', 'inject_theme_js', 'overwrite_assets', 'sidebar_config'
  Select-String -Path $cfg -Pattern ('^(' + ($keys -join '|') + ')\s*=') | ForEach-Object { $_.Line } | Set-Content -Path $before -Encoding utf8
}
spicetify config current_theme Afterglow color_scheme light inject_theme_js 0 overwrite_assets 0 sidebar_config 0
& (Join-Path $PSScriptRoot 'install-afterglow-lyrics.ps1')
