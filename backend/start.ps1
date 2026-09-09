# HireMe Backend Startup Script
Set-Location $PSScriptRoot

Write-Host "Installing Python dependencies..." -ForegroundColor Cyan
pip install -r requirements.txt -q

Write-Host "Starting HireMe API on http://127.0.0.1:8000" -ForegroundColor Green
Write-Host "API docs: http://127.0.0.1:8000/docs" -ForegroundColor Gray
Write-Host ""
Write-Host "In a second terminal, start the frontend:" -ForegroundColor Cyan
Write-Host "  cd ..\frontend" -ForegroundColor Gray
Write-Host "  npm install" -ForegroundColor Gray
Write-Host "  npm run dev" -ForegroundColor Gray
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Green
Write-Host ""
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
