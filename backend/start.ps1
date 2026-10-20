# HireMe Backend Startup Script
Set-Location $PSScriptRoot
$port = 8000

# A previous backend still holding the port causes "[Errno 10048] ... only one usage of each socket address".
$conn = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
if ($conn) {
    $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$($conn.OwningProcess)"
    if ($proc.CommandLine -match 'uvicorn' -and $proc.CommandLine -match 'main:app') {
        Write-Host "Stopping previous HireMe backend (PID $($conn.OwningProcess)) on port $port..." -ForegroundColor Yellow
        Stop-Process -Id $conn.OwningProcess -Force
        Start-Sleep -Seconds 1
    } else {
        Write-Host "Port $port is in use by another program (PID $($conn.OwningProcess)): $($proc.Name)" -ForegroundColor Red
        Write-Host "Close it, or stop it with:  Stop-Process -Id $($conn.OwningProcess)" -ForegroundColor Gray
        exit 1
    }
}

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
python -m uvicorn main:app --host 127.0.0.1 --port $port --reload
