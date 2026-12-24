# Phase 4 Testing Guide: Visual/Slide Capture + OCR

## ✅ Phase 4 Implementation COMPLETE

All integration work has been completed:
- ✅ Message listeners added to sidebar.js
- ✅ stopVisualCapture() integrated into endClassSession()
- ✅ initVisualCapture() integrated into restoreClassSession()
- ✅ updateClassNotesStats() updated to show visualCaptureCount
- ✅ All syntax checks passed

---

## 🎯 Test Objective

Verify that visual frames are being captured from video, OCR is extracting text, and results are stored correctly.

**Success Criteria:**
1. Visual capture count increases over time (every 8 seconds)
2. OCR chunks are extracted when text is visible on screen
3. Duplicate text is not stored repeatedly
4. Speech capture (Phase 3) continues to work
5. Existing features (Board, Chat, Doubts) still work

---

## 📋 Pre-Test Checklist

### 1. Reload Extension
```
1. Open chrome://extensions/
2. Find "ClassRoom Helper"
3. Click refresh icon 🔄
4. Verify "Errors" button does not appear
```

### 2. Check Console for Errors
```
F12 → Console tab
Look for red errors
Should see: "[ClassNotes] Modules loaded successfully"
```

---

## 🧪 Test Procedure

### Test 1: Visual Capture Initialization

1. **Open YouTube video with visible text/slides**
   - Good test video: Educational video with slides/diagrams
   - Example: Khan Academy, Coursera lectures, programming tutorials

2. **Open ClassRoom Helper sidebar**
   - Click extension icon
   - Should see 4 tabs: Board | Chat | Doubts | Class

3. **Start Class Notes session**
   - Switch to "Class" tab
   - Select language (Telugu recommended)
   - Click "Start Class" button

4. **Verify visual capture starts**
   ```
   Expected UI changes:
   - Status changes from "Idle" to "Session Active"
   - Timer starts: 00:00:00
   - Visual Status: "Ready" (green)
   - OCR Status: "Ready" (green)
   - Speech Status: "Capturing" (green)
   ```

### Test 2: Frame Capture Verification

1. **Let video play for at least 30 seconds**
   - Frames should be captured every 8 seconds
   - Watch "Visual captures" counter

2. **Expected behavior:**
   ```
   After 8 seconds:  Visual captures: 1
   After 16 seconds: Visual captures: 2
   After 24 seconds: Visual captures: 3
   After 32 seconds: Visual captures: 4
   ```

3. **Check console logs:**
   ```
   F12 → Console
   Look for:
   [ClassNotes-Visual] Captured video frame 1
   [ClassNotes-Visual] Captured video frame 2
   [ClassNotes-Visual] Captured video frame 3
   ```

### Test 3: OCR Text Extraction

1. **Use video with clear visible text**
   - Slides with titles, bullet points
   - Programming code on screen
   - Diagrams with labels

2. **Expected OCR behavior:**
   ```
   When text is visible:
   - OCR Status changes to "Processing" (blue)
   - Then "Captured" (green)
   - Console shows: "[ClassNotes-Visual] OCR extracted: [text preview]"
   ```

3. **Check OCR chunks in console:**
   ```javascript
   // In browser console, run:
   chrome.storage.local.get(['classSessionState'], (result) => {
     console.log('OCR Chunks:', result.classSessionState.ocrChunks);
   });
   ```

   Expected output:
   ```javascript
   [
     {
       id: "ocr_session123_frame1_1234567890",
       text: "Introduction to Machine Learning",
       timestamp: 8,
       source: "video-frame-ocr",
       confidence: 0.89,
       frameId: "frame_...",
       createdAt: 1234567890
     },
     // More chunks...
   ]
   ```

### Test 4: Duplicate Prevention

1. **Pause video on slide with text**
   - Let it capture same frame multiple times (16+ seconds)

2. **Expected behavior:**
   ```
   Visual captures: increases (4, 5, 6...)
   OCR chunks: should NOT increase (stays at same count)
   
   Console should show:
   "[ClassNotes-Visual] Duplicate OCR text detected (similarity: 98%), skipping"
   ```

### Test 5: Phase 3 Still Works

1. **Verify speech capture continues**
   ```
   Speech Status: "Capturing" (green)
   Speech Source: "YouTube Captions"
   Speech segments: increases over time
   ```

2. **Check speech chunks still captured:**
   ```javascript
   chrome.storage.local.get(['classSessionState'], (result) => {
     console.log('Speech Chunks:', result.classSessionState.speechChunks);
   });
   ```

### Test 6: End Session

1. **Click "End Class" button**

2. **Expected behavior:**
   ```
   - Visual Status: "Idle"
   - OCR Status: "Idle"
   - Speech Status: "Idle"
   - Timer stops
   - UI returns to idle state
   - All counters reset to 0
   
   Console logs:
   "[ClassNotes-Visual] Visual capture stopped"
   "[ClassNotes-Speech] Speech capture stopped"
   ```

### Test 7: Existing Features Not Broken

1. **Test Board tab**
   - Capture screenshot → Should work
   - OCR should extract text → Should work

2. **Test Chat tab**
   - Send message → Should get response

3. **Test Doubts tab**
   - Select text → Click "?" icon → Should open popup

---

## 🔍 Console Log Reference

### Success Logs to Look For:

