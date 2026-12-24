# 🚀 Quick Test Steps - Draggable Button

## ⚡ 5-Minute Test

### Step 1: Load the Extension
1. Open Chrome browser
2. Go to `chrome://extensions/`
3. Enable "Developer mode" (top-right toggle)
4. Click "Load unpacked"
5. Select the extension folder
6. Verify extension appears in the list

### Step 2: Open Test Page
1. Open any website (or use `test-draggable-button.html`)
2. Look for the purple floating button (bottom-right corner by default)
3. Verify button appears and has the board/monitor icon

### Step 3: Test Drag
```
✓ Hover button → Cursor becomes "hand" (grab cursor)
✓ Click and hold → Cursor becomes "grabbing hand"
✓ Move mouse → Button follows
✓ Release → Button stays in new position
```

### Step 4: Test Click
```
✓ Quick click (without moving) → Sidebar should open
✓ Click again → Sidebar should close
✓ No accidental drags when clicking
```

### Step 5: Test Persistence
```
✓ Drag button to a new position (e.g., top-left)
✓ Press F5 to reload page
✓ Button should appear in the same position
✓ Navigate to a different website
✓ Button should still be in that position
```

### Step 6: Test Boundaries
```
✓ Try to drag button off the left edge → Stops at boundary
✓ Try to drag button off the top edge → Stops at boundary
✓ Try to drag button off the right edge → Stops at boundary
✓ Try to drag button off the bottom edge → Stops at boundary
```

### Step 7: Test Resize
```
✓ Make browser window smaller → Button repositions if needed
✓ Make browser window larger → Button stays visible
✓ Button never disappears or goes off-screen
```

---

## ✅ Success Criteria

If all these work, the implementation is successful:

- [x] Button appears on page load
- [x] Button can be dragged smoothly
- [x] Button has grab/grabbing cursor
- [x] Quick click opens sidebar (no drag)
- [x] Button stays within viewport
- [x] Position persists after reload
- [x] Position persists on different pages
- [x] Window resize keeps button visible
- [x] All existing features still work

---

## 🐛 If Something Goes Wrong

### Button doesn't appear
**Fix**: Refresh the page (F5 or Ctrl+R)

### Button appears but can't drag
**Fix**: 
1. Open DevTools (F12)
2. Check Console for errors
3. Verify `content.js` is loaded

### Button position not saving
**Fix**:
1. Check manifest.json has `"storage"` permission
2. Open DevTools → Application → Storage → Extension Storage
3. Look for `floatingButtonPosition` entry

### Button disappeared
**Fix**:
1. Open DevTools Console (F12)
2. Type: `chrome.storage.local.remove('floatingButtonPosition')`
3. Press Enter
4. Refresh page (F5)

---

## 🎯 Recommended Test Sites

Test on these popular sites to verify real-world usage:

1. **YouTube**: https://youtube.com
   - Watch a video
   - Drag button away from video controls
   - Test in fullscreen

2. **Google**: https://google.com
   - Do a search
   - Verify button doesn't cover search results
   - Drag to preferred position

3. **Wikipedia**: https://wikipedia.org
   - Open any article
   - Scroll while button is visible
   - Verify button stays fixed in position

4. **Khan Academy**: https://khanacademy.org
   - Open any lesson
   - Position button for optimal learning experience

---

## 📊 Visual Verification

### Before Drag:
```
Screen: [                                    ]
Button: [                               (🟣) ]
        Default position: bottom-right corner
```

### During Drag:
```
Screen: [                                    ]
Button: [         (🟣)                       ]
        Cursor: grabbing hand ✊
        Shadow: Enhanced
```

### After Drag:
```
Screen: [                                    ]
Button: [(🟣)                                ]
        New position: top-left
        Position saved: ✅
```

### After Reload:
```
Screen: [                                    ]
Button: [(🟣)                                ]
        Position restored: ✅
        Same as before reload
```

---

## 🎮 Interactive Testing

### Test 1: Corner Tour
1. Drag to **top-left** corner
2. Reload page → Position restored? ✓
3. Drag to **top-right** corner
4. Reload page → Position restored? ✓
5. Drag to **bottom-left** corner
6. Reload page → Position restored? ✓
7. Drag to **bottom-right** corner
8. Reload page → Position restored? ✓

### Test 2: Edge Constraints
1. Try to drag **completely off left edge**
   → Should stop at x=0 ✓
2. Try to drag **completely off top edge**
   → Should stop at y=0 ✓
3. Try to drag **completely off right edge**
   → Should stop at viewport width - button width ✓
4. Try to drag **completely off bottom edge**
   → Should stop at viewport height - button height ✓

### Test 3: Click Precision
1. Position button in center of screen
2. Quick tap (< 200ms, < 5px movement)
   → Should open sidebar, NOT drag ✓
3. Click again (quick tap)
   → Should close sidebar ✓
4. Click and move 10px before releasing
   → Should drag button, NOT open sidebar ✓

---

## 📝 Test Report Template

```markdown
## Test Results - Draggable Button

**Tester**: [Your Name]
**Date**: [Date]
**Browser**: Chrome [Version]
**OS**: Windows/Mac/Linux

### Basic Functionality
- [ ] Button appears on page load
- [ ] Button can be dragged
- [ ] Button shows grab cursor
- [ ] Click opens sidebar
- [ ] Sidebar can be closed

### Drag Behavior
- [ ] Smooth dragging movement
- [ ] Grabbing cursor during drag
- [ ] Enhanced shadow during drag
- [ ] Tooltip hides during drag

### Boundaries
- [ ] Cannot drag off left edge
- [ ] Cannot drag off top edge
- [ ] Cannot drag off right edge
- [ ] Cannot drag off bottom edge

### Persistence
- [ ] Position saved after drag
- [ ] Position restored after page reload
- [ ] Position restored on new page
- [ ] Position restored after browser restart

### Edge Cases
- [ ] Works after window resize
- [ ] Works in fullscreen mode
- [ ] Works on mobile/touch device
- [ ] Works with sidebar open

### Existing Features (Regression Test)
- [ ] OCR capture still works
- [ ] Text explanation still works
- [ ] Text selection still works
- [ ] DoubtTree integration still works
- [ ] Keyboard shortcut still works

### Issues Found
[List any issues or unexpected behavior]

### Overall Assessment
[ ] ✅ Pass - Ready for deployment
[ ] ⚠️ Pass with minor issues
[ ] ❌ Fail - Needs fixes
```

---

## ⏱️ Total Test Time

- **Quick Test** (Steps 1-7): ~5 minutes
- **Thorough Test** (All scenarios): ~15 minutes
- **Full Regression Test**: ~30 minutes

---

## 🎉 When Done

If all tests pass:

1. ✅ Mark implementation as complete
2. 📝 Document any findings
3. 🚀 Deploy to users
4. 📣 Announce new feature
5. 📚 Update user documentation

**The draggable button is ready for production!** 🎊
