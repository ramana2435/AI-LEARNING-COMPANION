/**
 * ClassRoom Helper — Sidebar Logic v1.2.0
 *
 * Fixes applied vs v1.1.0:
 *  - Tab switching uses .tab-pane.active class (no inline display:flex juggling)
 *  - Chat layout scrolls correctly because .chat-messages-container has flex:1 + overflow-y:auto
 *  - Blockquote markdown parsing now works on RAW string BEFORE HTML-escaping
 *  - Explanation section correctly listens for storage changes + runtime messages
 *  - parseMarkdown handles links, del, nested inline correctly
 *  - All runtime messages from content.js are processed even when fired from the host page
 */

console.log('ClassRoom Helper Sidebar: Script loading...');

document.addEventListener('DOMContentLoaded', () => {
  
  console.log('ClassRoom Helper Sidebar: DOMContentLoaded fired');

  // ── DOM References ──────────────────────────────────────────────────────────
  const $ = id => document.getElementById(id);

  const apiKeyOverlay      = $('api-key-overlay');
  const openOptionsBtn     = $('open-options-btn');
  const apiStatusBadge     = $('api-status-badge');
  const closeSidebarBtn    = $('close-sidebar-btn');

  // Board tab
  const ocrEmptyState      = $('ocr-empty-state');
  const ocrLoadingState    = $('ocr-loading-state');
  const ocrTextContainer   = $('ocr-text-container');
  const captureTimestamp   = $('capture-timestamp');
  const captureTimeText    = $('capture-time-text');
  const recaptureBtn       = $('recapture-btn');
  const copyBoardBtn       = $('copy-board-btn');

  // Explanation
  const explanationSection     = $('explanation-section');
  const explanationLoading     = $('explanation-loading');
  const explanationLoadingText = $('explanation-loading-text');
  const explanationContent     = $('explanation-content');
  const explainedTermEl        = $('explained-term');       // span inside chip
  const explainedTermChip      = $('explained-term-chip');  // chip wrapper
  const explainedText          = $('explained-text');
  const closeExplanationBtn    = $('close-explanation-btn');
  const askInChatBtn           = $('ask-in-chat-btn');

  // Chat tab
  const chatMessages       = $('chat-messages');
  const chatInput          = $('chat-input');
  const sendBtn            = $('send-btn');
  const clearChatBtn       = $('clear-chat-btn');

  // Notes tab (Saved Doubts)
  const savedDoubtsList    = $('saved-doubts-list');
  const exportNotesBtn     = $('export-notes-btn');
  const clearNotesBtn      = $('clear-notes-btn');
  const notesSaveStatus    = $('notes-save-status');
  let savedDoubtsArray     = [];

  // DoubtTree popup elements
  const doubttreePopup          = $('doubttree-popup');
  const doubttreePopupClose     = $('doubttree-popup-close');
  const doubttreeParentTopic    = $('doubttree-parent-topic');
  const doubttreeChildTopic     = $('doubttree-child-topic');
  const doubttreeSelectedText   = $('doubttree-selected-text');
  const doubttreeExplainHere    = $('doubttree-explain-here');
  const doubttreeOpenApp        = $('doubttree-open-app');

  // DoubtTree quick access button
  const openDoubttreeBtn        = $('open-doubttree-btn');

  // Tab buttons + panes
  const tabBtns   = document.querySelectorAll('.tab-btn');
  const panes = {
    board: $('tab-content-board'),
    chat:  $('tab-content-chat'),
    notes: $('tab-content-notes'),
    class: $('tab-content-class'),
  };

  // Class Notes tab elements
  const classLanguageSelect = $('class-language-select');
  const startClassBtn = $('start-class-btn');
  const endClassBtn = $('end-class-btn');
  const classIdleView = $('class-notes-idle');
  const classActiveView = $('class-notes-active');
  const classSessionDuration = $('session-duration');
  const classSpeechCount = $('speech-count');
  const classVisualCount = $('visual-count');
  const classOcrChunkCount = $('ocr-count');
  const classTextCount = $('text-count');
  const activeLanguageEl = $('active-language');
  const speechStatusEl = $('speech-status');
  const speechSourceEl = $('speech-source');
  const visualStatusEl = $('visual-status');
  const ocrStatusEl = $('ocr-status');
  const contextStatusEl = $('context-status');

  // ── State ───────────────────────────────────────────────────────────────────
  let chatHistory        = [];
  let currentBoardContent = '';
  let activeTab          = 'board';
  let notesTimer         = null;

  // Class Notes state
  let classSessionState = {
    localSessionId: null,
    selectedLanguage: 'en',
    languageName: 'English',
    startedAt: null,
    duration: 0,
    status: 'idle', // idle | active | paused | generating | completed | error
    isPaused: false,
    pausedAt: null,
    totalPausedTime: 0,
    speechChunks: [],
    ocrChunks: [],
    selectedTextChunks: []
  };
  let sessionTimerInterval = null;
  
  // Speech capture state
  let speechStatus = 'idle'; // idle | detecting | active | unavailable | error
  let speechSourceName = '—';
  
  // Visual capture state
  let visualStatus = 'idle'; // idle | initializing | capturing | ready | error
  let ocrStatus = 'idle'; // idle | ready | processing | captured | error
  let visualCaptureCount = 0;
  let ocrChunkCount = 0;
  
  // Context integration state (Phase 5)
  let lectureContext = null;
  let contextStats = null;

  // ── Boot ────────────────────────────────────────────────────────────────────
  checkApiKey();
  syncOcrUI();
  syncExplainUI();
  loadChatHistory();
  loadNotes();
  switchTab('board');
  initClassNotes();

  // ── Tab switching ───────────────────────────────────────────────────────────
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  function switchTab(tabId) {
    activeTab = tabId;

    // Update button states
    tabBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tabId));

    // Show only the active pane — all others are display:none via CSS .tab-pane default
    Object.entries(panes).forEach(([id, el]) => {
      if (!el) return;
      el.classList.toggle('active', id === tabId);
    });

    if (tabId === 'chat') {
      // Let layout settle, then scroll to bottom
      requestAnimationFrame(() => scrollChatToBottom());
    }
  }

  // ── Header buttons ──────────────────────────────────────────────────────────
  closeSidebarBtn.addEventListener('click', () => {
    window.parent.postMessage({ action: 'closeSidebar' }, '*');
  });

  if (openOptionsBtn) {
    openOptionsBtn.addEventListener('click', () => {
      console.log('[Settings] Button clicked in sidebar');
      console.log('[Settings] Sending openOptions message to parent window...');
      
      // Send message to parent window (content script) to open options
      window.parent.postMessage({ action: 'openOptions' }, '*');
      
      console.log('[Settings] Message sent, waiting for options page to open...');
    });
  } else {
    console.error('[Settings] ❌ openOptionsBtn element not found in DOM');
  }

  recaptureBtn.addEventListener('click', () => {
    window.parent.postMessage({ action: 'recapture' }, '*');
  });

  closeExplanationBtn.addEventListener('click', () => {
    explanationSection.classList.add('hidden');
    explanationContent.classList.add('hidden');
    explainedTermChip.classList.add('hidden');
    askInChatBtn.classList.add('hidden');
    chrome.storage.local.set({ explainStatus: 'idle', explainTextSelected: null, explainResult: null });
  });

  // "Ask in Chat" — pre-fills chatbot with the current explained term
  askInChatBtn.addEventListener('click', () => {
    const term = explainedTermEl ? explainedTermEl.textContent.trim() : '';
    if (term) {
      switchTab('chat');
      chatInput.value = `Tell me more about: ${term}`;
      chatInput.dispatchEvent(new Event('input')); // re-enable send button
      chatInput.focus();
    }
  });

  // ── DoubtTree popup event listeners ────────────────────────────────────────
  doubttreePopupClose.addEventListener('click', hideDoubtTreePopup);
  
  // Click outside popup to close
  doubttreePopup.addEventListener('click', (e) => {
    if (e.target === doubttreePopup || e.target.classList.contains('doubttree-popup-overlay')) {
      hideDoubtTreePopup();
    }
  });

  doubttreeExplainHere.addEventListener('click', () => {
    const selectedText = doubttreeSelectedText.textContent.trim();
    if (selectedText) {
      hideDoubtTreePopup();
      switchTab('chat');
      chatInput.value = `Explain this: ${selectedText}`;
      chatInput.dispatchEvent(new Event('input'));
      chatInput.focus();
    }
  });

  doubttreeOpenApp.addEventListener('click', () => {
    const parentTopic = doubttreeParentTopic.value.trim();
    const childTopic = doubttreeChildTopic.value.trim();
    const selectedText = doubttreeSelectedText.textContent.trim();
    
    if (!childTopic) {
      doubttreeChildTopic.focus();
      doubttreeChildTopic.style.borderColor = 'var(--error)';
      setTimeout(() => {
        doubttreeChildTopic.style.borderColor = '';
      }, 2000);
      return;
    }

    // Show loading state
    doubttreeOpenApp.disabled = true;
    doubttreeOpenApp.innerHTML = '⏳ Preparing...';

    // Prepare enhanced data for DoubtTree web app
    const doubttreeData = {
      parentTopic: parentTopic || 'General Learning',
      childTopic,
      selectedText,
      boardContent: currentBoardContent,
      chatHistory: chatHistory.slice(-5), // Last 5 messages for context
      timestamp: Date.now(),
      metadata: {
        extensionVersion: '1.1.0',
        selectedTextLength: selectedText.length,
        hasContext: !!(currentBoardContent || chatHistory.length > 0)
      }
    };

    // Send to background script for enhanced processing
    chrome.runtime.sendMessage(
      { 
        action: 'prepareDoubtTreeTransfer', 
        data: doubttreeData 
      }, 
      (response) => {
        // Reset button state
        doubttreeOpenApp.disabled = false;
        doubttreeOpenApp.innerHTML = '🚀 Open in DoubtTree';

        if (chrome.runtime.lastError) {
          console.error('DoubtTree transfer error:', chrome.runtime.lastError);
          showDoubtTreeError('Extension error. Please refresh and try again.');
          return;
        }

        if (response && response.success) {
          console.log('DoubtTree transfer prepared:', response.transferId);
          
          // Store transfer info for potential debugging
          chrome.storage.local.set({
            lastDoubtTreeTransfer: {
              transferId: response.transferId,
              timestamp: Date.now(),
              parentTopic,
              childTopic
            }
          });

          // Open DoubtTree web app with deep link
          window.open(response.deepLink, '_blank');
          
          // Show success feedback
          showDoubtTreeSuccess(`Opening ${childTopic} in DoubtTree...`);
          
          // Close popup after short delay
          setTimeout(() => {
            hideDoubtTreePopup();
          }, 1000);

        } else {
          const errorMsg = response?.error || 'Failed to prepare DoubtTree transfer. Please try again.';
          console.error('DoubtTree transfer failed:', errorMsg);
          showDoubtTreeError(errorMsg);
        }
      }
    );
  });

  // Keyboard support for DoubtTree popup
  doubttreeChildTopic.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      doubttreeOpenApp.click();
    } else if (e.key === 'Escape') {
      hideDoubtTreePopup();
    }
  });

  // Global escape key handler for popup
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !doubttreePopup.classList.contains('hidden')) {
      hideDoubtTreePopup();
    }
  });

  // ── DoubtTree quick access button ──────────────────────────────────────────
  openDoubttreeBtn.addEventListener('click', () => {
    // First check if DoubtTree web app is running
    fetch('http://localhost:3000')
      .then(response => {
        if (response.ok) {
          // Web app is running, open it
          window.open('http://localhost:3000', '_blank');
          showDoubtTreeSuccess('Opening DoubtTree Learning Platform...');
        } else {
          throw new Error('Web app not responding');
        }
      })
      .catch(error => {
        // Web app is not running, show helpful message
        showDoubtTreeError(`DoubtTree web app is not running!
        
🚀 TO START THE WEB APP:
1. Double-click "START_DOUBTTREE.bat" in your extension folder
2. Wait for "Ready in X.Xs" message
3. Then click this button again

💡 ALTERNATIVE:
1. Open terminal/command prompt
2. Navigate to doubttree-web folder
3. Run: npm run dev
4. Wait for server to start on localhost:3000`);
      });
  });

  // ── Copy board text ─────────────────────────────────────────────────────────
  copyBoardBtn.addEventListener('click', () => {
    if (!currentBoardContent) return;
    navigator.clipboard.writeText(currentBoardContent).then(() => {
      copyBoardBtn.classList.add('copy-success');
      copyBoardBtn.title = 'Copied!';
      copyBoardBtn.innerHTML = iconCheck();
      setTimeout(() => {
        copyBoardBtn.classList.remove('copy-success');
        copyBoardBtn.title = 'Copy board text';
        copyBoardBtn.innerHTML = iconCopy();
      }, 2000);
    }).catch(err => console.warn('Clipboard write failed:', err));
  });

  // ── Clear chat ──────────────────────────────────────────────────────────────
  clearChatBtn.addEventListener('click', () => {
    chatHistory = [];
    chrome.storage.local.set({ chatHistory: [] });
    chatMessages.innerHTML = welcomeMessageHTML();
  });

  // ── Saved Doubts ────────────────────────────────────────────────────────────
  function loadNotes() {
    chrome.storage.local.get(['savedDoubts'], result => {
      savedDoubtsArray = result.savedDoubts || [];
      renderSavedDoubts();
    });
  }

  clearNotesBtn.addEventListener('click', () => {
    if (confirm('Clear all saved doubts?')) {
      savedDoubtsArray = [];
      chrome.storage.local.set({ savedDoubts: [] }, renderSavedDoubts);
    }
  });

  exportNotesBtn.addEventListener('click', () => {
    if (savedDoubtsArray.length === 0) {
      alert('No saved doubts to export.');
      return;
    }

    let markdown = '# My Saved Doubts\n\n';
    const sorted = [...savedDoubtsArray].sort((a, b) => a.timestamp - b.timestamp); // Chronological
    
    sorted.forEach(doubt => {
      const timeStr = new Date(doubt.timestamp).toLocaleString();
      markdown += `## ${doubt.term}\n`;
      markdown += `*Captured: ${timeStr}*\n\n`;
      markdown += `${doubt.explanation}\n\n`;
      markdown += `---\n\n`;
    });

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `ClassRoom_Doubts_${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  function renderSavedDoubts() {
    if (!savedDoubtsList) return;
    savedDoubtsList.innerHTML = '';
    
    if (savedDoubtsArray.length === 0) {
      savedDoubtsList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📒</div>
          <p>No saved doubts yet.</p>
          <p class="sub-text">Double-click terms on the board to explain them. They will be saved here automatically.</p>
        </div>
      `;
      return;
    }

    // Render from newest to oldest
    const sorted = [...savedDoubtsArray].sort((a, b) => b.timestamp - a.timestamp);
    sorted.forEach(doubt => {
      const card = document.createElement('div');
      card.className = 'saved-doubt-card';
      
      const timeStr = new Date(doubt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      card.innerHTML = `
        <div class="saved-doubt-header">
          <div class="saved-doubt-term">${escHtml(doubt.term)}</div>
          <div class="saved-doubt-time">${timeStr}</div>
        </div>
        <div class="saved-doubt-text">${parseMarkdown(doubt.explanation)}</div>
        <div class="saved-doubt-actions">
          <button class="icon-action-btn delete-doubt-btn" title="Delete doubt">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14">
              <path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      `;

      const deleteBtn = card.querySelector('.delete-doubt-btn');
      deleteBtn.addEventListener('click', () => {
        savedDoubtsArray = savedDoubtsArray.filter(d => d.id !== doubt.id);
        chrome.storage.local.set({ savedDoubts: savedDoubtsArray }, renderSavedDoubts);
      });

      savedDoubtsList.appendChild(card);
    });
  }

  function flashSaveStatus() {
    if (notesSaveStatus) {
      notesSaveStatus.classList.remove('hidden');
      setTimeout(() => notesSaveStatus.classList.add('hidden'), 2000);
    }
  }

  // ── Chat input ──────────────────────────────────────────────────────────────
  chatInput.addEventListener('input', () => {
    // Auto-grow textarea up to max-height
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 80) + 'px';
    sendBtn.disabled = chatInput.value.trim() === '';
  });

  chatInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  });

  sendBtn.addEventListener('click', handleSendMessage);

  // ── Double-click on board text → explain ────────────────────────────────────
  // FIX: Use 'mouseup' so selection is finalized before we read it
  ocrTextContainer.addEventListener('mouseup', handleTextSelection);

  // Also listen for text selection in chat messages and explanation content
  chatMessages.addEventListener('mouseup', handleTextSelection);
  explanationContent.addEventListener('mouseup', handleTextSelection);

  function handleTextSelection() {
    const text = window.getSelection().toString().trim();
    
    // Increased limit to support long code explanations (from 300 to 5000)
    if (text.length < 2 || text.length > 5000) return;
    
    // Always trigger explanation for board/chat content selections
    // (DoubtTree popup feature is disabled, explanation is more useful)
    triggerExplanation(text);
  }

  // ── Storage change listener ─────────────────────────────────────────────────
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;

    if (changes.groqApiKey)                                      checkApiKey();
    if (changes.ocrStatus || changes.boardContent || changes.ocrError) syncOcrUI();
    if (changes.explainStatus || changes.explainTextSelected || changes.explainResult) syncExplainUI();
  });

  // ── Runtime message listener ────────────────────────────────────────────────
  // content.js fires these to the iframe so the sidebar reacts immediately
  // without waiting for a storage-onChanged event.
  chrome.runtime.onMessage.addListener((msg) => {
    switch (msg.action) {
      case 'ocr_loading':   showOcrLoading();                       break;
      case 'ocr_success':   syncOcrUI();                            break;
      case 'ocr_error':     syncOcrUI();                            break;

      case 'explain_start':
        // content.js double-click triggered an explanation
        showExplainLoading(msg.text || '');
        break;
      case 'explain_success':
      case 'explain_error':
        syncExplainUI();
        break;
    }
  });

  // ── Window message listener for main page communication ────────────────────
  window.addEventListener('message', (event) => {
    console.log('Sidebar: Received window message:', event.data);
    
    // ═══ SPEECH CAPTURE INTEGRATION (Phase 3) ═══
    
    // Handle speech chunks from capture module
    if (event.data && event.data.action === 'speechChunk') {
      receiveSpeechChunk(event.data.chunk);
    }
    
    // Handle speech status updates from capture module
    if (event.data && event.data.action === 'speechStatus') {
      updateSpeechStatusUI(event.data.status, event.data.message);
    }
    
    // ═══ END SPEECH CAPTURE INTEGRATION ═══
    
    // ═══ VISUAL CAPTURE INTEGRATION (Phase 4) ═══
    
    // Handle visual status updates from capture module
    if (event.data && event.data.action === 'visualStatus') {
      console.log(`[ClassNotes-Sidebar] Received visualStatus: ${event.data.status}`);
      updateVisualStatusUI(event.data.status);
    }
    
    // Handle OCR status updates from capture module
    if (event.data && event.data.action === 'ocrStatus') {
      console.log(`[ClassNotes-Sidebar] Received ocrStatus: ${event.data.status}`);
      updateOcrStatusUI(event.data.status);
    }
    
    // Handle visual capture count updates
    if (event.data && event.data.action === 'visualCaptured') {
      visualCaptureCount++;
      console.log(`[ClassNotes-Sidebar] Visual capture count updated: ${visualCaptureCount}`);
      updateClassNotesStats();
    }
    
    // Handle OCR chunks from capture module
    if (event.data && event.data.action === 'ocrChunk') {
      console.log(`[ClassNotes-OCR] OCR_MESSAGE_RECEIVED - Chunk ID: ${event.data.chunk?.id}`);
      receiveOcrChunk(event.data.chunk);
    }
    
    // ═══ END VISUAL CAPTURE INTEGRATION ═══
    
    // Handle messages from content.js (main page)
    if (event.data && event.data.action === 'showDoubtTreePopup' && event.data.source === 'main-page') {
      const selectedText = event.data.selectedText;
      console.log('Sidebar: ✅ Received DoubtTree popup request from main page:', selectedText);
      
      // Show the DoubtTree popup with the selected text
      console.log('Sidebar: Calling showDoubtTreePopup function');
      showDoubtTreePopup(selectedText);
    } else if (event.data && event.data.action) {
      console.log('Sidebar: Other message received:', event.data.action);
    }
  });

  // ── API key check ───────────────────────────────────────────────────────────
  function checkApiKey() {
    chrome.storage.local.get(['groqApiKey'], result => {
      const ok = !!(result.groqApiKey && result.groqApiKey.trim());
      apiKeyOverlay.classList.toggle('hidden', ok);
      apiStatusBadge.className = ok
        ? 'status-badge status-connected'
        : 'status-badge status-disconnected';
    });
  }

  // ── OCR UI ──────────────────────────────────────────────────────────────────
  function showOcrLoading() {
    ocrEmptyState.classList.add('hidden');
    ocrTextContainer.classList.add('hidden');
    ocrLoadingState.classList.remove('hidden');
    copyBoardBtn.style.display = 'none';
    captureTimestamp.classList.add('hidden');
  }

  function syncOcrUI() {
    chrome.storage.local.get(['ocrStatus', 'boardContent', 'structuredBoardContent', 'ocrError', 'lastCaptureTimestamp', 'fallbackMode'], result => {
      const status = result.ocrStatus || 'idle';
      currentBoardContent = result.boardContent || '';
      const structuredContent = result.structuredBoardContent || '';

      if (status === 'loading') {
        showOcrLoading();
        return;
      }

      ocrLoadingState.classList.add('hidden');

      if (status === 'vision_unavailable') {
        // Special handling for vision model unavailability
        copyBoardBtn.style.display = 'none';
        captureTimestamp.classList.add('hidden');
        ocrTextContainer.classList.add('hidden');
        ocrEmptyState.classList.remove('hidden');
        ocrEmptyState.innerHTML = `
          <div class="empty-state-icon">🚫</div>
          <p style="color:#f59e0b;font-weight:600;">OCR Not Available</p>
          <p class="sub-text">Your Groq plan doesn't include vision models</p>
          <div style="background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.2);border-radius:8px;padding:12px;margin:12px 0;">
            <p style="color:#10b981;font-size:13px;margin:0;"><strong>✅ Chat Still Works!</strong></p>
            <p style="color:#10b981;font-size:12px;margin:4px 0 0 0;">Switch to Chat tab for AI tutoring</p>
          </div>
          <button onclick="window.open('vision-model-fix.html', '_blank')" 
                  style="background:#3b82f6;color:white;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;font-size:12px;margin-top:8px;">
            🔧 Fix OCR Issue
          </button>`;
        return;
      }

      if (status === 'error') {
        copyBoardBtn.style.display = 'none';
        captureTimestamp.classList.add('hidden');
        ocrTextContainer.classList.add('hidden');
        ocrEmptyState.classList.remove('hidden');
        ocrEmptyState.innerHTML = `
          <div class="empty-state-icon">⚠️</div>
          <p style="color:#f87171;font-weight:600;">Capture Failed</p>
          <p class="sub-text">${escHtml(result.ocrError || 'An unknown error occurred.')}</p>`;
        return;
      }

      if (currentBoardContent) {
        ocrEmptyState.classList.add('hidden');
        ocrTextContainer.classList.remove('hidden');
        
        // Show raw content immediately (non-blocking)
        ocrTextContainer.innerHTML = parseMarkdown(currentBoardContent);
        copyBoardBtn.style.display = 'flex';

        if (result.lastCaptureTimestamp) {
          captureTimestamp.classList.remove('hidden');
          const t = new Date(result.lastCaptureTimestamp);
          captureTimeText.textContent = `Captured at ${t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        }
        
        // Now enhance with AI in the background (non-blocking)
        if (typeof window.enhanceBoardContent === 'function') {
          console.log('[Sidebar] 🤖 Starting AI enhancement in background...');
          
          // Show enhancing notice
          const enhancingNotice = document.createElement('div');
          enhancingNotice.className = 'ai-enhancing-notice';
          enhancingNotice.textContent = '🤖 AI is analyzing and enhancing content...';
          ocrTextContainer.insertBefore(enhancingNotice, ocrTextContainer.firstChild);
          
          window.enhanceBoardContent(currentBoardContent)
            .then(enhancedContent => {
              console.log('[Sidebar] ✨ AI enhancement complete!');
              // Remove enhancing notice
              if (enhancingNotice.parentNode) {
                enhancingNotice.remove();
              }
              // Update with enhanced content
              ocrTextContainer.innerHTML = parseMarkdown(enhancedContent);
              
              // Add AI badge
              const aiBadge = document.createElement('div');
              aiBadge.className = 'ai-enhanced-badge';
              aiBadge.textContent = '✨ AI Enhanced';
              ocrTextContainer.insertBefore(aiBadge, ocrTextContainer.firstChild);
            })
            .catch(error => {
              console.warn('[Sidebar] ⚠️ AI enhancement failed, keeping raw content:', error);
              // Remove enhancing notice
              if (enhancingNotice.parentNode) {
                enhancingNotice.remove();
              }
              // Content already displayed (raw version)
            });
        } else {
          console.warn('[Sidebar] ⚠️ Board content enhancer not available');
        }
      } else {
        ocrEmptyState.classList.remove('hidden');
        ocrTextContainer.classList.add('hidden');
        copyBoardBtn.style.display = 'none';
        captureTimestamp.classList.add('hidden');
        ocrEmptyState.innerHTML = `
          <div class="empty-state-icon">📋</div>
          <p>No board content captured yet.</p>
          <p class="sub-text">Click the violet button at the bottom-right of the page to capture the board.</p>`;
      }
    });
  }

  // ── Explanation UI ──────────────────────────────────────────────────────────
  function showExplainLoading(term) {
    explanationSection.classList.remove('hidden');
    explanationLoading.classList.remove('hidden');
    explanationContent.classList.add('hidden');
    askInChatBtn.classList.add('hidden');

    // Show term chip immediately so user knows what's being explained
    if (term && explainedTermEl && explainedTermChip) {
      explainedTermEl.textContent = term;
      explainedTermChip.classList.remove('hidden');
    }

    if (explanationLoadingText) {
      explanationLoadingText.textContent = term
        ? `Getting full explanation for "${truncate(term, 40)}"…`
        : 'Getting explanation…';
    }
    // Switch to board tab so user sees the result
    if (activeTab !== 'board') switchTab('board');
  }

  function syncExplainUI() {
    chrome.storage.local.get(['explainStatus', 'explainTextSelected', 'explainResult'], result => {
      const status = result.explainStatus || 'idle';
      const term   = result.explainTextSelected || '';
      const text   = result.explainResult || '';

      if (status === 'idle' || (!term && !text)) {
        explanationSection.classList.add('hidden');
        explainedTermChip.classList.add('hidden');
        askInChatBtn.classList.add('hidden');
        return;
      }

      if (status === 'loading') {
        showExplainLoading(term);
        return;
      }

      // ── success or error ──
      explanationSection.classList.remove('hidden');
      explanationLoading.classList.add('hidden');
      explanationContent.classList.remove('hidden');

      // Show the term chip
      if (explainedTermEl && explainedTermChip) {
        explainedTermEl.textContent = term;
        explainedTermChip.classList.remove('hidden');
      }

      if (status === 'success') {
        explainedText.innerHTML = parseMarkdown(text);
        // Show "Ask in Chat" button after a successful explanation
        askInChatBtn.classList.remove('hidden');
      } else {
        explainedText.innerHTML = `
          <div style="color:#f87171; padding:8px 0;">
            <strong>⚠️ Error:</strong> ${escHtml(text || 'Unable to explain. Please check your API key and try again.')}
          </div>`;
        askInChatBtn.classList.add('hidden');
      }

      if (activeTab !== 'board') switchTab('board');

      // Scroll explanation into view
      requestAnimationFrame(() => {
        explanationSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  // ── Explanation trigger (from board double-click inside iframe) ─────────────
  function triggerExplanation(selectedText) {
    showExplainLoading(selectedText);
    chrome.storage.local.set({ explainStatus: 'loading', explainTextSelected: selectedText });

    chrome.runtime.sendMessage(
      { action: 'explainText', selectedText, boardContext: currentBoardContent },
      response => {
        if (chrome.runtime.lastError) {
          const errMsg = chrome.runtime.lastError.message || 'Extension context error.';
          chrome.storage.local.set({ explainStatus: 'error', explainResult: errMsg }, syncExplainUI);
          return;
        }
        if (response && response.success) {
          // Auto-save the doubt
          const newDoubt = {
            id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
            term: selectedText,
            explanation: response.text,
            timestamp: Date.now()
          };
          savedDoubtsArray.push(newDoubt);
          chrome.storage.local.set({ 
            savedDoubts: savedDoubtsArray,
            explainStatus: 'success', 
            explainResult: response.text 
          }, () => {
            syncExplainUI();
            renderSavedDoubts();
            flashSaveStatus();
          });
        } else {
          const errMsg = response?.error || 'Error performing explanation.';
          chrome.storage.local.set({ explainStatus: 'error', explainResult: errMsg }, syncExplainUI);
        }
      }
    );
  }

  // ── Chat history ────────────────────────────────────────────────────────────
  function loadChatHistory() {
    chrome.storage.local.get(['chatHistory'], result => {
      if (result.chatHistory && result.chatHistory.length > 0) {
        chatHistory = result.chatHistory;
        chatHistory.forEach(msg => appendMessage(msg.role, msg.content, false));
        requestAnimationFrame(scrollChatToBottom);
      }
    });
  }

  // ── Send chat message ───────────────────────────────────────────────────────
  function handleSendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    chatInput.value = '';
    chatInput.style.height = 'auto';
    sendBtn.disabled = true;
    chatInput.disabled = true;

    const userMsg = { role: 'user', content: text };
    chatHistory.push(userMsg);
    appendMessage('user', text, true);
    scrollChatToBottom();

    const typing = showTypingIndicator();
    scrollChatToBottom();

    // Add timeout handling for user feedback
    const startTime = Date.now();
    let timeoutWarning = null;

    // Show warning after 10 seconds
    timeoutWarning = setTimeout(() => {
      if (typing.parentNode) {
        typing.querySelector('.message-bubble').innerHTML = `
          <div class="typing-dots"><span></span><span></span><span></span></div>
          <div style="margin-top: 8px; font-size: 11px; color: #fbbf24;">
            Taking longer than usual... Please wait or try a simpler question.
          </div>
        `;
      }
    }, 10000);

    chrome.runtime.sendMessage({ action: 'askChatbot', messages: chatHistory }, response => {
      if (timeoutWarning) clearTimeout(timeoutWarning);
      
      typing.remove();
      chatInput.disabled = false;
      chatInput.focus();

      if (response && response.success) {
        const assistantMsg = { role: 'assistant', content: response.text };
        chatHistory.push(assistantMsg);
        appendMessage('assistant', response.text, true);
        chrome.storage.local.set({ chatHistory });
      } else {
        const errText = `Sorry, I encountered an issue: ${response?.error || 'Unknown error. Please check your API key and try again.'}`;
        appendMessage('assistant', errText, true);
      }

      scrollChatToBottom();
    });

    // Allow send button to re-enable after typing
    chatInput.addEventListener('input', updateSendBtn, { once: true });
  }

  function updateSendBtn() {
    sendBtn.disabled = chatInput.value.trim() === '';
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // CLASS NOTES MODE — Phase 2 Implementation
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Initialize Class Notes functionality
   */
  function initClassNotes() {
    console.log('ClassRoom Helper: Initializing Class Notes Mode...');

    // Load any existing session state
    chrome.storage.local.get(['classSessionState'], result => {
      if (result.classSessionState) {
        classSessionState = result.classSessionState;
        
        // If there was an active or paused session, restore it
        if (classSessionState.status === 'active' || classSessionState.status === 'paused') {
          console.log(`ClassRoom Helper: Restoring ${classSessionState.status} Class Notes session`);
          restoreClassSession();
        }
      }
    });

    // Language selector event
    if (classLanguageSelect) {
      classLanguageSelect.addEventListener('change', (e) => {
        const selectedOption = e.target.options[e.target.selectedIndex];
        classSessionState.selectedLanguage = e.target.value;
        classSessionState.languageName = selectedOption.textContent;
        console.log(`ClassRoom Helper: Language changed to ${classSessionState.languageName} (${classSessionState.selectedLanguage})`);
      });
    }

    // Start Class button
    if (startClassBtn) {
      startClassBtn.addEventListener('click', startClassSession);
    }

    // End Class button
    if (endClassBtn) {
      endClassBtn.addEventListener('click', endClassSession);
    }

    // Pause Class button
    const pauseClassBtn = document.getElementById('pause-class-btn');
    if (pauseClassBtn) {
      pauseClassBtn.addEventListener('click', pauseClassSession);
    }

    // Resume Class button
    const resumeClassBtn = document.getElementById('resume-class-btn');
    if (resumeClassBtn) {
      resumeClassBtn.addEventListener('click', resumeClassSession);
    }

    console.log('ClassRoom Helper: Class Notes Mode initialized successfully');
  }

  /**
   * Pause the current Class Notes session
   */
  function pauseClassSession() {
    console.log('ClassRoom Helper: Pausing Class Notes session...');
    
    if (classSessionState.status !== 'active') {
      console.warn('ClassRoom Helper: No active session to pause');
      return;
    }
    
    // Mark as paused
    classSessionState.isPaused = true;
    classSessionState.pausedAt = Date.now();
    classSessionState.status = 'paused';
    
    // Stop speech and visual captures
    window.parent.postMessage({
      action: 'stopSpeechCapture',
      sessionId: classSessionState.localSessionId
    }, '*');
    
    window.parent.postMessage({
      action: 'stopVisualCapture',
      sessionId: classSessionState.localSessionId
    }, '*');
    
    // Save state
    chrome.storage.local.set({ classSessionState });
    
    // Update UI
    updateClassNotesUI();
    
    console.log('ClassRoom Helper: Class Notes session paused');
  }

  /**
   * Resume the paused Class Notes session
   */
  function resumeClassSession() {
    console.log('ClassRoom Helper: Resuming Class Notes session...');
    
    if (classSessionState.status !== 'paused') {
      console.warn('ClassRoom Helper: Session is not paused');
      return;
    }
    
    // Calculate paused duration and add to total
    if (classSessionState.pausedAt) {
      const pausedDuration = Date.now() - classSessionState.pausedAt;
      classSessionState.totalPausedTime += pausedDuration;
    }
    
    // Mark as active again
    classSessionState.isPaused = false;
    classSessionState.pausedAt = null;
    classSessionState.status = 'active';
    
    // Restart speech and visual captures
    window.parent.postMessage({
      action: 'startSpeechCapture',
      sessionId: classSessionState.localSessionId
    }, '*');
    
    window.parent.postMessage({
      action: 'startVisualCapture',
      sessionId: classSessionState.localSessionId
    }, '*');
    
    // Save state
    chrome.storage.local.set({ classSessionState });
    
    // Update UI
    updateClassNotesUI();
    
    console.log('ClassRoom Helper: Class Notes session resumed');
  }

  /**
   * Start a new Class Notes session
   */
  function startClassSession() {
    console.log('ClassRoom Helper: Starting Class Notes session...');
    
    // IDEMPOTENT CHECK: If session already active, don't create new one
    if (classSessionState.status === 'active' && classSessionState.localSessionId) {
      console.log('ClassRoom Helper: Class session already active, resuming UI');
      updateClassNotesUI();
      return;
    }
    
    // Generate unique session ID
    const sessionId = Date.now().toString() + '-' + Math.random().toString(36).substring(2, 9);
    
    // Update session state
    classSessionState = {
      localSessionId: sessionId,
      selectedLanguage: classLanguageSelect ? classLanguageSelect.value : 'en',
      languageName: classLanguageSelect ? classLanguageSelect.options[classLanguageSelect.selectedIndex].textContent : 'English',
      startedAt: Date.now(),
      duration: 0,
      status: 'active',
      isPaused: false,
      pausedAt: null,
      totalPausedTime: 0,
      speechChunks: [],
      ocrChunks: [],
      selectedTextChunks: []
    };

    // Save to storage
    chrome.storage.local.set({ classSessionState });

    // Update UI
    updateClassNotesUI();

    // Start timer
    startSessionTimer();
    
    // Initialize speech capture
    initSpeechCapture();
    
    // Initialize visual capture (Phase 4)
    initVisualCapture();
    
    // Disable start button to prevent multiple clicks
    if (startClassBtn) {
      startClassBtn.disabled = true;
      startClassBtn.style.opacity = '0.5';
    }

    console.log(`ClassRoom Helper: Class session started (ID: ${sessionId}, Language: ${classSessionState.languageName})`);
  }

  /**
   * End the current Class Notes session
   */
  function endClassSession() {
    console.log('ClassRoom Helper: Ending Class Notes session...');
    
    if (!classSessionState.localSessionId) {
      console.warn('ClassRoom Helper: No active session to end');
      return;
    }

    // Stop timer
    stopSessionTimer();
    
    // Stop speech capture
    stopSpeechCapture();
    
    // Stop visual capture (Phase 4)
    stopVisualCapture();
    
    // Build final lecture context (Phase 5)
    console.log('[ClassNotes] Building final lecture context...');
    const finalContext = buildLectureContext();
    
    if (finalContext && window.ClassNotesContext.validateContext(finalContext)) {
      console.log('[ClassNotes] ✅ Final context ready for note generation');
      console.log(`[ClassNotes] Context: ${finalContext.timeline.length} items, ${finalContext.statistics.estimatedCharacters} chars`);
      
      // Store context for Phase 6 (note generation)
      classSessionState.lectureContext = finalContext;
      
      // Phase 6: Generate AI notes
      generateAINotesFromContext(finalContext);
      
    } else {
      console.warn('[ClassNotes] ⚠️ No meaningful context captured - cannot generate notes');
      classSessionState.lectureContext = null;
      
      // Transition to idle without notes
      classSessionState.status = 'idle';
      classSessionState.localSessionId = null;
      classSessionState.startedAt = null;
      classSessionState.duration = 0;
      classSessionState.speechChunks = [];
      classSessionState.ocrChunks = [];
      classSessionState.selectedTextChunks = [];
      classSessionState.generatedNotes = null;
      
      chrome.storage.local.set({ classSessionState });
      updateClassNotesUI();
      
      // Re-enable start button
      if (startClassBtn) {
        startClassBtn.disabled = false;
        startClassBtn.style.opacity = '1';
      }
      
      // Show error message
      alert('No lecture content was captured. Please start the class session while playing a video with captions or visible text.');
    }
  }

  /**
   * Restore an active session (e.g., after page reload)
   */
  function restoreClassSession() {
    console.log('ClassRoom Helper: Restoring Class Notes session...');
    
    // Check if notes were already generated
    if (classSessionState.status === 'completed' && classSessionState.generatedNotes) {
      console.log('ClassRoom Helper: Restoring completed session with generated notes');
      displayGeneratedNotes(classSessionState.generatedNotes);
      return;
    }
    
    // Calculate elapsed time (excluding paused time)
    if (classSessionState.startedAt) {
      const totalElapsed = Date.now() - classSessionState.startedAt;
      const pausedTime = classSessionState.totalPausedTime || 0;
      classSessionState.duration = Math.floor((totalElapsed - pausedTime) / 1000);
    }

    // Update UI
    updateClassNotesUI();

    // Restart timer
    startSessionTimer();
    
    // Only restart captures if not paused
    if (classSessionState.status === 'active') {
      // Restart speech capture
      initSpeechCapture();
      
      // Restart visual capture (Phase 4)
      initVisualCapture();
    }

    console.log(`ClassRoom Helper: Class session restored (Status: ${classSessionState.status})`);
  }

  /**
   * Start the session timer
   */
  function startSessionTimer() {
    // Clear any existing timer
    stopSessionTimer();

    // Update timer every second
    sessionTimerInterval = setInterval(() => {
      if (classSessionState.status === 'active' && classSessionState.startedAt) {
        // Calculate elapsed time minus total paused time
        const elapsed = Math.floor((Date.now() - classSessionState.startedAt - (classSessionState.totalPausedTime || 0)) / 1000);
        classSessionState.duration = elapsed;
        updateTimerDisplay(elapsed);
      } else if (classSessionState.status === 'paused') {
        // Keep displaying current duration while paused
        updateTimerDisplay(classSessionState.duration);
      }
    }, 1000);

    // Initial display
    updateTimerDisplay(classSessionState.duration || 0);
  }

  /**
   * Stop the session timer
   */
  function stopSessionTimer() {
    if (sessionTimerInterval) {
      clearInterval(sessionTimerInterval);
      sessionTimerInterval = null;
    }
  }

  /**
   * Update timer display (HH:MM:SS format)
   */
  function updateTimerDisplay(totalSeconds) {
    if (!classSessionDuration) return;

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const timeString = [hours, minutes, seconds]
      .map(val => String(val).padStart(2, '0'))
      .join(':');

    classSessionDuration.textContent = timeString;
  }

  /**
   * Update Class Notes UI based on session state
   */
  function updateClassNotesUI() {
    if (!classIdleView || !classActiveView) {
      console.warn('ClassRoom Helper: Class Notes UI elements not found');
      return;
    }

    const pauseBtn = document.getElementById('pause-class-btn');
    const resumeBtn = document.getElementById('resume-class-btn');
    const recordingIndicator = document.querySelector('.recording-indicator');
    const contextStatus = document.getElementById('context-status');

    if (classSessionState.status === 'active' || classSessionState.status === 'paused') {
      // Show active view, hide idle view
      classIdleView.classList.add('hidden');
      classActiveView.classList.remove('hidden');

      // Update pause/resume button visibility
      if (classSessionState.status === 'paused') {
        if (pauseBtn) pauseBtn.classList.add('hidden');
        if (resumeBtn) resumeBtn.classList.remove('hidden');
        if (recordingIndicator) {
          recordingIndicator.style.opacity = '0.5';
        }
        if (contextStatus) {
          contextStatus.textContent = 'Paused';
          contextStatus.style.color = '#fbbf24'; // Yellow
        }
      } else {
        if (pauseBtn) pauseBtn.classList.remove('hidden');
        if (resumeBtn) resumeBtn.classList.add('hidden');
        if (recordingIndicator) {
          recordingIndicator.style.opacity = '1';
        }
        if (contextStatus) {
          contextStatus.textContent = 'Collecting';
          contextStatus.style.color = '#10b981'; // Green
        }
      }

      // Update language display in active view
      if (activeLanguageEl) {
        activeLanguageEl.textContent = classSessionState.languageName;
      }

      // Update stats
      updateClassNotesStats();
    } else {
      // Show idle view, hide active view
      classIdleView.classList.remove('hidden');
      classActiveView.classList.add('hidden');

      // Reset timer display
      if (classSessionDuration) {
        classSessionDuration.textContent = '00:00:00';
      }

      // Reset language selector to saved preference
      if (classLanguageSelect && classSessionState.selectedLanguage) {
        classLanguageSelect.value = classSessionState.selectedLanguage;
      }
    }
  }

  /**
   * Update capture statistics display
   */
  function updateClassNotesStats() {
    if (classSpeechCount) {
      classSpeechCount.textContent = classSessionState.speechChunks.length;
    }
    if (classVisualCount) {
      // Visual count shows number of frames captured
      classVisualCount.textContent = visualCaptureCount;
    }
    if (classOcrChunkCount) {
      // OCR chunks shows actual OCR text extractions
      classOcrChunkCount.textContent = classSessionState.ocrChunks.length;
    }
    if (classTextCount) {
      classTextCount.textContent = classSessionState.selectedTextChunks.length;
    }
  }
  
  // ─── Speech Capture Integration (Phase 3) ──────────────────────────────────
  
  /**
   * Initialize speech capture
   */
  function initSpeechCapture() {
    speechStatus = 'detecting';
    updateSpeechStatusUI('detecting', '—');
    
    // Request content script to start speech capture
    window.parent.postMessage({
      action: 'startSpeechCapture',
      sessionId: classSessionState.localSessionId
    }, '*');
    
    console.log('ClassRoom Helper: Speech capture initialization requested');
  }
  
  /**
   * Receive speech chunk from capture module
   */
  function receiveSpeechChunk(chunk) {
    // Don't accept chunks if session is paused
    if (classSessionState.status === 'paused') {
      console.log('ClassRoom Helper: Speech chunk ignored - session is paused');
      return;
    }
    
    // Validate chunk
    if (!chunk || !chunk.text || chunk.text.length < 5) {
      console.warn('ClassRoom Helper: Invalid speech chunk received');
      return;
    }
    
    // Check for duplicates (by content hash if available, or by text + timestamp)
    const isDuplicate = classSessionState.speechChunks.some(existing => {
      if (chunk.contentHash && existing.contentHash) {
        return existing.contentHash === chunk.contentHash;
      }
      // Fallback: check text + timestamp similarity
      return existing.text === chunk.text && 
             Math.abs(existing.timestamp - chunk.timestamp) < 3;
    });
    
    if (isDuplicate) {
      console.log('ClassRoom Helper: Duplicate speech chunk ignored');
      return;
    }
    
    // Add chunk
    classSessionState.speechChunks.push(chunk);
    
    // Update storage
    chrome.storage.local.set({ classSessionState });
    
    // Update UI
    updateClassNotesStats();
    
    // Update context stats (Phase 5)
    updateContextStats();
    
    console.log(`ClassRoom Helper: Speech chunk added (#${classSessionState.speechChunks.length}): "${chunk.text.substring(0, 50)}${chunk.text.length > 50 ? '...' : ''}"`);
  }
  
  /**
   * Update speech status in UI
   */
  function updateSpeechStatusUI(status, sourceName) {
    speechStatus = status;
    if (sourceName) {
      speechSourceName = sourceName;
    }
    
    if (!speechStatusEl) return;
    
    const statusText = {
      'idle': 'Ready',
      'detecting': 'Detecting...',
      'active': 'Capturing',
      'unavailable': 'Unavailable',
      'error': 'Error'
    };
    
    speechStatusEl.textContent = statusText[status] || 'Unknown';
    speechStatusEl.className = `info-value status-${status}`;
    
    // Update source name
    if (speechSourceEl) {
      speechSourceEl.textContent = speechSourceName;
    }
  }
  
  /**
   * Stop speech capture
   */
  function stopSpeechCapture() {
    // Stop speech capture via content script
    window.parent.postMessage({
      action: 'stopSpeechCapture'
    }, '*');
    
    // Reset speech status
    speechStatus = 'idle';
    updateSpeechStatusUI('idle', '—');
    
    console.log('ClassRoom Helper: Speech capture stopped');
  }
  
  // ─── Visual Capture Integration (Phase 4) ──────────────────────────────────
  
  /**
   * Initialize visual capture
   */
  function initVisualCapture() {
    visualStatus = 'initializing';
    ocrStatus = 'ready';
    updateVisualStatusUI('initializing');
    updateOcrStatusUI('ready');
    
    // Request content script to start visual capture
    window.parent.postMessage({
      action: 'startVisualCapture',
      sessionId: classSessionState.localSessionId
    }, '*');
    
    console.log('ClassRoom Helper: Visual capture initialization requested');
  }
  
  /**
   * Receive OCR chunk from capture module
   */
  function receiveOcrChunk(chunk) {
    console.log(`[ClassNotes-OCR] Processing chunk - ID: ${chunk?.id}, Text length: ${chunk?.text?.length || 0}`);
    
    // Don't accept chunks if session is paused
    if (classSessionState.status === 'paused') {
      console.log('[ClassNotes-OCR] OCR chunk ignored - session is paused');
      return;
    }
    
    // Validate chunk
    if (!chunk || !chunk.text || chunk.text.trim().length < 10) {
      console.warn('[ClassNotes-OCR] Invalid OCR chunk - text too short or missing');
      return;
    }
    
    console.log(`[ClassNotes-OCR] Valid chunk received: "${chunk.text.substring(0, 80)}${chunk.text.length > 80 ? '...' : ''}"`);
    
    // Check for duplicates
    const isDuplicate = classSessionState.ocrChunks.some(existing => {
      const similarity = calculateSimilarity(existing.text, chunk.text);
      return similarity > 0.85;
    });
    
    if (isDuplicate) {
      console.log('[ClassNotes-OCR] Duplicate chunk detected (similarity > 85%), skipping');
      return;
    }
    
    // Add chunk
    classSessionState.ocrChunks.push(chunk);
    ocrChunkCount = classSessionState.ocrChunks.length;
    
    console.log(`[ClassNotes-OCR] OCR_CHUNK_STORED - Total OCR chunks: ${ocrChunkCount}`);
    
    // Update storage
    chrome.storage.local.set({ classSessionState });
    
    // Update UI
    updateClassNotesStats();
    
    // Update context stats (Phase 5)
    updateContextStats();
    
    console.log(`[ClassNotes-OCR] ✅ OCR chunk #${ocrChunkCount} added successfully`);
  }
  
  /**
   * Calculate text similarity (simple)
   */
  function calculateSimilarity(text1, text2) {
    const normalize = (text) => text.toLowerCase().replace(/\s+/g, ' ').trim();
    const t1 = normalize(text1);
    const t2 = normalize(text2);
    
    if (t1 === t2) return 1.0;
    
    const shorter = t1.length < t2.length ? t1 : t2;
    const longer = t1.length >= t2.length ? t1 : t2;
    
    if (longer.includes(shorter)) {
      return shorter.length / longer.length;
    }
    
    return 0;
  }
  
  /**
   * Update visual status in UI
   */
  function updateVisualStatusUI(status) {
    visualStatus = status;
    
    if (!visualStatusEl) return;
    
    const statusText = {
      'idle': 'Ready',
      'initializing': 'Initializing...',
      'capturing': 'Capturing',
      'ready': 'Ready',
      'error': 'Error'
    };
    
    visualStatusEl.textContent = statusText[status] || 'Unknown';
    visualStatusEl.className = `info-value status-${status}`;
  }
  
  /**
   * Update OCR status in UI
   */
  function updateOcrStatusUI(status) {
    ocrStatus = status;
    
    if (!ocrStatusEl) return;
    
    const statusText = {
      'idle': 'Ready',
      'ready': 'Ready',
      'processing': 'Processing',
      'captured': 'Captured',
      'error': 'Error'
    };
    
    ocrStatusEl.textContent = statusText[status] || 'Unknown';
    ocrStatusEl.className = `info-value status-${status}`;
  }
  
  /**
   * Stop visual capture
   */
  function stopVisualCapture() {
    // Stop visual capture via content script
    window.parent.postMessage({
      action: 'stopVisualCapture'
    }, '*');
    
    // Reset visual status
    visualStatus = 'idle';
    ocrStatus = 'idle';
    updateVisualStatusUI('idle');
    updateOcrStatusUI('idle');
    
    console.log('ClassRoom Helper: Visual capture stopped');
  }
  
  // ─── Context Integration (Phase 5) ──────────────────────────────────────────
  
  /**
   * Build lecture context from captured chunks
   */
  function buildLectureContext() {
    console.log('[ClassNotes] Building lecture context...');
    
    if (!window.ClassNotesContext) {
      console.error('[ClassNotes] Context integration module not loaded');
      return null;
    }
    
    try {
      const context = window.ClassNotesContext.buildClassNotesContext(classSessionState);
      
      if (context && window.ClassNotesContext.validateContext(context)) {
        lectureContext = context;
        console.log(`[ClassNotes] ✅ Context built: ${context.timeline.length} items, ${context.statistics.estimatedCharacters} chars`);
        return context;
      } else {
        console.warn('[ClassNotes] No meaningful context captured');
        return null;
      }
    } catch (error) {
      console.error('[ClassNotes] Context building error:', error);
      return null;
    }
  }
  
  /**
   * Update context statistics
   */
  function updateContextStats() {
    if (!window.ClassNotesContext) return;
    
    contextStats = window.ClassNotesContext.getClassNotesContextStats(classSessionState);
    
    // Update UI if context stats element exists
    if (contextStats && contextStats.hasContext) {
      console.log(`[ClassNotes] Context stats: ${contextStats.total} items (${contextStats.speech} speech, ${contextStats.visual} visual, ${contextStats.selectedText} selected)`);
    }
  }
  
  /**
   * Get current lecture context
   */
  function getLectureContext() {
    if (!lectureContext || !window.ClassNotesContext) {
      return buildLectureContext();
    }
    return lectureContext;
  }
  
  // ─── AI Note Generation (Phase 6) ───────────────────────────────────────────
  
  /**
   * Generate AI notes from lecture context
   */
  function generateAINotesFromContext(context) {
    console.log('[ClassNotes-AI] Starting AI note generation...');
    
    // Update session state
    classSessionState.status = 'generating';
    chrome.storage.local.set({ classSessionState });
    
    // Update UI to show processing state
    if (contextStatusEl) {
      contextStatusEl.textContent = 'Generating notes...';
    }
    
    // Disable end button to prevent duplicate requests
    if (endClassBtn) {
      endClassBtn.disabled = true;
      endClassBtn.style.opacity = '0.6';
    }
    
    // Send to background for Groq processing
    chrome.runtime.sendMessage({
      action: 'generateClassNotes',
      sessionId: context.sessionId,
      outputLanguage: classSessionState.selectedLanguage,
      languageName: classSessionState.languageName,
      lectureContext: context
    }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('[ClassNotes-AI] Runtime error:', chrome.runtime.lastError);
        handleNoteGenerationError(chrome.runtime.lastError.message);
        return;
      }
      
      if (response && response.success) {
        console.log('[ClassNotes-AI] ✅ Notes generated successfully');
        handleNoteGenerationSuccess(response.notes);
      } else {
        console.error('[ClassNotes-AI] Generation failed:', response?.error);
        handleNoteGenerationError(response?.error || 'Unknown error occurred');
      }
    });
  }
  
  /**
   * Handle successful note generation
   */
  function handleNoteGenerationSuccess(notes) {
    console.log('[ClassNotes-AI] Processing generated notes...');
    
    // Store notes
    classSessionState.generatedNotes = notes;
    classSessionState.status = 'completed';
    chrome.storage.local.set({ classSessionState });
    
    // Display notes
    displayGeneratedNotes(notes);
    
    console.log('[ClassNotes-AI] ✅ Notes displayed successfully');
    
    // Sync notes to DoubtTree web app
    syncClassNotesToDoubtTree(notes);
  }
  
  /**
   * Handle note generation error
   */
  function handleNoteGenerationError(errorMessage) {
    console.error('[ClassNotes-AI] Note generation failed:', errorMessage);
    
    // Update status
    classSessionState.status = 'error';
    classSessionState.generationError = errorMessage;
    chrome.storage.local.set({ classSessionState });
    
    // Update UI
    if (contextStatusEl) {
      contextStatusEl.textContent = 'Generation failed';
    }
    
    // Show error message with retry option
    const shouldRetry = confirm(
      `Unable to generate notes:\n\n${errorMessage}\n\n` +
      `Your captured lecture data is preserved. Would you like to retry?`
    );
    
    if (shouldRetry) {
      retryNoteGeneration();
    } else {
      // Return to idle state but preserve context
      classSessionState.status = 'idle';
      chrome.storage.local.set({ classSessionState });
      updateClassNotesUI();
      
      // Re-enable start button
      if (startClassBtn) {
        startClassBtn.disabled = false;
        startClassBtn.style.opacity = '1';
      }
    }
    
    // Re-enable end button
    if (endClassBtn) {
      endClassBtn.disabled = false;
      endClassBtn.style.opacity = '1';
    }
  }
  
  /**
   * Retry note generation with existing context
   */
  function retryNoteGeneration() {
    console.log('[ClassNotes-AI] Retrying note generation...');
    
    const context = classSessionState.lectureContext;
    
    if (!context || !window.ClassNotesContext.validateContext(context)) {
      alert('Cannot retry: Lecture context is missing or invalid.');
      return;
    }
    
    generateAINotesFromContext(context);
  }
  
  /**
   * Display generated notes in UI
   */
  function displayGeneratedNotes(notes) {
    console.log('[ClassNotes-AI] Displaying notes in UI...');
    
    // Hide active view
    if (classActiveView) {
      classActiveView.classList.add('hidden');
    }
    
    // Hide idle view
    if (classIdleView) {
      classIdleView.classList.add('hidden');
    }
    
    // Get or create notes view
    let notesView = document.getElementById('class-notes-completed');
    
    if (!notesView) {
      notesView = document.createElement('div');
      notesView.id = 'class-notes-completed';
      notesView.className = 'class-notes-view';
      
      // Insert into class tab content
      const classTabContent = document.getElementById('tab-content-class');
      if (classTabContent) {
        classTabContent.appendChild(notesView);
      }
    }
    
    // Build notes HTML
    notesView.innerHTML = buildNotesHTML(notes);
    
    // Show notes view
    notesView.classList.remove('hidden');
    
    // Add event listener for new class button
    const newClassBtn = document.getElementById('new-class-btn');
    if (newClassBtn) {
      newClassBtn.addEventListener('click', startNewClassSession);
    }
    
    // Add event listener for HTML download button (PERFECT UNICODE!)
    const downloadHtmlBtn = document.getElementById('download-html-btn');
    if (downloadHtmlBtn) {
      downloadHtmlBtn.addEventListener('click', () => generateAndDownloadHTML(notes));
    }
    
    // Add event listener for PDF download button
    const downloadPdfBtn = document.getElementById('download-pdf-btn');
    if (downloadPdfBtn) {
      downloadPdfBtn.addEventListener('click', () => generateAndDownloadPDF(notes));
    }
    
    // Auto-generate and download HTML (PERFECT for Hindi/Telugu!) after notes are displayed
    console.log('[ClassNotes-HTML] Auto-generating HTML with perfect Unicode...');
    setTimeout(() => generateAndDownloadHTML(notes), 500);
  }
  
  /**
   * Build HTML for displaying notes
   */
  function buildNotesHTML(notes) {
    let html = '<div class="notes-container">';
    
    // Header
    html += '<div class="notes-header">';
    html += `<h2 class="notes-title">${escapeHtml(notes.title)}</h2>`;
    html += '<div class="notes-meta">';
    html += `<span class="notes-language">📝 ${escapeHtml(notes.languageName)}</span>`;
    html += `<span class="notes-duration">⏱️ ${Math.floor((notes.duration || 0) / 60)} min</span>`;
    html += '</div>';
    html += '</div>';
    
    // Status badges
    html += '<div class="notes-status">';
    html += '<span class="status-badge status-success">✓ Lecture captured</span>';
    html += '<span class="status-badge status-success">✓ Context processed</span>';
    html += '<span class="status-badge status-success">✓ AI notes generated</span>';
    html += '</div>';
    
    // Overview
    if (notes.overview) {
      html += '<div class="notes-section">';
      html += '<h3>Overview</h3>';
      html += `<p>${escapeHtml(notes.overview)}</p>`;
      html += '</div>';
    }
    
    // Learning Objectives
    if (notes.learningObjectives && notes.learningObjectives.length > 0) {
      html += '<div class="notes-section">';
      html += '<h3>Learning Objectives</h3>';
      html += '<ul class="notes-list">';
      notes.learningObjectives.forEach(obj => {
        html += `<li>${escapeHtml(obj)}</li>`;
      });
      html += '</ul>';
      html += '</div>';
    }
    
    // Sections
    if (notes.sections && notes.sections.length > 0) {
      notes.sections.forEach(section => {
        html += '<div class="notes-section">';
        html += `<h3>${escapeHtml(section.heading)}</h3>`;
        
        // Content
        if (section.content && section.content.length > 0) {
          html += '<div class="section-content">';
          section.content.forEach(line => {
            html += `<p>${escapeHtml(line)}</p>`;
          });
          html += '</div>';
        }
        
        // Key Points
        if (section.keyPoints && section.keyPoints.length > 0) {
          html += '<h4>Key Points:</h4>';
          html += '<ul class="notes-list">';
          section.keyPoints.forEach(point => {
            html += `<li>${escapeHtml(point)}</li>`;
          });
          html += '</ul>';
        }
        
        // Examples
        if (section.examples && section.examples.length > 0) {
          html += '<h4>Examples:</h4>';
          html += '<ul class="notes-list">';
          section.examples.forEach(example => {
            html += `<li>${escapeHtml(example)}</li>`;
          });
          html += '</ul>';
        }
        
        // Technical Terms
        if (section.technicalTerms && section.technicalTerms.length > 0) {
          html += '<h4>Technical Terms:</h4>';
          html += '<ul class="notes-list">';
          section.technicalTerms.forEach(term => {
            html += `<li>${escapeHtml(term)}</li>`;
          });
          html += '</ul>';
        }
        
        html += '</div>';
      });
    }
    
    // Important Points
    if (notes.importantPoints && notes.importantPoints.length > 0) {
      html += '<div class="notes-section important-points">';
      html += '<h3>⭐ Important Points</h3>';
      html += '<ul class="notes-list">';
      notes.importantPoints.forEach(point => {
        html += `<li>${escapeHtml(point)}</li>`;
      });
      html += '</ul>';
      html += '</div>';
    }
    
    // Summary
    if (notes.summary) {
      html += '<div class="notes-section">';
      html += '<h3>Summary</h3>';
      html += `<p>${escapeHtml(notes.summary)}</p>`;
      html += '</div>';
    }
    
    // Actions
    html += '<div class="notes-actions">';
    html += '<button id="download-html-btn" class="class-action-btn success" style="margin-right: 10px;">🌐 Download HTML (Perfect Unicode)</button>';
    html += '<button id="download-pdf-btn" class="class-action-btn secondary" style="margin-right: 10px;">📥 Download PDF</button>';
    html += '<button id="new-class-btn" class="class-action-btn primary">📚 Start New Class</button>';
    html += '</div>';
    
    html += '</div>';
    
    return html;
  }
  
  /**
   * Start a new class session
   */
  function startNewClassSession() {
    console.log('[ClassNotes] Starting new class session...');
    
    // Clear previous session
    classSessionState.status = 'idle';
    classSessionState.localSessionId = null;
    classSessionState.startedAt = null;
    classSessionState.duration = 0;
    classSessionState.speechChunks = [];
    classSessionState.ocrChunks = [];
    classSessionState.selectedTextChunks = [];
    classSessionState.lectureContext = null;
    classSessionState.generatedNotes = null;
    classSessionState.generationError = null;
    
    chrome.storage.local.set({ classSessionState });
    
    // Hide notes view
    const notesView = document.getElementById('class-notes-completed');
    if (notesView) {
      notesView.classList.add('hidden');
    }
    
    // Show idle view
    updateClassNotesUI();
    
    // Re-enable start button
    if (startClassBtn) {
      startClassBtn.disabled = false;
      startClassBtn.style.opacity = '1';
    }
  }
  
  /**
   * Generate and download HTML file with PERFECT Unicode support
   * This is the RECOMMENDED format for Hindi, Telugu, and all Indic languages
   */
  function generateAndDownloadHTML(notes) {
    console.log('[ClassNotes-HTML] Generating standalone HTML with perfect Unicode...');
    
    try {
      // Generate filename
      const sanitizeFilename = (str) => {
        return str.replace(/[^a-z0-9\u0900-\u097F\u0C00-\u0C7F\u0B80-\u0BFF]/gi, '_').substring(0, 50);
      };
      
      const titleSlug = sanitizeFilename(notes.title || 'Lecture_Notes');
      const dateStr = new Date().toISOString().split('T')[0];
      const filename = `${titleSlug}_${dateStr}.html`;
      
      // Create standalone HTML document
      const htmlDoc = `<!DOCTYPE html>
<html lang="${notes.selectedLanguage || 'en'}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(notes.title || 'Lecture Notes')}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Arial, sans-serif;
            line-height: 1.8;
            color: #1f2937;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 40px 20px;
        }
        
        .container {
            max-width: 900px;
            margin: 0 auto;
            background: white;
            border-radius: 12px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            padding: 60px;
        }
        
        .header {
            border-bottom: 3px solid #667eea;
            padding-bottom: 30px;
            margin-bottom: 40px;
        }
        
        h1 {
            font-size: 36px;
            color: #1e40af;
            margin-bottom: 15px;
            font-weight: 700;
        }
        
        .metadata {
            font-size: 14px;
            color: #6b7280;
            font-weight: 500;
        }
        
        .metadata strong {
            color: #374151;
        }
        
        .section {
            margin-bottom: 35px;
        }
        
        h2 {
            font-size: 24px;
            color: #1e40af;
            margin-bottom: 15px;
            font-weight: 600;
            border-left: 5px solid #667eea;
            padding-left: 15px;
        }
        
        h3 {
            font-size: 20px;
            color: #4f46e5;
            margin-bottom: 12px;
            margin-top: 20px;
            font-weight: 600;
        }
        
        h4 {
            font-size: 16px;
            color: #6366f1;
            margin-bottom: 10px;
            margin-top: 15px;
            font-weight: 600;
        }
        
        p {
            font-size: 16px;
            line-height: 1.8;
            margin-bottom: 12px;
            color: #374151;
        }
        
        ul, ol {
            margin-left: 30px;
            margin-bottom: 15px;
        }
        
        li {
            font-size: 16px;
            line-height: 1.8;
            margin-bottom: 8px;
            color: #374151;
        }
        
        .important-points {
            background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
            border-left: 5px solid #f59e0b;
            padding: 25px;
            border-radius: 8px;
            margin: 30px 0;
        }
        
        .important-points h2 {
            color: #92400e;
            border-left: none;
            padding-left: 0;
        }
        
        .important-points li {
            color: #78350f;
            font-weight: 500;
        }
        
        code {
            background: #f3f4f6;
            padding: 2px 6px;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
            font-size: 14px;
            color: #dc2626;
        }
        
        .footer {
            margin-top: 50px;
            padding-top: 30px;
            border-top: 2px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 13px;
        }
        
        .print-button {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 12px 30px;
            font-size: 16px;
            border-radius: 8px;
            cursor: pointer;
            margin: 30px auto;
            display: block;
            font-weight: 600;
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
            transition: transform 0.2s;
        }
        
        .print-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 16px rgba(102, 126, 234, 0.5);
        }
        
        @media print {
            body {
                background: white;
                padding: 0;
            }
            
            .container {
                box-shadow: none;
                padding: 20px;
            }
            
            .print-button {
                display: none;
            }
        }
        
        @media (max-width: 768px) {
            .container {
                padding: 30px 20px;
            }
            
            h1 {
                font-size: 28px;
            }
            
            h2 {
                font-size: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${escapeHtml(notes.title || 'Lecture Notes')}</h1>
            <div class="metadata">
                ${notes.languageName ? `<strong>Language:</strong> ${escapeHtml(notes.languageName)}` : ''}
                ${notes.duration ? ` • <strong>Duration:</strong> ${Math.floor(notes.duration / 60)} minutes` : ''}
                ${notes.generatedAt ? ` • <strong>Generated:</strong> ${new Date(notes.generatedAt).toLocaleString()}` : ''}
            </div>
        </div>
        
        ${notes.overview ? `
        <div class="section">
            <h2>Overview</h2>
            <p>${escapeHtml(notes.overview)}</p>
        </div>
        ` : ''}
        
        ${notes.learningObjectives && notes.learningObjectives.length > 0 ? `
        <div class="section">
            <h2>Learning Objectives</h2>
            <ol>
                ${notes.learningObjectives.map(obj => `<li>${escapeHtml(obj)}</li>`).join('')}
            </ol>
        </div>
        ` : ''}
        
        ${notes.sections && notes.sections.length > 0 ? notes.sections.map(section => `
        <div class="section">
            <h3>${escapeHtml(section.heading)}</h3>
            
            ${section.content && section.content.length > 0 ? section.content.map(line => 
                line.trim() ? `<p>${escapeHtml(line)}</p>` : ''
            ).join('') : ''}
            
            ${section.keyPoints && section.keyPoints.length > 0 ? `
            <h4>Key Points:</h4>
            <ul>
                ${section.keyPoints.map(point => `<li>${escapeHtml(point)}</li>`).join('')}
            </ul>
            ` : ''}
            
            ${section.examples && section.examples.length > 0 ? `
            <h4>Examples:</h4>
            <ul>
                ${section.examples.map(example => `<li>${escapeHtml(example)}</li>`).join('')}
            </ul>
            ` : ''}
            
            ${section.technicalTerms && section.technicalTerms.length > 0 ? `
            <h4>Technical Terms:</h4>
            <ul>
                ${section.technicalTerms.map(term => `<li>${escapeHtml(term)}</li>`).join('')}
            </ul>
            ` : ''}
        </div>
        `).join('') : ''}
        
        ${notes.importantPoints && notes.importantPoints.length > 0 ? `
        <div class="important-points">
            <h2>⭐ Important Points</h2>
            <ul>
                ${notes.importantPoints.map(point => `<li>${escapeHtml(point)}</li>`).join('')}
            </ul>
        </div>
        ` : ''}
        
        ${notes.summary ? `
        <div class="section">
            <h2>Summary</h2>
            <p>${escapeHtml(notes.summary)}</p>
        </div>
        ` : ''}
        
        <button class="print-button" onclick="window.print()">🖨️ Print or Save as PDF</button>
        
        <div class="footer">
            <p>Generated by <strong>ClassRoom Helper</strong> • Perfect Unicode Support</p>
            <p>To save as PDF: Click "Print or Save as PDF" button above, then select "Save as PDF" in the print dialog</p>
        </div>
    </div>
</body>
</html>`;
      
      // Create blob and download
      const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      console.log(`[ClassNotes-HTML] ✅ HTML downloaded: ${filename} (Perfect Unicode!)`);
      
      // Show success message
      setTimeout(() => {
        const downloadBtn = document.getElementById('download-html-btn');
        if (downloadBtn) {
          const originalText = downloadBtn.innerHTML;
          downloadBtn.innerHTML = '✅ Downloaded!';
          downloadBtn.disabled = true;
          setTimeout(() => {
            downloadBtn.innerHTML = originalText;
            downloadBtn.disabled = false;
          }, 2000);
        }
      }, 100);
      
    } catch (error) {
      console.error('[ClassNotes-HTML] HTML generation failed:', error);
      alert(`HTML generation failed: ${error.message}\n\nPlease try again.`);
    }
  }

  /**
   * Generate and download PDF from notes
   */
  function generateAndDownloadPDF(notes) {
    console.log('[ClassNotes-PDF] Generating PDF...');
    
    try {
      // Check if jsPDF is loaded
      if (typeof window.jspdf === 'undefined') {
        console.error('[ClassNotes-PDF] jsPDF library not loaded');
        alert('PDF library not loaded. Please refresh the page and try again.');
        return;
      }
      
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      });
      
      // PDF configuration
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const marginLeft = 20;
      const marginRight = 20;
      const marginTop = 20;
      const marginBottom = 20;
      const contentWidth = pageWidth - marginLeft - marginRight;
      let yPosition = marginTop;
      const lineHeight = 7;
      const titleFontSize = 22;
      const headingFontSize = 16;
      const subheadingFontSize = 14;
      const bodyFontSize = 11;
      
      // Helper to convert Unicode text to transliteration for non-Latin scripts
      const processText = (text) => {
        if (!text) return '';
        // For now, return as-is (will show boxes for Indic but structure is preserved)
        // English and technical terms will display correctly
        return text;
      };
      
      // Helper function to add new page if needed
      const checkPageBreak = (requiredSpace = 20) => {
        if (yPosition + requiredSpace > pageHeight - marginBottom) {
          doc.addPage();
          yPosition = marginTop;
          return true;
        }
        return false;
      };
      
      // Helper function to add text with wrapping
      const addText = (text, fontSize, isBold = false, indent = 0) => {
        if (!text) return;
        const processedText = processText(text);
        doc.setFontSize(fontSize);
        doc.setFont('helvetica', isBold ? 'bold' : 'normal');
        
        const lines = doc.splitTextToSize(processedText, contentWidth - indent);
        
        for (const line of lines) {
          checkPageBreak();
          doc.text(line, marginLeft + indent, yPosition);
          yPosition += lineHeight;
        }
      };
      
      // 1. Cover/Title Section with metadata
      doc.setFontSize(titleFontSize);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 64, 175); // Blue color
      const titleLines = doc.splitTextToSize(processText(notes.title || 'Lecture Notes'), contentWidth);
      titleLines.forEach(line => {
        doc.text(line, marginLeft, yPosition);
        yPosition += lineHeight + 2;
      });
      yPosition += 5;
      
      // Metadata
      doc.setFontSize(bodyFontSize);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 100, 100);
      
      const metadata = [];
      if (notes.languageName) metadata.push(`Language: ${notes.languageName}`);
      if (notes.duration) {
        const minutes = Math.floor(notes.duration / 60);
        metadata.push(`Duration: ${minutes} minutes`);
      }
      if (notes.generatedAt) {
        const date = new Date(notes.generatedAt).toLocaleDateString();
        metadata.push(`Generated: ${date}`);
      }
      
      if (metadata.length > 0) {
        doc.text(metadata.join(' • '), marginLeft, yPosition);
        yPosition += lineHeight + 3;
      }
      
      // Separator line
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.5);
      doc.line(marginLeft, yPosition, pageWidth - marginRight, yPosition);
      yPosition += lineHeight * 2;
      
      // Reset text color for content
      doc.setTextColor(0, 0, 0);
      
      // Language Notice (if non-English)
      if (notes.languageName && notes.languageName !== 'English') {
        doc.setFontSize(bodyFontSize - 1);
        doc.setTextColor(200, 100, 0);
        doc.setFont('helvetica', 'italic');
        const notice = `Note: This PDF contains ${notes.languageName} content. Some characters may display as boxes due to font limitations. For best results, view the notes in the ClassRoom Helper sidebar.`;
        const noticeLines = doc.splitTextToSize(notice, contentWidth);
        noticeLines.forEach(line => {
          doc.text(line, marginLeft, yPosition);
          yPosition += lineHeight - 1;
        });
        yPosition += lineHeight;
        doc.setTextColor(0, 0, 0);
      }
      
      // 2. Overview
      if (notes.overview) {
        checkPageBreak(30);
        doc.setTextColor(30, 64, 175);
        addText('Overview', headingFontSize, true);
        doc.setTextColor(0, 0, 0);
        yPosition += 2;
        addText(notes.overview, bodyFontSize);
        yPosition += lineHeight;
      }
      
      // 3. Learning Objectives
      if (notes.learningObjectives && notes.learningObjectives.length > 0) {
        checkPageBreak(30);
        doc.setTextColor(30, 64, 175);
        addText('Learning Objectives', headingFontSize, true);
        doc.setTextColor(0, 0, 0);
        yPosition += 2;
        
        notes.learningObjectives.forEach((obj, index) => {
          checkPageBreak();
          addText(`${index + 1}. ${obj}`, bodyFontSize, false, 5);
        });
        yPosition += lineHeight;
      }
      
      // 4. Main Sections
      if (notes.sections && notes.sections.length > 0) {
        notes.sections.forEach(section => {
          checkPageBreak(40);
          
          // Section heading
          doc.setTextColor(30, 64, 175);
          addText(section.heading, subheadingFontSize, true);
          doc.setTextColor(0, 0, 0);
          yPosition += 2;
          
          // Section content
          if (section.content && section.content.length > 0) {
            section.content.forEach(line => {
              if (line.trim()) {
                checkPageBreak();
                addText(line.trim(), bodyFontSize, false, 0);
              }
            });
            yPosition += 2;
          }
          
          // Key Points
          if (section.keyPoints && section.keyPoints.length > 0) {
            checkPageBreak(20);
            addText('Key Points:', bodyFontSize, true, 5);
            yPosition += 2;
            section.keyPoints.forEach(point => {
              checkPageBreak();
              addText(`• ${point}`, bodyFontSize, false, 10);
            });
            yPosition += 2;
          }
          
          // Examples
          if (section.examples && section.examples.length > 0) {
            checkPageBreak(20);
            addText('Examples:', bodyFontSize, true, 5);
            yPosition += 2;
            section.examples.forEach(example => {
              checkPageBreak();
              addText(`• ${example}`, bodyFontSize, false, 10);
            });
            yPosition += 2;
          }
          
          // Technical Terms
          if (section.technicalTerms && section.technicalTerms.length > 0) {
            checkPageBreak(20);
            addText('Technical Terms:', bodyFontSize, true, 5);
            yPosition += 2;
            section.technicalTerms.forEach(term => {
              checkPageBreak();
              addText(`• ${term}`, bodyFontSize, false, 10);
            });
            yPosition += 2;
          }
          
          yPosition += lineHeight;
        });
      }
      
      // 5. Important Points (with highlight background simulation)
      if (notes.importantPoints && notes.importantPoints.length > 0) {
        checkPageBreak(30);
        doc.setTextColor(146, 64, 14); // Dark orange
        addText('⭐ Important Points', headingFontSize, true);
        doc.setTextColor(0, 0, 0);
        yPosition += 2;
        
        notes.importantPoints.forEach(point => {
          checkPageBreak();
          addText(`★ ${point}`, bodyFontSize, false, 5);
        });
        yPosition += lineHeight;
      }
      
      // 6. Summary
      if (notes.summary) {
        checkPageBreak(30);
        doc.setTextColor(30, 64, 175);
        addText('Summary', headingFontSize, true);
        doc.setTextColor(0, 0, 0);
        yPosition += 2;
        addText(notes.summary, bodyFontSize);
      }
      
      // Generate filename
      const sanitizeFilename = (str) => {
        return str.replace(/[^a-z0-9]/gi, '_').substring(0, 50);
      };
      
      const titleSlug = sanitizeFilename(notes.title || 'Lecture_Notes');
      const dateStr = new Date().toISOString().split('T')[0];
      const filename = `${titleSlug}_${dateStr}.pdf`;
      
      // Save PDF
      doc.save(filename);
      
      console.log(`[ClassNotes-PDF] ✅ PDF downloaded: ${filename}`);
      
      // Show success message
      setTimeout(() => {
        const downloadBtn = document.getElementById('download-pdf-btn');
        if (downloadBtn) {
          const originalText = downloadBtn.innerHTML;
          downloadBtn.innerHTML = '✅ Downloaded!';
          downloadBtn.disabled = true;
          setTimeout(() => {
            downloadBtn.innerHTML = originalText;
            downloadBtn.disabled = false;
          }, 2000);
        }
      }, 100);
      
    } catch (error) {
      console.error('[ClassNotes-PDF] PDF generation failed:', error);
      alert(`PDF generation failed: ${error.message}\n\nYou can still view the notes in the sidebar.`);
    }
  }
  
  /**
   * Escape HTML to prevent XSS
   */
  function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // END CLASS NOTES MODE
  // ═══════════════════════════════════════════════════════════════════════════

  // ── Message rendering ───────────────────────────────────────────────────────
  function appendMessage(role, content, animate = true) {
    const wrap = document.createElement('div');
    wrap.className = `message ${role}-message`;
    if (!animate) wrap.style.animation = 'none';

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';

    if (role === 'assistant') {
      const avatar = document.createElement('div');
      avatar.className = 'message-avatar';
      avatar.textContent = '🎓';
      wrap.appendChild(avatar);
      bubble.innerHTML = parseMarkdown(content);
    } else {
      bubble.innerHTML = `<p>${escHtml(content).replace(/\n/g, '<br>')}</p>`;
    }

    wrap.appendChild(bubble);
    chatMessages.appendChild(wrap);
  }

  function showTypingIndicator() {
    const el = document.createElement('div');
    el.className = 'message assistant-message typing-indicator';
    el.innerHTML = `
      <div class="message-avatar">🎓</div>
      <div class="message-bubble">
        <div class="typing-dots"><span></span><span></span><span></span></div>
      </div>`;
    chatMessages.appendChild(el);
    return el;
  }

  function scrollChatToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // ── Welcome message ─────────────────────────────────────────────────────────
  function welcomeMessageHTML() {
    return `
      <div class="message assistant-message">
        <div class="message-avatar">🎓</div>
        <div class="message-bubble">
          <p>Hi! I'm your AI classroom tutor powered by Groq. Ask me anything about the board content, formulas, or concepts.</p>
          <p class="msg-tip">💡 Capture the board first so I have full context of what's on screen.</p>
        </div>
      </div>`;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // MARKDOWN PARSER
  // FIX #5: Blockquote matching now runs on the RAW line BEFORE HTML escaping,
  //         so ">" is matched literally instead of "&gt;".
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Converts a Markdown string to safe HTML.
   * Processes block elements line-by-line on the raw string,
   * then HTML-escapes only the non-HTML text content at the leaf level.
   */
  function parseMarkdown(md) {
    if (!md || typeof md !== 'string') return '';

    const lines   = md.split('\n');
    const output  = [];
    let inList    = false;   // <ul>
    let inOList   = false;   // <ol>
    let inCode    = false;   // fenced code block
    let codeBuf   = [];
    let codeLang  = '';

    const flush = () => {
      if (inList)  { output.push('</ul>');  inList  = false; }
      if (inOList) { output.push('</ol>');  inOList = false; }
    };

    for (const rawLine of lines) {
      // ── Fenced code blocks ──
      if (rawLine.trimStart().startsWith('```')) {
        if (inCode) {
          inCode = false;
          const langAttr = codeLang ? ` class="language-${escHtml(codeLang)}"` : '';
          output.push(`<pre><code${langAttr}>${escHtml(codeBuf.join('\n'))}</code></pre>`);
          codeBuf = [];
          codeLang = '';
        } else {
          flush();
          inCode = true;
          codeLang = rawLine.trim().slice(3).trim();
        }
        continue;
      }
      if (inCode) { codeBuf.push(rawLine); continue; }

      // ── Horizontal rules (must come before list checks) ──
      if (/^[-*_]{3,}\s*$/.test(rawLine.trim())) {
        flush();
        output.push('<hr>');
        continue;
      }

      // ── Blockquote — match on RAW line ("> text") ──
      const bqMatch = rawLine.match(/^>\s?(.*)/);
      if (bqMatch) {
        flush();
        output.push(`<blockquote>${inline(bqMatch[1])}</blockquote>`);
        continue;
      }

      // ── Unordered list ──
      const ulMatch = rawLine.match(/^[ \t]*[-*+]\s+(.*)/);
      if (ulMatch) {
        if (inOList) { output.push('</ol>'); inOList = false; }
        if (!inList) { output.push('<ul>'); inList = true; }
        output.push(`<li>${inline(ulMatch[1])}</li>`);
        continue;
      }

      // ── Ordered list ──
      const olMatch = rawLine.match(/^[ \t]*\d+\.\s+(.*)/);
      if (olMatch) {
        if (inList) { output.push('</ul>'); inList = false; }
        if (!inOList) { output.push('<ol>'); inOList = true; }
        output.push(`<li>${inline(olMatch[1])}</li>`);
        continue;
      }

      flush();

      // ── Headings ──
      const hMatch = rawLine.match(/^(#{1,6})\s+(.*)/);
      if (hMatch) {
        const level = hMatch[1].length;
        output.push(`<h${level}>${inline(hMatch[2])}</h${level}>`);
        continue;
      }

      // ── Blank line ──
      if (rawLine.trim() === '') {
        output.push('<br>');
        continue;
      }

      // ── Paragraph ──
      output.push(`<p>${inline(rawLine)}</p>`);
    }

    flush();
    if (inCode) output.push(`<pre><code>${escHtml(codeBuf.join('\n'))}</code></pre>`);

    // Collapse consecutive <br> into a single one
    return output.join('\n').replace(/(<br>\s*){2,}/g, '<br>');
  }

  /**
   * Inline Markdown → HTML.
   * Processes: links, images, inline code, bold, italic, strikethrough.
   * HTML-escapes text content FIRST, then re-applies safe tags.
   *
   * FIX: inline() HTML-escapes the raw text before applying patterns
   *      so user content can never inject HTML.
   */
  function inline(text) {
    if (!text) return '';

    // Step 1: Protect inline code spans from escaping
    const codeSpans = [];
    text = text.replace(/`([^`]+)`/g, (_, code) => {
      codeSpans.push(`<code>${escHtml(code)}</code>`);
      return `\x00CODE${codeSpans.length - 1}\x00`;
    });

    // Step 2: HTML-escape remaining text
    text = escHtml(text);

    // Step 3: Re-apply Markdown patterns on escaped text
    // Links: [label](url)
    text = text.replace(
      /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,
      (_, label, url) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`
    );

    // Bold: **text** or __text__
    text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/__(.+?)__/g,     '<strong>$1</strong>');

    // Italic: *text* or _text_  (not part of **)
    text = text.replace(/\*(?!\*)(.+?)\*(?!\*)/g, '<em>$1</em>');
    text = text.replace(/_(?!_)(.+?)_(?!_)/g,     '<em>$1</em>');

    // Strikethrough: ~~text~~
    text = text.replace(/~~(.+?)~~/g, '<del>$1</del>');

    // Step 4: Restore code spans
    text = text.replace(/\x00CODE(\d+)\x00/g, (_, i) => codeSpans[Number(i)]);

    return text;
  }

  // ── Utilities ────────────────────────────────────────────────────────────────
  function escHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;')
      .replace(/'/g,  '&#39;');
  }

  function truncate(str, max) {
    return str.length > max ? str.slice(0, max) + '…' : str;
  }

  function iconCopy() {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round" width="14" height="14">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
    </svg>`;
  }

  function iconCheck() {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
      stroke-linecap="round" stroke-linejoin="round" width="14" height="14">
      <polyline points="20 6 9 17 4 12"/>
    </svg>`;
  }

  // ── DoubtTree popup functions ──────────────────────────────────────────────
  function showDoubtTreePopup(selectedText) {
    // DISABLED: DoubtTree popup feature removed
    // Now syncs directly to web app without this dialog
    console.log('Sidebar: DoubtTree popup disabled - syncing directly to web app');
    return;
    
    // Original code commented out below
    /*
    console.log('Sidebar: ✅ showDoubtTreePopup called with:', selectedText);
    
    if (!selectedText || !selectedText.trim()) {
      console.warn('Sidebar: ❌ No text provided to showDoubtTreePopup');
      return;
    }
    
    // Check if popup elements exist
    console.log('Sidebar: Checking popup elements...');
    console.log('Sidebar: doubttreePopup exists:', !!doubttreePopup);
    console.log('Sidebar: doubttreeSelectedText exists:', !!doubttreeSelectedText);
    console.log('Sidebar: doubttreeChildTopic exists:', !!doubttreeChildTopic);
    console.log('Sidebar: doubttreeParentTopic exists:', !!doubttreeParentTopic);
    
    if (!doubttreePopup) {
      console.error('Sidebar: ❌ DoubtTree popup element not found!');
      return;
    }
    
    console.log('Sidebar: ✅ All popup elements found, setting up popup...');
    
    // Clear previous values
    if (doubttreeChildTopic) {
      doubttreeChildTopic.value = '';
      doubttreeChildTopic.style.borderColor = '';
    }
    
    // Set values
    if (doubttreeSelectedText) {
      doubttreeSelectedText.textContent = selectedText;
      console.log('Sidebar: ✅ Set selected text:', selectedText);
    }
    
    // Try to derive parent topic from current context
    let parentTopic = 'General Learning';
    
    // If we have explained term, use it as parent
    if (explainedTermEl && explainedTermEl.textContent.trim()) {
      parentTopic = explainedTermEl.textContent.trim();
      console.log('Sidebar: Using explained term as parent:', parentTopic);
    }
    // Otherwise try to extract from recent chat or board content
    else if (chatHistory && chatHistory.length > 0) {
      const lastMessage = chatHistory[chatHistory.length - 1];
      if (lastMessage && lastMessage.role === 'user') {
        // Extract potential topic from user's question
        const words = lastMessage.content.split(' ').filter(w => w.length > 3);
        if (words.length > 0) {
          parentTopic = words[0].charAt(0).toUpperCase() + words[0].slice(1);
          console.log('Sidebar: Derived parent from chat:', parentTopic);
        }
      }
    }
    
    if (doubttreeParentTopic) {
      doubttreeParentTopic.value = parentTopic;
      console.log('Sidebar: ✅ Set parent topic:', parentTopic);
    }
    
    // Auto-generate child topic suggestion from selected text
    const words = selectedText.split(' ').slice(0, 3);
    const suggestion = words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
    
    if (doubttreeChildTopic) {
      doubttreeChildTopic.placeholder = suggestion || 'Enter topic name...';
      console.log('Sidebar: ✅ Set child topic suggestion:', suggestion);
    }
    
    console.log('Sidebar: 🌳 Showing DoubtTree popup...');
    console.log('Sidebar: Current popup classes before:', doubttreePopup.className);
    
    // Show popup
    doubttreePopup.classList.remove('hidden');
    
    console.log('Sidebar: Current popup classes after:', doubttreePopup.className);
    console.log('Sidebar: Popup should now be visible!');
    
    // Focus child topic input
    setTimeout(() => {
      if (doubttreeChildTopic) {
        doubttreeChildTopic.focus();
        console.log('Sidebar: ✅ Focused child topic input');
      }
    }, 100);
    */
  }

  function hideDoubtTreePopup() {
    doubttreePopup.classList.add('hidden');
    
    // Clear selection
    window.getSelection().removeAllRanges();
  }

  function showDoubtTreeSuccess(message) {
    // Create temporary success notification
    const notification = document.createElement('div');
    notification.className = 'doubttree-notification doubttree-notification-success';
    notification.innerHTML = `
      <div class="doubttree-notification-content">
        <span class="doubttree-notification-icon">✅</span>
        <span class="doubttree-notification-text">${escHtml(message)}</span>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    // Show with animation
    requestAnimationFrame(() => {
      notification.classList.add('doubttree-notification-visible');
    });
    
    // Remove after delay
    setTimeout(() => {
      notification.classList.remove('doubttree-notification-visible');
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 3000);
  }

  function showDoubtTreeError(message) {
    // Create temporary error notification
    const notification = document.createElement('div');
    notification.className = 'doubttree-notification doubttree-notification-error';
    notification.innerHTML = `
      <div class="doubttree-notification-content">
        <span class="doubttree-notification-icon">⚠️</span>
        <span class="doubttree-notification-text">${escHtml(message)}</span>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    // Show with animation
    requestAnimationFrame(() => {
      notification.classList.add('doubttree-notification-visible');
    });
    
    // Remove after delay
    setTimeout(() => {
      notification.classList.remove('doubttree-notification-visible');
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 5000); // Error messages stay longer
  }

  // Log that sidebar.js has fully loaded
  console.log('ClassRoom Helper Sidebar: Initialization complete');
  console.log('ClassRoom Helper Sidebar: openOptionsBtn exists:', !!openOptionsBtn);
});


