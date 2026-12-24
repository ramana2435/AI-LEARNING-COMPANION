# Test Plan: Existing Functionality Verification

**Purpose**: Verify that ALL existing extension functionality still works after sync implementation.

**Critical Requirement**: ❌ **NO EXISTING FEATURES SHOULD BE BROKEN**

---

## Pre-Test Setup

### 1. Reload Extension

```
1. Open Chrome/Edge
2. Go to chrome://extensions/ or edge://extensions/
3. Find "ClassRoom Helper"
4. Click the RELOAD button (↻)
5. Verify no errors in console
```

### 2. Prepare Test Environment

- Have a YouTube tutorial ready (e.g., https://www.youtube.com/watch?v=8hly31xKli0)
- Have a Wikipedia article ready (e.g., https://en.wikipedia.org/wiki/Algorithm)
- Have API key configured (if not, test without API key too)

---

## Test Suite 1: Core Extension Functionality

### ✅ Test 1.1: Extension Loads

**Steps**:
1. Open any webpage
2. Look for DoubtTree floating button (bottom-right)

**Expected**:
- [ ] Button visible
- [ ] Button says "DoubtTree" or has icon
- [ ] No console errors

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 1.2: Sidebar Opens/Closes

**Steps**:
1. Click DoubtTree floating button
2. Wait for sidebar to open
3. Click close button (X) in sidebar
4. Verify sidebar closes

**Expected**:
- [ ] Sidebar slides in smoothly
- [ ] Content loads properly
- [ ] Close button works
- [ ] Sidebar slides out smoothly
- [ ] No errors in console

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 1.3: Tab Switching

**Steps**:
1. Open sidebar
2. Click "Board" tab
3. Click "Chat" tab
4. Click "Doubts" tab
5. Return to "Board" tab

**Expected**:
- [ ] All tabs switch correctly
- [ ] Content shows/hides properly
- [ ] No UI glitches
- [ ] Active tab highlighted

**Status**: ⬜ PASS / ⬜ FAIL

---

## Test Suite 2: OCR Capture Functionality

### ✅ Test 2.1: Capture Board (Groq Vision)

**Prerequisites**: Groq API key configured

**Steps**:
1. Open YouTube tutorial with visible text
2. Open sidebar
3. Click "📸 Capture Board" button
4. Wait for processing

**Expected**:
- [ ] Loading indicator shows
- [ ] OCR completes (3-10 seconds)
- [ ] Text appears in board area
- [ ] Text is readable and structured
- [ ] "OCR Method: Groq Vision" shown
- [ ] No errors in console

**Status**: ⬜ PASS / ⬜ FAIL

**Notes**: _______________________________________________

---

### ✅ Test 2.2: Capture Board (No API Key)

**Prerequisites**: No API key OR invalid key

**Steps**:
1. Open webpage with text
2. Open sidebar
3. Click "📸 Capture Board"

**Expected**:
- [ ] Falls back to OCR.space or visual analysis
- [ ] Some text captured (may be less accurate)
- [ ] OR helpful fallback message shown
- [ ] No extension crash
- [ ] No blocking errors

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 2.3: Re-capture

**Steps**:
1. Capture board once (wait for completion)
2. Change page content or scroll
3. Click re-capture button (↻)
4. Wait for processing

**Expected**:
- [ ] New capture replaces old content
- [ ] Process completes successfully
- [ ] No duplication of content

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 2.4: Copy Board Content

**Steps**:
1. Capture board content
2. Click copy button (📋 icon)
3. Paste into notepad (Ctrl+V)

**Expected**:
- [ ] Content copied to clipboard
- [ ] Paste shows captured text
- [ ] Success notification (if any)

**Status**: ⬜ PASS / ⬜ FAIL

---

## Test Suite 3: Chat Functionality

### ✅ Test 3.1: Send Chat Message

**Prerequisites**: API key configured

**Steps**:
1. Open sidebar
2. Go to "Chat" tab
3. Type "What is merge sort?" in input
4. Click Send or press Enter

**Expected**:
- [ ] Message appears in chat
- [ ] Loading/typing indicator shows
- [ ] AI response appears
- [ ] Response is relevant
- [ ] Markdown formatted (if applicable)
- [ ] No errors

**Status**: ⬜ PASS / ⬜ FAIL

**AI Response Quality**: ⬜ Good / ⬜ Fair / ⬜ Poor

---

### ✅ Test 3.2: Chat with Context

**Prerequisites**: Board content captured

**Steps**:
1. Capture board content first
2. Go to Chat tab
3. Ask question related to captured content
4. Check if response uses board context

**Expected**:
- [ ] Response references board content
- [ ] Answers are contextually relevant
- [ ] No confusion or generic answers

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 3.3: Chat History Persists

**Steps**:
1. Have a chat conversation (2-3 messages)
2. Close sidebar
3. Reopen sidebar
4. Check Chat tab

**Expected**:
- [ ] Previous messages still visible
- [ ] Conversation history intact
- [ ] Can continue conversation

**Status**: ⬜ PASS / ⬜ FAIL

---

## Test Suite 4: Text Selection & Explanation

### ✅ Test 4.1: Select Text on Page

**Steps**:
1. Open any webpage with text
2. Select some text with mouse (2-3 sentences)
3. Look for DoubtTree popup

**Expected**:
- [ ] Popup appears near selection
- [ ] Shows "Send to DoubtTree" button
- [ ] Popup positioned correctly

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 4.2: Explain Selected Text

**Steps**:
1. Select text on page
2. Click "Explain" or "Send to DoubtTree"
3. Check sidebar

**Expected**:
- [ ] Sidebar opens (if closed)
- [ ] Explanation panel shows
- [ ] AI explains the selected text
- [ ] Explanation is relevant

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 4.3: Double-Click Board Text

**Steps**:
1. Capture board content
2. Double-click a word/phrase in captured text
3. Check for explanation

**Expected**:
- [ ] Explanation panel opens
- [ ] AI explains the term
- [ ] Proper context from board

**Status**: ⬜ PASS / ⬜ FAIL

---

## Test Suite 5: Notes/Doubts Management

### ✅ Test 5.1: Save Notes

**Steps**:
1. Open sidebar
2. Go to "Doubts" tab
3. Add a new doubt/note
4. Close sidebar
5. Reopen sidebar
6. Check Doubts tab

**Expected**:
- [ ] Can add new notes
- [ ] Notes save successfully
- [ ] Notes persist after closing
- [ ] Notes load on reopen

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 5.2: View Saved Doubts

**Steps**:
1. Have some saved doubts
2. Open Doubts tab
3. Browse through list

**Expected**:
- [ ] List displays correctly
- [ ] Can click to view details
- [ ] Content loads properly

**Status**: ⬜ PASS / ⬜ FAIL

---

## Test Suite 6: Storage & Persistence

### ✅ Test 6.1: chrome.storage.local Still Works

**Steps**:
1. Capture board content
2. Open DevTools Console
3. Run: `chrome.storage.local.get(['boardContent'], console.log)`

**Expected**:
- [ ] Returns object with boardContent
- [ ] Content matches what's displayed
- [ ] No errors

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 6.2: Settings Persist

**Steps**:
1. Open extension settings/options
2. Configure API key (if not done)
3. Close settings
4. Reload extension
5. Reopen settings

**Expected**:
- [ ] API key still there
- [ ] Settings saved correctly
- [ ] No data loss

**Status**: ⬜ PASS / ⬜ FAIL

---

## Test Suite 7: API Key Handling

### ✅ Test 7.1: Missing API Key Warning

**Prerequisites**: Remove/clear API key

**Steps**:
1. Clear API key from settings
2. Open sidebar
3. Try to capture or chat

**Expected**:
- [ ] Warning overlay shows
- [ ] "API Key Required" message
- [ ] Button to open settings
- [ ] No extension crash

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 7.2: API Key Configuration

**Steps**:
1. Open extension settings
2. Enter valid Groq API key
3. Save settings
4. Test capture or chat

**Expected**:
- [ ] Settings page opens
- [ ] Can enter API key
- [ ] Key saves successfully
- [ ] Features work after configuration

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 7.3: API Status Badge

**Steps**:
1. Check sidebar header
2. Look for API status indicator

**Expected**:
- [ ] Badge visible in header
- [ ] Shows connected/disconnected status
- [ ] Updates when API key changes

**Status**: ⬜ PASS / ⬜ FAIL

---

## Test Suite 8: UI & Styling

### ✅ Test 8.1: Button Clickability

**Steps**:
1. Open sidebar
2. Try clicking ALL buttons:
   - Capture Board
   - Re-capture
   - Copy
   - Close (X)
   - Tab buttons
   - Send (chat)
   - Open DoubtTree
   - Settings

**Expected**:
- [ ] ALL buttons respond to clicks
- [ ] No static/frozen buttons
- [ ] Hover effects work
- [ ] No cursor issues

**Status**: ⬜ PASS / ⬜ FAIL

**Non-working buttons**: ___________________________

---

### ✅ Test 8.2: Responsive Layout

**Steps**:
1. Open sidebar
2. Resize browser window (wider/narrower)
3. Check different sizes

**Expected**:
- [ ] Sidebar adjusts to window size
- [ ] Content remains readable
- [ ] No overflow issues
- [ ] Scrolling works where needed

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 8.3: Animations

**Steps**:
1. Open/close sidebar multiple times
2. Switch tabs
3. Observe transitions

**Expected**:
- [ ] Smooth animations
- [ ] No janky movements
- [ ] Loading states clear
- [ ] Transitions feel polished

**Status**: ⬜ PASS / ⬜ FAIL

---

## Test Suite 9: Error Handling

### ✅ Test 9.1: Network Failure Gracefully

**Steps**:
1. Disconnect internet
2. Try to capture board
3. Try to send chat message

**Expected**:
- [ ] No extension crash
- [ ] Error messages user-friendly
- [ ] Can still use offline features
- [ ] Graceful degradation

**Status**: ⬜ PASS / ⬜ FAIL

---

### ✅ Test 9.2: Invalid API Key

**Steps**:
1. Enter invalid/wrong API key
2. Try to use features

**Expected**:
- [ ] Clear error message
- [ ] Suggests checking API key
- [ ] No technical jargon errors
- [ ] Extension doesn't freeze

**Status**: ⬜ PASS / ⬜ FAIL

---

## Test Suite 10: Browser Compatibility

### ✅ Test 10.1: Chrome

**Steps**:
1. Load extension in Chrome
2. Run all above tests

**Expected**:
- [ ] Extension loads
- [ ] All features work
- [ ] No browser-specific issues

**Status**: ⬜ PASS / ⬜ FAIL

**Chrome Version**: _______________

---

### ✅ Test 10.2: Edge

**Steps**:
1. Load extension in Edge
2. Run all above tests

**Expected**:
- [ ] Extension loads
- [ ] All features work
- [ ] No browser-specific issues

**Status**: ⬜ PASS / ⬜ FAIL

**Edge Version**: _______________

---

## Console Error Check

### ✅ No Critical Errors

**Steps**:
1. Open DevTools (F12)
2. Go to Console tab
3. Use extension normally for 5 minutes
4. Check for errors

**Expected**:
- [ ] No red errors
- [ ] Warnings acceptable (if minor)
- [ ] No "Uncaught" exceptions
- [ ] No infinite loops

**Errors Found**: 
```
(Paste any errors here)
```

**Status**: ⬜ PASS / ⬜ FAIL

---

## Performance Check

### ✅ Extension Performance

**Observations**:
- Loading speed: ⬜ Fast / ⬜ Normal / ⬜ Slow
- OCR speed: ⬜ Fast (3-5s) / ⬜ Acceptable (5-10s) / ⬜ Slow (>10s)
- Chat response: ⬜ Fast / ⬜ Normal / ⬜ Slow
- Memory usage: ⬜ Low / ⬜ Normal / ⬜ High

**Notes**: _______________________________________________

---

## Overall Summary

### Test Results

| Suite | Total Tests | Passed | Failed | Skipped |
|-------|-------------|--------|--------|---------|
| 1. Core Functionality | 3 | _ | _ | _ |
| 2. OCR Capture | 4 | _ | _ | _ |
| 3. Chat | 3 | _ | _ | _ |
| 4. Text Selection | 3 | _ | _ | _ |
| 5. Notes | 2 | _ | _ | _ |
| 6. Storage | 2 | _ | _ | _ |
| 7. API Key | 3 | _ | _ | _ |
| 8. UI & Styling | 3 | _ | _ | _ |
| 9. Error Handling | 2 | _ | _ | _ |
| 10. Browser Compat | 2 | _ | _ | _ |
| **TOTAL** | **27** | **_** | **_** | **_** |

### Critical Issues Found

1. _______________________________________________
2. _______________________________________________
3. _______________________________________________

### Non-Critical Issues

1. _______________________________________________
2. _______________________________________________

### Conclusion

⬜ **PASS**: All existing functionality works  
⬜ **PASS WITH ISSUES**: Works but has minor issues  
⬜ **FAIL**: Critical functionality broken

### Sign-Off

**Tester**: _______________  
**Date**: _______________  
**Time Spent**: _______________

---

## Quick Test Checklist

For rapid verification:

- [ ] Extension loads without errors
- [ ] Sidebar opens and closes
- [ ] Can capture board content
- [ ] Can send chat messages
- [ ] Can select text and explain
- [ ] All buttons clickable
- [ ] No console errors
- [ ] chrome.storage.local still works
- [ ] Settings persist
- [ ] Works in both Chrome and Edge

**Quick Status**: ⬜ PASS / ⬜ FAIL

---

**End of Existing Functionality Test Plan**
