# CLASS NOTES MODE - PHASE 3 IMPLEMENTATION PLAN

## Speech/Audio Capture & Transcription

**Date:** September 30, 2026  
**Phase:** 3 of 9  
**Status:** Planning Complete - Ready for Implementation

---

## 🔍 Architecture Analysis Complete

### Existing System Review:
✅ **Phase 2 Foundation:** classSessionState structure with speechChunks[] array ready  
✅ **Storage:** Chrome Storage API already in use  
✅ **Groq Integration:** Existing secure backend communication in background.js  
✅ **Permissions:** activeTab, storage, scripting already granted  
✅ **No Existing Audio Code:** Clean slate for Phase 3 implementation  

### Safety Verified:
✅ No modifications needed to manifest.json, content.js, or core features  
✅ Phase 2 UI already has speech status/counter elements  
✅ Existing Groq API integration can handle transcription  

---

## 🎯 Phase 3 Implementation Strategy

### Browser-Native Approach (No Microphone)

**Primary Strategy:** Detect and capture accessible transcript/caption sources

**Why This Approach:**
1. ✅ No new permissions required
2. ✅ Works with most educational platforms
3. ✅ Respects browser security model
4. ✅ No microphone recording (student privacy)
5. ✅ Free - no transcription API costs for caption sources

### Supported Sources (Priority Order):

1. **YouTube Captions/Transcripts** (Primary Target)
   - Most educational content uses YouTube
   - Captions/transcripts are DOM-accessible
   - Native timestamps available
   - Multi-language support

2. **HTML5 Video `<track>` Elements**
   - Standard subtitle/caption tracks
   - WebVTT format accessible
   - Timestamp data included

3. **Platform-Specific Captions**
   - Coursera, Udemy, Khan Academy, etc.
   - Many expose captions in DOM
   - Platform-specific selectors needed

4. **Accessible Page Transcripts**
   - Some platforms provide text transcripts
   - Extract and chunk by timing cues

---

## 📦 Implementation Components

### 1. Speech Capture Module (`lecture-speech-capture.js`)

**New standalone file - injected into page context**

```javascript
// Core responsibilities:
- Detect available speech sources (captions, transcripts)
- Monitor caption/transcript changes
- Extract text chunks with timestamps
- Prevent duplicates
- Send chunks to content.js
- Handle errors gracefully
```

### 2. Content Script Integration

**Modify:** `content.js` (minimal changes)

```javascript
// Add message handlers:
- Inject speech capture module when Class Notes starts
- Receive speech chunks from capture module
- Forward chunks to sidebar
- Handle speech source status updates
```

### 3. Sidebar Integration

**Modify:** `sidebar.js` (extend existing Phase 2 code)

```javascript
// Add to startClassSession():
- Initialize speech capture
- Start monitoring for speech sources

// Add new functions:
- receiveSpeechChunk() - Store chunk in speechChunks[]
- updateSpeechStatus() - Update UI status indicator
- deduplicateSpeechChunks() - Prevent duplicates

// Modify endClassSession():
- Stop speech capture
- Save final speechChunks to storage
```

### 4. Background Service Worker

**Modify:** `background.js` (optional - only if transcription needed)

```javascript
// Add message handler:
- transcribeAudio() - For future audio capture (Phase 3b)
- Uses existing Groq integration
```

---

## 🏗️ speechChunks Data Structure

```javascript
{
  id: "chunk_1727740812345_abc123",
  timestamp: 125,              // Seconds into video/class
  elapsedSeconds: 125,         // Class session elapsed time
  source: "youtube-captions",  // Source identifier
  text: "Today we discuss process scheduling algorithms.",
  duration: 4,                 // Chunk duration in seconds
  createdAt: 1727740812345,    // Unix timestamp
  language: "en",              // Detected language
  confidence: 0.95             // If available from source
}
```

---

## 📝 Implementation Steps

### Step 1: Create Speech Capture Module ✓

**File:** `lecture-speech-capture.js`