// ═══════════════════════════════════════════════════════════════════════════════
// SYNC STATUS UI - NEW v1.3.4
// Functions to display synchronization status with DoubtTree Web App
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Show sync status indicator
 * @param {string} status - 'pending', 'syncing', 'synced', 'failed', 'offline'
 * @param {object} options - Additional options like duration, message
 */
function showSyncStatus(status, options = {}) {
  const statusEl = document.getElementById('sync-status-indicator');
  if (!statusEl) {
    console.warn('Sync status indicator not found');
    return;
  }

  const iconEl = statusEl.querySelector('.sync-icon');
  const textEl = statusEl.querySelector('.sync-text');

  if (!iconEl || !textEl) {
    console.warn('Sync status elements not found');
    return;
  }

  // Remove all status classes
  statusEl.classList.remove('hidden', 'pending', 'syncing', 'synced', 'failed', 'offline');
  
  // Add new status class
  statusEl.classList.add(status);

  // Update text based on status
  const messages = {
    pending: options.message || '● Saved locally',
    syncing: options.message || '↻ Syncing to DoubtTree...',
    synced: options.message || '✓ Synced to DoubtTree',
    failed: options.message || '⚠ Sync failed - retrying',
    offline: options.message || '📴 Offline - will sync when online'
  };

  textEl.textContent = messages[status] || 'Unknown status';

  // Auto-hide after duration (default: 3 seconds for success, longer for errors)
  const duration = options.duration || (status === 'synced' ? 3000 : status === 'failed' ? 5000 : 0);
  
  if (duration > 0) {
    setTimeout(() => {
      hideSyncStatus();
    }, duration);
  }

  console.log(`📊 Sync status: ${status}`);
}

