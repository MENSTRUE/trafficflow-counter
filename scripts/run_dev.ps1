$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$backendPy = Join-Path $root "backend\.venv\Scripts\python.exe"
$backendDir = Join-Path $root "backend"
$frontendDir = Join-Path $root "frontend"

if (-not (Test-Path $backendPy)) {
    throw "Backend virtualenv not found at $backendPy. Run setup first."
}

Write-Host "Starting Day 59 TrafficFlow Counter (Backend :8000 & Frontend :5173)..." -ForegroundColor Cyan

Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$backendDir'; & '$backendPy' -m uvicorn app.main:app --reload --port 8000"
)

Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$frontendDir'; npm run dev"
)
