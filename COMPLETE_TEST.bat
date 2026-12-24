@echo off
title Complete Class Notes Sync Test
color 0B

:menu
cls
echo.
echo ════════════════════════════════════════════════════════════
echo   CLASS NOTES SYNC - COMPLETE TESTING SUITE
echo ════════════════════════════════════════════════════════════
echo.
echo   Choose what to test:
echo.
echo   1. 🚀 Quick Test (All-in-One)
echo   2. 🔍 Step-by-Step Test
echo   3. 📖 View Visual Guide
echo   4. 🧪 Open Test Page Only
echo   5. 🌐 Open DoubtTree Only
echo   6. ❌ Exit
echo.
echo ════════════════════════════════════════════════════════════
echo.
set /p choice="Enter choice (1-6): "

if "%choice%"=="1" goto quick_test
if "%choice%"=="2" goto step_test
if "%choice%"=="3" goto view_guide
if "%choice%"=="4" goto open_test
if "%choice%"=="5" goto open_doubttree
if "%choice%"=="6" exit

echo Invalid choice!
timeout /t 2 >nul
goto menu

:quick_test
cls
echo.
echo ════════════════════════════════════════════════════════════
echo   QUICK TEST - ALL-IN-ONE
echo ════════════════════════════════════════════════════════════
echo.

echo [1/3] Checking server...
curl -s http://localhost:3000 >nul 2>&1
if errorlevel 1 (
    echo     ❌ Server not running!
    echo.
    echo     Start server first:
    echo     cd doubttree-web
    echo     npm run dev
    echo.
    pause
    goto menu
)
echo     ✅ Server is running

echo.
echo [2/3] Opening test page...
start "" "TEST_NOTES_SYNC.html"
timeout /t 2 >nul
echo     ✅ Test page opened

echo.
echo [3/3] Opening DoubtTree...
start "" "http://localhost:3000"
echo     ✅ DoubtTree opened

echo.
echo ════════════════════════════════════════════════════════════
echo   QUICK TEST COMPLETE
echo ════════════════════════════════════════════════════════════
echo.
echo NEXT STEPS:
echo 1. In test page: Click "Send Test Class Note"
echo 2. Wait 2 seconds
echo 3. Click "Fetch Notes" - should show note
echo 4. In DoubtTree: Click "Notes" in left sidebar
echo 5. Look for purple "Extension Notes" section
echo 6. Your test note should be there!
echo.
echo ✅ If you see the note, sync is working!
echo.
pause
goto menu

:step_test
cls
echo.
echo ════════════════════════════════════════════════════════════
echo   STEP-BY-STEP TEST
echo ════════════════════════════════════════════════════════════
echo.

echo STEP 1: Check Server
echo ─────────────────────
curl -s http://localhost:3000 >nul 2>&1
if errorlevel 1 (
    echo ❌ FAILED: Server not running
    echo.
    pause
    goto menu
) else (
    echo ✅ PASSED: Server is running
)
echo.
pause

echo STEP 2: Check API Endpoint
echo ──────────────────────────
curl -s http://localhost:3000/api/sync/notes >nul 2>&1
if errorlevel 1 (
    echo ❌ FAILED: API not responding
    echo.
    pause
    goto menu
) else (
    echo ✅ PASSED: API is working
)
echo.
pause

echo STEP 3: Open Test Page
echo ───────────────────────
start "" "TEST_NOTES_SYNC.html"
echo ✅ Test page opened
echo.
echo ACTION REQUIRED:
echo → Click "Send Test Class Note"
echo → Wait for success message
echo.
pause

echo STEP 4: Verify API Response
echo ────────────────────────────
echo ACTION REQUIRED:
echo → Click "Fetch Notes" in test page
echo → Check if note appears
echo.
echo Did the note appear? (Y/N)
set /p response=
if /i "%response%"=="Y" (
    echo ✅ PASSED: API sync working
) else (
    echo ❌ FAILED: API sync not working
    echo.
    echo Check:
    echo - Server console for errors
    echo - Test page console (F12)
    echo - Network tab for failed requests
    echo.
    pause
    goto menu
)
echo.
pause

echo STEP 5: Check Website Display
echo ──────────────────────────────
start "" "http://localhost:3000"
echo ✅ DoubtTree opened
echo.
echo ACTION REQUIRED:
echo 1. Click "Notes" in left sidebar
echo 2. Look for purple section: "Class Notes from Extension"
echo 3. Check if your test note appears
echo.
echo Did the note appear in website? (Y/N)
set /p response2=
if /i "%response2%"=="Y" (
    echo.
    echo ════════════════════════════════════════════════════════════
    echo   🎉 SUCCESS! ALL TESTS PASSED!
    echo ════════════════════════════════════════════════════════════
    echo.
    echo Your class notes sync is working perfectly!
    echo.
    echo Next: Test with real extension
    echo 1. Extension → Class tab
    echo 2. Start class, capture content
    echo 3. End class, generate notes
    echo 4. Check DoubtTree website
    echo.
) else (
    echo.
    echo ════════════════════════════════════════════════════════════
    echo   ⚠️ PARTIAL SUCCESS
    echo ════════════════════════════════════════════════════════════
    echo.
    echo API is working, but website not showing notes.
    echo.
    echo Try:
    echo - Refresh the page (F5)
    echo - Wait 10 seconds for auto-refresh
    echo - Click "Sync Extension Notes" button
    echo - Check browser console (F12) for errors
    echo.
)
pause
goto menu

:view_guide
cls
type "VISUAL_GUIDE.md"
echo.
pause
goto menu

:open_test
start "" "TEST_NOTES_SYNC.html"
echo Test page opened!
timeout /t 1 >nul
goto menu

:open_doubttree
start "" "http://localhost:3000"
echo DoubtTree opened!
timeout /t 1 >nul
goto menu