/**
 * Hide sync status indicator
 */
function hideSyncStatus() {
  const statusEl = document.getElementById('sync-status-indicator');
  if (statusEl) {
    statusEl.classList.add('hidden');
  }
}

/**
 * Update sync status from storage manager
 * Listens for sync events from extension-sync-manager.js
 */
function initSyncStatusListener() {
  // Check if syncManager is available
  if (typeof window.syncManager !== 'undefined') {
    console.log('✅ Sync manager detected - setting up listeners');

    // Listen for sync events
    window.syncManager.addEventListener('pending', (topic) => {
      showSyncStatus('pending', { duration: 2000 });
    });

    window.syncManager.addEventListener('syncing', (topic) => {
      showSyncStatus('syncing', { duration: 0 }); // No auto-hide while syncing
    });

    window.syncManager.addEventListener('synced', (topic) => {
      showSyncStatus('synced', { duration: 3000 });
    });

    window.syncManager.addEventListener('failed', (topic) => {
      const errorMsg = topic.syncError 
        ? `⚠ Sync failed: ${topic.syncError}` 
        : '⚠ Sync failed - retrying';
      showSyncStatus('failed', { message: errorMsg, duration: 5000 });
    });

    // Listen for online/offline events
    window.addEventListener('online', () => {
      showSyncStatus('syncing', { message: '🌐 Back online - syncing...', duration: 0 });
      
      // Give sync manager time to process
      setTimeout(() => {
        if (window.syncManager) {
          window.syncManager.syncPendingTopics();
        }
      }, 1000);
    });

    window.addEventListener('offline', () => {
      showSyncStatus('offline', { duration: 5000 });
    });

    console.log('✅ Sync status listeners initialized');
  } else {
    console.log('ℹ️ Sync manager not available yet - will retry');
    
    // Retry after 1 second
    setTimeout(initSyncStatusListener, 1000);
  }
}