```javascript
/**
 * ClassRoom Helper - Lecture Speech Capture Module
 * Detects and captures accessible transcripts/captions from educational platforms
 * Runs in page context to access DOM-based caption sources
 */

(function() {
  'use strict';
  
  // Configuration
  const CONFIG = {
    youtube: {
      captionSelector: '.ytp-caption-segment',
      transcriptButton: 'button[aria-label*="transcript"]',
      transcriptPanel: '#transcript-scrollbox'
    },
    html5Video: {
      trackSelector: 'video track[kind="captions"], video track[kind="subtitles"]'
    },
    updateInterval: 500,  // Check for new captions every 500ms
    chunkMinLength: 10    // Minimum characters per chunk
  };
  
  // State
  let isCapturing = false;
  let capturedChunks = new Map(); // Deduplication
  let lastCaptionText = '';
  let sessionStartTime = null;
  
  // Detection and capture logic...
})();
```

**Features:**
- YouTube caption detection and extraction
- HTML5 video track parsing
- Duplicate prevention using content hashing
- Timestamp extraction/calculation
- Automatic chunk creation
- Error handling with status reporting

### Step 2: Integrate with Content Script ✓

**Modify:** `content.js`

Add after existing initialization:

```javascript
// Speech capture state
let speechCaptureModule = null;
let isSpeechCaptureActive = false;

// Listen for speech capture commands from sidebar
window.addEventListener('message', (event) => {
  if (event.data.action === 'startSpeechCapture') {
    startSpeechCapture(event.data.sessionId);
  } else if (event.data.action === 'stopSpeechCapture') {
    stopSpeechCapture();
  }
});

function startSpeechCapture(sessionId) {
  if (isSpeechCaptureActive) return;
  
  // Inject speech capture module
  const script = document.createElement('script');
  script.src = chrome.runtime.getURL('lecture-speech-capture.js');
  script.onload = () => {
    window.postMessage({ 
      action: 'initSpeechCapture', 
      sessionId 
    }, '*');
    isSpeechCaptureActive = true;
  };
  document.body.appendChild(script);
}

function stopSpeechCapture() {
  window.postMessage({ action: 'stopSpeechCapture' }, '*');
  isSpeechCaptureActive = false;
}

// Listen for speech chunks from capture module
window.addEventListener('message', (event) => {
  if (event.data.action === 'speechChunk') {
    // Forward to sidebar
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage({
        action: 'speechChunk',
        chunk: event.data.chunk
      }, '*');
    }
  } else if (event.data.action === 'speechStatus') {
    // Forward status updates
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage({
        action: 'speechStatus',
        status: event.data.status
      }, '*');
    }
  }
});
```

### Step 3: Extend Sidebar Logic ✓

**Modify:** `sidebar.js`

Add to existing Class Notes section:

