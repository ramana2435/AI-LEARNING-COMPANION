/**
 * URGENT CLICK DIAGNOSTIC SCRIPT
 * 
 * INSTRUCTIONS:
 * 1. Open YouTube or any website
 * 2. Open ClassRoom Helper sidebar (click floating button)
 * 3. Open browser DevTools (F12)
 * 4. Go to Console tab
 * 5. Copy and paste this ENTIRE script
 * 6. Press Enter
 * 7. Read the diagnostic output
 * 8. Try clicking "Open Extension Settings" button
 * 9. Copy ALL console output and send it back
 */

console.log('%c═══════════════════════════════════════════════', 'color: #7c3aed; font-weight: bold');
console.log('%c🔍 CLASSROOM HELPER - CLICK DIAGNOSTIC TOOL', 'color: #a78bfa; font-weight: bold; font-size: 16px');
console.log('%c═══════════════════════════════════════════════', 'color: #7c3aed; font-weight: bold');
console.log('');

// Find the sidebar iframe
console.log('%c[1] Searching for sidebar iframe...', 'color: #3b82f6; font-weight: bold');
const sidebar = document.getElementById('classroom-helper-sidebar');
const sidebarFrame = document.getElementById('classroom-helper-frame');

if (!sidebar) {
  console.log('%c❌ CRITICAL: Sidebar container not found!', 'color: #ef4444; font-weight: bold');
} else {
  console.log('%c✅ Sidebar container found', 'color: #10b981');
  console.log('   Display:', window.getComputedStyle(sidebar).display);
  console.log('   Visibility:', window.getComputedStyle(sidebar).visibility);
  console.log('   Z-index:', window.getComputedStyle(sidebar).zIndex);
  console.log('   Pointer-events:', window.getComputedStyle(sidebar).pointerEvents);
}

