@echo off
echo === Setting up the Flask backend ===
cd /d "%~dp0backend"
if not exist .env copy .env.example .env
py -3.13 -m venv .venv || python -m venv .venv
call .venv\Scripts\activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
echo.
echo === Setting up the React frontend ===
cd /d "%~dp0frontend"
if not exist .env copy .env.example .env
call npm install
echo.
echo Setup finished. Now run 2_start_backend.bat and 3_start_frontend.bat
pause
