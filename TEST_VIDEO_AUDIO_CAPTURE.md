# 🎥 Test Video Audio Capture - Quick Guide

## ✅ What Was Upgraded

**OLD:** Captured text from YouTube captions only
**NEW:** Captures AUDIO from video/meet/educational platform!

---

## 🚀 Quick Test (3 minutes)

### Step 1: Reload Extension
```
1. Go to chrome://extensions/
2. Find "ClassRoom Helper"
3. Click RELOAD button
```

### Step 2: Test with YouTube Video
```
1. Go to YouTube.com
2. Play ANY educational video (e.g., search "python tutorial")
3. Open ClassRoom Helper sidebar
4. Go to Class tab
5. Click "Start Class"
6. Wait 5 seconds
7. Check "Speech:" status
```

**Expected Result:**
```
✅ Speech: Video Audio (Live)
✅ Speech segments counter increases
✅ No need to enable captions!
```

### Step 3: Generate Notes
```
1. Let video play for 30+ seconds
2. Click "End Class & Generate Notes"
3. Wait for notes generation
```

**Expected Result:**
```
✅ Notes generated from video audio
✅ Content matches what was said in video
✅ No dependency on captions!
```

---

## 🎯 Advanced Tests

### Test 2: Google Meet (if available)
```
1. Join a Google Meet
2. Start Class in extension
3. Speech: Should show "Video Audio (Live)"
4. Counter increases as people talk
```

### Test 3: Any Video Website
```
1. Go to any site with <video> element
2. Start Class
3. Should capture audio from video
```

### Test 4: Fallback to Captions
```
1. Go to page with NO video
2. Start Class
3. Should fallback to "YouTube Captions"
```

---

## 📊 What to Check

### Speech Status Messages:

| Status | Meaning | Action Needed |
|--------|---------|---------------|
| "Video Audio (Live)" | ✅ Capturing audio from video | None - working! |
| "YouTube Captions" | ⚠️ Fallback mode | Normal if no video |
| "Detecting video/audio..." | 🔄 Searching for video | Wait a moment |
| "No video found" | ❌ No video on page | Use different page |

### Speech Segments Counter:
- Should increase as video plays
- Each segment = few seconds of audio
- More segments = more content captured

---

## 🐛 Troubleshooting

### Problem: "No video found"
**Solution:**
- Make sure video is playing
- Try a different video/platform
- Will fallback to captions if available

### Problem: Counter not increasing
**Solution:**
- Check if video has audio (not muted)
- Try refreshing page
- Check console for errors (F12)

### Problem: Speech says "Unavailable"
**Solution:**
- Video might not have started yet
- Press play on the video
- Extension will detect it

---

## ✅ Success Criteria

You'll know it works when:
1. ✅ Speech status shows "Video Audio (Live)"
2. ✅ Counter increases as video plays
3. ✅ Generated notes contain video content
4. ✅ Works WITHOUT enabling captions
5. ✅ Works on multiple platforms

---

## 📝 Console Logs to Look For

Open DevTools (F12) and check for:

```
✅ [ClassNotes-TabAudio] Tab Audio Capture Module v3 loaded
✅ [ClassNotes-TabAudio] Found video element
✅ [ClassNotes-TabAudio] Audio stream captured from video
✅ [ClassNotes-TabAudio] Recognition started
✅ [ClassNotes-TabAudio] Transcribed: "..."
✅ [ClassNotes-TabAudio] Chunk #X: Y words
```

---

## 🎉 Expected Improvements

### Before (Caption-Based):
- Only YouTube with captions
- Manual caption enable
- Timing issues

### After (Video Audio):
- **Any platform** with video
- **Automatic** detection
- **Real-time** transcription
- **Better accuracy**

---

## 🔧 Technical Details

### What's Capturing:
✅ Audio from `<video>` or `<audio>` element
✅ Real-time transcription using Speech API
✅ Automatic fallback to captions if needed

### What's NOT Capturing:
❌ NOT your microphone
❌ NOT system audio (only tab audio)
❌ NOT recording audio (only text)

---

## 📞 Report Issues

If something doesn't work:

1. **Check console** (F12) for errors
2. **Share screenshot** of Speech status
3. **Share console logs** with `[ClassNotes-TabAudio]` prefix
4. **Mention platform** (YouTube, Meet, etc.)

---

**Ready to test? Reload extension and play a YouTube video!** 🎥
