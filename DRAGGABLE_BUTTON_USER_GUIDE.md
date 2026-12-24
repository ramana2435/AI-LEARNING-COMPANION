# 🎯 Draggable DoubtTree Button - User Guide

## 📱 How to Move the Button

The purple DoubtTree floating button can now be moved to any position on your screen!

### Simple Steps:

1. **Hover** over the button
   - Your cursor will change to a hand (👋) indicating you can grab it

2. **Click and hold** the button
   - The cursor changes to a grabbing hand
   - The button "lifts" with a stronger shadow effect

3. **Drag** to your preferred location
   - Move your mouse/finger while holding
   - The button follows smoothly

4. **Release** to drop the button
   - Position is automatically saved
   - Button stays there even after reloading the page

---

## 💡 Tips & Tricks

### ✅ Best Practices

**Keep it visible but out of the way**
- Move it to a screen corner that doesn't interfere with content
- Popular positions: top-left, middle-left, bottom-left

**Test different positions**
- Different websites have different layouts
- Find what works best for each type of site

**Quick access**
- Keep it near the edge for easy clicking
- But not so close that you might click it accidentally

### 🎯 Common Scenarios

**YouTube Videos**
```
Problem: Button covers video controls
Solution: Drag to top-left or top-right corner
```

**Reading Articles**
```
Problem: Button blocks text while reading
Solution: Drag to middle-left, just off the text column
```

**Google Search**
```
Problem: Button covers search suggestions
Solution: Drag to top-left corner
```

**Educational Sites**
```
Problem: Button covers important diagrams
Solution: Move to bottom-left, away from main content
```

---

## 🤔 Understanding Click vs Drag

### It's a Click When:
- ✅ You tap quickly without moving
- ✅ You move less than 5 pixels
- ✅ Opens/closes the sidebar

### It's a Drag When:
- ✅ You move more than 5 pixels
- ✅ You hold and move deliberately
- ✅ Button changes position

**Pro Tip**: If you want to click (open sidebar), just tap quickly. If you want to drag (move button), hold and move your mouse a bit before releasing.

---

## 🔄 Position Memory

### Your position is saved:
- ✅ After every move
- ✅ When you reload the page
- ✅ When you visit a new website
- ✅ When you close and reopen Chrome

### Position resets if:
- ❌ You clear Chrome extension data
- ❌ You reinstall the extension
- ❌ You use a different Chrome profile

---

## 📏 Screen Boundaries

The button is smart about staying visible:

### Automatic Protection:
- **Can't go off-screen** → Button stops at edges
- **Window resize** → Button repositions if needed
- **Never hidden** → Always accessible

### What This Means:
- You can drag toward any edge
- Button automatically stops at the boundary
- No need to be precise - just drag in the general direction

---

## 🖥️ Works Everywhere

### Supported:
- ✅ Desktop with mouse
- ✅ Laptop with touchpad
- ✅ Touch screen devices
- ✅ Tablets with touch
- ✅ 2-in-1 devices

### All Websites:
- ✅ YouTube, Google, educational sites
- ✅ Canvas, Blackboard, Moodle
- ✅ Wikipedia, Khan Academy
- ✅ Any website you visit

---

## ❓ Frequently Asked Questions

### Why can't I drag the button?

**Check these:**
1. Is the extension enabled? (Check Chrome extensions page)
2. Did you refresh the page after installing/updating?
3. Are you clicking on the button itself (not near it)?

**Quick fix**: Refresh the page (F5 or Ctrl+R)

---

### The button moved on its own after resizing!

This is **expected behavior** to keep the button visible.

**Example**: If the button was at position (1500, 800) but you resize the window to 1400x700, the button automatically moves to stay inside the smaller viewport.

**Your saved position is preserved** - if you make the window bigger again, you can move it back.

---

### Can I reset to the original position?

**Yes! Two methods:**

**Method 1 - Drag it back manually**
- Default position: Bottom-right corner (24px from edges)
- Just drag it there

**Method 2 - Clear saved position**
- Open Chrome DevTools (F12)
- Go to Console tab
- Type: `chrome.storage.local.remove('floatingButtonPosition')`
- Press Enter
- Refresh the page (F5)

---

### Does position sync across devices?

**No** - Position is saved locally on each device.

**Why?** Different devices have different screen sizes and layouts. What works on your desktop (bottom-right) might not work on your laptop (might be too close to taskbar).

---

### Button disappeared after update!

**Don't panic!** The button might be off-screen if screen resolution changed.

**Quick fix:**
1. Open Chrome DevTools (F12)
2. Go to Console
3. Type: `chrome.storage.local.remove('floatingButtonPosition')`
4. Press Enter
5. Refresh page (F5)
6. Button returns to default position

---

## 🎨 Customization (Advanced)

For developers who want to customize:

### Change Drag Threshold

In `content.js`, find:
```javascript
const DRAG_THRESHOLD = 5; // pixels
```

- **Increase** (e.g., 10) → Harder to accidentally drag, easier to click
- **Decrease** (e.g., 2) → More sensitive dragging, harder to click without moving

### Change Default Position

In `content.js`, modify the default CSS:
```css
#classroom-helper-capture-btn {
  position: fixed;
  bottom: 24px;  /* Change this */
  right: 24px;   /* Change this */
  ...
}
```

---

## 🚀 What Hasn't Changed

All existing features still work exactly the same:

- ✅ **OCR capture** → Click button to capture board content
- ✅ **AI explanations** → Double-click text to explain
- ✅ **Text selection** → Select text to open DoubtTree
- ✅ **Sidebar** → Click button to open/close
- ✅ **Fullscreen support** → Button works in fullscreen
- ✅ **Tooltip** → Hover to see what button does

**The ONLY difference**: You can now move the button! 🎉

---

## 📞 Need Help?

If something isn't working:

1. **Refresh the page** (solves 90% of issues)
2. **Check console** for error messages (F12 → Console)
3. **Restart Chrome** (if refresh doesn't help)
4. **Reinstall extension** (last resort)

---

## ✨ Enjoy Your Movable Button!

Now you have full control over where the DoubtTree button appears. Position it wherever works best for your workflow and learning style.

**Happy Learning! 📚**
