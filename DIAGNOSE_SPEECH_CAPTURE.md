# Speech Capture Diagnosis

## Root Cause Analysis

Based on code inspection, the speech capture system has the following flow:

### 1. **Initialization Flow** ✅ WORKING
```
sidebar.js: startClassSession()
  → initSpeechCapture()
  → postMessage('startSpeechCapture') to parent
  → content.js receives and calls startSpeechCapture()
  → Injects lecture-speech-capture.js
  → lecture-speech-capture.js loads and listens for 'initSpeechCapture'
```

**Status**: This flow appears to be working based on logs showing "Speech capture module injected"

### 2. **Detection Flow** ⚠️ PARTIAL ISSUE
```
lecture-speech-capture.js:
  → detectSpeechSource() runs every 2 seconds
  → detectYouTubeCaptions() checks for:
     a) Caption elements with text (.ytp-caption-segment)
     b) Video player existence
     c) Caption button state (aria-pressed="true")
```

**Identified Issues**:
- Detection is TOO STRICT - requires caption text to ALREADY be visible
- YouTube captions button might be enabled but video is paused
- 15-second timeout marking as "unavailable" may be too short
- No differentiation between "captions disabled" vs "video paused"

### 3. **Capture Flow** ❌ PRIMARY ISSUE
```
lecture-speech-capture.js:
  → captureCaptions() runs every 500ms
  → captureYouTubeCaptions() looks for caption element
  → ONLY captures if element has text > 5 chars
  → Compares with lastCaptionText to avoid duplicates
```

**ROOT CAUSE IDENTIFIED**:

The capture flow has a **chicken-and-egg problem**:

1. `detectYouTubeCaptions()` returns `false` if caption element has no text
2. This sets `currentSource` to `null`
3. `captureCaptions()` only runs if `currentSource` is set
4. So it NEVER captures when video is paused or captions are empty
5. After 15 seconds, it marks as "unavailable"

**The Fix Needed**:
- Detection should succeed if captions are ENABLED, even if not showing text yet
- Should differentiate "captions available but video paused" vs "no captions"
- Should provide actionable feedback: "Play video to capture captions"

### 4. **Message Forwarding** ✅ WORKING
```
lecture-speech-capture.js: sendChunk(chunk)
  → postMessage with action='speechChunk'
  → content.js receives and forwards to sidebar
  → sidebar.js receiveSpeechChunk(chunk)
  → Adds to classSessionState.speechChunks[]
```

**Status**: This flow is correct

---

## Specific Bugs Found

### Bug #1: Detection Too Restrictive
**File**: `lecture-speech-capture.js` line ~215
```javascript
// CURRENT CODE - TOO STRICT:
const captionElement = document.querySelector(CONFIG.youtube.captionSelector);
if (captionElement && captionElement.textContent.trim().length > 0) {
  return true;  // Only returns true if text exists NOW
}
```

**Problem**: Captions button might be ON, but video paused = no text = detection fails

**Fix**: Check if captions are enabled, not just if text is showing:
```javascript
// Check if captions are ENABLED (button pressed)
const captionButton = player.querySelector('.ytp-subtitles-button');
if (captionButton && captionButton.getAttribute('aria-pressed') === 'true') {
  return true;  // Captions available, just need to play video
}
```

### Bug #2: Misleading Status Messages
**File**: `lecture-speech-capture.js` line ~190

**Current**: Says "Waiting for captions..." even when captions button is OFF

**Fix**: Provide specific guidance:
- Captions OFF: "Enable CC button for captions"
- Captions ON, no text: "Play video to capture captions"
- No captions available: "Video has no captions"

### Bug #3: Timeout Too Aggressive
**File**: `lecture-speech-capture.js` line ~176

**Current**: 15-second timeout before marking "unavailable"

**Problem**: User might take 20 seconds to click play after starting session

**Fix**: Increase to 30 seconds, or remove timeout entirely if captions are enabled

---

## Settings Button Issue

### Separate Issue: Settings Not Opening

**File**: `sidebar.js` 
**Symptom**: Clicking "Open Settings" doesn't open options page

**Root Cause**: Need to verify the message handling chain:
```
sidebar.js: openOptionsBtn click
  → postMessage('openSettings') to parent
  → content.js receives
  → forwards to background.js
  → background.js chrome.runtime.openOptionsPage()
```

**Diagnosis Needed**: Check each step logs

---

## Background Sync Noise

**File**: Multiple files referencing sync manager
**Symptom**: Repeated "Sync manager unavailable" logs

**Root Cause**: Code is trying to use a sync manager that doesn't exist yet

**Fix Options**:
1. Remove sync manager references if not implemented
2. Add proper sync manager initialization
3. Silence retry logs if sync is optional

---

## Recommended Fixes (Priority Order)

### 1. **CRITICAL: Fix Speech Detection Logic**
- Detect captions based on button state, not text presence
- Provide actionable user feedback
- Don't mark as unavailable if captions are enabled

### 2. **HIGH: Improve Status Messages**
- "Enable CC button" when captions are off
- "Play video to capture" when captions on but no text
- "Capturing" when actively getting text

### 3. **MEDIUM: Settings Button**
- Verify message chain works
- Add fallback error handling
- Log each step for debugging

### 4. **LOW: Sync Manager Noise**
- Add proper initialization or remove
- Reduce log spam
- Ensure local capture works without sync

---

## Testing Plan

### Test 1: YouTube with Captions OFF
1. Start class session
2. Verify status shows "Enable CC button"
3. Don't mark as unavailable

### Test 2: YouTube with Captions ON, Video Paused
1. Enable captions
2. Start class session
3. Verify status shows "Play video to capture"
4. Play video
5. Verify chunks start appearing

### Test 3: YouTube with Captions ON, Video Playing
1. Enable captions
2. Play video
3. Start class session
4. Verify immediate capture
5. Verify chunk count increases

### Test 4: Video Without Captions
1. Find video with no captions
2. Start class session
3. Verify status shows "No captions available"
4. Don't keep retrying forever

---

## Files Requiring Changes

1. ✅ `lecture-speech-capture.js` - Fix detection logic
2. ✅ `lecture-speech-capture.js` - Improve status messages
3. ✅ `lecture-speech-capture.js` - Adjust timeout
4. ❓ `content.js` - Verify settings message forwarding
5. ❓ `background.js` - Verify options page opening
6. ❓ Multiple - Fix or remove sync manager

---

## Next Steps

1. Fix speech detection logic first (most critical)
2. Test with real YouTube video
3. Verify chunks actually appear
4. Then fix settings button
5. Finally clean up sync noise
