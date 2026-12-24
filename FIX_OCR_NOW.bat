@echo off
cls
echo ========================================
echo  FIX OCR BOARD CAPTURE
echo ========================================
echo.
echo Problem: Board OCR not capturing content
echo.
echo Most likely causes:
echo 1. Background service worker inactive
echo 2. No Groq API key configured
echo 3. Extension needs reload
echo.
echo ========================================
echo  STEP 1: RUN DIAGNOSTICS
echo ========================================
echo.
echo Opening diagnostic page...
start "" "DIAGNOSE_OCR_NOW.html"
echo.
echo Click "Run Complete Diagnostics" button
echo.
pause
echo.
echo ========================================
echo  STEP 2: CHECK SERVICE WORKER
echo ========================================
echo.
echo Opening chrome://extensions/ ...
start chrome://extensions/
echo.
echo INSTRUCTIONS:
echo 1. Find "ClassRoom Helper"
echo 2. Click "service worker" link
echo 3. Look for errors in console
echo 4. Should see: "✅ Sync modules loaded"
echo.
pause
echo.
echo ========================================
echo  STEP 3: RELOAD EXTENSION
echo ========================================
echo.
echo On chrome://extensions/ page:
echo 1. Find "ClassRoom Helper"
echo 2. Click the RELOAD button (🔄)
echo 3. Wait for service worker to restart
echo.
pause
echo.
echo ========================================
echo  STEP 4: CHECK API KEY
echo ========================================
echo.
echo If diagnostics showed "NO API KEY":
echo.
echo 1. On chrome://extensions/ page
echo 2. ClassRoom Helper → Details → Extension options
echo 3. Add your Groq API key
echo 4. Save
echo.
echo Get free API key: https://console.groq.com/keys
echo.
pause
echo.
echo ========================================
echo  STEP 5: TEST CAPTURE
echo ========================================
echo.
echo 1. Go to a YouTube video
echo 2. Click the purple capture button
echo 3. Board content should appear
echo.
echo If still not working, check service worker console for errors.
echo.
pause
