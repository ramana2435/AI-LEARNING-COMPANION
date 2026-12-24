# CLASS NOTES MODE - PHASE 3 TESTING GUIDE

## Speech/Audio Capture & Transcription Testing

**Phase:** 3 of 9  
**Testing Time:** 15-20 minutes  
**Status:** Ready for Testing

---

## 🎯 What to Test

Phase 3 adds **real speech/transcript capture** from YouTube captions and HTML5 video tracks. You'll verify that:

1. Speech capture detects available captions
2. Real caption text is captured and stored
3. Timestamps are accurate
4. Duplicates are prevented
5. Session restoration works
6. Existing features still work

---

## 📋 Prerequisites

1. **Extension Loaded:**
   - Chrome → chrome://extensions/
   - Developer mode ON
   - Extension loaded

2. **Test Videos Ready:**
   - YouTube video with captions enabled
   - YouTube video without captions
   - Regular webpage (no video)

---

## 🧪 Test Sequence

### TEST 1: YouTube Video with Captions (5 minutes)

**Goal:** Verify speech capture works on YouTube

**Steps:**
1. Open a YouTube educational video (e.g., "Khan Academy Python Tutorial")
2. **Enable captions** (click CC button at bottom of video)
3. Verify captions appear on video
4. Click extension floating button to open sidebar
5. Click "🎓 Class" tab
6. Select language (e.g., Telugu or English)
7. Click "▶ Start Class Notes"
8. **Watch the Speech status carefully:**
   - Should show "Detecting..." (orange, pulsing) for 1-2 seconds
   - Then should change to "Capturing" (green)
   - Source should show "YouTube Captions"
9. **Play the video for 30 seconds**
10. Watch the "Speech segments" counter
11. It should increase: 0 → 1 → 2 → 3...
12. **Open browser console (F12)**
13. Look for messages like: `Speech chunk captured (1): "..."`
14. Let it capture ~10 chunks
15. Click "⏹ End Class Notes"

**Expected Results:**
- ✅ Status changes from "Detecting..." to "Capturing"
- ✅ Source shows "YouTube Captions"
- ✅ Speech counter increases (real numbers, not 0)
- ✅ Console shows chunk messages
- ✅ No errors in console
- ✅ End button returns to idle state

**Screenshot:** Capture the active state showing "Speech segments: 10" or similar

---

### TEST 2: Check Captured Chunk Data (2 minutes)

**Goal:** Verify real data is stored

**Steps:**
1. With the YouTube video from Test 1 still open
2. Open browser console (F12)
3. Paste this command:
   ```javascript
   chrome.storage.local.get(['classSessionState'], (result) => {
     console.log('Speech chunks:', result.classSessionState.speechChunks);
     console.log('Total chunks:', result.classSessionState.speechChunks.length);
     result.classSessionState.speechChunks.slice(0, 3).forEach(chunk => {
       console.log(`Chunk ${chunk.id}:`, {
         timestamp: chunk.timestamp,
         text: chunk.text,
         source: chunk.source
       });
     });
   });
   ```
4. Press Enter

**Expected Results:**
- ✅ Console shows array of chunks
- ✅ Each chunk has: id, timestamp, text, source, createdAt
- ✅ Text field contains real caption text (not empty, not fake)
- ✅ Timestamp is a number (e.g., 12, 45, 78...)
- ✅ Source is "youtube-captions"

**Screenshot:** Console output showing chunk data

---

### TEST 3: Duplicate Prevention (3 minutes)

**Goal:** Verify same caption not captured twice

**Steps:**
1. Start Class Notes on YouTube video with captions
2. Play video for 10 seconds
3. **Pause the video**
4. Let the same caption stay on screen for 5 seconds
5. Check console for messages
6. Check speech counter

**Expected Results:**
- ✅ Speech counter does NOT continuously increase while paused
- ✅ Console shows: "Duplicate chunk ignored" (if caption re-renders)
- ✅ Same text not stored multiple times

---

### TEST 4: Session Restoration (5 minutes)

**Goal:** Verify speech chunks survive page refresh

