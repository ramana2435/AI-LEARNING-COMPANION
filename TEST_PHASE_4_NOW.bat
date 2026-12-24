@echo off
echo ============================================================
echo  PHASE 4 TESTING: Visual Capture + OCR for Class Notes
echo ============================================================
echo.
echo Phase 4 implementation is COMPLETE. Integration finished.
echo.
echo Changes made:
echo  [*] Message listeners added to sidebar.js
echo  [*] stopVisualCapture integrated into endClassSession
echo  [*] initVisualCapture integrated into restoreClassSession  
echo  [*] updateClassNotesStats updated for visualCaptureCount
echo  [*] All syntax checks PASSED
echo.
echo ============================================================
echo  TEST INSTRUCTIONS
echo ============================================================
echo.
echo 1. RELOAD EXTENSION
echo    - Open chrome://extensions/
echo    - Find "ClassRoom Helper"
echo    - Click refresh icon
echo.
echo 2. OPEN YOUTUBE VIDEO WITH TEXT
echo    - Educational video with slides/diagrams
echo    - Khan Academy, Coursera, programming tutorials work best
echo.
echo 3. START CLASS NOTES
echo    - Open extension sidebar
echo    - Go to "Class" tab
echo    - Select language (Telugu)
echo    - Click "Start Class"
echo.
echo 4. VERIFY VISUAL CAPTURE WORKS
echo    Expected after 30 seconds:
echo    - Visual captures: 3-4 (increases every 8 seconds)
echo    - OCR chunks: 1+ (when text visible on screen)
echo    - Speech segments: 3+ (Phase 3 still working)
echo.
echo 5. CHECK CONSOLE LOGS
echo    Open F12, look for:
echo    [ClassNotes-Visual] Captured video frame 1
echo    [ClassNotes-Visual] OCR extracted: "..."
echo.
echo ============================================================
echo  SUCCESS CRITERIA
echo ============================================================
echo.
echo Phase 4 is PASS when:
echo  [*] Visual captures count increases (every 8 sec)
echo  [*] OCR chunks extracted when text visible
echo  [*] Real OCR text in console logs
echo  [*] Duplicates prevented (same slide not stored twice)
echo  [*] Speech capture still works (Phase 3)
echo  [*] No console errors
echo.
echo ============================================================
echo  WHAT TO LOOK FOR
echo ============================================================
echo.
echo GOOD SIGNS:
echo  * Visual Status: "Ready" (green)
echo  * OCR Status: "Ready" or "Captured" (green)
echo  * Visual captures: 1, 2, 3, 4... (increasing)
echo  * Console: "[ClassNotes-Visual] Captured video frame"
echo.
echo BAD SIGNS:
echo  * Visual captures stuck at 0
echo  * Console errors (red text)
echo  * "No video element found" message
echo  * OCR chunks stuck at 0 (when text visible)
echo.
echo ============================================================
echo  TROUBLESHOOTING
echo ============================================================
echo.
echo IF VISUAL CAPTURES = 0:
echo  - Check console for "Module injected successfully"
echo  - Try different YouTube video
echo  - Reload extension
echo.
echo IF OCR CHUNKS = 0:
echo  - Video must have VISIBLE TEXT (slides, code)
echo  - Not blank screens or photos
echo  - Check Groq API key in Options
echo.
echo IF SPEECH BROKEN:
echo  - Phase 4 should NOT affect Phase 3
echo  - Check video has captions enabled
echo.
echo ============================================================
echo.
echo Read full guide: PHASE_4_TESTING_GUIDE.md
echo.
pause
