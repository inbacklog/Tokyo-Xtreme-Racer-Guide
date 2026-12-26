@echo off
setlocal DisableDelayedExpansion
title Tokyo Xtreme Racer - Local guide
set "TXRNODE=%ProgramFiles%\nodejs\node.exe"
if not exist "%TXRNODE%" (
  where.exe node.exe >nul 2>nul
  if errorlevel 1 (
    echo Live save sync needs Node.js 20 or newer. Install it from https://nodejs.org/
    echo You can also open index.html in your browser without live sync.
    pause
    exit /b 1
  )
  set "TXRNODE=node.exe"
)
"%TXRNODE%" "%~dp0start.cjs" --open
if errorlevel 1 (
  pause
  exit /b 1
)
