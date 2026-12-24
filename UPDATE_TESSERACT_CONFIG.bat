@echo off
cls
echo ========================================
echo  Tesseract.js Configuration Update
echo ========================================
echo.
echo This script will:
echo 1. Update manifest.json
echo 2. Update content.js
echo.
echo to use local Tesseract.js files.
echo.
pause

echo.
echo Checking if Tesseract files exist...
echo.

if not exist "tesseract.min.js" (
    echo ERROR: tesseract.min.js not found!
    echo Please run DOWNLOAD_TESSERACT.bat first.
    pause
    exit /b 1
)
echo ✓ tesseract.min.js found

if not exist "tesseract-worker.min.js" (
    echo ERROR: tesseract-worker.min.js not found!
    echo Please run DOWNLOAD_TESSERACT.bat first.
    pause
    exit /b 1
)
echo ✓ tesseract-worker.min.js found

if not exist "tesseract-core.wasm.js" (
    echo ERROR: tesseract-core.wasm.js not found!
    echo Please run DOWNLOAD_TESSERACT.bat first.
    pause
    exit /b 1
)
echo ✓ tesseract-core.wasm.js found

echo.
echo All files found! Running PowerShell configuration script...
echo.

powershell -ExecutionPolicy Bypass -File "%~dp0UPDATE_TESSERACT_CONFIG.ps1"

echo.
pause
