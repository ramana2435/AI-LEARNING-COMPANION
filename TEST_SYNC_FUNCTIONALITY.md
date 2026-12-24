# Test Plan: New Sync Functionality

**Purpose**: Verify that the new synchronization features work correctly.

**Requirements**: 
- Extension loaded and existing functionality verified (TEST_EXISTING_FUNCTIONALITY.md ✅)
- DoubtTree web app running on localhost:3000

---

## Pre-Test Setup

### 1. Start DoubtTree Backend

```bash
cd doubttree-web
npm run dev
```

**Verify**:
- [ ] Server starts without errors
- [ ] Accessible at http://localhost:3000
- [ ] Console shows "Ready" or similar

### 2. Test Backend Health

Open browser and visit: `http://localhost:3000/api/sync/health`

**Expected Response**:
```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2024-12-...",
  "service": "DoubtTree Sync API",
  "version": "1.0.0"
}
```

**Status**: ⬜ PASS / ⬜ FAIL

### 3. Open Extension Console

1. Load extension in Chrome/Edge
2. Open any webpage
3. Open sidebar
4. Right-click inside sidebar → Inspect
5. Go to Console tab
6. Keep console open for all tests

---

## Test Suite 1: Storage Layer

### ✅ Test 1.1: IndexedDB Initialized

**Steps**:
1. Open sidebar
2. In console, run:
```javascript
console.log('Storage initialized:', extensionStorage.initialized);
```

**Expected**:
- [ ] Returns `true`
- [ ] No errors about undefined

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 1.2: Sync Manager Initialized

**Steps**:
1. In console, run:
```javascript
console.log('Sync manager:', typeof syncManager);
await displaySyncStats();
```

**Expected**:
- [ ] Returns 'object' (not 'undefined')
- [ ] Stats display showing:
  - total: 0 (initially)
  - pending: 0
  - synced: 0
  - isOnline: true/false
  - backendUrl: http://localhost:3000

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 1.3: Backend Connection Test

**Steps**:
1. In console, run:
```javascript
const result = await syncManager.testConnection();
console.log('Connection test:', result);
```

**Expected**:
- [ ] Returns `{ success: true, status: 200 }`
- [ ] Console shows "✅ Backend connection successful"

**Status**: ⬜ PASS / ⬜ FAIL

**If FAIL**: Check backend is running, URL is correct

---

## Test Suite 2: Online Sync

### ✅ Test 2.1: Capture Creates Local Topic

**Steps**:
1. Open sidebar on YouTube tutorial
2. Click "📸 Capture Board"
3. Wait for OCR to complete
4. In console, run:
```javascript
const topics = await extensionStorage.getAllTopics();
console.log('Topics:', topics);
console.table(topics);
```

**Expected**:
- [ ] At least 1 topic in array
- [ ] Topic has `localId` (UUID format)
- [ ] Topic has `capturedText`
- [ ] Topic has `syncStatus` ('pending' or 'synced')
- [ ] Topic has `source` with URL, title

**Status**: ⬜ PASS / ⬜ FAIL

**Topic localId**: _______________

---

### ✅ Test 2.2: Automatic Sync Triggers

**Prerequisites**: Captured topic from Test 2.1

**Steps**:
1. Keep console open
2. Wait 5-10 seconds after capture
3. Look for sync logs

**Expected Console Logs**:
- [ ] "💾 Saving topic: ..."
- [ ] "📤 POST /api/sync/topics ..."
- [ ] "✅ Synced topic ... → backend ..."

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 2.3: Sync Status Indicator Shows

**Steps**:
1. After capture, look at sidebar
2. Bottom-right corner should show status

**Expected**:
- [ ] Status indicator appears
- [ ] Shows "● Saved locally" (orange) initially
- [ ] Changes to "↻ Syncing..." (blue)
- [ ] Changes to "✓ Synced to DoubtTree" (green)
- [ ] Auto-hides after 3 seconds

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 2.4: Backend Receives Topic

**Steps**:
1. Check backend console (where `npm run dev` is running)
2. Look for sync request logs

**Expected Backend Logs**:
```
📥 Sync request received: { localId: '...', topic: '...', hasContent: true }
✅ Topic prepared for sync: { backendId: '...', localId: '...', name: '...', notesCount: 1 }
```

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 2.5: Topic Has Backend ID

