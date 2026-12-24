@echo off
echo ================================================
echo  TEST PAUSE/RESUME FEATURE
echo ================================================
echo.
echo NEW FEATURE: Pause and Resume Note Taking
echo.
echo WHAT'S NEW:
echo   - Orange "Pause Note Taking" button (⏸)
echo   - Green "Resume Note Taking" button (▶)
echo   - Timer stops during pause
echo   - Paused time NOT counted in final duration
echo   - Speech/OCR capture stops when paused
echo.
echo ================================================
echo  TESTING STEPS
echo ================================================
echo.
echo 1. RELOAD EXTENSION
echo    - Open chrome://extensions
echo    - Find "ClassRoom Helper"
echo    - Click Reload button
echo.
start chrome://extensions
timeout /t 3 >nul
echo.
echo 2. START CLASS SESSION
echo    - Go to any webpage (Google Meet, YouTube, etc.)
echo    - Open extension sidebar
echo    - Go to "Class" tab
echo    - Click "Start Class Notes"
echo.
echo 3. TEST PAUSE
echo    - Wait 10 seconds
echo    - Click "Pause Note Taking" (orange button)
echo    - Verify:
echo      * Timer stops
echo      * Button changes to green "Resume"
echo      * Recording indicator dims
echo      * Context shows "Paused" (yellow)
echo.
echo 4. TEST RESUME
echo    - Wait 5 seconds (timer should stay at 10)
echo    - Click "Resume Note Taking" (green button)
echo    - Verify:
echo      * Timer continues from 10 seconds
echo      * Button changes back to orange "Pause"
echo      * Recording indicator brightens
echo      * Context shows "Collecting" (green)
echo.
echo 5. VERIFY TIMER ACCURACY
echo    - Let run 10 more seconds (total active: 20 sec)
echo    - Click "End Class & Generate Notes"
echo    - Check: Final duration should be 20 seconds (NOT 25)
echo.
echo ================================================
echo  EXPECTED BEHAVIOR
echo ================================================
echo.
echo ACTIVE STATE:
echo   - Orange "Pause" button visible
echo   - Timer running
echo   - Recording indicator bright
echo   - Context: "Collecting" (green)
echo   - Speech/OCR captures working
echo.
echo PAUSED STATE:
echo   - Green "Resume" button visible
echo   - Timer frozen
echo   - Recording indicator dimmed
echo   - Context: "Paused" (yellow)
echo   - Speech/OCR captures stopped
echo.
echo ================================================
echo  QUICK CALCULATION TEST
echo ================================================
echo.
echo Scenario: Active 30s → Pause 10s → Active 30s
echo Expected Duration: 60 seconds (NOT 70)
echo Paused time should be excluded!
echo.
echo ================================================
echo  TROUBLESHOOTING
echo ================================================
echo.
echo Issue: Buttons not showing
echo Fix: Make sure you reloaded the extension
echo.
echo Issue: Timer still running when paused
echo Fix: Check browser console for errors
echo.
echo Issue: Resume button not working
echo Fix: Try pausing and resuming again
echo.
echo ================================================
pause
