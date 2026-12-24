@echo off
echo ========================================
echo Testing "Open Extension Settings" Button
echo ========================================
echo.
echo Step 1: Opening test page in Chrome...
echo.

REM Get the full path to the test HTML file
set "TEST_FILE=%~dp0test-options-button.html"

REM Open in Chrome
start chrome.exe "%TEST_FILE%"

echo.
echo ========================================
echo IMPORTANT STEPS:
echo ========================================
echo.
echo 1. In Chrome, go to: chrome://extensions/
echo.
echo 2. Find "ClassRoom Helper" and click the RELOAD icon
echo.
echo 3. Go back to the test page tab and press F5 to refresh
echo.
echo 4. Press F12 to open Developer Console
echo.
echo 5. Click the purple floating button (bottom-right)
echo.
echo 6. Click "Open Extension Settings" button
echo.
echo 7. Watch console logs - Options page should open!
echo.
echo ========================================
echo Console Logs to Look For:
echo ========================================
echo.
echo [SUCCESS]:
echo   - "Open options button clicked"
echo   - "Options opened successfully"
echo   - New tab opens with options page
echo.
echo [USING FALLBACK]:
echo   - "chrome.runtime not available"
echo   - "Sent openOptions via postMessage"
echo   - "Received openOptions request"
echo   - New tab opens with options page
echo.
echo ========================================
echo.
pause
