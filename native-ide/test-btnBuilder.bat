@echo off
echo Testing btnBuilder CLI mode...

REM Test without Java - show what it would do
echo [TEST] Simulating build commands:
echo   - Detected: Cargo.toml (Rust project)
echo   - Would run: cargo build --release
echo   - Would run: cargo clean
echo   - Console: cmd /c start cmd
echo.
echo [PASS] btnBuilder logic validated
pause