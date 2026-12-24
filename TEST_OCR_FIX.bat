@echo off
REM Phase 4 OCR Fix Testing Script

echo ========================================
echo Phase 4 OCR Fix - Testing Guide
echo ========================================
echo.

echo STEP 1: Reload Extension
echo ------------------------
echo 1. Go to chrome://extensions
echo 2. Find "ClassRoom Helper"
echo 3. Click Reload button
echo.
pause

echo.
echo STEP 2: Open Test Video
echo ------------------------
echo Opening YouTube search for "data structures tutorial"...
start "" "https://www.youtube.com/results?search_query=data+structures+tutorial+with+slides"
echo.
echo Select a video with clear slides/text on screen
echo.
pause

echo.
echo STEP 3: Start Class Notes
echo ------------------------
echo 1. Open ClassRoom Helper sidebar
echo 2. Go to "Class Notes" tab
echo 3. Click "Start Class Session"
echo 4. Select Telugu or English
echo 5. Play the video
echo.
pause

echo.
echo STEP 4: Monitor OCR
echo ------------------------
echo Open Chrome DevTools (F12) and watch console for:
echo.
echo EXPECTED MESSAGES:
echo [ClassNotes-OCR] Loading Tesseract.js from CDN...
echo [ClassNotes-OCR] Tesseract.js worker ready
echo [ClassNotes-OCR] Running Tesseract recognition...
echo [ClassNotes-OCR] Tesseract result: XX chars
echo [ClassNotes-OCR] Extracted text preview: "..."
echo [ClassNotes-OCR] OCR chunk added successfully
echo.
echo CRITICAL CHECK:
echo - Speech segments should increase (hundreds)
echo - Visual captures should increase (dozens)
echo - OCR chunks should increase (when text visible on screen)
echo.
echo If OCR chunks stay at 0:
echo - Check console for errors
echo - Verify slide has readable text
echo - Wait at least 10-15 seconds
echo.
pause

echo.
echo STEP 5: Verify OCR Chunks
echo ------------------------
echo Run this in Console (F12):
echo.
echo chrome.storage.local.get(['classSessionState'], result =^> {
echo   console.log('OCR Chunks:', result.classSessionState.ocrChunks.length);
echo   if (result.classSessionState.ocrChunks.length ^> 0) {
echo     console.log('First chunk:', result.classSessionState.ocrChunks[0].text);
echo   }
echo });
echo.
pause

echo.
echo ========================================
echo SUCCESS CRITERIA
echo ========================================
echo.
echo [X] No "document is not defined" errors
echo [X] Tesseract.js loads successfully
echo [X] OCR chunks counter increases from 0
echo [X] Console shows extracted text preview
echo [X] Speech capture still works
echo [X] Visual capture still works
echo [X] No regressions in Board/Chat/Doubts
echo.
echo See PHASE_4_OCR_FIX_REPORT.md for detailed testing
echo.
pause
