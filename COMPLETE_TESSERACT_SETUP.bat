@echo off
cls
echo ========================================
echo  COMPLETE TESSERACT.JS SETUP
echo ========================================
echo.
echo This script will:
echo 1. Download Tesseract.js files (~4 MB)
echo 2. Update manifest.json
echo 3. Update content.js
echo 4. Complete OCR restoration
echo.
echo ========================================
echo.
pause

echo.
echo ========================================
echo  STEP 1: DOWNLOADING FILES
echo ========================================
echo.
call DOWNLOAD_TESSERACT_PS.bat

echo.
echo ========================================
echo  STEP 2: UPDATING CONFIGURATION
echo ========================================
echo.
call UPDATE_TESSERACT_CONFIG.bat

echo.
echo ========================================
echo  ✓ TESSERACT.JS SETUP COMPLETE!
echo ========================================
echo.
echo Next step: Reload your extension!
echo.
echo 1. Open chrome://extensions/
echo 2. Find "ClassRoom Helper"
echo 3. Click RELOAD button
echo 4. Test OCR in Class Notes mode
echo.
pause
