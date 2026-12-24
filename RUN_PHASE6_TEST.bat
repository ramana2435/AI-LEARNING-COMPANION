@echo off
REM Phase 6 Testing Launcher
REM This script opens all necessary test files for Phase 6 validation

echo ========================================
echo Phase 6 Testing Launcher
echo ========================================
echo.

echo Opening test files in your default browser...
echo.

REM Open the main test page
echo [1/2] Opening Telugu test page...
start "" "test-phase6-telugu.html"
timeout /t 2 /nobreak >nul

REM Open the quick test page
echo [2/2] Opening quick test page...
start "" "quick-phase6-test.html"
timeout /t 2 /nobreak >nul

echo.
echo ========================================
echo Test pages opened successfully!
echo ========================================
echo.
echo NEXT STEPS:
echo.
echo 1. In Chrome, go to chrome://extensions
echo 2. Find "DoubtTree AI" and click Reload
echo 3. On quick-phase6-test.html:
echo    - Click "Run Full Test" button
echo    - Check the output for Telugu content
echo.
echo 4. On test-phase6-telugu.html:
echo    - Open DoubtTree sidebar
echo    - Start Class Session
echo    - Select Telugu language
echo    - Wait 30 seconds
echo    - End Class and Generate Notes
echo.
echo 5. Verify Telugu output with technical terms preserved
echo.
echo See PHASE_6_TEST_CHECKLIST.md for detailed instructions
echo.
pause
