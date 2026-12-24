@echo off
echo.
echo ========================================
echo   AI-Structured Board Content Test
echo ========================================
echo.
echo This will open the extension to test the new AI structuring feature.
echo.
echo STEPS TO TEST:
echo 1. Make sure Groq API key is configured
echo 2. Open a YouTube video (any programming lecture)
echo 3. Click the violet capture button
echo 4. Watch the Board tab:
echo    - First: Raw OCR content appears
echo    - Then: "Structuring content with AI..." notice
echo    - Finally: Nicely formatted, structured content!
echo.
echo EXPECTED RESULT:
echo - Code snippets in proper code blocks
echo - Clear headings and sections
echo - File names organized in lists
echo - Better formatting than raw OCR
echo.
echo Press any key to open Chrome Extensions page...
pause >nul

start chrome://extensions/

echo.
echo Now:
echo 1. Refresh the ClassRoom Helper extension
echo 2. Go to any YouTube programming lecture
echo 3. Test the capture!
echo.
pause
