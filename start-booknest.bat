@echo off
title BookNest - Frontend & Backend
cd /d "%~dp0"
set "PATH=C:\Program Files\nodejs;%PATH%"
echo Starting BookNest (Backend + Frontend)...
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:5000
echo Press Ctrl+C to stop both servers.
echo.
node scripts\dev.js
pause
