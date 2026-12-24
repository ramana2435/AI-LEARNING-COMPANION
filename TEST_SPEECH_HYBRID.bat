@echo off
echo ========================================
echo   SPEECH CAPTURE V2 - HYBRID TEST
echo ========================================
echo.
echo This will test the new hybrid speech capture system
echo.
echo What to expect:
echo   1. Captions (if available) - Click CC button
echo   2. Speech Recognition (if no captions) - Allow microphone
echo.
echo ========================================
echo.
echo Opening test page in Chrome...
echo.
start chrome "test-speech-recognition.html"
echo.
echo ========================================
echo   TEST INSTRUCTIONS
echo ========================================
echo.
echo 1. Click "Start Listening" button
echo 2. Allow microphone when browser asks
echo 3. Speak clearly: "Hello, this is a test"
echo 4. Watch real-time transcription
echo.
echo If it works here, it will work in the extension!
echo.
echo ========================================
echo   EXTENSION TEST
echo ========================================
echo.
echo 1. Open Chrome: chrome://extensions
echo 2. Click "Reload" on ClassRoom Helper
echo 3. Open any YouTube video (with or without captions)
echo 4. Click capture button
echo 5. Wait for automatic detection
echo.
echo Videos WITH captions:
echo   - Click CC button when prompted
echo.
echo Videos WITHOUT captions:
echo   - Allow microphone when prompted
echo   - Wait 5 seconds for automatic fallback
echo.
echo ========================================
echo   CONSOLE LOGS TO CHECK
echo ========================================
echo.
echo Captions working:
echo   [ClassNotes-Captions] Caption detected: "text"
echo.
echo Speech recognition working:
echo   [ClassNotes-Speech] Transcribed: "text"
echo.
echo ========================================
echo.
pause
