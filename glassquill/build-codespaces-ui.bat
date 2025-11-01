@echo off
echo Building GlassQuill with GitHub Codespaces-style UI
echo ==================================================
echo.

echo 🎯 This will create GlassQuill with GitHub Codespaces-style layout!
echo.
echo Features included:
echo • GitHub Codespaces-style line numbering (left side, right-aligned)
echo • Proper left-to-right text flow (no more going left!)
echo • Professional gutter layout like GitHub Codespaces
echo • Enhanced text rendering and caret positioning
echo • GitHub Codespaces-compatible UI
echo.

REM Use the portable toolchains we found
set MINGW_PATH=D:\portable-toolchains\gcc-portable
set CLANG_PATH=D:\portable-toolchains\clang-portable

echo Using portable toolchains:
echo ✓ MinGW: %MINGW_PATH%
echo ✓ Clang: %CLANG_PATH%
echo.

echo [1] Building with MinGW...
set PATH=%MINGW_PATH%\bin;%PATH%
set CXXFLAGS=-std=c++17 -O3 -march=native -Wall -Wextra -DWIN32_LEAN_AND_MEAN -DUNICODE -D_UNICODE -mwindows
set LIBS=-luser32 -lgdi32 -lopengl32 -ldwmapi -lws2_32 -lole32 -lcomctl32 -lshell32

echo Compiling with MinGW...
g++.exe %CXXFLAGS% src\glassquill.cpp %LIBS% -o GlassQuill-CodespacesUI.exe

if %ERRORLEVEL% EQU 0 (
    echo ✅ GlassQuill with GitHub Codespaces UI built successfully!
    echo.
    echo 🎯 GitHub Codespaces-style Features:
    echo • 📏 Line numbers on left side (right-aligned in gutter)
    echo • ➡️ Text flows left-to-right (no more << going left!)
    echo • 🎨 Professional gutter layout like GitHub Codespaces
    echo • ⌨️ Proper caret positioning
    echo • 📝 Enhanced text rendering
    echo • 🎭 Chameleon effects still work
    echo • 🤖 AI integration ready
    echo • 🔧 Multi-compiler support
    echo.
    echo 🚀 Ready to run: GlassQuill-CodespacesUI.exe
    echo.
    
    REM Create a launcher script
    echo @echo off > launch-codespaces-ui.bat
    echo echo Starting GlassQuill with GitHub Codespaces-style UI... >> launch-codespaces-ui.bat
    echo echo. >> launch-codespaces-ui.bat
    echo echo 🎯 GitHub Codespaces-style Features: >> launch-codespaces-ui.bat
    echo echo • Line numbers on left side (proper alignment) >> launch-codespaces-ui.bat
    echo echo • Text flows left-to-right (no more going left!) >> launch-codespaces-ui.bat
    echo echo • Professional gutter layout >> launch-codespaces-ui.bat
    echo echo • Enhanced text rendering >> launch-codespaces-ui.bat
    echo echo • Press F4 to toggle Chameleon effects >> launch-codespaces-ui.bat
    echo echo • Press Escape to exit >> launch-codespaces-ui.bat
    echo echo. >> launch-codespaces-ui.bat
    echo GlassQuill-CodespacesUI.exe >> launch-codespaces-ui.bat
    echo Created launcher: launch-codespaces-ui.bat
    echo.
    
    echo 🎉 Now GlassQuill has the same professional layout as GitHub Codespaces!
    echo Text will flow properly from left to right, just like in GitHub Codespaces!
    echo.
    
) else (
    echo ❌ MinGW build failed, trying Clang...
    echo.
    
    echo [2] Building with Clang...
    set PATH=%CLANG_PATH%\bin;%PATH%
    clang++.exe %CXXFLAGS% src\glassquill.cpp %LIBS% -o GlassQuill-CodespacesUI.exe
    
    if %ERRORLEVEL% EQU 0 (
        echo ✅ GlassQuill with GitHub Codespaces UI built with Clang!
        echo 🚀 Ready to run: GlassQuill-CodespacesUI.exe
    ) else (
        echo ❌ Both builds failed! Check for errors above.
    )
)

echo.
echo 🎯 What this fixes:
echo • Text no longer goes left when typing
echo • Line numbers are properly positioned on the left
echo • Text flows correctly from left to right
echo • Layout matches GitHub Codespaces professional style
echo • Enhanced readability and usability
echo.
pause
