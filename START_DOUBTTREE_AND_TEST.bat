@echo off
echo ================================================================
echo   Starting DoubtTree Web App
echo ================================================================
echo.
echo This will:
echo 1. Start the DoubtTree web application on localhost:3000
echo 2. Keep it running in this window
echo 3. You can then click "Open DoubtTree App" button in extension
echo.
echo ================================================================
echo.

cd "c:\Users\maddili ramana\Desktop\classroom helper CSI\doubttree-web"

echo [1/3] Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo     - Node.js: OK

echo.
echo [2/3] Checking dependencies...
if not exist "node_modules" (
    echo     - Installing dependencies... This may take a few minutes.
    call npm install
    if errorlevel 1 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
) else (
    echo     - Dependencies: OK
)

echo.
echo [3/3] Starting DoubtTree web app...
echo.
echo ================================================================
echo   DoubtTree Web App Starting...
echo ================================================================
echo.
echo Once you see "Ready on http://localhost:3000", the app is running!
echo.
echo Then in your Chrome Extension:
echo - Click the extension icon
echo - Look for "Open DoubtTree App" button (purple button)
echo - Click it to open the web app in a new tab
echo.
echo The button is in the Board tab, near the top.
echo.
echo KEEP THIS WINDOW OPEN while using DoubtTree!
echo Press Ctrl+C to stop the server when done.
echo.
echo ================================================================
echo.

call npm run dev

pause