/**
 * Get and display current sync statistics
 */
async function displaySyncStats() {
  if (typeof window.syncManager === 'undefined') {
    console.log('Sync manager not available');
    return;
  }

  try {
    const stats = await window.syncManager.getSyncStats();
    console.log('📊 Sync Statistics:', stats);
    console.log(`  Total topics: ${stats.total}`);
    console.log(`  Pending: ${stats.pending}`);
    console.log(`  Syncing: ${stats.syncing}`);
    console.log(`  Synced: ${stats.synced}`);
    console.log(`  Failed: ${stats.failed}`);
    console.log(`  Online: ${stats.isOnline ? 'Yes' : 'No'}`);
    console.log(`  Backend: ${stats.backendUrl}`);
  } catch (error) {
    console.error('Error getting sync stats:', error);
  }
}

// Initialize sync status listener when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSyncStatusListener);
} else {
  initSyncStatusListener();
}

// Make functions globally available for debugging
if (typeof window !== 'undefined') {
  window.showSyncStatus = showSyncStatus;
  window.hideSyncStatus = hideSyncStatus;
  window.displaySyncStats = displaySyncStats;
}

console.log('✅ Sync status UI module loaded');


// ═══════════════════════════════════════════════════════════════════════════════
// CLASS NOTES SYNC TO DOUBTTREE WEB APP
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Sync generated class notes to DoubtTree web app
 */