**Steps:**
1. Start Class Notes on YouTube video with captions
2. Capture ~5 speech chunks
3. Note the speech counter value (e.g., "Speech segments: 5")
4. **Press F5 to refresh the entire page**
5. Wait for page to load
6. Click extension floating button
7. Click "🎓 Class" tab
8. **Check the speech counter**
9. Play video for another 10 seconds
10. **Watch the counter**

**Expected Results:**
- ✅ Session is restored (active state, timer running)
- ✅ Speech counter shows 5 chunks (NOT reset to 0)
- ✅ Status shows "Capturing" again
- ✅ New chunks added: 6, 7, 8...
- ✅ No duplicate chunks created

**Critical:** If counter resets to 0, restoration failed!

---

### TEST 5: YouTube Video WITHOUT Captions (3 minutes)

**Goal:** Verify graceful fallback

**Steps:**
1. Find a YouTube video without captions or disable captions
2. Open the video
3. Start Class Notes
4. Watch Speech status

**Expected Results:**
- ✅ Status shows "Detecting..." for 2-3 seconds
- ✅ Then changes to "Unavailable" (red)
- ✅ Source shows "—"
- ✅ Speech counter stays at 0
- ✅ **Class Notes continues** (no crash)
- ✅ Timer still runs
- ✅ Other features still work

---

### TEST 6: Non-Video Page (2 minutes)

**Goal:** Verify works on static pages

**Steps:**
1. Open a static webpage (Wikipedia, blog, news site)
2. Start Class Notes
3. Watch Speech status

**Expected Results:**
- ✅ Status shows "Detecting..." briefly
- ✅ Then "Unavailable"
- ✅ Speech counter = 0
- ✅ No errors in console
- ✅ Class Notes continues normally

---

### TEST 7: Existing Features Compatibility (5 minutes)

**Goal:** Verify no breaking changes

**Steps:**
1. **With Class Notes active and speech capturing:**
2. Click "📋 Board" tab
3. Click floating button to capture board/screen
4. Verify OCR works
5. Go back to "🎓 Class" tab
6. Click "💬 Chat" tab
7. Type "What is Python?" and send
8. Verify AI response works
9. Go back to "🎓 Class" tab
10. Click "📒 Doubts" tab
11. Verify saved doubts appear
12. Go back to "🎓 Class" tab
13. Verify speech counter still updating

**Expected Results:**
- ✅ Board OCR still works
- ✅ Chat AI still works
- ✅ Doubts tab still works
- ✅ Speech capture continues in background
- ✅ No new errors in console

---

## 📊 Testing Checklist

Quick checklist to confirm Phase 3 is working:

### Core Functionality:
- [ ] YouTube captions detected (status shows "Capturing")
- [ ] Speech counter increases with real numbers
- [ ] Real caption text captured (verified in console)
- [ ] Timestamps are accurate
- [ ] Source shows "YouTube Captions"
- [ ] Chunks persist after page refresh
- [ ] Duplicates are prevented

### Error Handling:
- [ ] Unavailable status when no captions
- [ ] No crashes on non-video pages
- [ ] Graceful fallback when captions disabled

### Existing Features:
- [ ] Board tab OCR still works
- [ ] Chat tab AI still works
- [ ] Doubts tab still works
- [ ] Floating button still works
- [ ] Timer still works

### Performance:
- [ ] No lag or freezing during capture
- [ ] No excessive console errors
- [ ] Page loads normally

---

## 🚨 Common Issues

### Issue 1: Status Stuck on "Detecting..."
**Likely Cause:** Captions not enabled  
**Solution:**
1. Check if captions button (CC) is enabled on video
2. Click CC button to enable
3. Verify captions appear on video
4. Wait 2-3 seconds
5. Should change to "Capturing"

### Issue 2: Speech Counter Stays at 0
**Likely Cause:** No caption source available  
**Solution:**
1. Verify video has captions available
2. Enable captions if available
3. Try different YouTube video
4. Check console for errors

### Issue 3: Console Error: "Failed to inject speech capture module"
**Likely Cause:** Extension not loaded properly  
**Solution:**
1. Go to chrome://extensions/
2. Find ClassRoom Helper
3. Click refresh/reload icon
4. Refresh the webpage
5. Try again

### Issue 4: Chunks Lost After Refresh
**Likely Cause:** Storage not saving  
**Solution:**
1. Check Chrome Storage permissions
2. Verify extension has storage access
3. Check console for storage errors

