# 🛠️ DoubtTree AI - Troubleshooting Guide

## 🚨 **QUICK FIXES FOR COMMON ISSUES**

### **Issue 1: Extension Button Not Appearing**

**Problem**: Violet button doesn't appear at bottom-right of webpage

**Solutions**:
1. **Reload Extension**:
   - Go to `chrome://extensions/`
   - Find "ClassRoom Helper"
   - Click "RELOAD" button (🔄)
   - Refresh the webpage

2. **Check Extension Status**:
   - Ensure extension is "Enabled" (toggle ON)
   - Check if extension has permissions
   - Try on different website (YouTube, Wikipedia)

3. **Browser Console Check**:
   - Press F12 → Console tab
   - Look for "ClassRoom Helper: Content script initializing..."
   - If missing: Extension not loading properly

**Expected Result**: Violet button appears on all webpages

---

### **Issue 2: DoubtTree Popup Not Appearing**

**Problem**: Highlighting text doesn't show DoubtTree popup

**Solutions**:
1. **Text Selection Requirements**:
   - Select 5+ characters (not single words)
   - Must be multiple words (drag to select)
   - Don't click on extension elements

2. **Console Debugging**:
   - Press F12 → Console
   - Look for: "ClassRoom Helper: Text selected: [text]"
   - Should see: "Sidebar: Received DoubtTree popup request"

3. **Extension Communication**:
   - Try opening sidebar first (click violet button)
   - Then highlight text
   - Popup should appear in sidebar

4. **Reset Extension**:
   - Disable extension → Re-enable
   - Reload extension
   - Clear browser cache (Ctrl+Shift+Delete)

**Expected Result**: Popup appears when highlighting text

---

### **Issue 3: Web App Not Opening**

**Problem**: "Open in DoubtTree" doesn't open localhost:3000

**Solutions**:
1. **Check Web App Status**:
   ```bash
   # Test manually
   curl http://localhost:3000
   # OR open browser to http://localhost:3000
   ```

2. **Start Web App**:
   ```bash
   cd doubttree-web
   npm run dev
   ```
   - Wait for "ready on localhost:3000"
   - Keep terminal window open

3. **Browser Console**:
   - Check for error messages
   - Look for: "DoubtTree transfer prepared: [transferId]"
   - Verify popup click is registered

4. **Manual Test**:
   - Try opening http://localhost:3000 directly
   - Should show DoubtTree interface
   - If blank: Web app has startup issues

**Expected Result**: Web app opens in new tab with topic structure

---

### **Issue 4: Topic Structure Not Created**

**Problem**: Web app opens but doesn't show parent/child topics

**Solutions**:
1. **URL Parameters**:
   - Check if URL has `?parent=...&child=...&transferId=...`
   - If missing: Extension → Web app communication failed

2. **Transfer Data**:
   - Console should show: "Transfer data retrieved successfully"
   - If not: Background script communication issue

3. **Component Loading**:
   - Wait 2-3 seconds for components to load
   - Check if topic tree appears on left sidebar
   - Try refreshing the web app page

4. **Manual Topic Creation**:
   - Use web app's "Add Topic" button
   - Create parent topic manually
   - Test if AI chat works independently

**Expected Result**: Topic hierarchy visible in left sidebar

---

### **Issue 5: AI Chat Not Working**

**Problem**: AI responses are empty or show errors

**Solutions**:
1. **API Key Configuration**:
   - Right-click extension → Options
   - Ensure Groq API key is entered
   - Click "Test" to verify key works

2. **Mock Mode Check**:
   - Web app console: "No Groq API key configured, returning mock response"
   - This is normal for testing (mock responses work fine)
   - Real API key needed for production use

3. **Network Issues**:
   - Check internet connection
   - Disable VPN/proxy temporarily
   - Clear browser cache and cookies

