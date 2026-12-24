@echo off
echo.
echo ============================================================
echo  PHASE 5 TESTING: Context Integration
echo ============================================================
echo.
echo Phase 5 is COMPLETE - Context integration implemented
echo.
echo What was done:
echo  [*] Created class-notes-context.js module
echo  [*] Speech deduplication (90%% threshold, 5s window)
echo  [*] OCR deduplication (85%% threshold, 15s window)
echo  [*] Chronological timeline builder
echo  [*] Technical content preservation
echo  [*] Context statistics
echo  [*] Integration with sidebar.js
echo.
echo ============================================================
echo  TEST INSTRUCTIONS
echo ============================================================
echo.
echo 1. RELOAD EXTENSION
echo    chrome://extensions/ -^> Refresh ClassRoom Helper
echo.
echo 2. OPEN YOUTUBE LECTURE
echo    Educational video with speech and text slides
echo.
echo 3. OPEN CONSOLE (F12)
echo    Watch for [ClassNotes-Context] logs
echo.
echo 4. START CLASS NOTES
echo    Class tab -^> Select language -^> Start Class
echo.
echo 5. LET IT CAPTURE (30+ seconds)
echo    Speech segments should increase
echo    Visual captures should increase
echo    OCR chunks should increase
echo.
echo 6. END CLASS SESSION
echo    Click "End Class ^& Generate Notes"
echo.
echo 7. CHECK CONSOLE LOGS
echo    Look for context building messages
echo.
echo ============================================================
echo  WHAT TO LOOK FOR IN CONSOLE
echo ============================================================
echo.
echo ON SESSION END:
echo  [ClassNotes] Building final lecture context...
echo  [ClassNotes-Context] Context Integration Module loaded
echo  [ClassNotes-Context] Building lecture context...
echo  [ClassNotes-Context] Raw input: 46 speech, 2 OCR, 0 selected
echo  [ClassNotes-Context] Deduplicating 46 speech chunks...
echo  [ClassNotes-Context] Speech deduplicated: 46 -^> 35 (removed 11)
echo  [ClassNotes-Context] Deduplicating 2 OCR chunks...
echo  [ClassNotes-Context] OCR deduplicated: 2 -^> 1
echo  [ClassNotes-Context] Building timeline from 35 + 1 + 0...
echo  [ClassNotes-Context] Timeline built: 36 items
echo  [ClassNotes-Context] ✅ Context built in 23ms
echo  [ClassNotes-Context] Estimated 8500 characters
echo  [ClassNotes] ✅ Final context ready for note generation
echo  [ClassNotes] Context: 36 items, 8500 chars
echo.
echo ============================================================
echo  SUCCESS CRITERIA
echo ============================================================
echo.
echo Phase 5 is PASS when:
echo  ✅ Console shows [ClassNotes-Context] logs
echo  ✅ Context built successfully
echo  ✅ Speech duplicates removed
echo  ✅ OCR duplicates removed
echo  ✅ Timeline created
echo  ✅ Character count ^> 0
echo  ✅ No console errors
echo  ✅ Existing features still work
echo.
echo ============================================================
echo  VERIFY CONTEXT IN STORAGE
echo ============================================================
echo.
echo In browser console (F12), run:
echo.
echo chrome.storage.local.get(['classSessionState'], (r) =^> {
echo   console.log('Context:', r.classSessionState.lectureContext);
echo   console.log('Timeline:', r.classSessionState.lectureContext?.timeline);
echo   console.log('Stats:', r.classSessionState.lectureContext?.statistics);
echo });
echo.
echo Expected output:
echo  Context: { sessionId, timeline, speech, visual, ... }
echo  Timeline: [ { type: 'speech', ... }, { type: 'visual', ... } ]
echo  Stats: { cleanedSpeechChunks: 35, cleanedOcrChunks: 1, ... }
echo.
echo ============================================================
echo  TROUBLESHOOTING
echo ============================================================
echo.
echo IF NO CONTEXT LOGS:
echo  - Extension not reloaded properly
echo  - Reload chrome://extensions/
echo  - Check class-notes-context.js loaded
echo.
echo IF CONTEXT = NULL:
echo  - No speech or OCR captured
echo  - Verify speech/OCR working first
echo  - Check Phase 3 and Phase 4 tests
echo.
echo IF DUPLICATES NOT REMOVED:
echo  - Check similarity thresholds
echo  - View raw vs cleaned counts in logs
echo  - Normal behavior for unique content
echo.
echo ============================================================
echo.
echo Read full report: PHASE_5_COMPLETION_REPORT.md
echo.
pause
