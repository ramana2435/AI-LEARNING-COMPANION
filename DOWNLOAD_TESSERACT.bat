@echo off
cls
echo ========================================
echo  Tesseract.js Local Bundling Script
echo ========================================
echo.
echo This script will download Tesseract.js files
echo and configure your extension to use them locally.
echo.
echo Files to download (Total: ~4 MB):
echo 1. tesseract.min.js          (1.5 MB)
echo 2. tesseract-worker.min.js   (200 KB)
echo 3. tesseract-core.wasm.js    (2 MB)
echo.
echo ========================================
echo.

REM Check if curl is available
where curl >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: curl is not available!
    echo.
    echo Please use PowerShell script instead.
    echo Run: DOWNLOAD_TESSERACT_PS.bat
    pause
    exit /b 1
)

echo Step 1: Downloading tesseract.min.js...
curl -L -o tesseract.min.js https://unpkg.com/tesseract.js@v5.0.4/dist/tesseract.min.js
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to download tesseract.min.js
    pause
    exit /b 1
)
echo ✓ Downloaded tesseract.min.js
echo.

echo Step 2: Downloading tesseract-worker.min.js...
curl -L -o tesseract-worker.min.js https://unpkg.com/tesseract.js@v5.0.4/dist/worker.min.js
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to download tesseract-worker.min.js
    pause
    exit /b 1
)
echo ✓ Downloaded tesseract-worker.min.js
echo.

echo Step 3: Downloading tesseract-core.wasm.js...
curl -L -o tesseract-core.wasm.js https://unpkg.com/tesseract.js-core@v5.0.0/tesseract-core-simd.wasm.js
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to download tesseract-core.wasm.js
    pause
    exit /b 1
)
echo ✓ Downloaded tesseract-core.wasm.js
echo.

echo ========================================
echo  ✓ ALL FILES DOWNLOADED SUCCESSFULLY!
echo ========================================
echo.
echo Files saved in:
cd
echo.
dir tesseract*.* | find "tesseract"
echo.
echo ========================================
echo  NEXT STEPS:
echo ========================================
echo.
echo 1. Run: UPDATE_TESSERACT_CONFIG.bat
echo    (This will update manifest.json and content.js)
echo.
echo 2. Reload extension at chrome://extensions/
echo.
echo 3. Test OCR in Class Notes mode
echo.
pause