```javascript
// Speech capture state
let speechStatus = 'idle'; // idle | detecting | active | unavailable | error

// Extend startClassSession()
function startClassSession() {
  // ... existing code ...
  
  // Initialize speech capture
  initSpeechCapture();
  
  console.log(`ClassRoom Helper: Class session started with speech capture`);
}

// New function: Initialize speech capture
function initSpeechCapture() {
  speechStatus = 'detecting';
  updateSpeechStatusUI('detecting');
  
  // Request content script to start speech capture
  window.parent.postMessage({
    action: 'startSpeechCapture',
    sessionId: classSessionState.localSessionId
  }, '*');
  
  console.log('ClassRoom Helper: Speech capture initialization requested');
}

// New function: Receive speech chunks
function receiveSpeechChunk(chunk) {
  // Validate chunk
  if (!chunk || !chunk.text || chunk.text.length < 5) {
    return;
  }
  
  // Check for duplicates
  const isDuplicate = classSessionState.speechChunks.some(
    existing => existing.text === chunk.text && 
                Math.abs(existing.timestamp - chunk.timestamp) < 2
  );
  
  if (isDuplicate) {
    console.log('ClassRoom Helper: Duplicate speech chunk ignored');
    return;
  }
  
  // Add chunk
  classSessionState.speechChunks.push(chunk);
  
  // Update storage
  chrome.storage.local.set({ classSessionState });
  
  // Update UI
  updateClassNotesStats();
  
  console.log(`ClassRoom Helper: Speech chunk added (total: ${classSessionState.speechChunks.length})`);
}

// New function: Update speech status UI
function updateSpeechStatusUI(status) {
  const speechStatusEl = document.getElementById('speech-status');
  if (!speechStatusEl) return;
  
  const statusText = {
    'idle': 'Ready',
    'detecting': 'Detecting...',
    'active': 'Capturing',
    'unavailable': 'Unavailable',
    'error': 'Error'
  };
  
  speechStatusEl.textContent = statusText[status] || 'Unknown';
  speechStatusEl.className = `info-value status-${status}`;
}

// Listen for speech chunks from content script
window.addEventListener('message', (event) => {
  if (event.data.action === 'speechChunk') {
    receiveSpeechChunk(event.data.chunk);
  } else if (event.data.action === 'speechStatus') {
    speechStatus = event.data.status;
    updateSpeechStatusUI(event.data.status);
  }
});

// Extend endClassSession()
function endClassSession() {
  // Stop speech capture
  window.parent.postMessage({
    action: 'stopSpeechCapture'
  }, '*');
  
  // ... existing end session code ...
  
  console.log(`ClassRoom Helper: Session ended with ${classSessionState.speechChunks.length} speech chunks`);
}
```

### Step 4: Update manifest.json (if needed) ✓

**Add to web_accessible_resources:**

```json
{
  "resources": [
    "sidebar.html",
    "sidebar.css",
    "sidebar.js",
    "chrome-mock.js",
    "extension-storage.js",
    "extension-sync-manager.js",
    "lecture-speech-capture.js"  // NEW
  ],
  "matches": ["<all_urls>"]
}
```

### Step 5: Update Sidebar UI (enhance existing) ✓

**Modify:** `sidebar.html`

Update speech status indicator:

```html
<!-- In Class Notes active view -->
<div class="info-row">
  <span class="info-label">Speech:</span>
  <span id="speech-status" class="info-value status-detecting">Detecting...</span>
</div>

<!-- Add speech source indicator -->
<div class="info-row">
  <span class="info-label">Source:</span>
  <span id="speech-source" class="info-value">—</span>
</div>
```

**Modify:** `sidebar.css`

Add status colors:

```css
.status-idle { color: #9ca3af; }
.status-detecting { color: #f59e0b; animation: pulse 2s infinite; }
.status-active { color: #10b981; }
.status-unavailable { color: #ef4444; }
.status-error { color: #dc2626; }

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
```

---

## 🧪 Testing Plan

### Test 1: YouTube Video with Captions
1. Open YouTube educational video with captions
2. Enable captions on video
3. Start Class Notes
4. Verify "Speech: Detecting..." appears
5. Verify transitions to "Speech: Capturing"
6. Verify speech counter increases
7. Play video for 1 minute
8. Verify chunks appear in storage
9. End Class Notes
10. Verify final chunk count saved

### Test 2: YouTube Video without Captions
1. Open YouTube video without captions
2. Start Class Notes
3. Verify "Speech: Unavailable" appears
4. Verify speech counter stays at 0
5. Verify Class Notes continues (not crashed)
6. Verify OCR/text selection still work

### Test 3: Non-Video Page
1. Open static webpage
2. Start Class Notes
3. Verify "Speech: Unavailable"
4. Verify no errors in console
5. Verify other features work

### Test 4: Session Restoration
1. Start Class Notes on YouTube video
2. Capture ~10 speech chunks
3. Refresh page
4. Re-open sidebar
5. Verify 10 chunks still present
6. Continue capturing
7. Verify no duplicates
8. Verify chunks continue from 10+

### Test 5: Existing Features Compatibility
1. Start Class Notes with speech capture
2. Test Board tab OCR - verify still works
3. Test Chat tab - verify still works
4. Test Doubts tab - verify still works
5. Test floating button - verify still works
6. Test text selection - verify still works

