param(
  [ValidateSet('back', 'front', 'all')]
  [string]$Mode = 'all'
)

# Root entry - delegates to API/start-all.ps1
$scriptDir = Join-Path $PSScriptRoot 'API'
& (Join-Path $scriptDir 'start-all.ps1') -Mode $Mode
