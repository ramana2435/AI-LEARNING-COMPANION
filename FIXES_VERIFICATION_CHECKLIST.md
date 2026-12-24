# ✅ Fixes Verification Checklist

## Pre-Test Setup

### 1. Reload Extension
- [ ] Go to `chrome://extensions/`
- [ ] Find "ClassRoom Helper"
- [ ] Click reload button (↻)
- [ ] Verify no errors in extension

### 2. Prepare Environment
- [ ] Open YouTube (youtube.com)
- [ ] Find video with captions (Khan Academy, Crash Course, etc.)
- [ ] Verify CC button is available
- [ ] Open DevTools (F12) → Console tab

---

## Critical Tests

### Test A: Captions Detection ✅ PRIORITY 1

**Setup**:
- [ ] Enable CC button on YouTube (white/highlighted)
- [ ] PAUSE the video
- [ ] Open extension sidebar
- [ ] Go to "Class Notes" tab

**Action**:
- [ ] Click "Start Class Session"

**Verify Immediately** (before playing video):
- [ ] Speech Status shows "Capturing" or "Active" ❌ NOT "Unavailable"
- [ ] Speech Source shows "YouTube Captions"
- [ ] Speech Count is 0 (video paused, no text yet)
- [ ] Console shows: `[ClassNotes] ✅ Captions ENABLED - ready to capture`

**Result**: PASS / FAIL / NOTES: __________

---

### Test B: Capture During Playback ✅ PRIORITY 1

**Action**:
- [ ] Play the YouTube video
- [ ] Watch for 30-60 seconds
- [ ] Monitor Speech count

**Verify**:
- [ ] Speech count increases (not stuck at 0)
- [ ] Count goes up every few seconds
- [ ] Console shows: `[ClassNotes] ✅ Speech chunk #1 captured`
- [ ] Console shows actual text in quotes: "In this video..."

**Sample Chunk Text** (paste from console):
```
_________________________________________________
_________________________________________________
```

**Final Speech Count**: __________

**Result**: PASS / FAIL / NOTES: __________

---

### Test C: Captions Disabled Guidance ✅ PRIORITY 2

**Setup**:
- [ ] DISABLE CC button on YouTube (gray/not highlighted)
- [ ] Refresh page or open new video
- [ ] Open extension sidebar → Class Notes

**Action**:
- [ ] Start Class Session

**Verify**:
- [ ] Status shows "Unavailable"
- [ ] Message provides guidance: "Click CC button" or similar
- [ ] Console shows: `[ClassNotes] ⚠️ Captions available but DISABLED`

**Then Enable CC**:
- [ ] Click CC button to enable
- [ ] Wait 5 seconds

**Verify**:
- [ ] Status changes to "Capturing" (detection recovered)
- [ ] Source shows "YouTube Captions"

**Result**: PASS / FAIL / NOTES: __________

---

### Test D: OCR Independence ✅ PRIORITY 2

**Setup**:
- [ ] Class session already running from previous test
- [ ] Video playing

**Verify** (at the same time):
- [ ] Visual Status shows "Capturing"
- [ ] Visual Count increases (frame captures)
- [ ] OCR Status shows "Processing" or "Ready"
- [ ] OCR Count increases (text extraction)
- [ ] Console shows: `[ClassNotes-OCR] ✅ OCR chunk #X added successfully`

**Verify Independence**:
- [ ] OCR works even if speech is 0
- [ ] Visual works even if speech fails
- [ ] All three counters independent

**Final Counts**:
- Speech: __________
- Visual: __________
- OCR: __________

**Result**: PASS / FAIL / NOTES: __________

---

### Test E: Settings Button ✅ PRIORITY 3

**Action**:
- [ ] Click gear/settings icon in sidebar top-right
- [ ] Watch for popup blocker notification

**Verify**:
- [ ] Options page opens in new tab
- [ ] See "Groq API Key" field
- [ ] See "OCR.space API Key" field
- [ ] Can type and save settings

**If Failed**:
- [ ] Check browser popup blocker
- [ ] Check background service worker console
- [ ] Try reloading extension

**Result**: PASS / FAIL / NOTES: __________

---

## Regression Tests

### Verify No Breaking Changes ✅

**Board Tab**:
- [ ] Switch to "Board" tab
- [ ] Click "Capture Video Frame"
- [ ] OCR text appears
- [ ] Can copy text

