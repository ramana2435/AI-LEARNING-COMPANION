@echo off
color 0A
echo.
echo ================================================================
echo   GROQ API MODEL FIX - TESTING GUIDE
echo ================================================================
echo.
echo PROBLEM FIXED:
echo   - Deprecated models (llama-3.1-8b, llama3-8b-8192) replaced
echo   - Updated to current working models (gpt-oss-20b, gpt-oss-120b)
echo   - All API calls should work now!
echo.
echo ================================================================
echo.
echo STEP 1: RELOAD EXTENSION
echo.
echo   1. Open Chrome/Edge
echo   2. Go to: chrome://extensions/ (or edge://extensions/)
echo   3. Find "ClassRoom Helper"
echo   4. Click the REFRESH icon (circular arrow)
echo   5. Make sure it says "Errors: 0"
echo.
pause
echo.
echo ================================================================
echo.
echo STEP 2: TEST API KEY
echo.
echo   Opening extension options page...
echo.
timeout /t 2 /nobreak >nul
start chrome "chrome-extension://YOUR_EXTENSION_ID/options.html"
echo.
echo   In the options page:
echo   1. Your API key should be saved already
echo   2. Click "Test API Key" button
echo   3. Should show: "API key works! Groq replied: ..."
echo.
echo   If it says API key invalid:
echo   - Get new key from: https://console.groq.com/keys
echo   - Paste it and save
echo   - Test again
echo.
pause
echo.
echo ================================================================
echo.
echo STEP 3: TEST CHATBOT
echo.
echo   1. Go to YouTube
echo   2. Open sidebar (click floating button)
echo   3. Go to Chat tab
echo   4. Ask a question like: "What is JavaScript?"
echo   5. You should get a response (no errors)
echo.
set /p chat="Did chatbot work? (Y/N): "
echo.

if /i "%chat%"=="Y" (
  echo.
  echo ✅ SUCCESS! Chatbot is working with new models!
  echo.
) else (
  echo.
  echo ❌ Chatbot still not working. Checking issues...
  echo.
  echo Common issues:
  echo   1. Extension not reloaded - Go back to Step 1
  echo   2. API key invalid - Get new key from Groq
  echo   3. Rate limit - Wait 1 minute and try again
  echo   4. Network issue - Check internet connection
  echo.
  echo Open browser console (F12) and look for:
  echo   - Red error messages
  echo   - "API Error" or "Model" errors
  echo   - Network failures
  echo.
)

pause
echo.
echo ================================================================
echo.
echo STEP 4: TEST EXPLANATIONS
echo.
echo   1. Go to Board tab in sidebar
echo   2. If you have board content, double-click any word
echo   3. Should get explanation (no model errors)
echo.
set /p explain="Did explanations work? (Y/N): "
echo.

if /i "%explain%"=="Y" (
  echo.
  echo ✅ SUCCESS! Explanations working with new models!
  echo.
) else (
  echo.
  echo Check console for specific error messages.
  echo.
)

pause
echo.
echo ================================================================
echo.
echo STEP 5: CHECK CONSOLE FOR CONFIRMATION
echo.
echo   1. Press F12 in Chrome
echo   2. Go to Console tab
echo   3. Try asking a chat question
echo   4. Look for these messages:
echo.
echo   ✅ GOOD (Should see):
echo      "Trying chat model 'openai/gpt-oss-20b'"
echo      "Chat succeeded with model 'openai/gpt-oss-20b'"
echo.
echo   ❌ BAD (Should NOT see):
echo      "llama-3.1-8b-instant"
echo      "llama3-8b-8192"
echo      "Model has been decommissioned"
echo      "Model does not exist"
echo.
pause
echo.
echo ================================================================
echo.
echo FINAL RESULTS
echo.
echo Did you see the NEW model names in console?
echo   (openai/gpt-oss-20b or openai/gpt-oss-120b)
echo.
set /p newmodels="Saw new models in console? (Y/N): "
echo.

if /i "%newmodels%"=="Y" (
  echo.
  echo ════════════════════════════════════════════════════════════════
  echo   🎉 SUCCESS - FIX CONFIRMED!
  echo ════════════════════════════════════════════════════════════════
  echo.
  echo ✅ Extension using NEW working models
  echo ✅ No more deprecation errors
  echo ✅ Chat and explanations functional
  echo ✅ Ready to use!
  echo.
  echo Next steps:
  echo   - Test capture feature
  echo   - Try OCR on screenshots
  echo   - Use the extension normally
  echo.
  echo The Groq API issue is permanently fixed!
  echo.
) else (
  echo.
  echo ════════════════════════════════════════════════════════════════
  echo   ⚠️ STILL SEEING OLD MODELS
  echo ════════════════════════════════════════════════════════════════
  echo.
  echo If you're still seeing old model names:
  echo.
  echo 1. HARD RELOAD EXTENSION:
  echo    - Disable extension
  echo    - Re-enable extension
  echo    - Restart browser
  echo.
  echo 2. CLEAR EXTENSION DATA:
  echo    - Right-click extension icon
  echo    - Inspect popup (or background page)
  echo    - Application tab -^> Clear storage
  echo    - Reload extension
  echo.
  echo 3. VERIFY FILES UPDATED:
  echo    - Open background.js in notepad
  echo    - Search for "gpt-oss"
  echo    - Should find multiple occurrences
  echo    - If not found, files weren't saved properly
  echo.
)

pause
echo.
echo ════════════════════════════════════════════════════════════════
echo.
echo REFERENCE - NEW MODELS:
echo.
echo   Text Chat:       openai/gpt-oss-20b (Primary)
echo   Explanations:    openai/gpt-oss-120b (Primary)
echo   Fallback:        qwen/qwen3.8-27b
echo.
echo   OLD (Don't use): llama-3.1-8b-instant ❌
echo                    llama3-8b-8192 ❌
echo                    llama-3.3-70b ❌
echo.
echo ════════════════════════════════════════════════════════════════
echo.
pause
