param(
  [ValidateSet('back', 'front', 'all')]
  [string]$Mode = 'all'
)

# One-click launcher for API + PC + APP (or any subset)
# Each service runs in its own PowerShell window; close the window to stop.
#
# Usage:
#   .\start-all.ps1              # all three
#   .\start-all.ps1 -Mode back   # API only
#   .\start-all.ps1 -Mode front  # PC + APP only
$ErrorActionPreference = 'Stop'
$apiDir = $PSScriptRoot
$root = Split-Path $apiDir -Parent
$pcDir = Join-Path $root 'PC'
$appDir = Join-Path $root 'APP'

function Start-PSWindow {
  param([string]$Title, [string]$Cmd)
  Write-Host "Starting $Title ..."
  Start-Process powershell -ArgumentList '-NoExit', '-Command', $Cmd
}

if ($Mode -in 'back', 'all') {
  Start-PSWindow 'API (8200)' "Set-Location '$apiDir'; if (-not (Test-Path '.venv')) { python -m venv .venv }; & .\.venv\Scripts\python.exe -m pip install -r requirements.txt; & .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8200 --reload"
}

if ($Mode -in 'front', 'all') {
  Start-PSWindow 'PC Admin (5210)'  "Set-Location '$pcDir';  if (-not (Test-Path 'node_modules')) { npm install }; npm run dev"
  Start-PSWindow 'APP H5'           "Set-Location '$appDir'; if (-not (Test-Path 'node_modules')) { npm install }; npm run dev:h5"
}

Write-Host ''
Write-Host 'Services launched in separate windows:'
if ($Mode -in 'back', 'all')  { Write-Host '  API        -> http://127.0.0.1:8200/docs' }
if ($Mode -in 'front', 'all') { Write-Host '  PC Admin   -> http://localhost:5210'; Write-Host '  APP H5     -> see window output' }
Write-Host 'Close the PowerShell window to stop each service.'
