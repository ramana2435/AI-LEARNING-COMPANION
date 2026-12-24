# WHERE ARE NOTES STORED? 📍

## Quick Answer
**Notes from the extension are stored in the web app's localStorage via Zustand store.**

---

## Storage Architecture

### 🔧 Extension Side (Chrome Extension)
```
Chrome IndexedDB → extension-storage.js
Location: Browser Extension's IndexedDB
Purpose: Temporary/offline cache
Can be deleted: YES
```

### 🌐 Web App Side (DoubtTree Web)
```
Zustand Store → localStorage
Location: Browser's localStorage (persisted automatically)
Purpose: Permanent archive
Can be deleted: NO (keeps history)
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     CHROME EXTENSION                             │
│                                                                   │
│  User Captures Content                                           │
│         ↓                                                         │
│  [extension-storage.js]                                          │
│  Saves to: Chrome IndexedDB                                     │
│         ↓                                                         │
│  [extension-sync-manager.js]                                    │
│  Sends POST to /api/sync/receive                                │
└──────────────────────────────────────────────┼──────────────────┘
                                                │
                                          POST  │
                                                ↓
┌─────────────────────────────────────────────────────────────────┐
│                   BACKEND API (Next.js)                          │
│                                                                   │
│  /api/sync/receive (POST)                                        │
│  Receives topic + notes from extension                           │
│         ↓                                                         │
│  Stores in temporary in-memory queue                            │
│  (Max 100 items, auto-cleared after fetch)                      │
│         ↓                                                         │
│  /api/sync/receive (GET)                                        │
│  Returns queued topics to web app                               │
└──────────────────────────────────────────────┼──────────────────┘
                                                │
                                          GET   │ (every 10s)
                                                ↓
┌─────────────────────────────────────────────────────────────────┐
│                    WEB APP (Browser)                             │
│                                                                   │
│  [one-way-sync-client.ts]                                       │
│  Polls API every 10 seconds                                     │
│         ↓                                                         │
│  [SyncInitializer.tsx]                                          │
│  React component that processes topics                          │
│         ↓                                                         │
│  [app-store.ts] - Zustand Store                                 │
│  addTopic() function                                            │
│         ↓                                                         │
│  ✨ STORED IN: Browser localStorage ✨                           │
│  Key: "app-storage"                                             │
│  Persisted automatically by Zustand                             │
│         ↓                                                         │
│  [Sidebar.tsx] → Displays topics                                │
│  [NotesView.tsx] → Displays notes for selected topic            │
└─────────────────────────────────────────────────────────────────┘
```

---

## How to View Notes in Web App

### Method 1: Via Sidebar (Recommended)
1. Open http://localhost:3000
2. Look at the **left sidebar** - you'll see all topics
3. **Click on a topic name** (e.g., "SUBSCRIBE", "Ratio (Day 3)")
4. The topic opens in the main area
5. **Click on "Notes" tab** at the top
6. You'll see all notes for that topic!

### Method 2: Direct Notes View
1. Open http://localhost:3000
2. Click a topic in sidebar
3. In the navigation menu, click **"Notes"** icon (📄)
4. All notes for that topic appear

---

## Storage Locations in Browser

### Chrome DevTools Inspection:

#### 1. **Extension Storage** (Temporary)
```
1. Open extension popup
2. Press F12 (DevTools)
3. Go to: Application → IndexedDB → doubttree-extension
4. Tables: topics, notes
```

#### 2. **Web App Storage** (Permanent)
```
1. Open http://localhost:3000
2. Press F12 (DevTools)
3. Go to: Application → Local Storage → http://localhost:3000
4. Key: "app-storage"
5. Value: JSON with all topics and notes
```

---

## Example: Checking Your Synced Data

### In Browser Console (F12 on localhost:3000):

```javascript
// Get all data from Zustand store
const storage = JSON.parse(localStorage.getItem('app-storage'))
console.log('Topics:', storage.state.topics)
console.log('Total topics:', storage.state.topics.length)

// See notes for first topic
if (storage.state.topics.length > 0) {
  console.log('First topic:', storage.state.topics[0].name)
  console.log('Notes:', storage.state.topics[0].notes)
}

// Search for specific topic
const subscribeTopic = storage.state.topics.find(t => t.name.includes('SUBSCRIBE'))
if (subscribeTopic) {
  console.log('SUBSCRIBE topic notes:', subscribeTopic.notes)
}
```

---

## Why Notes Might Not Appear

### ✅ Checklist:

1. **Extension sent the data?**
   - Check extension console: Should see "✅ Synced to DoubtTree"
   - Check server logs: Should see "📥 [ONE-WAY SYNC] Received from extension"

2. **Web app received it?**
   - Check server logs: Should see "✅ [ONE-WAY SYNC] Sending 1 topics to web app"
   - Check browser console: Should see "[ONE-WAY SYNC] Topic passed to handler"

3. **Topic handler registered?**
   - Browser console should show: "✅ [ONE-WAY SYNC] Topic handler registered"

4. **Topic added to store?**
   - Browser console should show: "✅ [SYNC INITIALIZER] Topic added to app store"

5. **Refresh the page?**
   - Zustand persists to localStorage, but you need to refresh to see updates in UI

---

## Testing Right Now

### Quick Test Command (Browser Console on localhost:3000):

```javascript
// Check if any topics exist
const storage = JSON.parse(localStorage.getItem('app-storage'))
console.log('Total synced topics:', storage?.state?.topics?.length || 0)

// List all topic names
storage?.state?.topics?.forEach((t, i) => {
  console.log(`${i + 1}. ${t.name} (${t.notes?.length || 0} notes)`)
})
```

---

## Success Criteria ✅

You should see in logs:
```
📥 [ONE-WAY SYNC] Received from extension
✅ [ONE-WAY SYNC] Topic queued for web app
📤 [ONE-WAY SYNC] Web app fetching pending topics
✅ [ONE-WAY SYNC] Sending 1 topics to web app
💾 [ONE-WAY SYNC] Processing topic
✅ [ONE-WAY SYNC] Topic passed to handler
✅ [SYNC INITIALIZER] Topic added to app store
```

---

## Summary

| Aspect | Details |
|--------|---------|
| **Where stored** | Browser localStorage via Zustand |
| **Storage key** | `"app-storage"` |
| **View in UI** | Sidebar → Click topic → Notes tab |
| **Check in DevTools** | Application → Local Storage → localhost:3000 |
| **Refresh needed** | Yes, after sync completes |
| **Persists across sessions** | Yes (localStorage) |
| **Max size** | ~5-10MB (browser limit) |

---

**Next Step**: Reload the web app page after capturing content, then check the sidebar for your topics!
