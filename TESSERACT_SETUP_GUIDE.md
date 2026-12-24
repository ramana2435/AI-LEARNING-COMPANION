# 🎯 Tesseract.js Setup Guide - Simple Steps

## 📋 What You Need to Do

Bundle Tesseract.js files locally so the extension can perform OCR without loading from unpkg.com (which is blocked by Chrome's security policy).

---

## ⚡ QUICK START (Recommended)

### Option 1: Automatic Setup (Easiest!)

Just double-click one file:

```
COMPLETE_TESSERACT_SETUP.bat
```

This will:
1. ✅ Download all 3 files
2. ✅ Update manifest.json
3. ✅ Update content.js
4. ✅ Tell you when done

**Then:** Reload extension at `chrome://extensions/`

---

## 📖 MANUAL STEPS (If automatic fails)

### Step 1: Download Files

Double-click:
```
DOWNLOAD_TESSERACT.bat
```

Or if that doesn't work:
```
DOWNLOAD_TESSERACT_PS.bat
```

**What it does:**
- Downloads `tesseract.min.js` (1.5 MB)
- Downloads `tesseract-worker.min.js` (200 KB)
- Downloads `tesseract-core.wasm.js` (2 MB)

**Result:** 3 files in your extension folder

### Step 2: Update Configuration

Double-click:
```
UPDATE_TESSERACT_CONFIG.bat
```

**What it does:**
- Updates `manifest.json` → adds files to web_accessible_resources
- Updates `content.js` → changes unpkg.com URLs to local files
- Creates backups (manifest.json.backup, content.js.backup)

### Step 3: Reload Extension

1. Open `chrome://extensions/` in Chrome
2. Find "ClassRoom Helper"
3. Click the **🔄 Reload** button

---

## ✅ Verification

After reloading, test OCR:

1. Open a YouTube educational video
2. Start Class Notes mode
3. Wait 30 seconds
4. Press F12 → Console tab
5. Look for:
   ```
   [ClassNotes-OCR] TESSERACT_INITIALIZED
   [ClassNotes-OCR] Loading Tesseract.js from: chrome-extension://...
   [ClassNotes-OCR] ✅ Tesseract.js loaded successfully
   ```

If you see these logs → **SUCCESS!** ✅

---

## 🔧 Troubleshooting

### "curl is not available"
**Solution:** Use `DOWNLOAD_TESSERACT_PS.bat` instead (uses PowerShell)

### "Execution Policy" error
**Solution:** 
1. Open PowerShell as Administrator
2. Run: `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`
3. Try again

### Files won't download
**Solution:** Manual download:
1. Visit these URLs in browser:
   - https://unpkg.com/tesseract.js@v5.0.4/dist/tesseract.min.js
   - https://unpkg.com/tesseract.js@v5.0.4/dist/worker.min.js
   - https://unpkg.com/tesseract.js-core@v5.0.0/tesseract-core-simd.wasm.js

2. Right-click → Save As → Save to extension folder

3. Rename files if needed:
   - `tesseract.min.js`
   - `tesseract-worker.min.js`
   - `tesseract-core.wasm.js`

4. Run `UPDATE_TESSERACT_CONFIG.bat`

### Configuration update fails
**Solution:** Manual edits (see below)

---

## ✏️ Manual Configuration (Last Resort)

If scripts fail, edit manually:

### 1. Edit manifest.json

Find the `"web_accessible_resources"` section and add these 3 lines:

```json
{
  "web_accessible_resources": [
    {
      "resources": [
        "sidebar.html",
        "sidebar.css",
        "sidebar.js",
        "tesseract.min.js",
        "tesseract-worker.min.js",
        "tesseract-core.wasm.js",
        // ... rest of files
      ],
      "matches": ["<all_urls>"]
    }
  ]
}
```

### 2. Edit content.js

Find **line 1166** and change:

**BEFORE:**
```javascript
const tesseractUrl = 'https://unpkg.com/tesseract.js@v5.0.4/dist/tesseract.min.js';
```

**AFTER:**
```javascript
const tesseractUrl = chrome.runtime.getURL('tesseract.min.js');
```

Find **line 1181** and change:

**BEFORE:**
```javascript
tesseractWorker = await Tesseract.createWorker(language, 1, {
  workerPath: 'https://unpkg.com/tesseract.js@v5.0.4/dist/worker.min.js',
  langPath: 'https://tessdata.projectnaptha.com/4.0.0',
  corePath: 'https://unpkg.com/tesseract.js-core@v5.0.0/tesseract-core-simd.wasm.js',
```

**AFTER:**
```javascript
tesseractWorker = await Tesseract.createWorker(language, 1, {
  workerPath: chrome.runtime.getURL('tesseract-worker.min.js'),
  langPath: 'https://tessdata.projectnaptha.com/4.0.0',
  corePath: chrome.runtime.getURL('tesseract-core.wasm.js'),
```

**Note:** Keep `langPath` as is - language data can stay on CDN

---

## 📂 Final File Structure

Your extension folder should have:

```
classroom helper CSI/
├── tesseract.min.js           ← NEW
├── tesseract-worker.min.js    ← NEW
├── tesseract-core.wasm.js     ← NEW
├── manifest.json              ← UPDATED
├── content.js                 ← UPDATED
├── background.js
├── sidebar.html
├── sidebar.js
└── ... (other files)
```

---

## 🎯 Success Checklist

- [ ] 3 Tesseract files downloaded
- [ ] manifest.json updated
- [ ] content.js updated
- [ ] Extension reloaded
- [ ] No console errors
- [ ] OCR works in Class Notes
- [ ] Console shows "TESSERACT_INITIALIZED"

---

## 💡 Why This Is Needed

**Problem:** Chrome extensions can't load JavaScript from external URLs (unpkg.com) due to Content Security Policy.

**Solution:** Bundle files locally inside the extension, then load them using `chrome.runtime.getURL()`.

**Result:** Unlimited local OCR without external dependencies! ✅

---

## 📊 Before vs After

### BEFORE (Broken)
```
❌ Loads from: https://unpkg.com/tesseract.js...
❌ Blocked by CSP
❌ Local OCR disabled
❌ Depends on OCR.space (30/hour limit)
```

### AFTER (Working)
```
✅ Loads from: chrome-extension://[id]/tesseract.min.js
✅ Passes CSP checks
✅ Local OCR enabled
✅ Unlimited OCR capacity!
```

---

## 🚀 Quick Summary

1. **Run:** `COMPLETE_TESSERACT_SETUP.bat`
2. **Reload:** Extension at chrome://extensions/
3. **Test:** Class Notes on YouTube video
4. **Done!** ✅

**Estimated time:** 5-10 minutes (including download)

---

## 📝 Files Created by This Guide

**Download Scripts:**
- `DOWNLOAD_TESSERACT.bat` - Downloads files using curl
- `DOWNLOAD_TESSERACT_PS.bat` - Downloads using PowerShell
- `DOWNLOAD_TESSERACT.ps1` - PowerShell download script

**Configuration Scripts:**
- `UPDATE_TESSERACT_CONFIG.bat` - Updates manifest + content.js
- `UPDATE_TESSERACT_CONFIG.ps1` - PowerShell config script

**All-in-One:**
- `COMPLETE_TESSERACT_SETUP.bat` - Does everything automatically

**Documentation:**
- `TESSERACT_SETUP_GUIDE.md` - This file

---

**Questions? Issues?**

Check the console logs and look for error messages. Most issues are:
- Files not downloaded completely
- Wrong file names
- Extension not reloaded
- Typos in manual edits

**If stuck:** Try the automatic setup script first!

