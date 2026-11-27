@echo off
rem Copies this app into the iwd-practicals repository (folder experiments-5-12) and pushes it.
setlocal
set "APP=%~dp0"
set "WORK=%TEMP%\iwd-push"
set "LOG=%~dp0push_log.txt"
echo Pushing to GitHub... > "%LOG%"
if exist "%WORK%" rmdir /s /q "%WORK%"
git clone https://github.com/mahadishaaqlubega/iwd-practicals.git "%WORK%" >> "%LOG%" 2>&1 || goto fail
robocopy "%APP%." "%WORK%\experiments-5-12" /E /XD node_modules .venv __pycache__ dist /XF .env push_log.txt _upload_payload.html >> "%LOG%" 2>&1
cd /d "%WORK%"
for /f "delims=" %%n in ('git config user.name') do set "GUSER=%%n"
if not defined GUSER (
  git config user.name "Lubega Mahad Ishaaq"
  git config user.email "mahadishaaqlubega@users.noreply.github.com"
)
git add -A >> "%LOG%" 2>&1
git status --short >> "%LOG%" 2>&1
git commit -m "Add experiments 5 to 12: React, Flask and MongoDB intelligent web dashboard" >> "%LOG%" 2>&1
git push origin main >> "%LOG%" 2>&1 || goto fail
git log -1 --format="%%H %%an <%%ae>" >> "%LOG%" 2>&1
echo DONE >> "%LOG%"
echo Done. The code is on GitHub.
timeout /t 5 >nul
exit /b 0
:fail
echo FAILED >> "%LOG%"
echo Push failed, see push_log.txt
pause
