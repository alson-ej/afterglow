# A Spotify update replaces the files Spicetify changed, so Afterglow and everything else from Spicetify is gone.
# This looks for freshly updated files and applies Spicetify again. The install script runs it every two minutes.
#   -On    start looking (a task in Windows' Task Scheduler named "Afterglow keep")
#   -Off   stop
#   -On -Show   only print what the task would run
# What it did is written in afterglow-keep.log, next to Spicetify's config file.
param([switch]$On, [switch]$Off, [string]$Spicetify, [string]$Data, [string]$Spotify, [int]$Settle = 20, [switch]$Show)
$ErrorActionPreference = 'Stop'
$task = 'Afterglow keep'
if ($Off) { Unregister-ScheduledTask -TaskName $task -Confirm:$false -ErrorAction SilentlyContinue; return }

if (-not $Spicetify) {
  $found = Get-Command spicetify -ErrorAction SilentlyContinue
  $Spicetify = if ($found) { $found.Source } else { Join-Path $env:LOCALAPPDATA 'spicetify\spicetify.exe' }
}
if (-not (Test-Path $Spicetify)) { return }
if (-not $Data) { $Data = & $Spicetify path userdata }

if (-not $Spotify) {
  $row = Select-String -Path (Join-Path $Data 'config-xpui.ini') -Pattern '^spotify_path\s*=\s*(.+)$' | Select-Object -First 1
  $Spotify = if ($row) { $row.Matches[0].Groups[1].Value.Trim() } else { Join-Path $env:APPDATA 'Spotify' }
}
# Spotify ships xpui.spa; Spicetify turns it into a folder. The file is back: Spotify was updated.
$fresh = Join-Path $Spotify 'Apps\xpui.spa'

if ($On) {
  $here = Join-Path $Data 'afterglow-keep.ps1'
  if ($PSCommandPath -ne $here) { Copy-Item $PSCommandPath $here -Force }
  # Every two minutes only a tiny "is the file there?". PowerShell, which is slow to start, runs only if it is.
  # conhost --headless: no window flashes up. No quotes around the whole command: conhost merges two quotes in a row
  $full = "powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File `"$here`" -Spicetify `"$Spicetify`" -Data `"$Data`""
  # a folder name with one of these signs would be cut there by cmd: then always PowerShell
  $run = if ("$fresh$here$Spicetify$Data" -match '[&^%|<>]') { "--headless $full" } else { "--headless cmd.exe /d /c if exist `"$fresh`" $full" }
  if ($Show) { return $run }
  $act = New-ScheduledTaskAction -Execute "$env:SystemRoot\System32\conhost.exe" -Argument $run
  $when = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 2)
  $how = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 10)
  Register-ScheduledTask -TaskName $task -Action $act -Trigger $when -Settings $how -Description 'Applies Spicetify again after a Spotify update, so Afterglow stays.' -Force | Out-Null
  return
}

if (-not (Test-Path $fresh)) { return }
$exe = Join-Path $Spotify 'Spotify.exe'
if (-not (Test-Path $exe)) { return }
$file = Get-Item $fresh
$age = foreach ($t in $file.LastWriteTime, $file.CreationTime) { ((Get-Date) - $t).TotalSeconds }
if ($age | Where-Object { $_ -ge 0 -and $_ -lt $Settle }) { return } # still being written: next time

$log = Join-Path $Data 'afterglow-keep.log'
$tries = Join-Path $Data 'afterglow-keep.txt'
function Write-Note($text) {
  $old = @(if (Test-Path $log) { Get-Content $log -Tail 60 })
  ($old + "$(Get-Date -Format 'yyyy-MM-dd HH:mm') $text") | Set-Content $log -Encoding utf8
}
# The same Spotify as when Spicetify was last applied: somebody ran "spicetify restore" on purpose
$last = Select-String -Path (Join-Path $Data 'config-xpui.ini') -Pattern '^version\s*=\s*(\S+)' | Select-Object -First 1
$version = (Get-Item $exe).VersionInfo.ProductVersion
if ($last -and -not (Test-Path $tries) -and "$($last.Matches[0].Groups[1].Value).".StartsWith("$version.")) { return }
# Three tries for each Spotify version, then leave it alone: Spicetify may not support that one yet
$key = "$version $($file.Length) $(& $Spicetify -v)"
$n = 0
if (Test-Path $tries) { $was = @(Get-Content $tries); if ($was[0] -eq $key) { $n = [int]$was[1] } }
if ($n -ge 3) { return }

# While a song plays its name is the window's title. Applying restarts Spotify, so wait for a pause.
$windows = @(Get-Process Spotify -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowTitle })
if ($windows | Where-Object { $_.MainWindowTitle -match '\s-\s' }) { return }
$quiet = if (Get-Process Spotify -ErrorAction SilentlyContinue) { @() } else { @('-n') } # closed: leave it closed

$key, ($n + 1) | Set-Content $tries -Encoding utf8
$ErrorActionPreference = 'Continue'
if ($n -gt 0) { & $Spicetify upgrade *> $null } # it didn't work before: a newer Spicetify may know this Spotify
$said = & $Spicetify @quiet backup apply *>&1 | Out-String
if (Test-Path $fresh) { Write-Note "Couldn't apply Spicetify to Spotify $key (try $($n + 1)): $($said.Trim())" }
else { Write-Note "Spotify was updated ($key). Afterglow is back."; Remove-Item $tries -ErrorAction SilentlyContinue }
