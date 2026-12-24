# 🧪 Test Speech Capture Fixes - Quick Start

## ⚡ 5-Minute Test

### 1. Reload Extension (30 seconds)
```
1. Open: chrome://extensions/
2. Find: ClassRoom Helper
3. Click: Reload button (↻)
```

### 2. Open YouTube Video (30 seconds)
```
1. Search: "Khan Academy" or "Crash Course"
2. Pick any video with CC button
3. Enable CC button (white/highlighted)
4. PAUSE the video
```

### 3. Start Class Session (30 seconds)
```
1. Click: ClassRoom Helper extension icon
2. Open sidebar
3. Go to: "Class Notes" tab
4. Click: "Start Class Session"
```

### 4. Check Status (30 seconds)
```
Look at Speech section:
✅ Status: Should show "Capturing" or "Active" 
✅ Source: Should show "YouTube Captions"
✅ Count: 0 (video is paused, no text yet)

❌ BAD: Status shows "Unavailable" = FIX DIDN'T WORK
```

### 5. Play Video (3 minutes)
```
1. Play the YouTube video
2. Watch the Speech count
3. ✅ Should increase as captions appear
4. ✅ Every few seconds, count goes up
```

### 6. Check Console (1 minute)
```
1. Press F12 → Console tab
2. Look for: "[ClassNotes] ✅ Speech chunk #X captured"
3. ✅ Should see captured text in quotes
4. Example: "captured: In this video we'll learn..."
```

---

## ✅ Success = All These True

- [ ] Status shows "Capturing" when captions enabled
- [ ] Count is 0 when video paused
- [ ] Count increases when video plays
- [ ] Console shows speech chunks with text
- [ ] No "Unavailable" status (unless CC is OFF)

---

## ❌ Failure = Any of These

- [ ] Status shows "Unavailable" even with CC ON
- [ ] Count stays at 0 during video playback
- [ ] Console shows errors or no speech chunks
- [ ] Text in chunks is empty or undefined

---

## 📊 Report Results

### If Success:
```
✅ "Speech capture working!"
✅ "Sample text: [paste from console]"
✅ "Final counts - Speech: X, Visual: Y, OCR: Z"
✅ "Ready for Phase 5"
```

### If Failure:
```
❌ "Speech capture still broken"
❌ [Paste console logs]
❌ [Screenshot of Class Notes UI]
❌ Video URL: [paste link]
```

---

## 🎯 What Was Fixed

### The Problem:
- Speech detection required caption TEXT to be visible
- But text only shows during video playback
- So detection failed when video was paused
- Led to false "unavailable" status

### The Fix:
- Now checks CC button state (ON/OFF)
- Not whether text is currently visible
- Detection succeeds as soon as CC is enabled
- Capture starts automatically when video plays

---

## 🚨 Common Issues

### "Status still shows Unavailable"
→ Make sure CC button is actually ON (white/highlighted)
→ Reload extension after making changes

### "Count stays at 0"
→ Play the video! Text only appears during playback
→ Check video actually has captions showing

### "Console has no logs"
→ Make sure you're on the right tab (YouTube tab, not sidebar)
→ Try closing and reopening sidebar

### "Settings button doesn't work"
→ Check browser popup blocker
→ Check background service worker console
→ Try reloading extension

---

## 📝 Other Tests (Optional)

### Test OCR (2 minutes)
```
While class session running:
✅ Visual count should increase
✅ OCR count should increase
✅ Both work independently of speech
```

### Test Board (1 minute)
```
1. Switch to "Board" tab
2. Click "Capture Video Frame"
3. ✅ Should see extracted text
```

### Test Chat (1 minute)
```
1. Switch to "Chat" tab
2. Ask: "What is photosynthesis?"
3. ✅ Should get AI response
```

---

## 🎉 Next Steps After Testing

### If All Tests Pass:
→ Report success
→ Share sample text and counts
→ Ready to start Phase 5 (Context Integration)

### If Any Test Fails:
→ Share detailed console logs
→ Screenshot the UI showing the issue
→ Report which specific test failed
→ DO NOT start Phase 5

---

**Total Test Time**: ~5-10 minutes  
**Critical Tests**: Speech capture working  
**Files to Open**: TEST_SPEECH_CAPTURE.html (detailed checklist)

