# 🎙️ Hybrid Speech Capture System v2.0

## Overview

The extension now uses a **hybrid speech capture system** that automatically chooses the best method:

1. **Primary: Captions** (YouTube captions, video tracks)
2. **Fallback: Speech Recognition** (Web Speech API)

## How It Works

### Automatic Detection Flow

```
Start Class Notes
    ↓
Check for Captions (5 seconds)
    ↓
    ├─ Captions Found? → Use Captions ✅
    │
    └─ No Captions? → Use Speech Recognition 🎤
```

### Priority System

1. **YouTube Captions** (highest quality, most accurate)
2. **HTML5 Video Tracks** (good quality)
3. **Speech Recognition** (fallback, works with ANY audio)

## User Experience

### Scenario 1: Video WITH Captions
```
[ClassNotes-Captions] ✅ YouTube captions detected and active
Source: YouTube Captions
Speech: Unavailable (user must enable CC)
```
**User Action:** Click the CC button on the video

### Scenario 2: Video WITHOUT Captions
```
[ClassNotes-Speech] No captions found, initializing Speech Recognition fallback...
[ClassNotes-Speech] 🎤 Speech Recognition started
Source: Speech Recognition
```
**User Action:** Allow microphone permission when prompted

## Benefits

✅ **Works with ALL videos** (with or without captions)  
✅ **Automatic fallback** (no user configuration needed)  
✅ **Best quality** (uses captions when available)  
✅ **Universal compatibility** (works with any audio source)

## Technical Details

### Caption Wait Time
- **5 seconds**: Time to wait for captions before falling back to speech recognition
- Configurable in `CONFIG.captionWaitTime`

### Speech Recognition Settings
- **Language**: English (US) by default
- **Continuous**: Yes (keeps listening)
- **Interim Results**: Yes (real-time transcription)
- **Auto-restart**: Yes (continues if interrupted)

### Error Handling

| Error | Behavior |
|-------|----------|
| No speech detected | Auto-restart recognition |
| Microphone denied | Show error message |
| Recognition failed | Log error, show status |

## Console Messages

### Captions Mode
```
[ClassNotes-Captions] ✅ YouTube captions detected and active
[ClassNotes-Captions] Caption detected: "Welcome to the lecture..."
```

### Speech Recognition Mode
```
[ClassNotes-Speech] 🎤 Speech Recognition started
[ClassNotes-Speech] 📝 Transcribed: "Welcome to the lecture..."
```

## Browser Support

### Speech Recognition Support
- ✅ Chrome/Edge (full support)
- ✅ Safari (partial support)
- ❌ Firefox (not supported yet)

### Fallback Behavior
If speech recognition is not supported:
- Shows message: "Speech Recognition not supported"
- User must manually provide captions

## Testing

### Test with Captions
1. Load any YouTube video with captions
2. Start Class Notes
3. Wait 2-3 seconds
4. Enable CC button
5. See captions being captured

### Test without Captions
1. Load video without captions (or disable CC)
2. Start Class Notes
3. Wait 5 seconds
4. Allow microphone permission
5. See speech recognition transcription

## Configuration

Edit `lecture-speech-capture.js`:

```javascript
const CONFIG = {
  speechRecognition: {
    language: 'en-US',        // Change for other languages
    continuous: true,          // Keep listening
    interimResults: true,      // Show real-time results
    maxAlternatives: 1        // Number of alternatives
  },
  captionWaitTime: 5000       // Wait time (ms) before fallback
};
```

## Permissions Required

### For Captions
- ✅ No permissions needed

### For Speech Recognition
- 🎤 **Microphone permission** (requested automatically)
- Browser will show: "classroomhelper.com wants to use your microphone"
- Click **Allow**

## Accuracy Comparison

| Method | Accuracy | Speed | Requirements |
|--------|----------|-------|--------------|
| YouTube Captions | 95-99% | Instant | CC enabled |
| Speech Recognition | 80-90% | Real-time | Microphone |

## Troubleshooting

### No Captions Captured
1. Click CC button on video
2. Play the video (not paused)
3. Check video has captions

### Speech Recognition Not Starting
1. Check browser support (Chrome/Edge)
2. Allow microphone permission
3. Check microphone is working
4. Wait 5 seconds after starting

### Poor Speech Recognition Quality
- Use external microphone (better than laptop mic)
- Reduce background noise
- Speak clearly near microphone
- Consider using captions instead

## Advanced: Multi-Language Support

To enable other languages:

```javascript
speechRecognition: {
  language: 'es-ES',  // Spanish
  // or 'fr-FR',      // French
  // or 'de-DE',      // German
  // or 'ja-JP',      // Japanese
  // or 'zh-CN',      // Chinese
}
```

## Version History

### v2.0.0 (Current)
- ✅ Hybrid caption + speech recognition
- ✅ Automatic fallback
- ✅ Works with any video

### v1.0.0
- Caption-only system
- Required manual CC enable
- No fallback for videos without captions

---

**You no longer need to worry about videos without captions!** 🎉
