# 🧪 Console Test Commands

## Test the "Open Extension Settings" Button Directly

Since the extension is loaded correctly, let's test the button functionality directly from the console.

---

## Method 1: Test from Main Page (YouTube Console)

### Paste this in YouTube console (where you are now):

```javascript
// Test if content.js can communicate with background
console.log('Testing openOptions via content.js...');
window.postMessage({ action: 'openOptions' }, '*');
console.log('Message sent! Options page should open in 1-2 seconds.');
```

**Expected Result:** Options page should open in a new tab

---

## Method 2: Test Direct to Background

### Paste this in YouTube console:

```javascript
// Test direct communication with background script
console.log('Testing direct communication with background...');
chrome.runtime.sendMessage({ action: 'openOptions' }, (response) => {
  console.log('Response from background:', response);
  if (chrome.runtime.lastError) {
    console.error('Error:', chrome.runtime.lastError);
  } else {
    console.log('Success! Options page should have opened.');
  }
});
```

**Expected Result:** Options page opens + console shows success message

---

## Method 3: Test from Sidebar (If Sidebar is Open)

### Open sidebar first, then paste this in YouTube console:

```javascript
// Get the sidebar iframe
const iframe = document.getElementById('classroom-helper-sidebar-iframe');
if (iframe && iframe.contentWindow) {
  console.log('Sidebar iframe found, sending message to it...');
  iframe.contentWindow.postMessage({ action: 'testOptions' }, '*');
  
  // Also try triggering the button directly (if accessible)
  try {
    const btn = iframe.contentDocument.getElementById('open-options-btn');
    if (btn) {
      console.log('Found options button in sidebar, clicking it...');
      btn.click();
    } else {
      console.log('Options button not found in sidebar (might be hidden)');
    }
  } catch (e) {
    console.log('Cannot access sidebar content (cross-origin restriction)');
  }
} else {
  console.log('Sidebar iframe not found. Click the purple button first.');
}
```

---

## Method 4: Check if API Key is Set (Why Button Might Not Show)

### Paste this to check your API key status:

```javascript
// Check if API key is configured
chrome.storage.local.get(['groqApiKey'], (result) => {
  if (result.groqApiKey) {
    console.log('✅ API Key IS configured');
    console.log('   This is why you might not see the "API Key Required" overlay');
    console.log('   The button only shows when API key is missing');
    console.log('   Key starts with:', result.groqApiKey.substring(0, 10) + '...');
  } else {
    console.log('❌ API Key is NOT configured');
    console.log('   You should see the "API Key Required" overlay');
  }
});
```

---

## Method 5: Clear API Key to Force the Overlay

### If you have an API key and want to test the button:

```javascript
// Clear the API key to trigger the overlay
console.log('Clearing API key...');
chrome.storage.local.remove('groqApiKey', () => {
  console.log('✅ API key cleared!');
  console.log('Now close the sidebar and click the purple button again.');
  console.log('You should see the "API Key Required" overlay with the button.');
});
```

**Then:**
1. Close sidebar (X button in top-right)
2. Click purple button again
3. Should see "API Key Required" overlay
4. Click "Open Extension Settings" button

---

## Method 6: Force Open Options (Bypass Everything)

### This should ALWAYS work regardless of API key status:

```javascript
// Force open options page
console.log('Force opening options page...');
chrome.runtime.sendMessage({ action: 'openOptions' }, (response) => {
  if (chrome.runtime.lastError) {
    console.error('❌ Failed:', chrome.runtime.lastError.message);
  } else {
    console.log('✅ Success! Options page opened.');
    console.log('Response:', response);
  }
});
```

---

## Quick Diagnostic

### Run this to see the current state:

```javascript
console.log('=== EXTENSION STATUS ===');
console.log('1. Purple button exists:', !!document.getElementById('classroom-helper-capture-btn'));
console.log('2. Sidebar iframe exists:', !!document.getElementById('classroom-helper-sidebar-iframe'));
console.log('3. chrome.runtime available:', typeof chrome !== 'undefined' && !!chrome.runtime?.id);
console.log('4. Extension ID:', chrome?.runtime?.id || 'N/A');

// Check API key
chrome.storage.local.get(['groqApiKey'], (result) => {
  console.log('5. API Key configured:', !!result.groqApiKey);
  console.log('======================');
  
  if (result.groqApiKey) {
    console.log('\n💡 You have an API key configured.');
    console.log('   The "API Key Required" overlay won\'t show.');
    console.log('   To test the button:');
    console.log('   → Use Method 5 to clear API key');
    console.log('   → Or use Method 6 to open options directly');
  } else {
    console.log('\n💡 No API key configured.');
    console.log('   Click the purple button to see "API Key Required" overlay.');
    console.log('   Then click "Open Extension Settings" button.');
  }
});
```

---

## Expected Console Logs When Button Works

When you click "Open Extension Settings" button, you should see:

```
ClassRoom Helper: Open options button clicked
ClassRoom Helper: Attempting direct chrome.runtime.sendMessage
ClassRoom Helper: Options opened successfully via runtime
```

OR (if using fallback):

```
ClassRoom Helper: Open options button clicked
ClassRoom Helper: chrome.runtime not available, using postMessage
ClassRoom Helper: Sent openOptions via postMessage to parent
ClassRoom Helper: Received openOptions request from sidebar
ClassRoom Helper: Options page opened successfully
```

---

## What to Do Now

1. **First, run Method 4** to check if you have an API key
2. **If you have an API key:**
   - Run Method 5 to clear it
   - Close sidebar
   - Click purple button again
   - Should see "API Key Required" overlay
   - Click "Open Extension Settings"
   
3. **If you don't have an API key:**
   - The overlay should already be visible
   - Click "Open Extension Settings"
   - Watch console logs

4. **If button still doesn't work:**
   - Run Method 6 to force open options
   - If that works, the issue is in the button click handler
   - If that doesn't work, the issue is in background.js

---

## Next Steps

**Start with this command:**

```javascript
// Quick test
chrome.storage.local.get(['groqApiKey'], (result) => {
  console.log('API Key Status:', result.groqApiKey ? 'CONFIGURED ✅' : 'NOT SET ❌');
  if (result.groqApiKey) {
    console.log('Run this to clear it and test the button:');
    console.log('chrome.storage.local.remove("groqApiKey", () => console.log("Cleared!"));');
  }
});
```

---

Copy and paste these commands one by one in your YouTube console and let me know the results!