if (!sidebarFrame) {
  console.log('%c❌ CRITICAL: Sidebar iframe not found!', 'color: #ef4444; font-weight: bold');
} else {
  console.log('%c✅ Sidebar iframe found', 'color: #10b981');
  console.log('   Width:', sidebarFrame.offsetWidth);
  console.log('   Height:', sidebarFrame.offsetHeight);
  console.log('   Display:', window.getComputedStyle(sidebarFrame).display);
  console.log('   Pointer-events:', window.getComputedStyle(sidebarFrame).pointerEvents);
  
  try {
    // Try to access iframe content
    const iframeDoc = sidebarFrame.contentDocument || sidebarFrame.contentWindow.document;
    
    console.log('');
    console.log('%c[2] Analyzing iframe content...', 'color: #3b82f6; font-weight: bold');
    console.log('%c✅ Can access iframe content', 'color: #10b981');
    
    // Find the overlay
    const overlay = iframeDoc.getElementById('api-key-overlay');
    if (!overlay) {
      console.log('%c⚠️  API Key Overlay not found (might be using hidden class)', 'color: #f59e0b');
    } else {
      console.log('%c✅ API Key Overlay found', 'color: #10b981');
      const overlayClasses = overlay.className;
      const isHidden = overlayClasses.includes('hidden');
      
      console.log('   Classes:', overlayClasses);
      console.log('   Is hidden:', isHidden);
      console.log('   Display:', window.getComputedStyle(overlay).display);
      console.log('   Z-index:', window.getComputedStyle(overlay).zIndex);
      console.log('   Pointer-events:', window.getComputedStyle(overlay).pointerEvents);
      
      if (isHidden) {
        console.log('%c   ✅ Overlay is hidden - button should be accessible', 'color: #10b981');
      } else {
        console.log('%c   ⚠️  Overlay is VISIBLE - button is inside overlay', 'color: #f59e0b');
      }
    }
    
    // Find the button
    console.log('');
    console.log('%c[3] Finding the "Open Extension Settings" button...', 'color: #3b82f6; font-weight: bold');
    const button = iframeDoc.getElementById('open-options-btn');
    
    if (!button) {
      console.log('%c❌ CRITICAL: Button not found!', 'color: #ef4444; font-weight: bold');
    } else {
      console.log('%c✅ Button found', 'color: #10b981');
      
      const rect = button.getBoundingClientRect();
      const computed = window.getComputedStyle(button);
      
      console.log('   Position:', {
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        bottom: rect.bottom,
        right: rect.right
      });
      console.log('   Display:', computed.display);
      console.log('   Visibility:', computed.visibility);
      console.log('   Opacity:', computed.opacity);
      console.log('   Pointer-events:', computed.pointerEvents);
      console.log('   Cursor:', computed.cursor);
      console.log('   Z-index:', computed.zIndex);
      console.log('   Position:', computed.position);
      
      // Check if button is visible in viewport
      const isInViewport = rect.top >= 0 && rect.left >= 0 && 
                           rect.bottom <= iframeDoc.documentElement.clientHeight &&
                           rect.right <= iframeDoc.documentElement.clientWidth;
      
      if (isInViewport) {
        console.log('%c   ✅ Button is in viewport', 'color: #10b981');
      } else {
        console.log('%c   ⚠️  Button is outside viewport!', 'color: #f59e0b');
      }
      
      // Check for overlapping elements
      console.log('');
      console.log('%c[4] Checking for elements blocking clicks...', 'color: #3b82f6; font-weight: bold');
      
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const elementAtPoint = iframeDoc.elementFromPoint(centerX, centerY);
      
      if (elementAtPoint === button) {
        console.log('%c✅ Button is topmost element at its center point', 'color: #10b981');
      } else if (elementAtPoint) {
        console.log('%c❌ PROBLEM FOUND: Another element is covering the button!', 'color: #ef4444; font-weight: bold');
        console.log('   Element covering button:', elementAtPoint);
        console.log('   Tag:', elementAtPoint.tagName);
        console.log('   ID:', elementAtPoint.id);
        console.log('   Classes:', elementAtPoint.className);
        console.log('   Z-index:', window.getComputedStyle(elementAtPoint).zIndex);
        console.log('   Pointer-events:', window.getComputedStyle(elementAtPoint).pointerEvents);
      } else {
        console.log('%c⚠️  No element found at button center point', 'color: #f59e0b');
      }
      
      // Test click handler attachment
      console.log('');
      console.log('%c[5] Testing click handlers...', 'color: #3b82f6; font-weight: bold');
      
      // Check onclick attribute
      if (button.onclick) {
        console.log('%c✅ Inline onclick handler is set', 'color: #10b981');
        console.log('   Handler:', button.onclick.toString().substring(0, 100) + '...');
      } else {
        console.log('%c⚠️  No inline onclick handler', 'color: #f59e0b');
      }
      
      // Check onclick attribute in HTML
      if (button.hasAttribute('onclick')) {
        console.log('%c✅ onclick attribute exists in HTML', 'color: #10b981');
        console.log('   Attribute:', button.getAttribute('onclick').substring(0, 100) + '...');
      } else {
        console.log('%c⚠️  No onclick attribute in HTML', 'color: #f59e0b');
      }
      
      // Test manual click
      console.log('');
      console.log('%c[6] Attempting programmatic click...', 'color: #3b82f6; font-weight: bold');
      
      // Add temporary click listener
      let clickFired = false;
      const testHandler = (e) => {
        clickFired = true;
        console.log('%c✅ CLICK EVENT FIRED!', 'color: #10b981; font-weight: bold; font-size: 14px');
        console.log('   Event type:', e.type);
        console.log('   Target:', e.target);
        console.log('   CurrentTarget:', e.currentTarget);
        console.log('   EventPhase:', e.eventPhase);
        console.log('   Bubbles:', e.bubbles);
        console.log('   Cancelable:', e.cancelable);
      };
      
      button.addEventListener('click', testHandler, { once: true });
      
      // Trigger click
      button.click();
      
      setTimeout(() => {
        if (clickFired) {
          console.log('%c✅ SUCCESS: Button is clickable!', 'color: #10b981; font-weight: bold');
          console.log('%c   The button CAN receive clicks. The issue might be:', 'color: #3b82f6');
          console.log('%c   • Sidebar.js not loading correctly', 'color: #64748b');
          console.log('%c   • Event listener not being attached', 'color: #64748b');
          console.log('%c   • Message passing issue between iframe and parent', 'color: #64748b');
        } else {
          console.log('%c❌ CRITICAL: Click event did NOT fire!', 'color: #ef4444; font-weight: bold');
          console.log('%c   The button cannot receive clicks. Likely causes:', 'color: #ef4444');
          console.log('%c   • CSS pointer-events blocking', 'color: #64748b');
          console.log('%c   • Another element covering the button', 'color: #64748b');
          console.log('%c   • Iframe security restrictions', 'color: #64748b');
        }
      }, 100);
      
      // Test direct postMessage
      console.log('');
      console.log('%c[7] Testing direct postMessage to parent...', 'color: #3b82f6; font-weight: bold');
      
      // Listen for message in parent
      let messageReceived = false;
      const messageHandler = (e) => {
        if (e.data && e.data.action === 'testMessage') {
          messageReceived = true;
          console.log('%c✅ Parent received message from iframe!', 'color: #10b981; font-weight: bold');
        }
      };
      window.addEventListener('message', messageHandler, { once: true });
      
      // Send message from iframe
      sidebarFrame.contentWindow.postMessage({ action: 'testMessage' }, '*');
      
      setTimeout(() => {
        window.removeEventListener('message', messageHandler);
        if (!messageReceived) {
          console.log('%c❌ Parent did NOT receive message from iframe', 'color: #ef4444; font-weight: bold');
          console.log('%c   This suggests message passing is broken', 'color: #ef4444');
        }
      }, 100);
      
    }
    
  } catch (error) {
    console.log('%c❌ CRITICAL: Cannot access iframe content!', 'color: #ef4444; font-weight: bold');
    console.log('   Error:', error.message);
    console.log('   This suggests a cross-origin or security issue');
  }
}

console.log('');
console.log('%c═══════════════════════════════════════════════', 'color: #7c3aed; font-weight: bold');
console.log('%c📋 DIAGNOSTIC COMPLETE', 'color: #a78bfa; font-weight: bold; font-size: 16px');
console.log('%c═══════════════════════════════════════════════', 'color: #7c3aed; font-weight: bold');
console.log('');
console.log('%cNext step: Now try clicking the "Open Extension Settings" button manually', 'color: #f59e0b; font-weight: bold');
console.log('%cThen copy ALL the console output above and send it back', 'color: #f59e0b; font-weight: bold');
