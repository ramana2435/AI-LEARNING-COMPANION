@echo off
echo ========================================
echo Settings Button Diagnostic Test
echo ========================================
echo.
echo Opening test file in browser...
echo.
start "" "FINAL_SETTINGS_TEST.html"
echo.
echo INSTRUCTIONS:
echo 1. Click "Run Complete Diagnostic" button
echo 2. Check which tests pass/fail
echo 3. Open chrome://extensions/ in another tab
echo 4. Click "service worker" link under ClassRoom Helper
echo 5. Check for errors in the service worker console
echo.
echo Press any key to also open the service worker inspection guide...
pause >nul
start chrome://extensions/
echo.
echo Done! Check the test results in the browser.
pause
