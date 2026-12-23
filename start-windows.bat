@echo off
setlocal
cd /d "%~dp0"
title nivodesk

where node >nul 2>nul
if errorlevel 1 (
  echo Node is not installed yet. Get it at https://nodejs.org
  echo Then close this window and open start-windows.bat again.
  pause
  exit /b 1
)

if /i "%~1"=="wifi" (
  node server.js --open --wifi
) else (
  node server.js --open
)
pause
