@echo off
echo ========================================
echo   TEST ONE-WAY SYNC IMPLEMENTATION
echo ========================================
echo.
echo ✅ Web app is already running at localhost:3000
echo ✅ One-way sync is active (polling every 10 seconds)
echo.
echo 📋 TESTING STEPS:
echo.
echo 1. RELOAD THE EXTENSION:
echo    - Go to: chrome://extensions/
echo    - Find "ClassRoom Helper"
echo    - Click reload icon 🔄
echo.
echo 2. OPEN A YOUTUBE VIDEO:
echo    - Example: "Introduction to Calculus"
echo    - Or any educational video
echo.
echo 3. CAPTURE CONTENT:
echo    - Click the extension icon
echo    - Use "Capture Board" or select text
echo    - Add some notes in the Notes tab
echo.
echo 4. WAIT FOR SYNC:
echo    - Extension will show "✅ Synced to DoubtTree"
echo    - Wait 10-15 seconds for web app to poll
echo.
echo 5. CHECK WEB APP:
echo    - Open: http://localhost:3000
echo    - Your topic should appear!
echo    - Click on it to see notes
echo.
echo 6. TEST ONE-WAY:
echo    - Delete the note in extension (Notes tab)
echo    - Refresh web app
echo    - Note should STILL be there! ✅
echo.
echo ========================================
echo   READY TO TEST!
echo ========================================
echo.
echo Press any key to open the web app...
pause >nul
start http://localhost:3000
