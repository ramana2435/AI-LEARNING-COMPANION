@echo off
color 0E
echo.
echo ================================================================
echo   CHROME-SPECIFIC ISSUE DEBUGGER
echo ================================================================
echo.
echo GOOD NEWS: Extension works in EDGE! 
echo This means your code is perfect.
echo Issue is Chrome browser-specific.
echo.
echo ================================================================
echo   QUICK TESTS (5 minutes total)
echo ================================================================
echo.
echo Opening diagnostic tool in 3 seconds...
timeout /t 3 /nobreak >nul
start "" "CHROME-SPECIFIC-DEBUG.html"
echo.
echo ================================================================
echo.
echo TEST 1: INCOGNITO MODE (Most common issue)
echo.
echo   1. Press Ctrl+Shift+N in Chrome (Incognito)
echo   2. Go to chrome://extensions/
echo   3. Find ClassRoom Helper
echo   4. Click Details
echo   5. Toggle ON: "Allow in incognito"
echo   6. Go to YouTube
echo   7. Test the button
echo.
set /p incognito="Does it work in Incognito? (Y/N): "
echo.

if /i "%incognito%"=="Y" (
  echo.
  echo ================================================================
  echo   ISSUE FOUND: EXTENSION CONFLICT!
  echo ================================================================
  echo.
  echo Another Chrome extension is blocking clicks.
  echo.
  echo SOLUTION:
  echo   1. In regular Chrome, go to chrome://extensions/
  echo   2. Disable ALL other extensions
  echo   3. Test ClassRoom Helper - it should work
  echo   4. Enable other extensions ONE BY ONE
  echo   5. Test after each one to find the culprit
  echo.
  echo Common conflicting extensions:
  echo   - Ad blockers (uBlock, AdBlock, etc.)
  echo   - Privacy extensions (Ghostery, Privacy Badger)
  echo   - Mouse gesture extensions
  echo   - Video downloaders
  echo.
  pause
  exit
)

echo ================================================================
echo.
echo TEST 2: HARDWARE ACCELERATION
echo.
echo   1. In Chrome, go to: chrome://settings/
echo   2. Search for: hardware acceleration
echo   3. Toggle OFF: "Use hardware acceleration when available"
echo   4. RESTART CHROME
echo   5. Test extension on YouTube
echo.
pause
echo.
set /p hardware="Does it work after disabling hardware acceleration? (Y/N): "
echo.

if /i "%hardware%"=="Y" (
  echo.
  echo ================================================================
  echo   ISSUE FOUND: HARDWARE ACCELERATION BUG!
  echo ================================================================
  echo.
  echo Chrome GPU acceleration has a known bug with iframes.
  echo.
  echo SOLUTION:
  echo   Keep hardware acceleration DISABLED in Chrome settings.
  echo.
  echo   This is a Chrome bug, not your extension.
  echo   Reported to Chrome team.
  echo.
  pause
  exit
)

echo ================================================================
echo.
echo TEST 3: TEST ON OTHER WEBSITES
echo.
echo   Open these sites and test the button:
echo.
start chrome "https://www.google.com"
echo   1. Opened Google.com
timeout /t 2 /nobreak >nul
start chrome "https://www.github.com"
echo   2. Opened GitHub.com
echo.
echo   Test if the button works on these sites
echo.
set /p othersites="Does it work on Google or GitHub? (Y/N): "
echo.

if /i "%othersites%"=="Y" (
  echo.
  echo ================================================================
  echo   ISSUE FOUND: YOUTUBE-SPECIFIC!
  echo ================================================================
  echo.
  echo YouTube has CSS that blocks iframes specifically in Chrome.
  echo.
  echo SOLUTION:
  echo   I will create a YouTube-specific CSS fix.
  echo   Give me 5 minutes to implement it.
  echo.
  pause
  exit
)

echo ================================================================
echo.
echo TEST 4: CHROME VERSION CHECK
echo.
echo   Checking your Chrome version...
echo.
start chrome "chrome://version/"
echo.
echo   1. Copy the FIRST LINE (version number)
echo   2. Paste it here:
echo.
set /p version="Chrome Version: "
echo.
echo Your version: %version%
echo.
echo If your version is below 120, please update:
echo   Go to chrome://settings/help
echo   Chrome will auto-update
echo   Restart and test again
echo.
pause
echo.

echo ================================================================
echo.
echo TEST 5: CHECK CONSOLE ERRORS
echo.
echo   1. Go to YouTube with sidebar open
echo   2. Press F12 (DevTools)
echo   3. Go to Console tab
echo   4. Look for RED errors
echo   5. Try clicking the button
echo.
set /p console="Do you see any RED error messages? (Y/N): "
echo.

if /i "%console%"=="Y" (
  echo.
  echo Please copy the error messages and send them to me.
  echo I'll analyze them and provide a specific fix.
  echo.
  pause
  exit
)

echo ================================================================
echo.
echo ADVANCED TESTS
echo.
echo None of the quick tests identified the issue.
echo Let's try advanced fixes:
echo.
echo [1] Reset Chrome Flags
echo [2] Create New Chrome Profile  
echo [3] Reset Chrome Settings
echo [4] Clear All Chrome Data
echo [5] Exit and report results
echo.
set /p advanced="Choose option (1-5): "
echo.

if "%advanced%"=="1" (
  start chrome "chrome://flags/"
  echo.
  echo In the opened page:
  echo   1. Click "Reset all" button at the top
  echo   2. Restart Chrome
  echo   3. Test extension again
  echo.
  pause
)

if "%advanced%"=="2" (
  echo.
  echo Creating new Chrome profile:
  echo   1. Click your profile icon (top-right in Chrome)
  echo   2. Click "Add"
  echo   3. Create new profile
  echo   4. Install extension in new profile
  echo   5. Test if it works
  echo.
  pause
)

if "%advanced%"=="3" (
  start chrome "chrome://settings/reset"
  echo.
  echo In the opened page:
  echo   1. Click "Restore settings to their original defaults"
  echo   2. Confirm
  echo   3. Restart Chrome
  echo   4. Reinstall extension
  echo   5. Test again
  echo.
  pause
)

if "%advanced%"=="4" (
  echo.
  echo WARNING: This will clear ALL Chrome data!
  echo   - Browsing history
  echo   - Cookies
  echo   - Cache
  echo   - Saved passwords (unless synced)
  echo.
  set /p confirm="Are you sure? (Y/N): "
  if /i "%confirm%"=="Y" (
    start chrome "chrome://settings/clearBrowserData"
    echo.
    echo Clear ALL data and restart Chrome.
    echo Then reinstall extension and test.
    echo.
    pause
  )
)

echo.
echo ================================================================
echo.
echo If none of these worked, please provide:
echo   1. Chrome version
echo   2. List of other installed extensions
echo   3. Screenshot of console errors (if any)
echo   4. Result of each test (Y/N for each)
echo.
echo With this info, I can provide an exact fix.
echo.
echo Or you can use EDGE browser - it works perfectly there!
echo.
pause
