@echo off
echo.
echo ============================================================
echo  PHASE 4 OCR BUG FIX - TESTING GUIDE
echo ============================================================
echo.
echo FIX APPLIED:
echo  [*] Added comprehensive [ClassNotes-OCR] logging
echo  [*] Added separate OCR chunks counter to UI
echo  [*] Fixed DOM element references
echo  [*] Enhanced error tracking
echo.
echo ============================================================
echo  TESTING INSTRUCTIONS
echo ============================================================
echo.
echo 1. RELOAD EXTENSION
echo    chrome://extensions/ -^> Refresh ClassRoom Helper
echo.
echo 2. OPEN YOUTUBE VIDEO
echo    Video with clear text slides
echo    Example: "Now let's actually use AI"
echo.
echo 3. OPEN CONSOLE (F12)
echo    Watch for [ClassNotes-OCR] logs
echo.
echo 4. START CLASS NOTES
echo    Class tab -^> Select language -^> Start Class
echo.
echo 5. WAIT 8-16 SECONDS
echo    Visual captures should increase
echo    OCR chunks should increase (NEW!)
echo.
echo ============================================================
echo  WHAT TO LOOK FOR
echo ============================================================
echo.
echo CONSOLE LOGS (F12):
echo  [ClassNotes-OCR] FRAME_RECEIVED
echo  [ClassNotes-OCR] FRAME_READY - Size: XX KB
echo  [ClassNotes-OCR] OCR_REQUEST_STARTED
echo  [ClassNotes-OCR] OCR_REQUEST_SUCCESS
echo  [ClassNotes-OCR] OCR_TEXT_EXTRACTED - "text..."
echo  [ClassNotes-OCR] OCR_CHUNK_CREATED
echo  [ClassNotes-OCR] OCR_CHUNK_STORED
echo  [ClassNotes-OCR] OCR_MESSAGE_SENT
echo  [ClassNotes-OCR] OCR_MESSAGE_RECEIVED
echo  [ClassNotes-OCR] ✅ OCR chunk #1 added successfully
echo.
echo SIDEBAR UI (NEW 4 COUNTERS):
echo  Speech segments: 21+
echo  Visual captures: 2+
echo  OCR chunks: 1+       ← NEW! Should increase
echo  Selected texts: 0
echo.
echo ============================================================
echo  SUCCESS CRITERIA
echo ============================================================
echo.
echo Phase 4 OCR is FIXED when:
echo  ✅ Console shows [ClassNotes-OCR] pipeline logs
echo  ✅ OCR chunks counter increases (was stuck at 0)
echo  ✅ Console shows actual text: "Now let's..."
echo  ✅ Speech segments still increasing (Phase 3 works)
echo.
echo ============================================================
echo  TROUBLESHOOTING
echo ============================================================
echo.
echo IF OCR CHUNKS STAY AT 0:
echo  1. Check console for which stage fails
echo  2. Verify video has CLEAR VISIBLE TEXT
echo  3. Check Groq API key in Options
echo  4. Look for OCR_ERROR in console
echo.
echo IF NO [ClassNotes-OCR] LOGS:
echo  1. Extension not reloaded properly
echo  2. Reload chrome://extensions/
echo  3. Close and reopen YouTube
echo.
echo ============================================================
echo.
echo Read full report: PHASE_4_OCR_BUG_FIX_REPORT.md
echo.
pause
