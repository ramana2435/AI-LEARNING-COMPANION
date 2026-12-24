@echo off
echo ========================================
echo   Update Groq API Key
echo ========================================
echo.
echo INSTRUCTIONS:
echo.
echo 1. Go to: https://console.groq.com/keys
echo 2. Click "Create API Key"
echo 3. Copy the new key
echo 4. Open this file in Notepad:
echo    doubttree-web\.env.local
echo.
echo 5. Replace the old key with your new key:
echo    GROQ_API_KEY=gsk_your_new_key_here
echo.
echo 6. Save the file
echo 7. Restart the server (Ctrl+C then npm run dev)
echo.
echo Current .env.local location:
echo %CD%\doubttree-web\.env.local
echo.
echo Opening .env.local file now...
notepad "doubttree-web\.env.local"
echo.
echo ========================================
echo After updating:
echo 1. Stop the server (Ctrl+C in server window)
echo 2. Start again: cd doubttree-web  then  npm run dev
echo 3. Test again: http://localhost:3001/test-api.html
echo ========================================
pause
