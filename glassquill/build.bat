@echo off
setlocal

rem D:\ only guard
for %%D in ("%~dp0") do if /i not "%%~dD"=="D:" (
  echo Build must be invoked from D:\ only.
  exit /b 1
)

set SRC=D:\cursor-multi-ai-extension\glassquill\src\glassquill.cpp
set OUT=D:\cursor-multi-ai-extension\glassquill\GlassQuill.exe

where cl >nul 2>nul
if errorlevel 1 (
  echo cl.exe not found. Open the "x64 Native Tools Command Prompt for VS", then run:
  echo cd D:\cursor-multi-ai-extension\glassquill ^&^& build.bat
  exit /b 1
)

cl /nologo /W3 /EHsc /O2 /DUNICODE /D_UNICODE ^
  "%SRC%" /Fe:"%OUT%" ^
  user32.lib gdi32.lib opengl32.lib dwmapi.lib wininet.lib

if errorlevel 1 (
  echo Build failed.
  exit /b 1
)

echo Built: %OUT%
endlocal
