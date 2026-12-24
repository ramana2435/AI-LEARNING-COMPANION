// DIAGNOSTIC SCRIPT - Paste this in YouTube console to check sidebar status

console.log('='.repeat(60));
console.log('CLASSROOM HELPER DIAGNOSTIC');
console.log('='.repeat(60));

// 1. Check if extension content script loaded
const captureBtn = document.getElementById('classroom-helper-capture-btn');
console.log('1. Content script loaded:', !!captureBtn);
if (!captureBtn) {
  console.error('   ❌ Extension not injected. Reload extension and refresh page.');
  console.log('='.repeat(60));
} else {
  console.log('   ✅ Purple button found');
}

// 2. Check if sidebar iframe exists
const iframe = document.getElementById('classroom-helper-sidebar-iframe');
console.log('2. Sidebar iframe exists:', !!iframe);
if (!iframe) {
  console.warn('   ⚠️ Sidebar not created yet. Click purple button first.');
} else {
  console.log('   ✅ Sidebar iframe found');
  console.log('   Iframe src:', iframe.src);
  
  // 3. Try to access iframe content
  try {
    const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
    console.log('3. Can access iframe document:', !!iframeDoc);
    
    if (iframeDoc) {
      console.log('   ✅ Iframe document accessible');
      
      // 4. Check if button exists in iframe
      const btn = iframeDoc.getElementById('open-options-btn');
      console.log('4. Options button exists:', !!btn);
      if (btn) {
        console.log('   ✅ Button found in iframe');
        console.log('   Button HTML:', btn.outerHTML.substring(0, 100));
        console.log('   Button visible:', btn.offsetParent !== null);
        console.log('   Button clickable:', window.getComputedStyle(btn).pointerEvents !== 'none');
      } else {
        console.error('   ❌ Button not found in iframe DOM');
        console.log('   Available buttons:', Array.from(iframeDoc.querySelectorAll('button')).map(b => b.id || b.className));
      }
      
      // 5. Check if sidebar.js loaded
      console.log('5. Checking if sidebar.js loaded...');
      const scripts = iframeDoc.querySelectorAll('script');
      console.log('   Scripts in iframe:', Array.from(scripts).map(s => s.src || 'inline'));
      
      // 6. Check for JavaScript errors
      const overlay = iframeDoc.getElementById('api-key-overlay');
      console.log('6. API Key overlay exists:', !!overlay);
      if (overlay) {
        console.log('   Overlay classes:', overlay.className);
        console.log('   Overlay hidden:', overlay.classList.contains('hidden'));
      }
      
    } else {
      console.error('   ❌ Cannot access iframe document');
    }
  } catch (e) {
    console.error('3. Cannot access iframe:', e.message);
    console.log('   This might be a cross-origin issue');
  }
}

console.log('='.repeat(60));
console.log('DIAGNOSTIC COMPLETE');
console.log('='.repeat(60));

// Test if backend works
console.log('\n📡 Testing backend communication...');
if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
  chrome.runtime.sendMessage({ action: 'openOptions' }, (response) => {
    if (chrome.runtime.lastError) {
      console.error('❌ Backend error:', chrome.runtime.lastError.message);
    } else {
      console.log('✅ Backend works! Response:', response);
      console.log('   If options page opened, backend is fine.');
      console.log('   If not, check background.js');
    }
  });
} else {
  console.error('❌ chrome.runtime not available');
}
