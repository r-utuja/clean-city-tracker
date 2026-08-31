@echo off
echo ============================================
echo   CleanCity ML Analyzer — Starting...
echo ============================================
echo.

pip install -r requirements.txt --quiet

echo.
echo Starting ML service on http://localhost:5000
echo Press Ctrl+C to stop.
echo.

python app.py
