@echo off
color 0E
title Extension Diagnosis and Fix
echo ============================================
echo   🔍 DIAGNOSING EXTENSION LOADING ISSUE
echo ============================================
echo.
echo PROBLEM IDENTIFIED:
echo "Extension not loaded. Please reload extension."
echo.
echo This means the extension is not running in Chrome at all.
echo.
echo 🔧 STEP-BY-STEP FIX:
echo.
pause

echo 1️⃣ Opening Chrome Extensions Management...
start chrome://extensions/
echo ✅ Extensions page should open

echo.
echo ============================================
echo   📋 CRITICAL DIAGNOSTICS - CHECK EACH ITEM:
echo ============================================
echo.
echo 🔍 IN THE CHROME EXTENSIONS PAGE THAT OPENED:
echo.
echo A) FIND "ClassRoom Helper" extension
echo    ❓ Can you see it in the list?
echo    ✅ YES → Continue to step B
echo    ❌ NO → Extension not installed, need to load it
echo.
echo B) CHECK IF ENABLED
echo    ❓ Is the toggle switch ON (blue)?
echo    ✅ YES → Continue to step C  
echo    ❌ NO → Click the toggle to enable it
echo.
echo C) CHECK FOR ERRORS
echo    ❓ Is there a red "ERROR" text under the extension?
echo    ✅ NO ERRORS → Continue to step D
echo    ❌ HAS ERRORS → Click "ERRORS" to see what's wrong
echo.
echo D) RELOAD THE EXTENSION
echo    👉 Click the "RELOAD" button (🔄)
echo    👉 Wait for reload to complete
echo    👉 Check if any errors appear
echo.
pause
echo.
echo ============================================
echo   🔧 IF EXTENSION IS NOT IN THE LIST:
echo ============================================
echo.
echo This means you need to load it as an unpacked extension:
echo.
echo 1️⃣ In chrome://extensions/ page:
echo    👉 Turn ON "Developer mode" (top-right toggle)
echo    👉 Click "Load unpacked" button
echo    👉 Navigate to folder: %~dp0
echo    👉 Select the folder and click "Select Folder"
echo.
echo 2️⃣ Extension should now appear in the list
echo    👉 Make sure it's enabled (toggle ON)
echo    👉 Click RELOAD button
echo.
pause
echo.
echo ============================================
echo   ✅ TEST AFTER RELOAD:
echo ============================================
echo.
echo 1️⃣ Go to any website (YouTube, Wikipedia, etc.)
echo 2️⃣ Press F12 → Console tab
echo 3️⃣ Refresh the page
echo 4️⃣ Look for: "ClassRoom Helper: Content script initializing..."
echo.
echo ✅ SUCCESS SIGNS:
echo    • "ClassRoom Helper: Content script initializing..." in console
echo    • Violet button appears at bottom-right of page
echo    • No red JavaScript errors
echo.
echo ❌ STILL BROKEN SIGNS:
echo    • No console messages from ClassRoom Helper
echo    • No violet button on pages
echo    • Red errors in extensions page
echo.
pause
echo.
echo ============================================
echo   📊 ADVANCED TROUBLESHOOTING:
echo ============================================
echo.
echo IF EXTENSION LOADS BUT STILL DOESN'T WORK:
echo.
echo A) CHECK PERMISSIONS:
echo    👉 In extension details, verify permissions are granted
echo    👉 Should have access to "Read and change all your data on websites"
echo.
echo B) CHECK BACKGROUND SCRIPT:
echo    👉 In extension details, click "Inspect views: background page"
echo    👉 Check for errors in the background script console
echo.
echo C) CLEAR EXTENSION DATA:
echo    👉 Right-click extension → "Manage extension"
echo    👉 Click "Remove" then reinstall from folder
echo.
echo D) RESTART CHROME:
echo    👉 Close all Chrome windows
echo    👉 Reopen Chrome and reload extension
echo.
pause
echo.
echo 🎯 MOST COMMON FIX:
echo    Just click RELOAD button in chrome://extensions/
echo    This fixes 90%% of extension loading issues!
echo.
echo 📞 WHAT TO REPORT:
echo    If still broken, tell me:
echo    • Is extension visible in chrome://extensions/?
echo    • Is it enabled (toggle ON)?
echo    • Any red error messages?
echo    • What console messages do you see on webpages?
echo.
pause