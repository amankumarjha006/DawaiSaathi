$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendDir = Join-Path $RootDir "backend"
$VenvDir = Join-Path $BackendDir ".venv"
$VenvPython = Join-Path $VenvDir "Scripts\python.exe"
$FrontendDir = Join-Path $RootDir "frontend"

Write-Host "=== Dawai Saathi — Local Launcher ===" -ForegroundColor Cyan

# 1. Ensure backend/.venv exists and backend dependencies are installed
if (-not (Test-Path $VenvPython)) {
    Write-Host "[1/3] Creating Python backend/.venv..." -ForegroundColor Yellow
    python -m venv $VenvDir
}

Write-Host "[1/3] Ensuring Python packages in backend/.venv..." -ForegroundColor Yellow
& $VenvPython -c "import fastapi, uvicorn" 2>$null
if ($LASTEXITCODE -ne 0) {
    & $VenvPython -m pip install --upgrade pip
    & $VenvPython -m pip install -r (Join-Path $BackendDir "requirements.txt")
}

# 2. Ensure frontend node_modules exist
if (-not (Test-Path (Join-Path $FrontendDir "node_modules"))) {
    Write-Host "[2/3] Installing frontend dependencies..." -ForegroundColor Yellow
    Push-Location $FrontendDir
    try {
        npm install
    } finally {
        Pop-Location
    }
} else {
    Write-Host "[2/3] Frontend node_modules ready." -ForegroundColor Green
}

# 3. Start Backend & Frontend simultaneously
Write-Host "[3/3] Starting Backend (http://localhost:8000) and Frontend (http://localhost:3000)..." -ForegroundColor Green
Write-Host "Press Ctrl+C to stop both servers." -ForegroundColor DarkGray

$backendProc = Start-Process -FilePath $VenvPython `
    -ArgumentList "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", "8000", "--reload" `
    -WorkingDirectory $BackendDir `
    -PassThru `
    -NoNewWindow

$frontendProc = Start-Process -FilePath "npm.cmd" `
    -ArgumentList "run", "dev" `
    -WorkingDirectory $FrontendDir `
    -PassThru `
    -NoNewWindow

try {
    while (-not $backendProc.HasExited -and -not $frontendProc.HasExited) {
        Start-Sleep -Milliseconds 500
    }
} finally {
    Write-Host "`nStopping Dawai Saathi servers..." -ForegroundColor Yellow
    if ($backendProc -and -not $backendProc.HasExited) {
        Stop-Process -Id $backendProc.Id -Force -ErrorAction SilentlyContinue
    }
    if ($frontendProc -and -not $frontendProc.HasExited) {
        Stop-Process -Id $frontendProc.Id -Force -ErrorAction SilentlyContinue
    }
    Write-Host "Stopped." -ForegroundColor Green
}
