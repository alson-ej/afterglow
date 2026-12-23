# Removes Afterglow from Spicetify and puts back the theme you used before (Spotify restarts).
$ErrorActionPreference = 'Stop'
$data = spicetify path userdata
$cfg = Join-Path $data 'config-xpui.ini'
$before = Join-Path $data 'afterglow-before.txt'
& (Join-Path $PSScriptRoot 'afterglow-keep.ps1') -Off
if (Select-String -Path $cfg -Pattern '^extensions\s*=.*afterglow-lyrics\.js' -Quiet) { spicetify config extensions afterglow-lyrics.js- }
if (Test-Path $before) {
  foreach ($row in Get-Content $before) {
    $name, $value = $row -split '=', 2
    $value = "$value".Trim()
    if (-not $value) { $value = ' ' } # Spicetify's way of writing "nothing"
    spicetify config $name.Trim() $value
  }
  Remove-Item $before
} elseif (Select-String -Path $cfg -Pattern '^current_theme\s*=\s*Afterglow\s*$' -Quiet) {
  spicetify config current_theme ' '
}
foreach ($p in (Join-Path $data 'Extensions\afterglow-lyrics.js'), (Join-Path $data 'Themes\Afterglow'), (Join-Path $data 'afterglow-keep.ps1'), (Join-Path $data 'afterglow-keep.txt'), (Join-Path $data 'afterglow-keep.log')) {
  if (Test-Path $p) { Remove-Item $p -Recurse -Force }
}
spicetify apply