**Chat Tab**:
- [ ] Switch to "Chat" tab
- [ ] Ask question: "What is photosynthesis?"
- [ ] Get AI response from Groq
- [ ] Can send follow-up questions

**Notes Tab**:
- [ ] Switch to "Notes" tab
- [ ] See any saved doubts (if any exist)
- [ ] Can export notes
- [ ] Storage working

**Result**: PASS / FAIL / NOTES: __________

---

## Console Log Analysis

### Must See These Logs ✅

**Speech Detection**:
```
[ ] [ClassNotes] Initializing speech capture...
[ ] [ClassNotes] Caption button found, aria-pressed: true
[ ] [ClassNotes] ✅ Captions ENABLED - ready to capture
[ ] [ClassNotes] ✅ YouTube captions detected and active
```

**Speech Capture**:
```
[ ] [ClassNotes] 📝 Capturing caption at Xs: "actual text here..."
[ ] [ClassNotes] ✅ Speech chunk #1 captured: "text..." (Xs)
[ ] [ClassNotes] ✅ Speech chunk #2 captured: "text..." (Xs)
```

**OCR Processing**:
```
[ ] [ClassNotes-OCR] TESSERACT_UNAVAILABLE - Using fallback OCR methods
[ ] [ClassNotes-OCR] Using custom OCR.space API key (500 req/day)
[ ] [ClassNotes-OCR] ✅ OCR.space extraction SUCCESS
[ ] [ClassNotes-OCR] ✅ OCR chunk #X added successfully
```

**Must NOT See**:
```
[ ] NO "model_decommissioned" errors
[ ] NO "TypeError: Cannot read properties of null"
[ ] NO repeated "Sync manager unavailable" spam (minor)
```

---

## Known Acceptable Issues

### Non-Critical (Can Ignore):

✅ **Sync manager retries**: Console shows "ℹ️ Sync manager not available yet"
- Expected: Backend not running
- Impact: None - local storage works fine
- Status: Cosmetic, deferred

✅ **Tesseract CDN warnings**: Network errors loading tesseract
- Expected: Files already local, just network noise
- Impact: None - OCR.space is primary
- Status: Non-critical, fallback working

---

## Final Verification

### All Critical Tests Must Pass ✅

- [ ] Test A: Detection succeeds with CC ON
- [ ] Test B: Chunks captured during playback
- [ ] Test C: Guidance when captions OFF
- [ ] Test D: OCR works independently
- [ ] Test E: Settings button opens

### Counts Must Increase ✅

- [ ] Speech count > 0 after playing video
- [ ] Visual count > 0 during session
- [ ] OCR count > 0 during session

### No Regressions ✅

- [ ] Board tab works
- [ ] Chat tab works
- [ ] Notes tab works
- [ ] DoubtTree popup works

---

## Test Results Summary

**Date Tested**: __________________  
**YouTube Video URL**: __________________  
**Video Duration Watched**: __________ minutes

### Pass/Fail:
- Test A (Detection): ☐ PASS ☐ FAIL
- Test B (Capture): ☐ PASS ☐ FAIL
- Test C (Guidance): ☐ PASS ☐ FAIL
- Test D (OCR): ☐ PASS ☐ FAIL
- Test E (Settings): ☐ PASS ☐ FAIL
- Regressions: ☐ NONE ☐ FOUND

### Overall Result:
☐ **ALL TESTS PASSED** - Ready for Phase 5  
☐ **SOME TESTS FAILED** - Need more fixes  
☐ **MAJOR ISSUES** - Rollback required

---

## What to Report

### If All Pass ✅:
```
✅ Speech capture working!
✅ Sample text: [paste from console]
✅ Final counts: Speech: X, Visual: Y, OCR: Z
✅ No regressions detected
✅ Ready for Phase 5 (Context Integration)
```

### If Any Fail ❌:
```
❌ Test [letter] failed: [description]
❌ [Paste relevant console logs]
❌ [Attach screenshot of Class Notes UI]
❌ Video URL: [paste link]
❌ Expected: [what should happen]
❌ Actual: [what happened]
```

---

## Phase 5 Gate

### Requirements to Proceed:

✅ All 5 critical tests PASS  
✅ Speech chunks contain real text  
✅ Counts increase during playback  
✅ No regressions in existing features  
✅ Console logs show successful capture  

**DO NOT START PHASE 5 until all requirements met!**

---

**Estimated Test Time**: 10-15 minutes  
**Critical Path**: Tests A and B must pass  
**Documentation**: Save this checklist with results filled in
