@echo off
title Smart Kitchen Agent - Backend Server (Port 5000)
cd /d "%~dp0"
echo Starting Backend Server on http://localhost:5000 ...
npm run server
pause
