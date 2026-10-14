@echo off
setlocal
cd /d "%~dp0"
title FocusED Platform Server
echo ===================================================
echo     Starting the FocusED Platform...
echo ===================================================

where node >nul 2>nul
if errorlevel 1 (
    if exist "L:\nvm\v22.14.0\node.exe" set "PATH=L:\nvm\v22.14.0;%PATH%"
)
where node >nul 2>nul
if errorlevel 1 (
    echo Install Node.js 20 or newer, then run this file again.
    pause
    exit /b 1
)
if not exist "node_modules\next\dist\bin\next" (
    echo Install dependencies with npm ci, then run this file again.
    pause
    exit /b 1
)
node node_modules/next/dist/bin/next dev --webpack --hostname 0.0.0.0

pause
