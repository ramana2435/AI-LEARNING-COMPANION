@echo off
echo ========================================
echo ClassRoom Helper - Sync Test Environment
echo ========================================
echo.

echo Step 1: Starting DoubtTree Backend...
echo ----------------------------------------
cd /d "%~dp0doubttree-web"

echo Checking if backend is already running...
curl -s http://localhost:3000/api/sync/health >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Backend is already running!
    echo.
    goto :extension_check
)

echo Starting Next.js development server...
echo Please wait 10-15 seconds for the server to start...
echo.
start "DoubtTree Backend" cmd /k "npm run dev"

echo Waiting for server to start...
timeout /t 15 /nobreak >nul

echo Testing backend connection...
curl -s http://localhost:3000/api/sync/health >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Backend started successfully!
    echo Backend URL: http://localhost:3000
) else (
    echo [WARNING] Backend may still be starting...
    echo Check the backend window that opened.
)
echo.

:extension_check
echo Step 2: Extension Instructions
echo ----------------------------------------
echo 1. Open Chrome/Edge and go to: chrome://extensions/
echo 2. Find "ClassRoom Helper"
echo 3. Click the RELOAD button (circular arrow)
echo 4. Look for any errors
echo.

echo Step 3: Test the Sync Feature
echo ----------------------------------------
echo 1. Open this test page:
echo    https://www.youtube.com/watch?v=8hly31xKli0
echo.
echo 2. Pause the video at 0:35 seconds (clear text visible)
echo.
echo 3. Click the "DoubtTree" button (bottom-right of page)
echo.
echo 4. In the sidebar, click "Capture Board" button
echo.
echo 5. Watch for sync status indicator (bottom-right of sidebar):
echo    - Orange "Saved locally" (pending)
echo    - Blue "Syncing..." (in progress)
echo    - Green "Synced to DoubtTree" (success!)
echo.

echo Step 4: Verify in Console
echo ----------------------------------------
echo 1. Right-click inside sidebar and select "Inspect"
echo 2. Go to Console tab
echo 3. Type: await displaySyncStats()
echo 4. Press Enter
echo 5. Check if it shows "Synced: 1"
echo.

echo ========================================
echo Backend is running in a separate window.
echo Keep it open while testing!
echo ========================================
echo.
echo Press any key to open the test instructions...
pause >nul

start "" "%~dp0QUICK_START_TESTING.md"

echo.
echo Happy Testing! ^_^
echo.
pause
