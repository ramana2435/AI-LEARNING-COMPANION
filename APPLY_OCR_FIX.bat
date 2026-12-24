@echo off
cls
echo ========================================
echo  APPLYING OCR.SPACE FIX
echo ========================================
echo.
echo This will:
echo  1. Add OCR.space API key support
echo  2. Remove broken Groq Vision code
echo  3. Enable Tesseract.js fallback
echo  4. Fix all OCR errors
echo.
pause

echo.
echo Creating backups...
copy background.js background.js.backup.ocrfix >nul
copy options.html options.html.backup.ocrfix >nul  
copy options.js options.js.backup.ocrfix >nul
echo Backups created.

echo.
echo Applying PowerShell fix...
powershell -ExecutionPolicy Bypass -File "APPLY_OCR_FIX.ps1"

echo.
echo ========================================
echo  DONE!
echo ========================================
echo.
echo NEXT STEPS:
echo  1. Go to chrome://extensions/
echo  2. Click RELOAD on ClassRoom Helper
echo  3. Open extension options (gear icon)
echo  4. Paste your OCR.space API key
echo  5. Click Save
echo  6. Test OCR capture!
echo.
pause