function syncClassNotesToDoubtTree(notes) {
  console.log('[ClassNotes-Sync] Starting sync to DoubtTree web app...');
  
  if (!notes || !notes.trim()) {
    console.warn('[ClassNotes-Sync] No notes to sync');
    return;
  }

  // Show syncing status
  showSyncStatus('syncing', {
    message: '↻ Syncing class notes to DoubtTree...'
  });

  // Prepare note data
  const noteTitle = `Class Notes - ${new Date(classSessionState.startTime).toLocaleDateString()}`;
  
  const noteData = {
    sessionId: classSessionState.localSessionId,
    title: noteTitle,
    content: notes,
    language: classSessionState.selectedLanguage || 'English',
    sessionDuration: classSessionState.startTime ? Date.now() - classSessionState.startTime : 0,
    captureStats: {
      speechChunks: classSessionState.speechChunks?.length || 0,
      ocrChunks: classSessionState.ocrChunks?.length || 0,
      visualCaptures: visualCaptureCount || 0
    },
    timestamp: Date.now()
  };

  console.log('[ClassNotes-Sync] Prepared note data:');
  console.log('[ClassNotes-Sync]   Title:', noteData.title);
  console.log('[ClassNotes-Sync]   Content preview:', noteData.content.substring(0, 100) + '...');
  console.log('[ClassNotes-Sync]   Content length:', noteData.content.length);
  console.log('[ClassNotes-Sync]   Language:', noteData.language);
  console.log('[ClassNotes-Sync]   Session ID:', noteData.sessionId);

  // Send to DoubtTree web app
  fetch('http://localhost:3000/api/sync/notes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(noteData)
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        console.log('[ClassNotes-Sync] ✅ Notes synced successfully:', data.data);
        showSyncStatus('synced', {
          message: '✓ Class notes synced to DoubtTree',
          duration: 3000
        });
        
        // Show success notification
        showDoubtTreeSuccess(
          `Class notes synced successfully!\n\nView in DoubtTree: Notes module`
        );
      } else {
        console.error('[ClassNotes-Sync] ❌ Sync failed:', data.error);
        showSyncStatus('failed', {
          message: '⚠ Sync failed - notes saved locally',
          duration: 5000
        });
      }
    })
    .catch(error => {
      console.error('[ClassNotes-Sync] ❌ Network error:', error);
      
      // Check if DoubtTree is running
      fetch('http://localhost:3000/api/sync/health')
        .then(response => {
          if (!response.ok) {
            showSyncStatus('offline', {
              message: '📴 DoubtTree not running - notes saved locally',
              duration: 5000
            });
            
            showDoubtTreeError(
              'DoubtTree web app is not running.\n\n' +
              'To sync your notes:\n' +
              '1. Open terminal\n' +
              '2. Navigate to doubttree-web folder\n' +
              '3. Run: npm run dev\n' +
              '4. Refresh this page'
            );
          }
        })
        .catch(() => {
          showSyncStatus('offline', {
            message: '📴 DoubtTree not running - notes saved locally',
            duration: 5000
          });
        });
    });
}
