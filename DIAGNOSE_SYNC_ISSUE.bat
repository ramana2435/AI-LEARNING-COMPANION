@echo off
echo ============================================
echo  CLASS NOTES SYNC DIAGNOSTIC
echo ============================================
echo.
echo This will help diagnose why class notes aren't showing
echo.
echo STEP 1: Open CHECK_API_NOTES.html to see what's in the API
echo   - If 0 notes: Generate notes in extension first
echo   - If has notes: Continue to step 2
echo.
start "" "CHECK_API_NOTES.html"
timeout /t 3 >nul
echo.
echo STEP 2: Check what your screenshot shows
echo   - "Captured Content" = OLD topic notes (text selection system)
echo   - Should see PURPLE "Class Notes from Extension" section ABOVE it
echo.
echo STEP 3: Open DoubtTree website and check:
echo   - Open: http://localhost:3000
echo   - Go to Notes tab
echo   - Press F12 for browser console
echo   - Look for: [NotesView] Loaded class notes from extension
echo.
echo STEP 4: Try generating fresh notes:
echo   - Open extension (click icon)
echo   - Go to Class tab
echo   - Click "Generate AI Notes"
echo   - Check extension console (F12) for: [ClassNotes-Sync] synced successfully
echo.
echo ============================================
echo  COMMON ISSUES
echo ============================================
echo 1. Server not running → Start with: npm run dev
echo 2. Server restarted → Notes lost (they're in memory)
echo 3. Extension console shows errors → API endpoint issue
echo 4. Website doesn't refresh → Manual refresh or wait 10 sec
echo.
pause