---

## 🔍 Debugging Commands

### Check if Speech Capture Module Loaded:
```javascript
// Paste in console
console.log('Testing speech capture module...');
window.postMessage({ action: 'initSpeechCapture', sessionId: 'debug-test' }, '*');
// Wait 2 seconds, check for status messages
```

### View All Captured Chunks:
```javascript
chrome.storage.local.get(['classSessionState'], (result) => {
  if (!result.classSessionState) {
    console.log('❌ No active session');
    return;
  }
  
  const chunks = result.classSessionState.speechChunks;
  console.log(`✅ Total chunks: ${chunks.length}`);
  
  chunks.forEach((chunk, index) => {
    console.log(`\nChunk ${index + 1}:`);
    console.log(`  Timestamp: ${chunk.timestamp}s`);
    console.log(`  Text: "${chunk.text}"`);
    console.log(`  Source: ${chunk.source}`);
  });
});
```

### Monitor Speech Status Updates:
```javascript
window.addEventListener('message', (event) => {
  if (event.data.action === 'speechStatus') {
    console.log(`📊 Speech Status: ${event.data.status} - ${event.data.message}`);
  }
  if (event.data.action === 'speechChunk') {
    console.log(`📝 New Chunk: "${event.data.chunk.text}"`);
  }
});
console.log('✅ Monitoring speech updates...');
```

---

## 📝 Test Report Template

After testing, report results:

```
PHASE 3 TEST RESULTS

✅ PASS / ❌ FAIL: YouTube caption detection
✅ PASS / ❌ FAIL: Speech counter increases
✅ PASS / ❌ FAIL: Real data captured (verified in console)
✅ PASS / ❌ FAIL: Timestamps accurate
✅ PASS / ❌ FAIL: Duplicate prevention
✅ PASS / ❌ FAIL: Session restoration after refresh
✅ PASS / ❌ FAIL: Unavailable status when no captions
✅ PASS / ❌ FAIL: Board tab still works
✅ PASS / ❌ FAIL: Chat tab still works
✅ PASS / ❌ FAIL: Doubts tab still works
✅ PASS / ❌ FAIL: No performance issues

Overall: ✅ PHASE 3 READY / ❌ NEEDS FIXES

Issues Found:
[Describe any issues or "None"]

Screenshots:
[Attach screenshots showing:]
1. Active capture state (Speech: Capturing, counter > 0)
2. Console output showing chunk data
3. Session restoration (counter preserved after refresh)
```

---

## ✅ Success Criteria

Phase 3 is successful if:

1. ✅ YouTube captions are detected and captured
2. ✅ Speech counter shows real numbers (not 0)
3. ✅ Console shows actual caption text in chunks
4. ✅ Timestamps are present in chunk data
5. ✅ Duplicates are prevented
6. ✅ **Chunks survive page refresh** (CRITICAL)
7. ✅ Unavailable status when no captions
8. ✅ **All existing features still work**
9. ✅ No performance lag or freezing
10. ✅ No breaking changes

If all 10 criteria pass, **Phase 3 is complete**! 🎉

---

## 🎓 Test Videos to Try

### Good Test Videos (Captions Available):
- Khan Academy (educational, clear captions)
- MIT OpenCourseWare lectures
- Crash Course (popular educational series)
- TED-Ed animations
- Any YouTube tutorial with auto-generated captions

### Videos to Avoid for Initial Testing:
- Music videos (often no captions)
- Live streams (captions may be delayed)
- Non-English videos (unless testing language detection)

---

## 🚀 Next Steps After Testing

1. **If All Tests Pass:**
   - Report: "Phase 3 Complete - Ready for Phase 4"
   - Proceed to Phase 4 (Visual Content Capture)

2. **If Tests Fail:**
   - Document which tests failed
   - Provide console error messages
   - Provide screenshots
   - Report for fixes

3. **If Partial Pass:**
   - Note which tests passed
   - Document specific issues
   - Determine if blocking or minor

---

**Testing Time Required:** 15-20 minutes  
**Prepared By:** Kiro AI Assistant  
**Date:** September 30, 2026  
**Phase:** 3 of 9
