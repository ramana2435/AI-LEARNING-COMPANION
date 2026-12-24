@echo off
title Verify Class Notes Sync
color 0A

echo.
echo ================================================================
echo   CLASS NOTES SYNC - COMPLETE VERIFICATION
echo ================================================================
echo.
echo This will verify the entire sync pipeline:
echo 1. Check if server is running
echo 2. Test API endpoints
echo 3. Open testing page
echo 4. Open DoubtTree website
echo.
echo ================================================================
echo.

:: Step 1: Check if server is running
echo [1/4] Checking if DoubtTree server is running...
curl -s http://localhost:3000 >nul 2>&1
if errorlevel 1 (
    echo     [X] FAILED - Server is NOT running
    echo.
    echo     Please start the server first:
    echo     1. Open new terminal
    echo     2. cd doubttree-web
    echo     3. npm run dev
    echo.
    pause
    exit /b 1
) else (
    echo     [OK] Server is running on localhost:3000
)
echo.

:: Step 2: Test API endpoint
echo [2/4] Testing API endpoint...
curl -s http://localhost:3000/api/sync/notes >nul 2>&1
if errorlevel 1 (
    echo     [X] FAILED - API endpoint not responding
    pause
    exit /b 1
) else (
    echo     [OK] API endpoint is working
)
echo.

:: Step 3: Open testing page
echo [3/4] Opening test page...
start "" "TEST_NOTES_SYNC.html"
echo     [OK] Test page opened
echo.

:: Step 4: Open DoubtTree
echo [4/4] Opening DoubtTree website...
timeout /t 2 >nul
start "" "http://localhost:3000"
echo     [OK] DoubtTree opened
echo.

echo ================================================================
echo   VERIFICATION COMPLETE
echo ================================================================
echo.
echo Next steps:
echo 1. In the test page, click "Send Test Class Note"
echo 2. Wait 2 seconds
echo 3. Click "Fetch Notes" - should show 1 note
echo 4. In DoubtTree website, go to "Notes" section
echo 5. Should see "Class Notes from Extension" section
echo 6. Your test note should appear there!
echo.
echo If you see the test note in the website, sync is working! ✓
echo.
pause
