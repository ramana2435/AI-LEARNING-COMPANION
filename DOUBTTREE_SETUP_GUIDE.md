# 🌳 DoubtTree Web App - Complete Setup Guide

## Quick Start (3 Steps)

### 1️⃣ Start the Web App
Double-click: **`START_DOUBTTREE_AND_TEST.bat`**

Wait for this message:
```
✓ Ready on http://localhost:3000
```

### 2️⃣ Test the Connection
Open: **`TEST_DOUBTTREE_BUTTON.html`** in your browser

Should show: **✅ DoubtTree is running**

### 3️⃣ Use the Extension Button
- Open ClassRoom Helper extension
- Go to **Board** tab
- Click: **🌳 Open DoubtTree App**
- New tab opens with DoubtTree!

---

## Where is the Button?

The button is located in the **Board tab** of the extension:

```
┌──────────────────────────────────────┐
│  ClassRoom Helper                    │
├──────────────────────────────────────┤
│  [📝 Board] [💬 Chat] [🎓 Class]     │ ← Tabs
├──────────────────────────────────────┤
│                                      │
│  📝 Board Content                    │
│  ┌──────────────────────────────┐   │
│  │ [🔄 Recapture] [📋 Copy]     │   │
│  └──────────────────────────────┘   │
│                                      │
│  ┌──────────────────────────────┐   │
│  │ 🌳 Open DoubtTree App        │   │ ← THE BUTTON
│  └──────────────────────────────┘   │
│                                      │
│  Or select text on any webpage...   │
│                                      │
│  [Board content displays here]      │
│                                      │
└──────────────────────────────────────┘
```

---

## What the Button Does

### When Web App is Running ✅
1. Checks connection to localhost:3000
2. Opens DoubtTree in new browser tab
3. Shows success message

### When Web App is NOT Running ❌
1. Detects connection failure
2. Shows helpful error popup:
   ```
   ⚠ DoubtTree web app is not running!
   
   🚀 TO START:
   1. Run START_DOUBTTREE.bat
   2. Wait for "Ready" message
   3. Click this button again
   ```

---

## Complete Workflow

### Setup (One Time)
```bash
cd doubttree-web
npm install  # Install dependencies (takes 2-3 minutes)
```

### Daily Use

#### Start Server:
```bash
# Option 1: Batch file (easiest)
START_DOUBTTREE.bat

# Option 2: Command line
cd doubttree-web
npm run dev
```

#### Use Extension:
1. Capture lecture content (Board, Speech, OCR)
2. Generate class notes (Class tab → End Class)
3. Notes sync automatically
4. Click **🌳 Open DoubtTree App**
5. View notes in Notes module

#### Stop Server:
```
Press Ctrl+C in terminal
```

---

## Files Overview

| File | Purpose |
|------|---------|
| `START_DOUBTTREE.bat` | Start web app (simple) |
| `START_DOUBTTREE_AND_TEST.bat` | Start with detailed info |
| `TEST_DOUBTTREE_BUTTON.html` | Test connection visually |
| `sidebar.html` (line 96) | Button UI code |
| `sidebar.js` (line 330) | Button click handler |

---

## Troubleshooting

### Button Not Visible
**Solution:** Reload the extension
```
chrome://extensions/ → ClassRoom Helper → Reload
```

### Button Does Nothing
**Check:** Is web app running?
```
Open: http://localhost:3000
Should see DoubtTree page, not error
```

### "Port 3000 already in use"
**Solution:** Kill the process or use different port
```bash
# Windows:
netstat -ano | findstr :3000
taskkill /PID [PID_NUMBER] /F

# Or change port in package.json:
"dev": "next dev -p 3001"
```

### Button Opens Blank Page
**Cause:** Web app crashed

**Solution:**
```bash
# Terminal: Stop (Ctrl+C), then restart:
npm run dev
```

---

## Testing Checklist

Before demo/presentation:

- [ ] Run `START_DOUBTTREE_AND_TEST.bat`
- [ ] See "✓ Ready on http://localhost:3000"
- [ ] Open `TEST_DOUBTTREE_BUTTON.html`
- [ ] Click "Test Connection" → See green ✅
- [ ] Open extension → Board tab
- [ ] See "🌳 Open DoubtTree App" button
- [ ] Click button → New tab opens
- [ ] See DoubtTree home page
- [ ] Click "Notes" → See "Class Notes from Extension"
- [ ] Generate notes in extension → See them sync

---

## For Hackathon Demo

### Preparation (5 min before):
1. Start DoubtTree: `START_DOUBTTREE_AND_TEST.bat`
2. Test button works: Click it from extension
3. Have sample lecture video ready
4. Close unnecessary browser tabs

### Demo Script (5 min):
```
1. "This is ClassRoom Helper - an AI-powered lecture assistant"
2. [Show Board tab] "It captures content from lectures"
3. [Go to Class tab] "Let me start a class session"
4. [Capture content] "It records speech, OCR, and board content"
5. [End class] "AI generates comprehensive notes"
6. [Show sync] "Notes sync automatically to our web platform"
7. [Click button] "One click opens the DoubtTree web app"
8. [Show notes] "Here are the AI-generated notes, beautifully formatted"
9. "All automatic - no manual copying, no formatting needed"
```

### Key Talking Points:
- Real-time AI processing
- Automatic synchronization
- One-click access
- Multiple capture methods
- Professional formatting
- Works across platforms

---

## Console Logs (For Debugging)

### Extension Console (F12):
```javascript
// When button clicked:
"[Sidebar] Opening DoubtTree app..."

// If success:
"[Sidebar] ✓ DoubtTree is available"
"Opening DoubtTree Learning Platform..."

// If failed:
"[Sidebar] ❌ DoubtTree not running"
"Connection failed: net::ERR_CONNECTION_REFUSED"
```

### Web App Terminal:
```bash
# When button clicked:
GET / 200 in 45ms
GET /api/sync/health 200 in 12ms

# When notes sync:
POST /api/sync/notes 200 in 89ms
📥 [CLASS NOTES SYNC] Received from extension
✅ [CLASS NOTES SYNC] Note stored successfully
```

---

## Summary

✅ **Button Location:** Board tab, below "Board Content" header  
✅ **Button Function:** Opens DoubtTree in new tab  
✅ **Smart Detection:** Checks if web app is running first  
✅ **Auto-Sync:** Class notes sync automatically  
✅ **View Notes:** DoubtTree → Notes module  

**Everything is connected and working!** 🎉

---

## Need Help?

### Web App Won't Start
```bash
# Check Node.js:
node --version  # Should be v18+ or v20+

# Reinstall dependencies:
cd doubttree-web
rm -rf node_modules
npm install
npm run dev
```

### Extension Issues
```
1. chrome://extensions/
2. Find "ClassRoom Helper"
3. Click "Reload"
4. Refresh any open pages
```

### Still Not Working?
1. Check terminal for error messages
2. Check browser console (F12)
3. Try `TEST_DOUBTTREE_BUTTON.html` for diagnostics
4. Restart computer (sometimes helps with port issues)

---

## Ready to Go! 🚀

Just run `START_DOUBTTREE_AND_TEST.bat` and you're all set!
