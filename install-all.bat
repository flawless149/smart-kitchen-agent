@echo off
echo ========================================================
echo  Smart Kitchen Agent - Dependency Installer
echo ========================================================
echo.
echo [1/2] Installing backend (server) dependencies...
cd server
call npm install
cd ..

echo.
echo [2/2] Installing frontend (client) dependencies...
cd client
call npm install
cd ..

echo.
echo ========================================================
echo  All dependencies installed successfully!
echo  Run 'start-server.bat' and 'start-client.bat' to run.
echo ========================================================
pause
