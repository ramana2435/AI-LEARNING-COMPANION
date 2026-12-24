# 👀 Visual Testing Checklist

Use this checklist while testing to verify everything works!

---

## ✅ Pre-Test Checklist

Before starting, verify:

- [ ] ✅ Run `VERIFY_SETUP.bat` - all checks pass
- [ ] ✅ Extension loaded in Chrome/Edge
- [ ] ✅ Backend running (`npm run dev` in doubttree-web folder)
- [ ] ✅ Backend responds at http://localhost:3000/api/sync/health

---

## 🎯 Test 1: Basic Capture (3 minutes)

### What to Look For:

**1. Open Test Page**
- [ ] Go to: https://www.youtube.com/watch?v=8hly31xKli0
- [ ] Pause at 0:35 (text visible on screen)

**2. Extension Appears**
- [ ] DoubtTree button visible (bottom-right)
- [ ] Button is clickable (not grayed out)

**3. Sidebar Opens**
- [ ] Click DoubtTree button
- [ ] Sidebar slides in from right
- [ ] No errors in browser console (F12)

**4. Capture Works**
- [ ] Click "📸 Capture Board" button
- [ ] Loading indicator appears
- [ ] Text appears in board section (3-10 seconds)
- [ ] Text is readable and formatted

**5. 🌟 NEW: Sync Status Shows**
- [ ] Status indicator appears (bottom-right of sidebar)
- [ ] Shows orange "● Saved locally" first
- [ ] Changes to blue "↻ Syncing..." (animated pulse)
- [ ] Changes to green "✓ Synced to DoubtTree" 
- [ ] Auto-hides after 3 seconds

### ✅ PASS Criteria:
- Text captured successfully
- **Green "Synced" appeared**
- No errors in console

### ❌ FAIL Indicators:
- Red "Sync failed" message
- Console shows errors
- Status stuck on "Syncing..."

---

## 🎯 Test 2: Verify Sync in Console (2 minutes)

### What to Do:

**1. Open Console**
- [ ] Right-click inside sidebar
- [ ] Click "Inspect"
- [ ] Go to "Console" tab

**2. Check Initialization**
Type:
```javascript
console.log('Storage:', typeof extensionStorage);
console.log('Sync Manager:', typeof syncManager);
```

**Expected Output:**
```
Storage: object
Sync Manager: object
```

**3. View Sync Stats**
Type:
```javascript
await displaySyncStats()
```

**Expected Output:**
```
📊 Sync Statistics: { ... }
  Total topics: 1
  Pending: 0
  Syncing: 0
  Synced: 1 ← Should be 1!
  Failed: 0
  Online: true
  Backend: http://localhost:3000
```

**4. View Topics**
Type:
```javascript
const topics = await extensionStorage.getAllTopics();
console.table(topics);
```

**Expected:**
- [ ] Table shows 1 topic
- [ ] Has `localId` (UUID format)
- [ ] Has `backendId` (not null)
- [ ] `syncStatus` is "synced"
- [ ] Has `capturedText`

### ✅ PASS Criteria:
- Synced count = 1
- Topic has backendId
- syncStatus = "synced"

---

## 🎯 Test 3: Backend Verification (1 minute)

### What to Check:

**1. Backend Console**
- [ ] Look at terminal where `npm run dev` is running

**Expected Logs:**
```
📥 Sync request received: { localId: '...', topic: '...', hasContent: true }
✅ Topic prepared for sync: { backendId: '...', localId: '...', name: '...', notesCount: 1 }
```

**2. API Health Check**
- [ ] Open: http://localhost:3000/api/sync/health in browser

**Expected Response:**
```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2024-12-...",
  "service": "DoubtTree Sync API",
  "version": "1.0.0"
}
```

### ✅ PASS Criteria:
- Backend received sync request
- Health check returns healthy

---

## 🎯 Test 4: Offline Mode (2 minutes)

### What to Do:

**1. Go Offline**
- [ ] Open DevTools (F12)
- [ ] Go to "Network" tab
- [ ] Check "Offline" checkbox

**2. Capture While Offline**
- [ ] Scroll to different part of video
- [ ] Pause at new content
- [ ] Click "📸 Capture Board"

**3. Watch Status**
- [ ] Capture completes (may use fallback OCR)
- [ ] Status shows "📴 Offline - will sync when online" (gray)
- [ ] No errors blocking the capture

**4. Go Back Online**
- [ ] Uncheck "Offline" in Network tab
- [ ] Wait 10 seconds

**5. Watch Auto-Sync**
- [ ] Status changes to "🌐 Back online - syncing..."
- [ ] Then shows "✓ Synced to DoubtTree" (green)

### ✅ PASS Criteria:
- Offline capture works
- Shows offline status
- Auto-syncs when online

---

## 🎯 Test 5: Existing Features Still Work (3 minutes)