**Steps**:
1. After sync completes
2. In console, run:
```javascript
const topics = await extensionStorage.getAllTopics();
const synced = topics.find(t => t.syncStatus === 'synced');
console.log('Synced topic:', synced);
```

**Expected**:
- [ ] `syncStatus` is 'synced'
- [ ] `backendId` exists (not null)
- [ ] `lastSyncedAt` is a timestamp
- [ ] `syncAttempts` is 0

**Status**: ⬜ PASS / ⬜ FAIL

**Backend ID**: _______________

---

## Test Suite 3: Offline Sync

### ✅ Test 3.1: Capture While Offline

**Steps**:
1. Open DevTools → Network tab
2. Click "Offline" checkbox (or disable network)
3. Verify offline: try loading google.com (should fail)
4. In sidebar, capture board content
5. Wait for capture to complete

**Expected**:
- [ ] Capture still works
- [ ] OCR completes (may use fallback)
- [ ] Content saved
- [ ] NO sync errors blocking capture

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 3.2: Offline Status Shows

**Steps**:
1. While offline (network disabled)
2. Look at sync status indicator

**Expected**:
- [ ] Shows "📴 Offline - will sync when online"
- [ ] Gray color
- [ ] Doesn't keep trying to sync

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 3.3: Topic Marked Pending

**Steps**:
1. After offline capture
2. In console, run:
```javascript
const topics = await extensionStorage.getAllTopics();
const pending = topics.filter(t => t.syncStatus === 'pending');
console.log('Pending topics:', pending.length);
console.table(pending);
```

**Expected**:
- [ ] At least 1 pending topic
- [ ] `syncStatus` is 'pending'
- [ ] `backendId` is null
- [ ] `lastSyncedAt` is null

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 3.4: Auto-Sync on Reconnect

**Steps**:
1. Have pending topics from offline capture
2. Re-enable network (uncheck "Offline")
3. Wait 5-10 seconds
4. Watch console logs

**Expected**:
- [ ] Console shows "🌐 Network online - resuming sync"
- [ ] Sync process starts automatically
- [ ] Pending topics sync one by one
- [ ] Status changes to 'synced'

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 3.5: Sync Status Updates

**Steps**:
1. When network reconnects
2. Watch sync status indicator

**Expected**:
- [ ] Shows "🌐 Back online - syncing..."
- [ ] Shows syncing progress
- [ ] Shows "✓ Synced" when complete

**Status**: ⬜ PASS / ⬜ FAIL

---

## Test Suite 4: Duplicate Prevention

### ✅ Test 4.1: Capture Same Content Twice

**Steps**:
1. Capture board content from YouTube
2. Wait for sync to complete
3. Click re-capture (↻) button
4. Wait for sync

**Expected**:
- [ ] New capture replaces old locally
- [ ] Backend receives update (PUT request)
- [ ] NO duplicate topics created
- [ ] Same backendId used

**Verify**:
```javascript
const topics = await extensionStorage.getAllTopics();
console.log('Total topics:', topics.length);
// Should not increase by 2 for same content
```

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 4.2: LocalId Prevents Duplicates

**Steps**:
1. Capture content
2. Note the localId from console
3. Manually trigger sync again:
```javascript
const topics = await extensionStorage.getAllTopics();
await syncManager.syncSpecificTopic(topics[0].localId);
```

**Expected**:
- [ ] Sync recognizes existing topic
- [ ] Updates instead of creating new
- [ ] Backend doesn't create duplicate

**Status**: ⬜ PASS / ⬜ FAIL

---

## Test Suite 5: Retry Logic

### ✅ Test 5.1: Backend Unavailable

**Steps**:
1. Stop backend server (Ctrl+C in terminal)
2. Capture board content
3. Wait for sync attempt
4. Watch console

**Expected**:
- [ ] Sync fails (backend unreachable)
- [ ] Topic marked as 'failed'
- [ ] Console shows error (non-fatal)
- [ ] Extension doesn't crash

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 5.2: Auto-Retry Failed Topics

**Prerequisites**: Failed topic from Test 5.1

