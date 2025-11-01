@echo off
echo === IDE Recovery Script ===
echo.

echo 1. Starting Multi-AI Server...
cd /d "d:\cursor-multi-ai-extension"
start "Multi-AI Server" cmd /k "node server.js"
timeout /t 3

echo 2. Testing connection...
call TEST_CONNECTION.bat

echo 3. Installing Amazon Q Extension...
cd /d "d:\cursor-multi-ai-extension\amazonq-private-ide-extension"
call INSTALL.bat

echo.
echo === Recovery Complete ===
echo - Multi-AI Server: Running on port 3003
echo - Amazon Q Extension: Installed
echo - Test your extensions with Ctrl+Shift+I
echo.
pause