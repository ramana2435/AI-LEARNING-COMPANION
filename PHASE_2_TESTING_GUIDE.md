# CLASS NOTES MODE - PHASE 2 TESTING GUIDE

## 🧪 Quick Testing Guide for Phase 2

This guide will walk you through testing the new Class Notes Mode feature in ~10 minutes.

---

## Prerequisites

1. **Load Extension in Chrome**
   ```
   1. Open Chrome → navigate to chrome://extensions/
   2. Enable "Developer mode" (top right)
   3. Click "Load unpacked"
   4. Select the extension folder (containing manifest.json)
   ```

2. **Open Test Page**
   - Navigate to any webpage (e.g., Wikipedia, Khan Academy)
   - Click the extension icon or floating button to open sidebar

---

## Test Sequence

### 🟢 TEST 1: Verify 4 Tabs Exist (30 seconds)

**Steps:**
1. Open sidebar
2. Look at the navigation bar at the top

**Expected Result:**
✅ You should see 4 tab buttons:
- 📋 Board
- 💬 Chat  
- 📒 Doubts
- 🎓 Class

**If you see only 3 tabs, Phase 2 did not load correctly.**

---

### 🟢 TEST 2: Class Tab Opens (30 seconds)

**Steps:**
1. Click the "🎓 Class" tab button

**Expected Result:**
✅ You should see:
- **Large heading:** "🎓 Class Notes Mode"
- **Language dropdown** showing "English" by default
- **Start button** (green) saying "▶ Start Class Notes"
- **Info box** with blue background explaining the feature

**Screenshot what you should see:**
```
┌─────────────────────────────────────┐
│ 📋 Board  💬 Chat  📒 Doubts  [🎓 Class] ← Active tab
├─────────────────────────────────────┤
│  🎓 Class Notes Mode                │
│                                      │
│  Select Output Language:            │
│  ┌────────────────────────────┐   │
│  │ English                ▼   │   │
│  └────────────────────────────┘   │
│                                      │
│  [▶ Start Class Notes]              │
│  (Green button)                      │
│                                      │
│  ℹ️ Class Notes will be generated   │
│     in the selected language        │
└─────────────────────────────────────┘
```

---

### 🟢 TEST 3: Language Selection (1 minute)

**Steps:**
1. Click the language dropdown
2. Verify you see all 6 languages:
   - English
   - తెలుగు (Telugu)
   - हिंदी (Hindi)
   - தமிழ் (Tamil)
   - ಕನ್ನಡ (Kannada)
   - മലയാളം (Malayalam)
3. Select "తెలుగు (Telugu)"
4. Dropdown should now show "తెలుగు (Telugu)"

**Expected Result:**
✅ All 6 languages are visible
✅ Selected language updates when clicked
✅ Dropdown shows the selected language

---

### 🟢 TEST 4: Start Class Session (1 minute)

**Steps:**
1. Select "తెలుగు (Telugu)" from dropdown
2. Click the green "▶ Start Class Notes" button

**Expected Result:**
✅ UI should **completely change** to:
- **Recording indicator:** Green pulsing dot with "🟢 Recording in Telugu"
- **Timer:** Shows "00:00:00" and starts counting up
- **Session Info Box:**
  - Started: [current time]
  - Duration: 00:00:00 (counting up)
  - Language: Telugu
- **Capture Statistics:**
  - Speech Segments: 0
  - Visual Captures: 0
  - Text Selections: 0
- **Red "⏹ End Class Notes" button** at the bottom

**Screenshot what you should see:**
```
┌─────────────────────────────────────┐
│ 📋 Board  💬 Chat  📒 Doubts  [🎓 Class] 
├─────────────────────────────────────┤
│  🎓 Class Notes Mode                │
│                                      │
│  🟢 Recording in Telugu              │
│  (Pulsing green dot)                 │
│                                      │
│  ⏱️ 00:00:15                        │
│  (Timer counting up)                 │
│                                      │
│  📊 Session Info                    │
│  Started: 3:45 PM                    │
│  Duration: 00:00:15                  │
│  Language: Telugu                    │
│                                      │
│  📈 Capture Statistics              │
│  Speech Segments: 0                  │
│  Visual Captures: 0                  │
│  Text Selections: 0                  │
│                                      │
│  [⏹ End Class Notes]                │
│  (Red button)                        │
└─────────────────────────────────────┘
```

---

### 🟢 TEST 5: Timer Verification (30 seconds)

**Steps:**
1. Watch the timer for ~10 seconds
2. Verify it counts up: 00:00:01 → 00:00:02 → 00:00:03...
3. Let it reach at least 00:00:10

**Expected Result:**
✅ Timer updates every second
✅ Format is HH:MM:SS (e.g., 00:00:15)
✅ Timer doesn't freeze or skip seconds

---

### 🟢 TEST 6: Tab Switching with Active Session (1 minute)

**Steps:**
1. With session active and timer running at ~00:00:20
2. Click "📋 Board" tab
3. Wait 5 seconds
4. Click "🎓 Class" tab again
5. Check the timer

**Expected Result:**
✅ Timer should show ~00:00:25 (NOT reset to 00:00:00)
✅ Session should still be active
✅ Recording indicator still shows green pulse
✅ Session continues running in background

---

### 🟢 TEST 7: End Class Session (1 minute)

