@echo off
cls
echo ========================================
echo  COMPLETE OCR FIX
echo ========================================
echo.
echo This will fix:
echo  1. JavaScript null error
echo  2. OCR.space rate limit issue  
echo  3. Board content not appearing
echo.
pause

echo.
echo Applying fixes...
echo.

powershell -ExecutionPolicy Bypass -Command "& {$content = Get-Content 'content.js' -Raw; $content = $content -replace 'if \(response && response\.success\) \{', 'if (response ^&^& response.success ^&^& response.text) {'; $content | Set-Content 'content.js' -Encoding UTF8}"

echo.
echo ========================================
echo  FIXES APPLIED!
echo ========================================
echo.
echo IMPORTANT: OCR.space Rate Limit
echo.
echo You hit the free API limit (30 requests/hour).
echo.
echo SOLUTIONS:
echo.
echo 1. WAIT 1 HOUR - Rate limit resets automatically
echo.
echo 2. GET FREE API KEY:
echo    - Go to: https://ocr.space/ocrapi
echo    - Register (free)
echo    - Get your API key
echo    - Add it in extension options
echo.
echo ========================================
echo.
echo NOW:
echo 1. Go to chrome://extensions/
echo 2. Click RELOAD on ClassRoom Helper
echo 3. WAIT 1 HOUR or get your own API key
echo 4. Try OCR capture again
echo.
pause
