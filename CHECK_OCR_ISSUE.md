# 🔍 OCR Issue Diagnosis

## Problem Identified

Board content capture is failing silently. Console shows:
- ✅ Capture button clicked
- ✅ Video canvas captured
- ✅ Sent to OCR
- ❌ **No OCR response**
- ❌ **No background script logs**

## Most Likely Causes

### 1. Background Service Worker Inactive
The service worker may have gone to sleep or crashed.

### 2. No Groq API Key Configured
The API key overlay might be hidden but key is missing.

### 3. OCR Request Not Reaching Background
Message passing might be broken.

## How to Diagnose

### Step 1: Check Service Worker Console

1. Open `chrome://extensions/`
2. Find "ClassRoom Helper"
3. Click **"service worker"** link
4. Look for errors or:
   - Should see: `✅ Sync modules loaded`
   - Should see: `🔵 ClassRoom Helper BG: Message listener triggered`

### Step 2: Check for Background Logs

When you click capture, you should see in **service worker console**:
```
🔵 ClassRoom Helper BG received: captureTab
🔵 ClassRoom Helper BG received: performOCR
[ClassNotes-OCR] 🚀 handleOCR() STARTED
```

If you DON'T see these → Background worker is not receiving messages.

### Step 3: Check API Key

The sidebar shows a green "API" badge. But let's verify:

1. Open `chrome://extensions/`
2. Click "ClassRoom Helper" → Details
3. Click "Extension options"
4. Check if Groq API key is configured

If empty → That's the problem!

## Quick Fixes

### Fix 1: Wake Background Worker

Run this in page console:
```javascript
chrome.runtime.sendMessage({ action: 'ping' }, (response) => {
  console.log('Background response:', response);
});
```

### Fix 2: Check API Key

Run this in page console:
```javascript
chrome.storage.local.get(['groqApiKey'], (result) => {
  console.log('API Key configured:', result.groqApiKey ? 'YES' : 'NO');
  if (result.groqApiKey) {
    console.log('Key length:', result.groqApiKey.length);
  }
});
```

### Fix 3: Force Reload Extension

1. `chrome://extensions/`
2. ClassRoom Helper → 🔄 Reload
3. Try capture again

## Expected Working Flow

```
1. Click capture button
   → content.js: "Capture button clicked"

2. Capture video canvas
   → content.js: "Video canvas captured, sending to OCR"

3. Send to background
   → background.js: "🔵 ClassRoom Helper BG received: performOCR"

4. Start OCR
   → background.js: "[ClassNotes-OCR] 🚀 handleOCR() STARTED"

5. Try OCR methods
   → background.js: "[ClassNotes-OCR] 📝 METHOD 1: Groq Vision"
   → background.js: "[ClassNotes-OCR] 📝 METHOD 2: OCR.space"

6. Return result
   → background.js: "[ClassNotes-OCR] ✅ SUCCESS: OCR completed"

7. Update sidebar
   → sidebar.js: Board content appears
```

## What's Missing

Your logs show steps 1-2 only. Steps 3-7 are missing.

This means either:
- Background worker not active
- API key missing (background rejects OCR requests)
- Message passing broken

