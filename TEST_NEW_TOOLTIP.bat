@echo off
echo ================================================
echo  TESTING NEW TOOLTIP WITH TWO LINES
echo ================================================
echo.
echo This will show you the new tooltip design
echo.
echo WHAT'S NEW:
echo   1. First line: "Capture board content"
echo   2. Second line: "Enable full screen for better results"
echo   3. Light bulb emoji for visual appeal
echo   4. Subtle divider between lines
echo.
echo Opening preview...
start "" "test-tooltip-preview.html"
echo.
echo ================================================
echo  HOW TO TEST IN REAL EXTENSION
echo ================================================
echo.
echo 1. Open Chrome Extensions (chrome://extensions)
echo 2. Click "Reload" button on ClassRoom Helper card
echo 3. Go to any webpage (e.g., Google Meet)
echo 4. Look for purple floating button (bottom-right)
echo 5. HOVER over it - tooltip should show 2 lines
echo.
echo The tooltip will show:
echo   - "Capture board content"
echo   - "💡 Enable full screen for better results"
echo.
pause