### Critical: Nothing Should Be Broken!

**1. Chat Works**
- [ ] Go to "Chat" tab
- [ ] Type "What is an algorithm?"
- [ ] Click Send
- [ ] AI responds (may take 5-10 seconds)

**2. Text Selection Works**
- [ ] Select text on webpage
- [ ] DoubtTree popup appears
- [ ] Can explain selected text

**3. Buttons Clickable**
- [ ] All tabs switch correctly (Board, Chat, Doubts)
- [ ] Re-capture button (↻) works
- [ ] Close button (X) works
- [ ] No frozen/static buttons

**4. Old Storage Works**
- [ ] In console: `chrome.storage.local.get(['boardContent'], console.log)`
- [ ] Returns object with boardContent
- [ ] Content matches displayed text

### ✅ PASS Criteria:
- All existing features work
- No errors
- No frozen UI

---

## 🎯 Test 6: Duplicate Prevention (2 minutes)

### What to Do:

**1. Capture Same Content Twice**
- [ ] Click re-capture button (↻)
- [ ] Wait for sync

**2. Check Topic Count**
In console:
```javascript
const topics = await extensionStorage.getAllTopics();
console.log('Total topics:', topics.length);
```

**Expected:**
- [ ] Total topics = 1 (not 2!)
- [ ] Or if truly different content, 2 topics with different localIds

### ✅ PASS Criteria:
- Same content doesn't create duplicate
- Different content creates separate topics

---

## 📊 Final Scorecard

| Test | Status | Notes |
|------|--------|-------|
| 1. Basic Capture | ⬜ PASS / ⬜ FAIL | |
| 2. Console Verification | ⬜ PASS / ⬜ FAIL | |
| 3. Backend Verification | ⬜ PASS / ⬜ FAIL | |
| 4. Offline Mode | ⬜ PASS / ⬜ FAIL | |
| 5. Existing Features | ⬜ PASS / ⬜ FAIL | |
| 6. Duplicate Prevention | ⬜ PASS / ⬜ FAIL | |

---

## 🎉 Success Indicators

### Perfect Score (All Pass):
```
✅✅✅✅✅✅
```

**You see**:
- Green "✓ Synced" indicator
- Console shows "Synced: 1"
- Backend logs show received request
- Offline mode works
- All existing features work
- No duplicates created

**Conclusion**: 🎊 **SYNC WORKS PERFECTLY!**

---

## ⚠️ Common Issues & Fixes

### Issue 1: Backend Not Running
**Symptom**: Status stuck on "Syncing..." or shows error
**Fix**: 
```bash
cd doubttree-web
npm run dev
```

### Issue 2: Modules Not Loaded
**Symptom**: Console shows "extensionStorage is not defined"
**Fix**: Reload extension in chrome://extensions/

### Issue 3: Old Cache
**Symptom**: Changes not showing up
**Fix**: 
1. Reload extension
2. Clear browser cache
3. Close and reopen sidebar

### Issue 4: Port Already in Use
**Symptom**: Backend won't start
**Fix**: 
1. Close other Next.js instances
2. Or change port in backend

---

## 🐛 Debugging Commands

Copy-paste into console for quick debugging:

### Quick Health Check
```javascript
(async () => {
  console.log('=== QUICK HEALTH CHECK ===');
  console.log('Storage loaded:', typeof extensionStorage !== 'undefined' ? '✅' : '❌');
  console.log('Sync manager loaded:', typeof syncManager !== 'undefined' ? '✅' : '❌');
  
  if (typeof syncManager !== 'undefined') {
    const conn = await syncManager.testConnection();
    console.log('Backend connected:', conn.success ? '✅' : '❌');
    
    const stats = await syncManager.getSyncStats();
    console.log('Synced topics:', stats.synced);
    console.log('Pending topics:', stats.pending);
    console.log('Failed topics:', stats.failed);
  }
  console.log('======================');
})();
```

### View All Topics
```javascript
const topics = await extensionStorage.getAllTopics();
console.table(topics.map(t => ({
  topic: t.topic,
  status: t.syncStatus,
  backendId: t.backendId,
  created: new Date(t.createdAt).toLocaleString()
})));
```

### Manual Sync
```javascript
await syncManager.syncPendingTopics();
```

### Clear All (CAUTION!)
```javascript
// Only use for testing!
await syncManager.clearAllData();
console.log('All data cleared');
```

---

## 📸 Screenshot Checklist

Take screenshots of these for documentation:

- [ ] Green "✓ Synced to DoubtTree" indicator
- [ ] Console output showing "Synced: 1"
- [ ] Backend terminal logs
- [ ] Topic table in console
- [ ] Health check JSON response

---

**Testing Time**: ~15 minutes  
**Difficulty**: Easy 🟢  
**Required**: Backend + Extension  

**Good luck! 🍀**
