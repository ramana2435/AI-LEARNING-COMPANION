@echo off
echo ================================================================
echo   DEBUG: Text Selection Issue
echo ================================================================
echo.
echo INSTRUCTIONS:
echo 1. Open Chrome Developer Tools (F12)
echo 2. Go to Console tab
echo 3. Select your long text in the extension sidebar
echo 4. Look for these log messages:
echo.
echo    - "handlePageTextSelection called"
echo    - "Selected text: ... Length: XXX"
echo    - "Selection meets criteria"
echo    - "Triggering concept explanation"
echo.
echo If you DON'T see these logs, the selection is happening
echo inside the extension iframe (not the main page).
echo.
echo PROBLEM: Selections inside the sidebar don't trigger the handler!
echo SOLUTION: We need to add a selection handler IN the sidebar.
echo.
pause
