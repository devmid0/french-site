$root = Split-Path -Parent $PSScriptRoot
foreach ($project in @('site', 'staff', 'owner')) {
  $pDir = Join-Path $root $project
  if (!(Test-Path $pDir)) { New-Item -ItemType Directory -Path $pDir | Out-Null }
  foreach ($sub in @('assets', 'functions', 'sw.js')) {
    $t = Join-Path $pDir $sub
    if (Test-Path $t) { Remove-Item -Recurse -Force $t }
  }
  Copy-Item -Recurse -Force (Join-Path $root 'shared\assets') (Join-Path $pDir 'assets')
  if ($project -ne 'owner') {
    Copy-Item -Recurse -Force (Join-Path $root 'shared\functions') (Join-Path $pDir 'functions')
  }
  Copy-Item -Force (Join-Path $root 'shared\assets\sw.js') (Join-Path $pDir 'sw.js')
  Write-Host "synced -> $project/"
}
