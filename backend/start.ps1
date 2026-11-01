# HireMe Backend Startup Script
Set-Location $PSScriptRoot
$port = 8000

# Free port if stuck from a previous run
$conns = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
foreach ($conn in $conns) {
    $proc = Get-Process -Id $conn.OwningProcess -ErrorAction SilentlyContinue
    $pName = if ($proc) { $proc.ProcessName } else { "PID $($conn.OwningProcess)" }
    Write-Host "Stopping stale process holding port $port: $pName (PID $($conn.OwningProcess))..." -ForegroundColor Yellow
    Stop-Process -Id $conn.OwningProcess -Force -ErrorAction SilentlyContinue
}
Start-Sleep -Seconds 1

Write-Host "Installing Python dependencies..." -ForegroundColor Cyan
pip install -r requirements.txt -q

Write-Host "Starting HireMe API on http://127.0.0.1:$port" -ForegroundColor Green
Write-Host "API docs: http://127.0.0.1:$port/docs" -ForegroundColor Gray
Write-Host ""
Write-Host "In a second terminal, start the frontend:" -ForegroundColor Cyan
Write-Host "  cd ..\frontend" -ForegroundColor Gray
Write-Host "  npm install" -ForegroundColor Gray
Write-Host "  npm run dev" -ForegroundColor Gray
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Green
Write-Host ""
python -m uvicorn main:app --host 127.0.0.1 --port $port --timeout-keep-alive 75 --reload
