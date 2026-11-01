@echo off
cd /d "%~dp0"
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000 ^| findstr LISTENING') do taskkill /F /PID %%a 2>nul
echo Installing Python dependencies...
pip install -r requirements.txt -q
echo Starting HireMe API on http://127.0.0.1:8000
echo.
echo In a second terminal, start the frontend:
echo   cd ..\frontend
echo   npm install
echo   npm run dev
echo Frontend: http://localhost:3000
echo.
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --timeout-keep-alive 75 --reload
