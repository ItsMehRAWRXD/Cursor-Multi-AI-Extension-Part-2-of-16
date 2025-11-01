@echo off
echo Starting Amazon Q IDE Server and Testing Panels
echo ================================================
echo.

echo [1/2] Starting server...
start "Amazon Q IDE Server" cmd /k "node server\basic-server.js"

echo [2/2] Waiting for server to start...
timeout /t 5 /nobreak >nul

echo.
echo Server started. Running panel tests...
echo.

call TEST-PANELS.bat

echo.
echo ================================================
echo Server running at http://localhost:3000
echo Open browser to view IDE interface
echo Press Ctrl+C in server window to stop
echo.
timeout /t 3 /nobreak >nul
exit /b 0
