@echo off
title React frontend (port 5173)
cd /d "%~dp0frontend"
rem node is called directly because npm scripts break on the "&" in the folder name
node node_modules\vite\bin\vite.js --port 5173
pause