**Steps**:
1. Restart backend server (`npm run dev`)
2. Wait 60 seconds (or trigger manually)
3. In console:
```javascript
await syncManager.retryFailedTopics();
```

**Expected**:
- [ ] Failed topics retry automatically
- [ ] Console shows retry attempt
- [ ] Successful sync after retry
- [ ] syncStatus changes to 'synced'

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 5.3: Max Retry Attempts

**Steps**:
1. Keep backend stopped
2. Let sync fail 3 times
3. Check topic status:
```javascript
const topics = await extensionStorage.getAllTopics();
const maxFailed = topics.find(t => t.syncAttempts >= 3);
console.log('Max attempts:', maxFailed);
```

**Expected**:
- [ ] After 3 attempts, stops trying
- [ ] `syncAttempts` is 3
- [ ] `syncStatus` is 'failed'
- [ ] `syncError` has error message

**Status**: ⬜ PASS / ⬜ FAIL

---

## Test Suite 6: Sync Statistics

### ✅ Test 6.1: Display Sync Stats

**Steps**:
1. Have a mix of synced, pending, and/or failed topics
2. In console:
```javascript
await displaySyncStats();
```

**Expected Output**:
```
📊 Sync Statistics: { ... }
  Total topics: 5
  Pending: 1
  Syncing: 0
  Synced: 3
  Failed: 1
  Online: true
  Backend: http://localhost:3000
```

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 6.2: Export Topics

**Steps**:
1. In console:
```javascript
const exported = await syncManager.exportAllTopics();
console.log(JSON.stringify(exported, null, 2));
```

**Expected**:
- [ ] Returns JSON with all topics
- [ ] Includes stats
- [ ] Includes exportDate
- [ ] Can be saved/shared

**Status**: ⬜ PASS / ⬜ FAIL

---

## Test Suite 7: Data Integrity

### ✅ Test 7.1: All Fields Preserved

**Steps**:
1. Capture content with rich text (markdown, code, etc.)
2. After sync, check backend response
3. Verify all data preserved

**Expected Fields in Topic**:
- [ ] `topic` - title extracted
- [ ] `capturedText` - full OCR text
- [ ] `source.url` - page URL
- [ ] `source.title` - page title
- [ ] `source.platform` - detected (YouTube, etc.)
- [ ] `createdAt` - timestamp
- [ ] `tags` - extracted tags

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 7.2: chrome.storage.local Still Works

**Steps**:
1. After syncing topics
2. In console:
```javascript
chrome.storage.local.get(['boardContent'], (result) => {
  console.log('chrome.storage.local:', result);
});
```

**Expected**:
- [ ] Returns boardContent
- [ ] Data still there
- [ ] Not affected by IndexedDB sync

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 7.3: Topic Search

**Steps**:
1. Have multiple topics synced
2. In console:
```javascript
const results = await extensionStorage.searchTopics('algorithm');
console.log('Search results:', results);
```

**Expected**:
- [ ] Returns matching topics
- [ ] Searches in topic, doubt, capturedText
- [ ] Case-insensitive

**Status**: ⬜ PASS / ⬜ FAIL

---

## Test Suite 8: Web App Integration

### ✅ Test 8.1: View in Web App

**Steps**:
1. Sync a few topics from extension
2. Open http://localhost:3000 in new tab
3. Navigate to topics/doubts section

**Expected**:
- [ ] Web app loads
- [ ] Can see synced topics
- [ ] Topics display correctly
- [ ] Notes attached to topics

**Status**: ⬜ PASS / ⬜ FAIL

**Note**: This may require additional UI work in the web app

---

## Test Suite 9: Performance

### ✅ Test 9.1: Sync Speed

**Steps**:
1. Capture board content
2. Time from capture to "synced" status

**Expected**:
- [ ] Sync completes in < 2 seconds
- [ ] No noticeable lag in UI
- [ ] Background process

**Actual Time**: _______ seconds

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 9.2: Multiple Captures

**Steps**:
1. Capture 5 different pages in quick succession
2. Let all sync
3. Check performance

**Expected**:
- [ ] All sync successfully
- [ ] No blocking
- [ ] No crashes
- [ ] Memory usage reasonable

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 9.3: Periodic Sync Impact