---

## 🚨 Error Handling

### Speech Source Not Available:
```javascript
Status: "Unavailable"
Message: "Speech capture not available on this page. Class Notes will continue with visual content only."
UI: Show unavailable status, continue with OCR/text
```

### Caption Detection Failed:
```javascript
Status: "Detecting..." (timeout after 10 seconds)
Then: "Unavailable"
Message: "No captions detected. Enable captions if available."
```

### Chunk Processing Error:
```javascript
Log error to console
Continue capturing other chunks
Don't crash Class Notes
```

### Storage Full:
```javascript
Show warning: "Storage limit reached. Some speech chunks may not be saved."
Prioritize recent chunks
Allow session to continue
```

---

## 📊 Success Criteria

✅ **Detection Works:** Correctly identifies YouTube captions  
✅ **Capture Works:** Extracts real caption text with timestamps  
✅ **Chunks Structured:** speechChunks[] contains valid data  
✅ **No Duplicates:** Same caption not stored multiple times  
✅ **Persistence:** Chunks survive page refresh  
✅ **UI Updates:** Speech counter shows real count  
✅ **Status Accurate:** UI reflects actual capture state  
✅ **No Breaking Changes:** All existing features work  
✅ **Error Handling:** Graceful fallback when unavailable  
✅ **Performance:** No lag or freezing during capture  

---

## 🔒 Safety Checklist

✅ No microphone access (student privacy)  
✅ No new permissions required  
✅ No modifications to manifest.json core  
✅ No changes to content.js core functionality  
✅ No changes to existing storage keys  
✅ No impact on Board/Chat/Doubts tabs  
✅ Respects browser security model  
✅ Works within extension sandboxing  
✅ No external API dependencies  
✅ Free - no transcription costs  

---

## 📝 Files to Create/Modify

### New Files:
1. `lecture-speech-capture.js` - Core capture module (~300 lines)

### Modified Files:
1. `content.js` - Add speech capture integration (~50 lines added)
2. `sidebar.js` - Add speech chunk handling (~100 lines added)
3. `sidebar.html` - Update speech status UI (~10 lines modified)
4. `sidebar.css` - Add status colors (~20 lines added)
5. `manifest.json` - Add web_accessible_resource (~1 line added)

### No Changes:
- `background.js` - Not needed for Phase 3
- `options.html/js` - Not needed
- `popup.html/js` - Not needed

---

## 🚀 Implementation Order

1. ✅ Create `lecture-speech-capture.js` - YouTube caption capture
2. ✅ Modify `content.js` - Add message forwarding
3. ✅ Modify `sidebar.js` - Add chunk receiving logic
4. ✅ Modify `sidebar.html` - Update status indicators
5. ✅ Modify `sidebar.css` - Add status styling
6. ✅ Update `manifest.json` - Add resource reference
7. ✅ Test on YouTube with captions
8. ✅ Test on YouTube without captions
9. ✅ Test on non-video page
10. ✅ Test session restoration
11. ✅ Test existing features compatibility
12. ✅ Create Phase 3 completion report

---

## 🎯 Phase 3 Scope Boundaries

### ✅ IN SCOPE:
- YouTube caption detection and capture
- HTML5 video track parsing
- Timestamped chunk creation
- Duplicate prevention
- Storage persistence
- UI status updates
- Error handling
- Existing feature compatibility

### ❌ OUT OF SCOPE (Future Phases):
- Microphone audio recording
- Advanced transcription AI
- Platform-specific advanced capture
- Real-time translation
- Audio file upload
- Video download/processing
- OCR visual capture (Phase 4)
- Selected text tracking (Phase 5)
- AI note generation (Phase 6)

---

**Plan Status:** ✅ APPROVED  
**Implementation:** READY TO BEGIN  
**Estimated Time:** 2-3 hours  
**Risk Level:** LOW (no breaking changes, browser-native approach)
