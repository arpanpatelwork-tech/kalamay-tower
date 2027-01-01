@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install the LTS version from https://nodejs.org then run this file again.
  pause
  exit /b 1
)
if not exist node_modules\next (
  echo First start: downloading what the website needs. This can take a few minutes.
  call npm install
  if errorlevel 1 (
    echo The download failed. Check the internet connection and run this file again.
    pause
    exit /b 1
  )
)
echo Starting. Keep this window open.
start "" cmd /c "timeout /t 6 >nul & start http://localhost:3000"
call npm run dev
pause
