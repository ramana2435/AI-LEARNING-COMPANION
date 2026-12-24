@echo off
echo ================================================
echo  RELOAD CLASSROOM HELPER EXTENSION
echo ================================================
echo.
echo STEP 1: Open Chrome Extensions
echo   Opening chrome://extensions in your browser...
echo.
start chrome://extensions
timeout /t 2 >nul
echo.
echo ================================================
echo  MANUAL STEPS TO RELOAD
echo ================================================
echo.
echo 1. Find "ClassRoom Helper" card in the list
echo 2. Click the RELOAD button (circular arrow icon)
echo 3. Extension will reload with new tooltip
echo.
echo ================================================
echo  TEST THE NEW TOOLTIP
echo ================================================
echo.
echo 1. Go to any webpage (Google Meet, YouTube, etc.)
echo 2. Look for PURPLE FLOATING BUTTON (bottom-right)
echo 3. HOVER over the button (don't click yet)
echo 4. You should see TWO lines:
echo.
echo    ┌──────────────────────────────────────┐
echo    │ Capture board content                │
echo    ├──────────────────────────────────────┤
echo    │ 💡 Enable full screen for better     │
echo    │    results                           │
echo    └──────────────────────────────────────┘
echo.
echo 5. Click the button to open sidebar
echo 6. Hover again - should show "Close sidebar"
echo.
echo ================================================
echo  PREVIEW BEFORE RELOADING
echo ================================================
echo.
echo Want to see a preview first?
echo Press 'P' then ENTER to open preview
echo Press any other key to skip preview
echo.
choice /c PN /n /m "Press P for Preview or N to skip: "
if errorlevel 2 goto end
if errorlevel 1 goto preview

:preview
start "" "test-tooltip-preview.html"
echo.
echo Preview opened! Come back here when ready to reload extension.
echo.
pause

:end
echo.
echo ================================================
echo Ready to reload the extension now!
echo ================================================
pause