```
[ClassNotes] Visual capture module initialization requested
[ClassNotes-Visual] Injecting visual capture module...
[ClassNotes-Visual] Module injected successfully
[ClassNotes-Visual] Found video element: <video>
[ClassNotes-Visual] Starting visual capture, interval: 8000ms
[ClassNotes-Visual] Video frame capture started
[ClassNotes-Visual] Captured video frame 1 (640x360)
[ClassNotes-Visual] Frame changed by 24.5%, requesting OCR...
[ClassNotes-Visual] OCR requested for frame_...
[ClassNotes-Visual] OCR extracted (confidence 0.91): "Introduction to Programming..."
[ClassNotes-Visual] Added OCR chunk #1
```

### Error Logs to Watch Out For:

```
❌ "[ClassNotes-Visual] No video element found"
   → Video not detected, may not work on this site

❌ "[ClassNotes-Visual] OCR failed: [error]"
   → Check Groq API key, might need fallback OCR

❌ "Uncaught ReferenceError: visualCaptureState is not defined"
   → Module not injected properly, reload extension

❌ "Cannot read property 'textContent' of null"
   → DOM element missing, check sidebar.html
```

---

## 📊 Test Results Template

Copy this and fill in your results:

```
=== PHASE 4 TEST RESULTS ===

Date: _______________
Tester: _______________
Video URL: _______________

✅ PASS / ❌ FAIL

[ ] Test 1: Visual capture initialized
    Visual Status: ___________
    OCR Status: ___________
    
[ ] Test 2: Frame capture working
    Visual captures after 30 sec: ___________
    Expected: 3-4
    
[ ] Test 3: OCR text extracted
    Number of OCR chunks: ___________
    Sample text extracted: ___________
    
[ ] Test 4: Duplicates prevented
    Visual captures: _____ (should increase)
    OCR chunks: _____ (should stay same for same slide)
    
[ ] Test 5: Speech capture still works
    Speech segments: ___________
    Speech source: ___________
    
[ ] Test 6: End session works
    All statuses returned to idle: [ ] Yes [ ] No
    
[ ] Test 7: Existing features work
    Board OCR: [ ] Works [ ] Broken
    Chat: [ ] Works [ ] Broken
    Doubts: [ ] Works [ ] Broken

OVERALL: [ ] PHASE 4 PASS [ ] PHASE 4 FAIL

Notes:
_______________________________________________
_______________________________________________
_______________________________________________
```

---

## 🐛 Troubleshooting

### Issue: Visual captures stay at 0

**Diagnosis:**
```
1. Check console for "[ClassNotes-Visual] Module injected"
   - If missing: Module not loaded
   
2. Check console for "No video element found"
   - If present: Site doesn't have video element
   
3. Check manifest.json has lecture-visual-capture.js
   - Should be in web_accessible_resources
```

**Fix:**
```
1. Reload extension (chrome://extensions/)
2. Try different video site
3. Check content.js has startVisualCapture() call
```

### Issue: OCR chunks stay at 0

**Diagnosis:**
```
1. Check if frames are being captured
   - Visual captures should increase
   
2. Check console for "OCR requested"
   - If missing: Frames not triggering OCR
   
3. Check console for "OCR failed"
   - If present: OCR service error
```

**Fix:**
```
1. Use video with CLEAR VISIBLE TEXT
   - Slides with titles work best
   - Not blank screens or photos
   
2. Check Groq API key is valid
   - Open Options → Verify API key
   
3. Check background.js console
   - Might show actual OCR errors
```

### Issue: "ReferenceError: calculateSimilarity is not defined"

**Fix:**
```
Function exists in sidebar.js at line ~1270
Reload extension to ensure new code loaded
```

### Issue: Speech capture broken after Phase 4

**Check:**
```
1. Speech status in UI
2. Console logs for "[ClassNotes-Speech]"
3. Video has captions enabled
```

**Fix:**
```
Phase 4 should not affect Phase 3
If broken, check content.js for conflicts
Verify initSpeechCapture() still called
```

---

## 📝 Notes for Testers

1. **Best test videos:**
   - Khan Academy lectures (clear slides)
   - Programming tutorials (code on screen)
   - Educational content with text overlays

2. **Poor test videos:**
   - Music videos (no text)
   - Movies/TV shows (minimal text)
   - Gaming streams (text too small)

3. **Frame capture interval:**
   - Set to 8 seconds to balance performance
   - May miss very fast slide changes
   - This is expected behavior

4. **OCR accuracy:**
   - Depends on text clarity and size
   - Groq Vision most accurate
   - May fall back to OCR.space or Tesseract
   - Confidence scores vary (0.7-0.95)

5. **Duplicate detection:**
   - Uses 85% text similarity threshold
   - Normalized text (lowercase, no punctuation)
   - May occasionally store similar but different text

---

## ✅ Phase 4 Completion Criteria

Phase 4 is COMPLETE when:

1. ✅ Visual captures count increases every 8 seconds
2. ✅ OCR chunks extracted when text visible
3. ✅ Real OCR text stored in ocrChunks[]
4. ✅ Duplicates prevented (same slide not stored repeatedly)
5. ✅ Speech capture (Phase 3) still works
6. ✅ Existing features (Board, Chat, Doubts) not broken
7. ✅ No console errors during normal operation

**DO NOT claim Phase 4 complete unless:**
- Visual captures > 0 (actual frames captured)
- OCR chunks > 0 (real text extracted)
- Tested on real YouTube video with text

---

## 🚀 After Phase 4 Success

Once Phase 4 passes all tests:

1. Create PHASE_4_COMPLETION_REPORT.md
2. Document actual test results
3. Include screenshots showing:
   - Visual captures increasing
   - OCR chunks captured
   - Console logs
4. Move to Phase 5: Text Selection Capture

---

## Need Help?

If tests fail:
1. Check console for specific errors
2. Verify all files modified correctly
3. Ensure extension reloaded after changes
4. Try different test videos
5. Check Groq API key is valid