**Steps**:
1. Keep extension open for 5 minutes
2. Monitor console for periodic sync
3. Check CPU/memory

**Expected**:
- [ ] Sync runs every 60 seconds
- [ ] No performance issues
- [ ] No memory leaks
- [ ] CPU usage minimal

**Status**: ⬜ PASS / ⬜ FAIL

---

## Test Suite 10: Edge Cases

### ✅ Test 10.1: Very Long Content

**Steps**:
1. Capture very long article (e.g., long Wikipedia page)
2. Verify sync

**Expected**:
- [ ] Captures long content
- [ ] Syncs successfully
- [ ] No truncation
- [ ] No errors

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 10.2: Special Characters

**Steps**:
1. Capture content with emojis, symbols, code
2. Verify sync

**Expected**:
- [ ] Special chars preserved
- [ ] Unicode handled correctly
- [ ] Code blocks intact
- [ ] No encoding issues

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 10.3: Empty Content

**Steps**:
1. Try to capture blank/empty page
2. Verify behavior

**Expected**:
- [ ] Handles gracefully
- [ ] Appropriate message
- [ ] Doesn't sync empty topics
- [ ] No errors

**Status**: ⬜ PASS / ⬜ FAIL

---

## Debugging Commands Reference

### Check Sync Status
```javascript
await displaySyncStats();
```

### View All Topics
```javascript
const topics = await extensionStorage.getAllTopics();
console.table(topics);
```

### View Pending Topics
```javascript
const pending = await extensionStorage.getPendingTopics();
console.log('Pending:', pending);
```

### Manual Sync
```javascript
await syncManager.syncPendingTopics();
```

### Test Connection
```javascript
await syncManager.testConnection();
```

### Clear All Data (CAUTION)
```javascript
await syncManager.clearAllData();
```

### Get Specific Topic
```javascript
const topic = await extensionStorage.getTopic('localId-here');
console.log(topic);
```

### Change Backend URL
```javascript
syncManager.setBackendUrl('http://localhost:3000');
```

---

## Overall Summary

### Test Results

| Suite | Total Tests | Passed | Failed | Skipped |
|-------|-------------|--------|--------|---------|
| 1. Storage Layer | 3 | _ | _ | _ |
| 2. Online Sync | 5 | _ | _ | _ |
| 3. Offline Sync | 5 | _ | _ | _ |
| 4. Duplicate Prevention | 2 | _ | _ | _ |
| 5. Retry Logic | 3 | _ | _ | _ |
| 6. Sync Statistics | 2 | _ | _ | _ |
| 7. Data Integrity | 3 | _ | _ | _ |
| 8. Web App Integration | 1 | _ | _ | _ |
| 9. Performance | 3 | _ | _ | _ |
| 10. Edge Cases | 3 | _ | _ | _ |
| **TOTAL** | **30** | **_** | **_** | **_** |

### Critical Issues Found

1. _______________________________________________
2. _______________________________________________
3. _______________________________________________

### Non-Critical Issues

1. _______________________________________________
2. _______________________________________________

### Sync Reliability

- Online sync success rate: ___%
- Offline-to-online sync: ⬜ Works / ⬜ Fails
- Retry mechanism: ⬜ Works / ⬜ Fails
- Duplicate prevention: ⬜ Works / ⬜ Fails

### Conclusion

⬜ **PASS**: Sync functionality works as designed  
⬜ **PASS WITH ISSUES**: Works but has minor issues  
⬜ **FAIL**: Critical sync functionality broken

### Sign-Off

**Tester**: _______________  
**Date**: _______________  
**Time Spent**: _______________

---

## Quick Sync Verification

For rapid testing:

- [ ] Backend running and healthy
- [ ] Extension storage initialized
- [ ] Sync manager initialized
- [ ] Can connect to backend
- [ ] Capture creates topic in IndexedDB
- [ ] Automatic sync triggers
- [ ] Sync status indicator shows
- [ ] Backend receives topic
- [ ] Topic gets backend ID
- [ ] Offline capture works
- [ ] Auto-sync on reconnect works
- [ ] No duplicate topics
- [ ] Failed syncs retry

**Quick Status**: ⬜ PASS / ⬜ FAIL

---

**End of Sync Functionality Test Plan**
