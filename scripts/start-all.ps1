# HireMe — Start backend + frontend (Windows)
$root = Split-Path $PSScriptRoot -Parent
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"

Write-Host "`n=== HireMe Startup ===" -ForegroundColor Cyan

# Free ports if stuck from a previous run
foreach ($port in 8000, 3000) {
    $conn = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    foreach ($c in $conn) {
        Write-Host "Stopping stale process $($c.OwningProcess) on port $port" -ForegroundColor Yellow
        Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue
    }
}

Start-Sleep -Seconds 1

Write-Host "Starting backend  -> http://127.0.0.1:8000" -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backend'; pip install -r requirements.txt -q; python -m uvicorn main:app --host 127.0.0.1 --port 8000 --timeout-keep-alive 75 --reload"

$healthUrl = "http://127.0.0.1:8000/health"
$ready = $false
for ($i = 0; $i -lt 20; $i++) {
    try {
        $resp = Invoke-WebRequest -Uri $healthUrl -UseBasicParsing -TimeoutSec 2
        if ($resp.StatusCode -eq 200) {
            $ready = $true
            break
        }
    } catch {
        Start-Sleep -Seconds 1
    }
}
if (-not $ready) {
    Write-Host "Warning: backend health check did not respond yet. Frontend may show API errors until backend is ready." -ForegroundColor Yellow
}

Write-Host "Starting frontend -> http://127.0.0.1:3000" -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontend'; npm run dev"

Write-Host "`nOpen http://127.0.0.1:3000 in your browser." -ForegroundColor Cyan
Write-Host "Demo login: student@hireme.ai / student123`n" -ForegroundColor Gray
