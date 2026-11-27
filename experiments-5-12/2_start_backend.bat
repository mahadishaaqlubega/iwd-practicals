@echo off
title Flask API (port 5000)
cd /d "%~dp0backend"
call .venv\Scripts\activate
flask --app app run --debug --port 5000
pause
