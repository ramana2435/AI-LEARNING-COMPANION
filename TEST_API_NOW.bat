@echo off
echo ========================================
echo   Testing Groq API
echo ========================================
echo.
echo Opening test page in browser...
echo.
start http://localhost:3001/QUICK_API_TEST.html
echo.
echo ========================================
echo INSTRUCTIONS:
echo 1. Click "Test Simple Question" first
echo 2. Check if you see "SUCCESS! AI responded"
echo 3. If it works, click "Test Quiz Generation"  
echo 4. Check if you see real JavaScript questions
echo.
echo If you see ERRORS:
echo - Check the error code (401 = bad API key)
echo - Check internet connection
echo - Try getting new API key from console.groq.com
echo ========================================
pause
