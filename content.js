/**
 * ClassRoom Helper â€” Content Script v1.2.0
 *
 * Changes vs v1.1.0:
 *  - triggerCapture() sets ocrStatus:'loading' in storage BEFORE opening the sidebar,
 *    so the sidebar's storage-onChanged fires reliably.
 *  - performOCR() callback now checks chrome.runtime.lastError before accessing response.
 *  - handlePageDblClick() passes the explanation request directly to background.js
 *    and writes result to storage â€” sidebar picks it up via storage.onChanged.
 *  - Fullscreen helper re-appends ALL three overlay elements each time.
 */

(function () {
  if (document.getElementById('classroom-helper-capture-btn')) return;

  let captureBtn   = null;
  let iframe       = null;
  let tooltip      = null;
  let isSidebarOpen = false;

  // Dragging state
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartTime = 0;
  let buttonStartX = 0;
  let buttonStartY = 0;
  const DRAG_THRESHOLD = 5; // pixels movement to consider it a drag

  // Speech capture state
  let speechCaptureModule = null;
  let isSpeechCaptureActive = false;
  
  // Visual capture state
  let visualCaptureModule = null;
  let isVisualCaptureActive = false;

  console.log('ClassRoom Helper: Content script initializing...');

  // â”€â”€ Styles â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const style = document.createElement('style');
  style.id = 'classroom-helper-styles';
  style.textContent = `
    #classroom-helper-capture-btn {
      position: fixed;
      bottom: 24px;
      right: 24px;
      width: 52px; height: 52px;
      border-radius: 50%;
      background: linear-gradient(135deg, #7c3aed, #5b21b6);
      color: #fff;
      border: 1px solid rgba(255,255,255,.2);
      box-shadow: 0 6px 20px rgba(124,58,237,.4), inset 0 1px 0 rgba(255,255,255,.2);
      cursor: grab;
      z-index: 2147483647;
      display: flex; align-items: center; justify-content: center;
      transition: transform .2s, opacity .2s, box-shadow .2s;
      user-select: none;
      touch-action: none;
    }
    #classroom-helper-capture-btn.dragging {
      cursor: grabbing;
      transition: none;
      box-shadow: 0 10px 30px rgba(124,58,237,.6);
    }
    #classroom-helper-capture-btn:hover {
      background: linear-gradient(135deg, #6d28d9, #5b21b6);
      transform: scale(1.08);
      box-shadow: 0 8px 26px rgba(124,58,237,.55);
    }
    #classroom-helper-capture-btn.dragging:hover {
      transform: none;
    }
    #classroom-helper-capture-btn:active:not(.dragging) { transform: scale(.95); }
    #classroom-helper-capture-btn svg {
      width: 26px; height: 26px;
      fill: none; stroke: currentColor;
      pointer-events: none;
    }

    #classroom-helper-sidebar-iframe {
      position: fixed;
      top: 0; right: -420px;
      width: 400px; height: 100%;
      border: none;
      z-index: 2147483646;
      box-shadow: -10px 0 40px rgba(0,0,0,.4);
      transition: right .3s cubic-bezier(.4,0,.2,1);
      background: transparent;
      color-scheme: dark;
      pointer-events: auto !important;
      /* Chrome-specific fixes */
      isolation: isolate;
      will-change: right;
      transform: translateZ(0);
    }
    #classroom-helper-sidebar-iframe.open { 
      right: 0;
      pointer-events: auto !important;
    }

    #classroom-helper-tooltip {
      position: fixed;
      background: rgba(15,17,23,.95);
      color: #f3f4f6;
      padding: 8px 14px;
      border-radius: 8px;
      font-size: 12px; font-weight: 500;
      font-family: system-ui, -apple-system, sans-serif;
      pointer-events: none;
      opacity: 0;
      transition: opacity .15s ease;
      z-index: 2147483648;
      white-space: normal;
      max-width: 220px;
      border: 1px solid rgba(255,255,255,.08);
      box-shadow: 0 6px 16px rgba(0,0,0,.5);
      line-height: 1.4;
    }
    #classroom-helper-tooltip.visible { opacity: 1; }
    #classroom-helper-tooltip .tooltip-line {
      display: block;
    }
    #classroom-helper-tooltip .tooltip-line + .tooltip-line {
      margin-top: 4px;
      padding-top: 4px;
      border-top: 1px solid rgba(255,255,255,.1);
      font-size: 11px;
      color: #d1d5db;
    }
  `;
  document.head.appendChild(style);

  // Performance-optimized DOM creation
  // Use requestAnimationFrame for smooth UI updates
  function createUIElements() {
    requestAnimationFrame(() => {
      createCaptureButton();
      createTooltip();
      createSidebar();
    });
  }
  
  function createCaptureButton() {
    captureBtn = document.createElement('button');
    captureBtn.id = 'classroom-helper-capture-btn';
    // No title attribute - using custom tooltip instead
    captureBtn.innerHTML = `
      <svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
        <line x1="8" y1="21" x2="16" y2="21"/>
        <line x1="12" y1="17" x2="12" y2="21"/>
        <circle cx="12" cy="10" r="3"/>
      </svg>`;
    document.body.appendChild(captureBtn);
    
    // Load saved position or use default
    loadButtonPosition();
    
    console.log('ClassRoom Helper: Capture button created and added to DOM');
  }
  
  function createTooltip() {
    tooltip = document.createElement('div');
    tooltip.id = 'classroom-helper-tooltip';
    tooltip.innerHTML = `
      <span class="tooltip-line">Capture board content</span>
      <span class="tooltip-line">💡 Enable full screen for better results</span>
    `;
    document.body.appendChild(tooltip);
    console.log('ClassRoom Helper: Tooltip created and added to DOM');
  }
  
  function createSidebar() {
    iframe = document.createElement('iframe');
    iframe.id = 'classroom-helper-sidebar-iframe';
    iframe.src = chrome.runtime.getURL('sidebar.html');
    iframe.allow = 'clipboard-write';
    document.body.appendChild(iframe);
    console.log('ClassRoom Helper: Sidebar iframe created and added to DOM');
    
    // Add event listeners after DOM creation
    setupEventListeners();
  }
  
  function setupEventListeners() {
    // Throttle mouse events for better performance
    let mouseEnterTimeout, mouseLeaveTimeout;
    
    captureBtn.addEventListener('mouseenter', () => {
      clearTimeout(mouseLeaveTimeout);
      mouseEnterTimeout = setTimeout(() => {
        if (isSidebarOpen) {
          tooltip.innerHTML = `<span class="tooltip-line">Close sidebar</span>`;
        } else {
          tooltip.innerHTML = `
            <span class="tooltip-line">Capture board content</span>
            <span class="tooltip-line">💡 Enable full screen for better results</span>
          `;
        }
        tooltip.classList.add('visible');
        positionTooltip();
      }, 50);
    });
    
    captureBtn.addEventListener('mouseleave', () => {
      clearTimeout(mouseEnterTimeout);
      mouseLeaveTimeout = setTimeout(() => {
        tooltip.classList.remove('visible');
      }, 100);
    });
    
    // Add drag functionality using pointer events
    captureBtn.addEventListener('pointerdown', handlePointerDown);
    
    console.log('ClassRoom Helper: Event listeners added to capture button');
  }

  window.addEventListener('message', (event) => {
    if (!event.data) return;
    
    // â•â•â• SPEECH CAPTURE INTEGRATION (Phase 3) â•â•â•
    
    // Handle speech capture commands from sidebar
    if (event.data.action === 'startSpeechCapture') {
      startSpeechCapture(event.data.sessionId);
    }
    
    if (event.data.action === 'stopSpeechCapture') {
      stopSpeechCapture();
    }
    
    // Forward speech chunks and status updates from capture module to sidebar
    if (event.data.source === 'lecture-speech-capture') {
      if (event.data.action === 'speechChunk' || event.data.action === 'speechStatus') {
        // Forward to sidebar iframe
        if (iframe && iframe.contentWindow) {
          iframe.contentWindow.postMessage(event.data, '*');
        }
      }
    }
    
    // â•â•â• END SPEECH CAPTURE INTEGRATION â•â•â•
    
    // â•â•â• VISUAL CAPTURE INTEGRATION (Phase 4) â•â•â•
    
    // Handle visual capture commands from sidebar
    if (event.data.action === 'startVisualCapture') {
      startVisualCapture(event.data.sessionId);
    }
    
    if (event.data.action === 'stopVisualCapture') {
      stopVisualCapture();
    }
    
    // Handle OCR requests from visual capture module
    if (event.data.source === 'lecture-visual-capture' && event.data.action === 'requestOCR') {
      handleClassNotesOCR(event.data.frameId, event.data.dataUrl, event.data.timestamp);
    }
    
    // Forward visual/OCR status and chunks from capture module to sidebar
    if (event.data.source === 'lecture-visual-capture') {
      if (event.data.action === 'visualStatus' || 
          event.data.action === 'ocrStatus' ||
          event.data.action === 'visualCaptured' ||
          event.data.action === 'ocrChunk') {
        
        console.log(`[ClassNotes] Forwarding message to sidebar: ${event.data.action}`);
        
        // Forward to sidebar iframe
        if (iframe && iframe.contentWindow) {
          iframe.contentWindow.postMessage(event.data, '*');
          console.log(`[ClassNotes] Message forwarded successfully`);
        } else {
          console.warn(`[ClassNotes] Sidebar iframe not available for message forwarding`);
        }
      }
    }
    
    // â•â•â• END VISUAL CAPTURE INTEGRATION â•â•â•
    
    // Handle sidebar control messages
    if (event.data.action === 'closeSidebar')  closeSidebar();
    if (event.data.action === 'openSidebar')   openSidebar();
    if (event.data.action === 'recapture')     triggerCapture();
    
    // Handle open options request from sidebar
    if (event.data.action === 'openOptions') {
      console.log('[Settings] Content script received openOptions request from sidebar');
      console.log('[Settings] Forwarding to background script...');
      
      chrome.runtime.sendMessage({ action: 'openOptions' }, (response) => {
        if (chrome.runtime.lastError) {
          console.error('[Settings] âŒ Failed to communicate with background:', chrome.runtime.lastError);
        } else if (response && response.success && response.text) {
          console.log('[Settings] âœ… Options page opened successfully');
        } else {
          console.error('[Settings] âŒ Failed to open options:', response?.error || 'Unknown error');
        }
      });
    }
    
    // Handle DoubtTree web app requests for transfer data
    if (event.data.action === 'getTransferData' && event.data.source === 'doubttree-web') {
      const transferId = event.data.transferId;
      console.log('ClassRoom Helper: Web app requesting transfer data:', transferId);
      
      // Forward request to background script
      chrome.runtime.sendMessage(
        { action: 'getTransferData', transferId },
        (response) => {
          if (chrome.runtime.lastError) {
            console.error('Transfer data request failed:', chrome.runtime.lastError);
            return;
          }
          
          // Send response back to web app
          window.postMessage({
            action: 'transferDataResponse',
            transferId: transferId,
            data: response?.success ? response.data : null,
            success: response?.success || false,
            error: response?.error
          }, '*');
        }
      );
    }
  });

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === 'openSidebarFromPopup')      openSidebar();
    if (msg.action === 'toggleSidebarFromCommand')  isSidebarOpen ? closeSidebar() : openSidebar();
  });

  // Initialize UI elements with performance optimization
  createUIElements();

  // Host-page double-click â†’ explain
  document.addEventListener('dblclick', handlePageDblClick);
  
  // NEW: Host-page text selection â†’ show DoubtTree popup
  document.addEventListener('mouseup', handlePageTextSelection);

  // Fullscreen support
  document.addEventListener('fullscreenchange',       handleFullscreenChange);
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

  // â”€â”€ Draggable button functions â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  function loadButtonPosition() {
    chrome.storage.local.get(['floatingButtonPosition'], (result) => {
      if (chrome.runtime.lastError) {
        console.warn('ClassRoom Helper: Could not load button position');
        return;
      }
      
      if (result.floatingButtonPosition) {
        const pos = result.floatingButtonPosition;
        setButtonPosition(pos.x, pos.y);
        console.log('ClassRoom Helper: Loaded saved button position:', pos);
      }
    });
  }

  function saveButtonPosition(x, y) {
    chrome.storage.local.set({
      floatingButtonPosition: { x, y }
    }, () => {
      if (!chrome.runtime.lastError) {
        console.log('ClassRoom Helper: Saved button position:', { x, y });
      }
    });
  }

  function setButtonPosition(x, y) {
    if (!captureBtn) return;
    
    // Constrain to viewport
    const rect = captureBtn.getBoundingClientRect();
    const maxX = window.innerWidth - rect.width;
    const maxY = window.innerHeight - rect.height;
    
    x = Math.max(0, Math.min(x, maxX));
    y = Math.max(0, Math.min(y, maxY));
    
    captureBtn.style.left = x + 'px';
    captureBtn.style.top = y + 'px';
    captureBtn.style.right = 'auto';
    captureBtn.style.bottom = 'auto';
  }

  function positionTooltip() {
    if (!tooltip || !captureBtn) return;
    
    const rect = captureBtn.getBoundingClientRect();
    const tooltipWidth = 150; // approximate
    
    // Position tooltip to the left of button
    let tooltipX = rect.left - tooltipWidth - 12;
    let tooltipY = rect.top + (rect.height / 2) - 15;
    
    // If tooltip would go off left edge, put it on the right
    if (tooltipX < 10) {
      tooltipX = rect.right + 12;
    }
    
    // Constrain to viewport
    tooltipY = Math.max(10, Math.min(tooltipY, window.innerHeight - 40));
    
    tooltip.style.left = tooltipX + 'px';
    tooltip.style.top = tooltipY + 'px';
    tooltip.style.right = 'auto';
    tooltip.style.bottom = 'auto';
  }

  function handlePointerDown(e) {
    // Prevent default to avoid text selection during drag
    e.preventDefault();
    
    isDragging = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragStartTime = Date.now();
    
    const rect = captureBtn.getBoundingClientRect();
    buttonStartX = rect.left;
    buttonStartY = rect.top;
    
    // Add pointer event listeners
    document.addEventListener('pointermove', handlePointerMove);
    document.addEventListener('pointerup', handlePointerUp);
    
    // Capture pointer to this element
    captureBtn.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e) {
    const deltaX = e.clientX - dragStartX;
    const deltaY = e.clientY - dragStartY;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    // Only start dragging if moved beyond threshold
    if (!isDragging && distance > DRAG_THRESHOLD) {
      isDragging = true;
      captureBtn.classList.add('dragging');
      tooltip.classList.remove('visible');
    }
    
    if (isDragging) {
      const newX = buttonStartX + deltaX;
      const newY = buttonStartY + deltaY;
      setButtonPosition(newX, newY);
    }
  }

  function handlePointerUp(e) {
    document.removeEventListener('pointermove', handlePointerMove);
    document.removeEventListener('pointerup', handlePointerUp);
    
    if (captureBtn.hasPointerCapture(e.pointerId)) {
      captureBtn.releasePointerCapture(e.pointerId);
    }
    
    // If it was a drag, save position and don't trigger click
    if (isDragging) {
      const rect = captureBtn.getBoundingClientRect();
      saveButtonPosition(rect.left, rect.top);
      captureBtn.classList.remove('dragging');
      
      // Reset drag state
      setTimeout(() => {
        isDragging = false;
      }, 100);
    } else {
      // It was a click, not a drag
      const clickDuration = Date.now() - dragStartTime;
      if (clickDuration < 300) {
        handleCaptureClick();
      }
    }
  }

  // Handle viewport resize
  window.addEventListener('resize', () => {
    if (!captureBtn) return;
    
    // Reposition button to stay within new viewport bounds
    const rect = captureBtn.getBoundingClientRect();
    setButtonPosition(rect.left, rect.top);
    
    if (tooltip.classList.contains('visible')) {
      positionTooltip();
    }
  });

  // â”€â”€ Sidebar open / close â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  function openSidebar() {
    console.log('ClassRoom Helper: openSidebar() called, current state:', isSidebarOpen);
    if (isSidebarOpen) {
      console.log('ClassRoom Helper: Sidebar already open, ignoring');
      return;
    }
    isSidebarOpen = true;
    
    if (iframe) {
      iframe.classList.add('open');
      console.log('ClassRoom Helper: Added "open" class to iframe');
    } else {
      console.error('ClassRoom Helper: iframe element not found!');
    }
    
    console.log('ClassRoom Helper: Sidebar should now be open');
  }

  function closeSidebar() {
    console.log('ClassRoom Helper: closeSidebar() called');
    isSidebarOpen = false;
    
    if (iframe) {
      iframe.classList.remove('open');
    }
    
    console.log('ClassRoom Helper: Sidebar closed');
  }

  // â”€â”€ Fullscreen â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  function handleFullscreenChange() {
    const fsEl  = document.fullscreenElement || document.webkitFullscreenElement;
    const target = fsEl || document.body;
    [captureBtn, iframe, tooltip].forEach(el => {
      if (el && el.parentElement !== target) target.appendChild(el);
    });
  }

  // â”€â”€ Capture click â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  function handleCaptureClick() {
    console.log('ClassRoom Helper: Capture button clicked, sidebar state:', isSidebarOpen);
    
    if (isSidebarOpen) { 
      console.log('ClassRoom Helper: Sidebar is open, closing it');
      closeSidebar(); 
      return; 
    }
    
    console.log('ClassRoom Helper: Sidebar is closed, triggering capture');
    triggerCapture();
  }

  // â”€â”€ OCR capture flow with graceful vision model fallback â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  function triggerCapture() {
    console.log('ClassRoom Helper: triggerCapture() called');
    
    // Check if extension context is still valid
    if (!chrome.runtime?.id) {
      console.error('ClassRoom Helper: Extension context invalidated - reloading page required');
      alert('Extension was reloaded. Please refresh this page to continue using ClassRoom Helper.');
      return;
    }
    
    // Always open sidebar first to show user something is happening
    openSidebar();
    
    // Set loading state
    chrome.storage.local.set({ 
      ocrStatus: 'loading', 
      ocrError: null, 
      boardContent: '',
      fallbackMode: false 
    }, () => {
      if (chrome.runtime.lastError) {
        console.error('ClassRoom Helper: Storage error:', chrome.runtime.lastError);
        alert('Extension error. Please refresh the page.');
        return;
      }
      
      console.log('ClassRoom Helper: Storage set to loading, attempting OCR...');

      // Try canvas capture from <video> element first
      const video = document.querySelector('video');
      if (video && video.readyState >= 2 && video.videoWidth > 0) {
        try {
          console.log('ClassRoom Helper: Found video element, attempting canvas capture');
          const canvas = document.createElement('canvas');
          canvas.width  = video.videoWidth  || 1280;
          canvas.height = video.videoHeight || 720;
          canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          console.log('ClassRoom Helper: Video canvas captured, sending to OCR');
          performOCR(dataUrl);
          return;
        } catch (e) {
          console.warn('ClassRoom Helper: Canvas capture failed (CORS), falling back', e);
        }
      } else {
        console.log('ClassRoom Helper: No suitable video element found, using fallback capture');
      }

      // Fallback: captureVisibleTab via background
      fallbackCapture();
    });
  }

  function fallbackCapture() {
    // Check extension context before making runtime calls
    if (!chrome.runtime?.id) {
      console.error('ClassRoom Helper: Extension context lost during fallback capture');
      setOcrError('Extension was reloaded. Please refresh this page.');
      return;
    }

    chrome.runtime.sendMessage({ action: 'captureTab' }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('ClassRoom Helper: Runtime error:', chrome.runtime.lastError);
        setOcrError(`Extension error: ${chrome.runtime.lastError.message}`);
        return;
      }
      if (response && response.success && response.text) {
        performOCR(response.dataUrl);
      } else {
        setOcrError(response?.error || 'Could not capture the screen.');
      }
    });
  }

  function performOCR(dataUrl) {
    // Check extension context before making runtime calls
    if (!chrome.runtime?.id) {
      console.error('ClassRoom Helper: Extension context lost during OCR');
      setOcrError('Extension was reloaded. Please refresh this page.');
      return;
    }

    chrome.runtime.sendMessage({ action: 'performOCR', dataUrl }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('ClassRoom Helper: OCR runtime error:', chrome.runtime.lastError);
        setOcrError(`Extension error: ${chrome.runtime.lastError.message}`);
        return;
      }
      if (response && response.success && response.text) {
        // background.js already wrote boardContent to storage â€” just update status
        chrome.storage.local.set({ 
          ocrStatus: 'success',
          boardContent: response.text,
          ocrTimestamp: Date.now()
        }, () => {
          console.log('[ClassRoom Helper] Board content saved:', response.text ? response.text.substring(0, 100) + '...' : 'empty');
          if (chrome.runtime.lastError) {
            console.warn('ClassRoom Helper: Storage error setting success status');
          } else {
            console.log('[ClassRoom Helper] ✅ Board content saved to storage successfully');
          }
        });
      } else {
        setOcrError(response?.error || 'Failed to extract text.');
      }
    });
  }

  function setOcrError(msg) {
    // Throttle error handling to prevent spam
    const now = Date.now();
    if (window.lastErrorTime && now - window.lastErrorTime < 2000) {
      return; // Ignore errors within 2 seconds of last one
    }
    window.lastErrorTime = now;
    
    console.error('ClassRoom Helper: OCR Error:', msg);
    
    if (chrome.storage?.local) {
      // Enhanced error categorization with better user guidance
      const isVisionError = msg.includes('vision models') || 
                            msg.includes('does not exist') || 
                            msg.includes('not available') ||
                            msg.includes('plan doesn\'t include') ||
                            msg.includes('model_not_found') ||
                            msg.includes('insufficient_quota');
      
      const isNetworkError = msg.includes('network') || msg.includes('fetch') || msg.includes('connection');
      const isRateLimit = msg.includes('rate limit') || msg.includes('429') || msg.includes('too many requests');
      const isAuthError = msg.includes('401') || msg.includes('unauthorized') || msg.includes('invalid_api_key');
      
      if (isNetworkError) {
        const networkError = `ðŸŒ Network Connection Issue

Check your internet connection and try again.

âœ… **QUICK FIXES**:
1. Refresh the page and try again
2. Check your internet connection
3. Try a different website

âœ… **CHAT STILL WORKS** for text-based questions and analysis!`;

        chrome.storage.local.set({
          ocrStatus: 'network_error',
          ocrError: networkError,
          fallbackMode: true
        });
      } else if (isVisionError) {
        const helpfulError = `ðŸ“¸ OCR Temporarily Unavailable

**Your extension is working perfectly!** OCR just needs an alternative approach.

âœ… **IMMEDIATE SOLUTIONS**:

**Method 1 - Manual Text Selection:**
1. Select text on the page (drag with mouse or Ctrl+A)
2. Copy it (Ctrl+C)  
3. Click Chat tab in sidebar
4. Paste and ask questions

**Method 2 - Direct Chat:**
1. Click the Chat tab in the sidebar
2. Type your questions directly
3. Ask about any topic - the AI tutor is fully functional!

**Method 3 - Screenshot + Manual Entry:**
1. Take a screenshot (Windows + Shift + S)
2. Type the visible text into Chat
3. Get full AI explanations and help

âœ… **FULLY WORKING FEATURES**:
â€¢ ðŸ¤– AI Chat & Tutoring
â€¢ ðŸ’­ Text Explanations  
â€¢ ðŸŽ“ Study Assistance
â€¢ ðŸ”— DoubtTree Integration

ðŸ’¡ **TIP**: The Chat is often better than OCR anyway - you get more targeted help by asking specific questions!`;

        chrome.storage.local.set({ 
          ocrStatus: 'alternative_methods', 
          ocrError: helpfulError,
          fallbackMode: true
        });
      } else if (isRateLimit) {
        const rateLimitError = `â±ï¸ Rate Limited

Too many requests. Please wait a moment and try again.

âœ… **CHAT STILL WORKS** for questions and explanations!

â° **TRY AGAIN IN**: 1-2 minutes`;

        chrome.storage.local.set({
          ocrStatus: 'rate_limited',
          ocrError: rateLimitError,
          fallbackMode: true
        });
      } else if (isAuthError) {
        const authError = `ðŸ”‘ API Key Issue

Please check your Groq API key in extension settings.

ðŸ”§ **TO FIX**: 
1. Right-click extension icon â†’ Options
2. Update your API key
3. Click "Test" to verify

âœ… **ALTERNATIVE**: Use manual text selection + Chat (works without API for basic features)`;

        chrome.storage.local.set({
          ocrStatus: 'auth_error',
          ocrError: authError,
          fallbackMode: true
        });
      } else {
        // Generic error with helpful alternatives
        const genericError = `âš ï¸ OCR Service Unavailable

The automatic text extraction is temporarily unavailable.

âœ… **WORKING ALTERNATIVES**:

**ðŸ“‹ Manual Selection Method:**
â€¢ Select text on page â†’ Copy â†’ Paste in Chat tab
â€¢ Works immediately with any visible text

**ðŸ’¬ Direct Chat Method:**  
â€¢ Click Chat tab and ask questions directly
â€¢ Full AI tutoring available without OCR

**ðŸŽ¯ Often Better Than OCR:**
â€¢ More accurate than automatic extraction
â€¢ Get targeted explanations for specific topics
â€¢ Interactive Q&A instead of just text dumps

ðŸš€ **Your ClassRoom Helper is fully functional - just use Chat instead!**`;

        chrome.storage.local.set({ 
          ocrStatus: 'alternatives_available', 
          ocrError: genericError,
          fallbackMode: true 
        });
      }
    } else {
      console.error('ClassRoom Helper: Cannot set OCR error, extension context invalid');
    }
  }

  // â”€â”€ Host-page text selection â†’ DoubtTree popup â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  function handlePageTextSelection(e) {
    console.log('ClassRoom Helper: handlePageTextSelection called');
    
    // Ignore if clicking on extension elements
    if (
      e.target.closest('#classroom-helper-capture-btn') ||
      e.target.closest('#classroom-helper-sidebar-iframe') ||
      e.target.closest('#classroom-helper-tooltip')
    ) {
      console.log('ClassRoom Helper: Clicked on extension element, ignoring');
      return;
    }

    // Small delay to ensure selection is finalized
    setTimeout(() => {
      const selectedText = window.getSelection().toString().trim();
      
      console.log('ClassRoom Helper: Selected text:', selectedText, 'Length:', selectedText.length);
      
      // Only show popup for meaningful text selections (not accidental clicks)
      if (selectedText.length < 5) {
        console.log('ClassRoom Helper: Text too short (< 5 chars), not showing popup');
        return;
      }
      
      if (selectedText.length > 5000) {
        console.log('ClassRoom Helper: Text too long (> 5000 chars), not showing popup');
        return;
      }
      
      // Don't show popup for very short selections (those trigger explanations on double-click)
      const wordCount = selectedText.split(' ').length;
      console.log('ClassRoom Helper: Word count:', wordCount);
      
      if (wordCount < 2) {
        console.log('ClassRoom Helper: Single word selection, not showing popup (use double-click for explanations)');
        return;
      }

      console.log('ClassRoom Helper: âœ… Selection meets criteria - showing DoubtTree popup');

      // Check extension context
      if (!chrome.runtime?.id) {
        console.error('ClassRoom Helper: Extension context invalidated during text selection');
        return;
      }

      // Show DoubtTree popup by sending message to sidebar
      console.log('ClassRoom Helper: Calling showDoubtTreePopupFromPage');
      // CHANGED: Use concept explanation instead of DoubtTree popup for better UX
      triggerConceptExplanation(selectedText);
    }, 100);
  }

  // â”€â”€ Show DoubtTree popup from main page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  function showDoubtTreePopupFromPage(selectedText) {
    console.log('ClassRoom Helper: showDoubtTreePopupFromPage called with:', selectedText);
    console.log('ClassRoom Helper: Current sidebar state:', isSidebarOpen);
    
    // First, ensure sidebar is open
    if (!isSidebarOpen) {
      console.log('ClassRoom Helper: Sidebar not open, opening it first');
      openSidebar();
      // Wait for sidebar to load, then show popup
      setTimeout(() => {
        console.log('ClassRoom Helper: Sidebar should be loaded, sending popup message');
        sendDoubtTreePopupMessage(selectedText);
      }, 1200); // Increased delay to ensure sidebar is fully loaded
    } else {
      console.log('ClassRoom Helper: Sidebar already open, showing popup immediately');
      // Sidebar already open, show popup immediately
      sendDoubtTreePopupMessage(selectedText);
    }
  }

  function sendDoubtTreePopupMessage(selectedText) {
    console.log('ClassRoom Helper: sendDoubtTreePopupMessage called');
    console.log('ClassRoom Helper: iframe exists:', !!iframe);
    console.log('ClassRoom Helper: iframe.contentWindow exists:', !!(iframe && iframe.contentWindow));
    
    // Send message to sidebar iframe to show DoubtTree popup
    if (iframe && iframe.contentWindow) {
      const message = {
        action: 'showDoubtTreePopup',
        selectedText: selectedText,
        source: 'main-page'
      };
      
      console.log('ClassRoom Helper: Sending message to sidebar:', message);
      
      try {
        iframe.contentWindow.postMessage(message, '*');
        console.log('ClassRoom Helper: âœ… Message sent successfully to sidebar iframe');
      } catch (error) {
        console.error('ClassRoom Helper: âŒ Error sending message to sidebar:', error);
      }
    } else {
      console.warn('ClassRoom Helper: âŒ Sidebar iframe not ready for DoubtTree popup');
      console.log('ClassRoom Helper: iframe element:', iframe);
      console.log('ClassRoom Helper: iframe ready state:', iframe ? iframe.readyState : 'N/A');
      
      // Try again after a delay
      setTimeout(() => {
        console.log('ClassRoom Helper: Retrying popup message after delay');
        sendDoubtTreePopupMessage(selectedText);
      }, 1000);
    }
  }

  // -- Trigger concept explanation (shared helper) ----------------------------------
  function triggerConceptExplanation(selectedText) {
    console.log('[ClassRoom Helper] Triggering concept explanation for:', selectedText.substring(0, 100) + '...');
    
    // Check extension context
    if (!chrome.runtime?.id) {
      console.error('ClassRoom Helper: Extension context invalidated');
      alert('Extension was reloaded. Please refresh this page to continue using ClassRoom Helper.');
      return;
    }

    openSidebar();

    // Mark as loading immediately so sidebar reacts
    chrome.storage.local.set({
      explainStatus: 'loading',
      explainTextSelected: selectedText,
      explainResult: null,
    }, () => {
      if (chrome.runtime.lastError) {
        console.error('ClassRoom Helper: Storage error during explanation setup');
        return;
      }

      // Send to background for explanation
      chrome.storage.local.get(['boardContent'], (store) => {
        if (chrome.runtime.lastError) {
          console.error('ClassRoom Helper: Storage read error');
          return;
        }

        const boardContext = store.boardContent || '';

        chrome.runtime.sendMessage(
          { action: 'explainText', selectedText, boardContext },
          (response) => {
            if (chrome.runtime.lastError) {
              console.error('ClassRoom Helper: Explanation runtime error:', chrome.runtime.lastError);
              chrome.storage.local.set({
                explainStatus: 'error',
                explainResult: 'Extension error. Please refresh the page.',
              });
              return;
            }

            if (response && response.success) {
              console.log('ClassRoom Helper: Explanation received successfully');
              chrome.storage.local.set({
                explainStatus: 'done',
                explainResult: response.text,
              });
            } else {
              console.error('ClassRoom Helper: Explanation failed:', response);
              chrome.storage.local.set({
                explainStatus: 'error',
                explainResult: response?.error || 'Failed to generate explanation.',
              });
            }
          }
        );
      });
    });
  }

  // â”€â”€ Host-page double-click â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // FIX: write to storage; sidebar picks up via onChanged (no messaging needed).
  function handlePageDblClick(e) {
    if (
      e.target.closest('#classroom-helper-capture-btn') ||
      e.target.closest('#classroom-helper-sidebar-iframe')
    ) return;

    const selectedText = window.getSelection().toString().trim();
    // Increased limit to support longer code snippets (from 200 to 3000)
    if (selectedText.length < 2 || selectedText.length > 3000) return;

    // Use shared function for concept explanation
    triggerConceptExplanation(selectedText);
  }

  // â”€â”€ Global debugging functions â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // Expose some functions globally for debugging purposes
  window.classroomHelperDebug = {
    openSidebar: () => {
      console.log('Debug: Manually triggering openSidebar');
      openSidebar();
    },
    closeSidebar: () => {
      console.log('Debug: Manually triggering closeSidebar');
      closeSidebar();
    },
    getState: () => {
      return {
        isSidebarOpen,
        captureBtn: !!captureBtn,
        iframe: !!iframe,
        tooltip: !!tooltip,
        captureBtnClassList: captureBtn ? captureBtn.classList.toString() : 'N/A',
        iframeClassList: iframe ? iframe.classList.toString() : 'N/A'
      };
    },
    triggerCapture: () => {
      console.log('Debug: Manually triggering capture');
      triggerCapture();
    }
  };
  
  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
  // SPEECH CAPTURE INTEGRATION (Phase 3)
  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
  
  /**
   * Start speech capture by injecting the capture module
   */
  function startSpeechCapture(sessionId) {
    if (isSpeechCaptureActive) {
      console.log('ClassRoom Helper: Speech capture already active');
      return;
    }
    
    console.log('ClassRoom Helper: Starting speech capture...');
    
    // Inject speech capture module (captions) into page context
    const script = document.createElement('script');
    script.src = chrome.runtime.getURL('lecture-speech-capture.js');
    script.onload = () => {
      console.log('ClassRoom Helper: Speech capture module v2 (Hybrid: Captions + Speech Recognition) injected');
      
      // Initialize speech capture in the injected module
      window.postMessage({ 
        action: 'initSpeechCapture', 
        sessionId: sessionId 
      }, '*');
      
      isSpeechCaptureActive = true;
      speechCaptureModule = script;
    };
    
    script.onerror = () => {
      console.error('ClassRoom Helper: Failed to inject speech capture module');
    };
    
    document.body.appendChild(script);
  }
  
  /**
   * Stop speech capture
   */
  function stopSpeechCapture() {
    if (!isSpeechCaptureActive) {
      console.log('ClassRoom Helper: Speech capture not active');
      return;
    }
    
    console.log('ClassRoom Helper: Stopping speech capture...');
    
    // Send stop command to capture module
    window.postMessage({ action: 'stopSpeechCapture' }, '*');
    
    isSpeechCaptureActive = false;
    
    // Note: We don't remove the script element as it may be needed again
    console.log('ClassRoom Helper: Speech capture stopped');
  }
  
  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
  // VISUAL CAPTURE INTEGRATION (Phase 4)
  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
  
  /**
   * Start visual capture by injecting the capture module
   */
  function startVisualCapture(sessionId) {
    if (isVisualCaptureActive) {
      console.log('[ClassNotes] Visual capture already active');
      return;
    }
    
    console.log('[ClassNotes] Starting visual capture...');
    
    // Inject board content formatter (runs on client side, instant!)
    const formatterScript = document.createElement('script');
    formatterScript.src = chrome.runtime.getURL('board-content-formatter.js');
    formatterScript.onload = () => {
      console.log('[ClassNotes] Board content formatter injected');
    };
    formatterScript.onerror = () => {
      console.error('[ClassNotes] Failed to inject board content formatter');
    };
    document.body.appendChild(formatterScript);
    
    // Inject visual capture module into page context
    const script = document.createElement('script');
    script.src = chrome.runtime.getURL('lecture-visual-capture.js');
    script.onload = () => {
      console.log('[ClassNotes] Visual capture module injected');
      
      // Initialize visual capture in the injected module
      window.postMessage({ 
        action: 'initVisualCapture', 
        sessionId: sessionId 
      }, '*');
      
      isVisualCaptureActive = true;
      visualCaptureModule = script;
    };
    
    script.onerror = () => {
      console.error('[ClassNotes] Failed to inject visual capture module');
    };
    
    document.body.appendChild(script);
  }
  
  /**
   * Stop visual capture
   */
  function stopVisualCapture() {
    if (!isVisualCaptureActive) {
      console.log('[ClassNotes] Visual capture not active');
      return;
    }
    
    console.log('[ClassNotes] Stopping visual capture...');
    
    // Send stop command to capture module
    window.postMessage({ action: 'stopVisualCapture' }, '*');
    
    isVisualCaptureActive = false;
    
    console.log('[ClassNotes] Visual capture stopped');
  }
  
  /**
   * Handle OCR request from visual capture module
   */
  /**
   * Tesseract.js OCR in content script context (where DOM is available)
   * 
   * NOTE: Tesseract.js has architectural limitations in Chrome MV3 extensions:
   * - Cannot load workers from chrome-extension:// to https:// (cross-origin)
   * - Cannot package all language files locally (40+ MB)
   * - Worker initialization from extension context is unreliable
   * 
   * Solution: Use Groq Vision API and OCR.space API as primary OCR methods.
   * These are more reliable for Chrome extensions and work well in practice.
   */
  let tesseractWorker = null;
  let tesseractLoaded = false;
  let tesseractLoading = false;
  let currentLanguage = 'eng'; // Default to English
  let tesseractInitAttempted = false; // Track if we've tried once
  
  async function initTesseractWorker(language = 'eng') {
    // If we've already attempted and failed, don't retry every frame
    if (tesseractInitAttempted && !tesseractLoaded) {
      console.log('[ClassNotes-OCR] TESSERACT_UNAVAILABLE - Using fallback OCR methods');
      return false;
    }
    
    // If already loaded with same language, return
    if (tesseractLoaded && currentLanguage === language) {
      console.log(`[ClassNotes-OCR] WORKER_ALREADY_INITIALIZED - Language: ${currentLanguage}`);
      return true;
    }
    
    // If different language requested, reload worker
    if (tesseractLoaded && currentLanguage !== language) {
      console.log(`[ClassNotes-OCR] LANGUAGE_SWITCH - From ${currentLanguage} to ${language}`);
      if (tesseractWorker) {
        console.log('[ClassNotes-OCR] WORKER_TERMINATE - Terminating existing worker...');
        try {
          await tesseractWorker.terminate();
        } catch (e) {
          console.warn('[ClassNotes-OCR] Worker termination warning:', e);
        }
        tesseractWorker = null;
        tesseractLoaded = false;
      }
    }
    
    if (tesseractLoading) {
      console.log('[ClassNotes-OCR] WORKER_LOADING - Waiting for existing load to complete...');
      // Wait for loading to complete
      await new Promise(resolve => {
        const checkInterval = setInterval(() => {
          if (tesseractLoaded || !tesseractLoading) {
            clearInterval(checkInterval);
            resolve();
          }
        }, 100);
        // Timeout after 30 seconds
        setTimeout(() => {
          clearInterval(checkInterval);
          resolve();
        }, 30000);
      });
      return tesseractLoaded;
    }
    
    tesseractLoading = true;
    tesseractInitAttempted = true;
    
    try {
      console.log('[ClassNotes-OCR] TESSERACT_INIT_START - Attempting Tesseract.js initialization...');
      console.log('[ClassNotes-OCR] NOTE: Tesseract.js may not work in Chrome extensions due to worker restrictions');
      console.log('[ClassNotes-OCR] Fallback OCR (Groq Vision, OCR.space) will be used if this fails');
      
      // Try to load Tesseract.js from CDN directly (avoid chrome-extension:// issues)
      if (typeof Tesseract === 'undefined') {
        console.log('[ClassNotes-OCR] TESSERACT_LOAD_START - Loading library from CDN...');
        
        // Use unpkg CDN which has better CORS support
        const tesseractUrl = chrome.runtime.getURL('tesseract.min.js');
        console.log('[ClassNotes-OCR] TESSERACT_URL:', tesseractUrl);
        
        await loadScript(tesseractUrl);
        
        if (typeof Tesseract === 'undefined') {
          throw new Error('Tesseract.js failed to load from CDN');
        }
        console.log('[ClassNotes-OCR] TESSERACT_LIBRARY_READY âœ… - Library version:', Tesseract.version || '5.0.4');
      }
      
      console.log(`[ClassNotes-OCR] WORKER_CREATE_START - Creating worker for language: ${language}...`);
      
      // Create worker with CDN paths (all from same origin)
      tesseractWorker = await Tesseract.createWorker(language, 1, {
        workerPath: chrome.runtime.getURL('tesseract-worker.min.js'),
        langPath: 'https://tessdata.projectnaptha.com/4.0.0',
        corePath: chrome.runtime.getURL('tesseract-core.wasm.js'),
        logger: m => {
          if (m.status === 'loading tesseract core') {
            console.log('[ClassNotes-OCR] CORE_LOADING - Loading Tesseract core...');
          } else if (m.status === 'initializing tesseract') {
            console.log('[ClassNotes-OCR] CORE_INITIALIZING - Initializing Tesseract...');
          } else if (m.status === 'initialized tesseract') {
            console.log('[ClassNotes-OCR] CORE_INITIALIZED âœ… - Tesseract core ready');
          } else if (m.status === 'loading language traineddata') {
            console.log(`[ClassNotes-OCR] LANGUAGE_LOADING - Downloading ${language} language data...`);
          } else if (m.status === 'initializing api') {
            console.log('[ClassNotes-OCR] API_INITIALIZING - Initializing OCR API...');
          } else if (m.status === 'recognizing text') {
            const progress = Math.round(m.progress * 100);
            if (progress % 25 === 0 || progress === 100) {
              console.log(`[ClassNotes-OCR] RECOGNITION_PROGRESS - ${progress}%`);
            }
          }
        }
      });
      
      console.log('[ClassNotes-OCR] WORKER_CREATED âœ… - Worker instance created');
      
      currentLanguage = language;
      tesseractLoaded = true;
      tesseractLoading = false;
      
      console.log(`[ClassNotes-OCR] WORKER_READY âœ… - Tesseract worker fully initialized (language: ${language})`);
      console.log('[ClassNotes-OCR] Primary Tesseract OCR is now available');
      return true;
      
    } catch (error) {
      console.error('[ClassNotes-OCR] TESSERACT_ERROR âŒ - Initialization failed');
      console.error('[ClassNotes-OCR] ERROR_TYPE:', error.constructor.name);
      console.error('[ClassNotes-OCR] ERROR_MESSAGE:', error.message);
      console.error('[ClassNotes-OCR] ERROR_STACK:', error.stack);
      
      if (error.target) {
        console.error('[ClassNotes-OCR] ERROR_TARGET:', error.target);
      }
      if (error.type) {
        console.error('[ClassNotes-OCR] ERROR_EVENT_TYPE:', error.type);
      }
      
      console.log('[ClassNotes-OCR] FALLBACK_MODE - Will use Groq Vision and OCR.space APIs for OCR');
      console.log('[ClassNotes-OCR] This is expected behavior for Chrome extensions and does not affect functionality');
      
      tesseractLoading = false;
      tesseractLoaded = false;
      tesseractWorker = null;
      return false;
    }
  }
  
  function loadScript(url) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = url;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
  
  function getSessionLanguageCode() {
    // Get current session language from storage
    // Map language codes: en -> eng, te -> tel, hi -> hin for Tesseract
    return new Promise((resolve) => {
      chrome.storage.local.get(['classSessionState'], (result) => {
        const sessionLang = result.classSessionState?.selectedLanguage || 'en';
        
        // Map to Tesseract language codes
        const langMap = {
          'en': 'eng',
          'te': 'tel', // Telugu
          'hi': 'hin', // Hindi
          'ta': 'tam', // Tamil
          'kn': 'kan', // Kannada
          'ml': 'mal', // Malayalam
          'bn': 'ben', // Bengali
          'gu': 'guj', // Gujarati
          'mr': 'mar', // Marathi
          'pa': 'pan', // Punjabi
          'ur': 'urd'  // Urdu
        };
        
        const tesseractLang = langMap[sessionLang] || 'eng';
        console.log(`[ClassNotes-OCR] Session language: ${sessionLang} -> Tesseract: ${tesseractLang}`);
        resolve(tesseractLang);
      });
    });
  }
  
  async function performTesseractOCR(dataUrl) {
    try {
      console.log('[ClassNotes-OCR] OCR_START - Beginning Tesseract OCR process...');
      console.log('[ClassNotes-OCR] IMAGE_SIZE:', (dataUrl.length / 1024).toFixed(2), 'KB');
      
      // Get session language
      const language = await getSessionLanguageCode();
      console.log('[ClassNotes-OCR] LANGUAGE_DETECTED:', language);
      
      // Try to initialize worker (will fail fast if already attempted)
      const ready = await initTesseractWorker(language);
      if (!ready || !tesseractWorker) {
        console.log('[ClassNotes-OCR] TESSERACT_NOT_AVAILABLE - Skipping to fallback methods');
        return {
          success: false,
          error: 'Tesseract not available (expected in Chrome extensions)',
          text: '',
          confidence: 0
        };
      }
      
      console.log('[ClassNotes-OCR] WORKER_STATE: Ready');
      console.log('[ClassNotes-OCR] RECOGNITION_START - Running OCR recognition...');
      
      // Perform OCR
      const startTime = Date.now();
      const { data } = await tesseractWorker.recognize(dataUrl);
      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      
      console.log('[ClassNotes-OCR] RECOGNITION_COMPLETED âœ…');
      console.log('[ClassNotes-OCR] DURATION:', duration, 'seconds');
      
      const text = data.text.trim();
      const confidence = data.confidence / 100; // Convert to 0-1 range
      
      console.log('[ClassNotes-OCR] TEXT_LENGTH:', text.length, 'characters');
      console.log('[ClassNotes-OCR] CONFIDENCE:', (confidence * 100).toFixed(1) + '%');
      
      if (text.length > 0) {
        const preview = text.length > 150 ? text.substring(0, 150) + '...' : text;
        console.log('[ClassNotes-OCR] TEXT_PREVIEW:', JSON.stringify(preview));
        console.log('[ClassNotes-OCR] TEXT_LINES:', text.split('\n').length);
        
        // Show first few words
        const words = text.split(/\s+/).filter(w => w.length > 0);
        console.log('[ClassNotes-OCR] WORD_COUNT:', words.length);
        if (words.length > 0) {
          const firstWords = words.slice(0, Math.min(10, words.length)).join(' ');
          console.log('[ClassNotes-OCR] FIRST_WORDS:', firstWords);
        }
      } else {
        console.log('[ClassNotes-OCR] TEXT_EMPTY âš ï¸ - No text extracted by Tesseract');
      }
      
      return {
        success: true,
        text: text,
        confidence: confidence,
        method: 'tesseract-js',
        language: language,
        duration: parseFloat(duration)
      };
      
    } catch (error) {
      console.error('[ClassNotes-OCR] OCR_FAILED âŒ - Tesseract recognition error:', error);
      console.error('[ClassNotes-OCR] ERROR_TYPE:', error.constructor.name);
      console.error('[ClassNotes-OCR] ERROR_MESSAGE:', error.message);
      return {
        success: false,
        error: error.message,
        text: '',
        confidence: 0
      };
    }
  }
  
  async function handleClassNotesOCR(frameId, dataUrl, timestamp) {
    console.log(`[ClassNotes-OCR] OCR_REQUEST_STARTED - Frame ID: ${frameId}, Data size: ${(dataUrl.length / 1024).toFixed(2)} KB`);
    
    try {
      // Try Tesseract.js first (runs in content script with DOM)
      console.log('[ClassNotes-OCR] Attempting Tesseract.js OCR...');
      const tesseractResult = await performTesseractOCR(dataUrl);
      
      if (tesseractResult.success && tesseractResult.text.length >= 10) {
        console.log(`[ClassNotes-OCR] âœ… Tesseract OCR SUCCESS - Frame ${frameId}`);
        console.log(`[ClassNotes-OCR] Extracted text (${tesseractResult.text.length} chars): "${tesseractResult.text.substring(0, 100)}${tesseractResult.text.length > 100 ? '...' : ''}"`);
        
        // Send OCR result back to visual capture module
        window.postMessage({
          action: 'ocrResult',
          frameId: frameId,
          text: tesseractResult.text,
          confidence: tesseractResult.confidence,
          timestamp: timestamp,
          method: 'tesseract-js',
          source: 'content-script'
        }, '*');
        return;
      }
      
      // Fallback: Try background script OCR methods (Groq Vision, OCR.space)
      console.log('[ClassNotes-OCR] Tesseract result insufficient, trying fallback methods...');
      
      chrome.runtime.sendMessage(
        { action: 'performOCR', dataUrl: dataUrl },
        (response) => {
          if (chrome.runtime.lastError) {
            console.error('[ClassNotes-OCR] OCR_ERROR - Runtime error:', chrome.runtime.lastError);
            
            // Send error back to visual capture module
            window.postMessage({
              action: 'ocrResult',
              frameId: frameId,
              text: '',
              confidence: 0,
              timestamp: timestamp,
              error: chrome.runtime.lastError.message,
              source: 'content-script'
            }, '*');
            return;
          }
          
          if (response && response.success && response.text) {
            console.log(`[ClassNotes-OCR] âœ… Fallback OCR SUCCESS - Frame ${frameId}`);
            console.log(`[ClassNotes-OCR] Extracted text (${response.text.length} chars): "${response.text.substring(0, 100)}${response.text.length > 100 ? '...' : ''}"`);
            
            // Send OCR result back to visual capture module
            window.postMessage({
              action: 'ocrResult',
              frameId: frameId,
              text: response.text,
              confidence: response.confidence || 0.8,
              timestamp: timestamp,
              method: response.method || 'fallback',
              source: 'content-script'
            }, '*');
          } else {
            console.error('[ClassNotes-OCR] âŒ All OCR methods failed:', response?.error);
            
            // Send empty result (let visual capture module handle it)
            window.postMessage({
              action: 'ocrResult',
              frameId: frameId,
              text: '',
              confidence: 0,
              timestamp: timestamp,
              error: response?.error || 'All OCR methods failed',
              source: 'content-script'
            }, '*');
          }
        }
      );
      
    } catch (error) {
      console.error('[ClassNotes-OCR] âŒ OCR processing error:', error);
      
      // Send error result
      window.postMessage({
        action: 'ocrResult',
        frameId: frameId,
        text: '',
        confidence: 0,
        timestamp: timestamp,
        error: error.message,
        source: 'content-script'
      }, '*');
    }
  }
  
  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
  // END VISUAL CAPTURE INTEGRATION
  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

  console.log('ClassRoom Helper: Content script initialization complete. Use window.classroomHelperDebug for debugging.');
})();