4. **Extension vs Web App**:
   - Extension chat: Requires API key in extension settings
   - Web app chat: Uses mock responses by default
   - Both should work independently

**Expected Result**: AI provides relevant responses to questions

---

## 🔍 **STEP-BY-STEP DEBUGGING**

### **Complete System Check**:

1. **Extension Status**:
   ```
   ✅ Violet button appears on webpages
   ✅ Extension sidebar opens when clicked
   ✅ Chat tab works in extension
   ✅ Double-click explanations work
   ```

2. **Text Selection**:
   ```
   ✅ Highlighting text opens sidebar (if closed)
   ✅ DoubtTree popup appears in sidebar
   ✅ Selected text appears in popup
   ✅ Topic names are suggested
   ```

3. **Web App Integration**:
   ```
   ✅ "Open in DoubtTree" button responds
   ✅ New tab opens to localhost:3000
   ✅ URL contains parent/child parameters
   ✅ Topic structure appears in sidebar
   ```

4. **Independent Workspaces**:
   ```
   ✅ AI chat loads for specific topic
   ✅ Can ask topic-specific questions
   ✅ AI doesn't know about other topics
   ✅ Can create child doubts from responses
   ```

---

## 🆘 **EMERGENCY RESET PROCEDURE**

### **If Everything Breaks**:

1. **Full Extension Reset**:
   ```
   1. Go to chrome://extensions/
   2. Find ClassRoom Helper
   3. Click "Remove" 
   4. Reload from unpacked folder
   5. Grant all permissions
   ```

2. **Web App Reset**:
   ```bash
   cd doubttree-web
   npm run build  # Rebuild from scratch
   npm run dev    # Start fresh
   ```

3. **Clear All Data**:
   ```
   1. Browser: Ctrl+Shift+Delete (clear all data)
   2. Extension: Right-click → Options → Clear Data
   3. Web app: Clear IndexedDB (F12 → Application → Storage)
   ```

4. **Restart Everything**:
   ```
   1. Close all browser tabs
   2. Stop web app (Ctrl+C)
   3. Run START_DOUBTTREE_TESTING.bat
   4. Follow setup instructions
   ```

---

## 📞 **GETTING HELP**

### **Console Logs to Check**:

**Extension Console** (F12 on any webpage):
```
ClassRoom Helper: Content script initializing...
ClassRoom Helper: Text selected: [text]
ClassRoom Helper: Sent DoubtTree popup message to sidebar
```

**Web App Console** (F12 on localhost:3000):
```
Transfer data retrieved successfully
Topic hierarchy updated
AI chat initialized for topic: [topic name]
```

### **Success Indicators**:
- ✅ No red error messages in console
- ✅ Extension button appears reliably
- ✅ Text selection triggers popup consistently
- ✅ Web app opens with correct URL parameters
- ✅ Topic hierarchy displays properly
- ✅ AI chat responds to questions

### **Files to Check**:
- `content.js` - Main extension logic
- `sidebar.js` - Popup and communication
- `background.js` - Transfer data management
- `doubttree-web/src/app/topic/page.tsx` - Web app integration

---

## 🎯 **VERIFICATION CHECKLIST**

**Before Reporting Issues**:

- [ ] Extension reloaded in chrome://extensions/
- [ ] Web app running at localhost:3000
- [ ] Test page (FINAL_INTEGRATION_TEST.html) opens
- [ ] Violet button visible on test page
- [ ] Can highlight text (drag mouse to select)
- [ ] DoubtTree popup appears in sidebar
- [ ] Can fill topic names and click "Open in DoubtTree"
- [ ] localhost:3000 opens with topic structure
- [ ] AI chat works independently per topic

**If ALL items work**: System is functioning perfectly! 🎊

**If ANY items fail**: Use troubleshooting steps above or run emergency reset.

---

*Your DoubtTree AI system is designed to be robust and reliable. Most issues are resolved with a simple extension reload and web app restart.* 🌳✨