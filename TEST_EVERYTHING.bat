@echo off
cls
echo ========================================
echo  TESTING EVERYTHING
echo ========================================
echo.

echo [1/5] Checking if files exist...
if exist "tesseract.min.js" (
    echo   ✓ tesseract.min.js exists
) else (
    echo   ✗ tesseract.min.js MISSING
)

if exist "content.js" (
    echo   ✓ content.js exists
) else (
    echo   ✗ content.js MISSING
)

echo.
echo [2/5] Checking if fix was applied...
findstr /C:"response.success && response.text" content.js >nul
if %ERRORLEVEL%==0 (
    echo   ✓ Fix applied to content.js
) else (
    echo   ✗ Fix NOT applied yet
)

echo.
echo [3/5] Checking if DoubtTree is running...
curl -s http://localhost:3000 >nul 2>&1
if %ERRORLEVEL%==0 (
    echo   ✓ DoubtTree is running on localhost:3000
) else (
    echo   ✗ DoubtTree is NOT running
    echo   → Run START_DOUBTTREE_CLEAN.bat to start it
)

echo.
echo [4/5] Chrome extension status...
echo   ? Cannot check from command line
echo   → Go to chrome://extensions/
echo   → Check if extension is loaded
echo   → Click RELOAD button

echo.
echo [5/5] Rate limit status...
echo   ? OCR.space rate limit: 30 requests/hour
echo   ? You hit the limit, must wait or get API key
echo   → Wait 1 hour OR
echo   → Get free key: https://ocr.space/ocrapi

echo.
echo ========================================
echo  CHECKLIST
echo ========================================
echo.
echo Did you:
echo   [ ] Reload extension in chrome://extensions/?
echo   [ ] Wait 1 hour since last OCR attempt?
echo   [ ] OR get your own OCR.space API key?
echo   [ ] Start DoubtTree (START_DOUBTTREE_CLEAN.bat)?
echo.
echo ========================================
echo.
pause