**Steps:**
1. With active session running
2. Click the red "⏹ End Class Notes" button
3. Watch what happens

**Expected Result:**
✅ Status briefly changes to "Processing notes..."
✅ After ~1-2 seconds, UI transitions back to idle state:
  - Recording indicator disappears
  - Timer resets to 00:00:00
  - Language dropdown appears again
  - Green "Start Class Notes" button appears
  - Dropdown shows "తెలుగు (Telugu)" (remembers your selection)

---

### 🟢 TEST 8: Session Restoration (2 minutes)

**This is the most important test - it verifies session persistence!**

**Steps:**
1. Start a new class session (any language)
2. Wait until timer shows ~00:00:20
3. **Keep the sidebar open**
4. Press **F5** to refresh the entire page
5. Wait for page to fully reload
6. **Re-open the sidebar** (click floating button or extension icon)
7. Click the "🎓 Class" tab
8. Check the timer

**Expected Result:**
✅ Session should still be active (NOT in idle state)
✅ Timer should show ~00:00:25 or more (NOT 00:00:00)
✅ Recording indicator should still be pulsing green
✅ Session info should show it started ~25+ seconds ago
✅ "End Class Notes" button should be visible

**If timer resets to 00:00:00, session restoration failed!**

---

### 🟢 TEST 9: Existing Features Still Work (5 minutes)

**Critical: Verify Phase 2 didn't break existing features**

#### 9a. Board Tab (2 min)
1. Click "📋 Board" tab
2. Click the floating button (bottom-right of page) to capture board
3. Wait for OCR processing
4. Verify board text appears
5. Double-click a word in the board text
6. Verify AI explanation appears below

**Expected:** ✅ All Board features work exactly as before

#### 9b. Chat Tab (2 min)
1. Click "💬 Chat" tab
2. Type "What is photosynthesis?" in the input box
3. Click Send or press Enter
4. Wait for AI response
5. Verify response appears in chat history

**Expected:** ✅ Chat works exactly as before

#### 9c. Doubts Tab (1 min)
1. Click "📒 Doubts" tab
2. Verify any saved doubts are displayed
3. If you saved an explanation earlier, verify it appears here

**Expected:** ✅ Saved doubts feature works exactly as before

---

## 🚨 Common Issues & Solutions

### Issue 1: Class tab not visible
**Solution:** 
- Clear browser cache (Ctrl+Shift+Delete)
- Reload extension: chrome://extensions/ → click refresh icon
- Reload the webpage

### Issue 2: Timer doesn't start
**Solution:**
- Check browser console (F12) for errors
- Verify `sidebar.js` loaded correctly
- Try clicking Start button again

### Issue 3: Session doesn't restore after refresh
**Solution:**
- Check if Chrome Storage API is enabled
- Open chrome://extensions/ → verify extension has storage permission
- Check browser console for storage errors

### Issue 4: Language dropdown empty
**Solution:**
- Verify `sidebar.html` has all `<option>` elements
- Check browser console for parsing errors
- Reload extension

---

## ✅ Testing Checklist Summary

Quick checklist to confirm Phase 2 is working:

- [ ] 4 tabs visible (Board, Chat, Doubts, **Class**)
- [ ] Class tab opens and shows idle state
- [ ] Language dropdown has 6 languages
- [ ] Can select different languages
- [ ] Start button works
- [ ] UI transitions to active state
- [ ] Timer starts at 00:00:00 and counts up
- [ ] Recording indicator shows green pulse
- [ ] Session info displays correctly
- [ ] Capture stats show 0, 0, 0
- [ ] Timer continues when switching tabs
- [ ] End button works
- [ ] UI transitions back to idle state
- [ ] **Session restores after page refresh** (MOST IMPORTANT)
- [ ] Board tab still works (OCR, explanation)
- [ ] Chat tab still works (AI responses)
- [ ] Doubts tab still works (saved notes)

---

## 📊 Test Report Template

After testing, report back with this format:

```
PHASE 2 TEST RESULTS

✅ PASS / ❌ FAIL: 4 tabs visible
✅ PASS / ❌ FAIL: Language selection works
✅ PASS / ❌ FAIL: Start session works
✅ PASS / ❌ FAIL: Timer counts up correctly
✅ PASS / ❌ FAIL: End session works
✅ PASS / ❌ FAIL: Session restores after refresh
✅ PASS / ❌ FAIL: Board tab still works
✅ PASS / ❌ FAIL: Chat tab still works
✅ PASS / ❌ FAIL: Doubts tab still works

Overall: ✅ PHASE 2 READY / ❌ NEEDS FIXES

Issues Found:
[Describe any issues or "None"]
```

---

## 🎯 Success Criteria

Phase 2 is considered **successful** if:

1. ✅ All 4 tabs are visible and switchable
2. ✅ Class tab UI matches the design (idle → active states)
3. ✅ Language selection works (6 languages)
4. ✅ Start/End session works correctly
5. ✅ Timer counts up in HH:MM:SS format
6. ✅ **Session restores after page refresh** (CRITICAL)
7. ✅ **All existing features still work** (Board, Chat, Doubts)

If all 7 criteria pass, **Phase 2 is complete** and ready for Phase 3! 🎉

---

**Testing Time Required:** ~10-15 minutes  
**Prepared By:** Kiro AI Assistant  
**Date:** September 30, 2026
