# ClassRoom Helper - Floating Button Troubleshooting Guide

## Issue: Floating button not opening sidebar when clicked

### Quick Debug Steps:

1. **Open the test page**: Open `debug-test.html` in your browser
2. **Check browser console**: Press F12 and go to Console tab
3. **Look for initialization logs**: You should see:
   - "ClassRoom Helper: Content script initializing..."
   - "ClassRoom Helper: Capture button created and added to DOM"
   - "ClassRoom Helper: Sidebar iframe created and added to DOM"
   - "ClassRoom Helper: Click event listener added to capture button"

4. **Test the button**: Click the "Test Button Click" button in the debug page
5. **Check the logs**: Look for click event logs in the console

### Console Debug Commands:

Once the page loads, you can test these commands in the browser console:

```javascript
// Check if elements exist
window.classroomHelperDebug.getState()

// Manually open sidebar
window.classroomHelperDebug.openSidebar()

// Manually close sidebar
window.classroomHelperDebug.closeSidebar()

// Test capture function
window.classroomHelperDebug.triggerCapture()
```

### Common Issues and Solutions:

#### 1. **Button exists but click doesn't work**
- Check if the click event listener is attached
- Look for JavaScript errors in console
- Verify the button is not being blocked by CSS or other elements

#### 2. **Sidebar iframe doesn't appear**
- Check if the iframe is created: `document.getElementById('classroom-helper-sidebar-iframe')`
- Verify CSS classes are being applied correctly
- Check for CSP (Content Security Policy) issues

#### 3. **Extension context issues (if testing as actual extension)**
- Verify `chrome.runtime.getURL()` works for sidebar.html
- Check if extension permissions are correct
- Make sure content script is injected properly

#### 4. **CSS Issues**
- The sidebar should have CSS transition: `right .3s cubic-bezier(.4,0,.2,1)`
- When opened, it should have class `open` and `right: 0`
- When closed, it should have `right: -420px`

### Expected Behavior:

1. **Button Click**: 
   - First click → Opens sidebar + starts capture
   - If sidebar is already open → Closes sidebar

2. **Sidebar Animation**:
   - Slides in from right side (400px wide)
   - Button moves left when sidebar opens
   - Smooth CSS transition

3. **Console Logs** (when working correctly):
   ```
   ClassRoom Helper: Capture button clicked, sidebar state: false
   ClassRoom Helper: Sidebar is closed, triggering capture
   ClassRoom Helper: triggerCapture() called
   ClassRoom Helper: Storage set to loading, now opening sidebar
   ClassRoom Helper: openSidebar() called, current state: false
   ClassRoom Helper: Added "open" class to iframe
   ClassRoom Helper: Added "sidebar-open" class to button
   ClassRoom Helper: Sidebar should now be open
   ```

### Manual Testing Steps:

If the automatic debugging doesn't work:

1. **Check element creation**:
   ```javascript
   console.log('Button:', document.getElementById('classroom-helper-capture-btn'));
   console.log('Iframe:', document.getElementById('classroom-helper-sidebar-iframe'));
   ```

2. **Test CSS classes manually**:
   ```javascript
   const iframe = document.getElementById('classroom-helper-sidebar-iframe');
   iframe.classList.add('open'); // Should make sidebar appear
   ```

3. **Check for conflicts**:
   ```javascript
   // Look for other elements that might be blocking
   const button = document.getElementById('classroom-helper-capture-btn');
   console.log('Button styles:', window.getComputedStyle(button));
   console.log('Button z-index:', window.getComputedStyle(button).zIndex);
   ```

### When to Contact Support:

If after following these steps:
- Elements are created correctly
- No JavaScript errors appear
- CSS classes are applied correctly
- But the sidebar still doesn't appear visually

Then the issue might be:
- Browser-specific CSS rendering issue
- Conflicting styles from the host page
- Extension security restrictions

### Files to Check:

- `content.js` - Main content script logic
- `sidebar.html` - Sidebar interface
- `sidebar.js` - Sidebar functionality
- `manifest.json` - Extension permissions
- `chrome-mock.js` - Mock Chrome API (for testing)

### Logs Location:

- Browser Console (F12 → Console)
- Extension Developer Tools (chrome://extensions → Developer Mode → Inspect views)