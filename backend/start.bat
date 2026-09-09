@echo off
cd /d "%~dp0"
echo Installing Python dependencies...
pip install -r requirements.txt -q
echo Starting HireMe API on http://127.0.0.1:8000
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
