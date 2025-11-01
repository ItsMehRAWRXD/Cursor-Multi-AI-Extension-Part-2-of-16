@echo off
echo Building minimal IDE test...

cl /nologo /O2 src\minimal.cpp /Fe:MinimalIDE.exe kernel32.lib user32.lib gdi32.lib comctl32.lib

if exist MinimalIDE.exe (
    echo ✅ Minimal IDE built successfully!
    echo Starting...
    start MinimalIDE.exe
) else (
    echo ❌ Build failed
)
pause