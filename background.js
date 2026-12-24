/**
 * ClassRoom Helper - Background Service Worker v1.3.4
 * Handles secure communication with Groq APIs and screen capture.
 *
 * Updated model strategy (September 2026):
 * - Vision models: llama-3.2 series (stable for OCR)
 * - Text models: openai/gpt-oss-20b and 120b (production ready, free tier)
 * - Previous llama-3.1 and llama3 models decommissioned by Groq
 * 
 * NEW in v1.3.4:
 * - Sync captured topics to DoubtTree Web App
 * - Offline-first storage with IndexedDB
 * - Maintains backwards compatibility with chrome.storage.local
 */

// ─── Import Sync Modules (NEW) ────────────────────────────────────────────────
// Note: Service workers support importScripts for synchronous loading
try {
  importScripts('extension-storage.js', 'extension-sync-manager.js');
  console.log('✅ Sync modules loaded');
} catch (error) {
  console.warn('⚠️ Sync modules not loaded (may be in development mode):', error);
}

// ─── OCR Provider State Management ────────────────────────────────────────────
// Track OCR provider availability and rate limits
const ocrProviderState = {
  ocrSpace: {
    blockedUntil: 0,
    reason: null,
    consecutiveFailures: 0
  },
  groqVision: {
    blockedUntil: 0,
    reason: null,
    modelStatus: {}  // Track which models are working
  }
};

// Check if OCR.space is available
function isOCRSpaceAvailable() {
  const now = Date.now();
  if (now < ocrProviderState.ocrSpace.blockedUntil) {
    const remainingSeconds = Math.ceil((ocrProviderState.ocrSpace.blockedUntil - now) / 1000);
    console.log(`[ClassNotes-OCR] ⏳ OCR.space blocked for ${remainingSeconds}s (${ocrProviderState.ocrSpace.reason})`);
    return false;
  }
  return true;
}

// Mark OCR.space as rate limited
function markOCRSpaceRateLimited(retryAfterSeconds = 3600) {
  ocrProviderState.ocrSpace.blockedUntil = Date.now() + (retryAfterSeconds * 1000);
  ocrProviderState.ocrSpace.reason = 'rate_limited';
  console.warn(`[ClassNotes-OCR] 🚫 OCR.space rate limited, blocked for ${retryAfterSeconds}s`);
}

// Check if Groq Vision is available
function isGroqVisionAvailable() {
  const now = Date.now();
  if (now < ocrProviderState.groqVision.blockedUntil) {
    const remainingSeconds = Math.ceil((ocrProviderState.groqVision.blockedUntil - now) / 1000);
    console.log(`[ClassNotes-OCR] ⏳ Groq Vision blocked for ${remainingSeconds}s (${ocrProviderState.groqVision.reason})`);
    return false;
  }
  return true;
}

// Mark Groq Vision model as unavailable
function markGroqVisionModelUnavailable(modelName, duration = 3600) {
  ocrProviderState.groqVision.modelStatus[modelName] = {
    available: false,
    checkedAt: Date.now()
  };
  console.warn(`[ClassNotes-OCR] 🚫 Groq Vision model ${modelName} marked unavailable`);
}

// ─── Command listener (keyboard shortcuts) ────────────────────────────────────
chrome.commands.onCommand.addListener((command) => {
  if (command === 'toggle-sidebar') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs.length > 0) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'toggleSidebarFromCommand' }, () => {
          if (chrome.runtime.lastError) {
            console.warn('ClassRoom Helper: Cannot toggle sidebar on this page.');
          }
        });
      }
    });
  }
});

// ─── Message listener ─────────────────────────────────────────────────────────
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('🔵 ClassRoom Helper BG: Message listener triggered');
  console.log('🔵 Message:', JSON.stringify(message));
  console.log('🔵 Action:', message.action);

  if (message.action === 'prepareDoubtTreeTransfer') {
    handleDoubtTreeTransfer(message.data, sender.tab)
      .then(result => sendResponse({ success: true, transferId: result.transferId, deepLink: result.deepLink }))
      .catch(err => {
        console.error('DoubtTree transfer error:', err);
        sendResponse({ success: false, error: err.message });
      });
    return true;
  }

  // NEW: Handle transfer data requests from web app
  if (message.action === 'getTransferData') {
    handleTransferDataRequest(message.transferId)
      .then(result => sendResponse(result))
      .catch(err => {
        console.error('Transfer data request error:', err);
        sendResponse({ success: false, error: err.message });
      });
    return true;
  }

  if (message.action === 'captureTab') {
    chrome.tabs.captureVisibleTab(null, { format: 'jpeg', quality: 85 }, (dataUrl) => {
      if (chrome.runtime.lastError) {
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
      } else {
        sendResponse({ success: true, dataUrl });
      }
    });
    return true; // async
  }

  if (message.action === 'performOCR') {
    handleOCR(message.dataUrl)
      .then(text => sendResponse({ 
        success: true, 
        text,
        confidence: 0.8, // Default confidence for Groq/OCR.space
        method: 'fallback'
      }))
      .catch(err => {
        console.error('OCR error:', err);
        sendResponse({ success: false, error: err.message, text: '', confidence: 0 });
      });
    return true;
  }

  if (message.action === 'askChatbot') {
    handleChatbot(message.messages)
      .then(text => sendResponse({ success: true, text }))
      .catch(err => {
        console.error('Chatbot error:', err);
        sendResponse({ success: false, error: err.message });
      });
    return true;
  }

  if (message.action === 'explainText') {
    handleExplain(message.selectedText, message.boardContext)
      .then(text => sendResponse({ success: true, text }))
      .catch(err => {
        console.error('Explain error:', err);
        sendResponse({ success: false, error: err.message });
      });
    return true;
  }

  if (message.action === 'testApiKey') {
    testGroqKey(message.apiKey)
      .then(result => sendResponse(result))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  }
  
  if (message.action === 'generateClassNotes') {
    handleGenerateClassNotes(message.sessionId, message.outputLanguage, message.languageName, message.lectureContext)
      .then(notes => sendResponse({ success: true, notes }))
      .catch(err => {
        console.error('Class notes generation error:', err);
        sendResponse({ success: false, error: err.message });
      });
    return true;
  }

  if (message.action === 'openOptions') {
    console.log('[Settings] Background received openOptions request');
    console.log('[Settings] Calling chrome.runtime.openOptionsPage()...');
    
    chrome.runtime.openOptionsPage(() => {
      if (chrome.runtime.lastError) {
        console.error('[Settings] ❌ Failed to open options page:', chrome.runtime.lastError);
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
      } else {
        console.log('[Settings] ✅ Options page opened successfully');
        sendResponse({ success: true });
      }
    });
    return true; // Keep message channel open for async response
  }
});

/**
 * Handle transfer data requests from web app
 */
async function handleTransferDataRequest(transferId) {
  try {
    console.log('ClassRoom Helper: Web app requesting transfer data:', transferId);
    
    // Try to get the simplified transfer data first
    const simpleData = await chrome.storage.local.get([`dt_${transferId}`]);
    if (simpleData[`dt_${transferId}`]) {
      console.log('ClassRoom Helper: Found transfer data:', transferId);
      return {
        success: true,
        data: simpleData[`dt_${transferId}`]
      };
    }
    
    // Fallback to full transfer data
    const fullData = await chrome.storage.local.get([`doubttree_transfer_${transferId}`]);
    if (fullData[`doubttree_transfer_${transferId}`]) {
      const transfer = fullData[`doubttree_transfer_${transferId}`];
      
      // Check if expired
      if (transfer.expiresAt < Date.now()) {
        // Clean up expired data
        await chrome.storage.local.remove([`doubttree_transfer_${transferId}`, `dt_${transferId}`]);
        return {
          success: false,
          error: 'Transfer data expired'
        };
      }
      
      console.log('ClassRoom Helper: Found full transfer data:', transferId);
      return {
        success: true,
        data: {
          id: transferId,
          parentTopic: transfer.parentTopic,
          childTopic: transfer.childTopic,
          selectedText: transfer.selectedText,
          boardContent: transfer.boardContent,
          chatHistory: transfer.chatHistory,
          source: transfer.source,
          timestamp: transfer.timestamp,
          url: transfer.source?.url
        }
      };
    }
    
    console.log('ClassRoom Helper: Transfer data not found:', transferId);
    return {
      success: false,
      error: 'Transfer data not found'
    };
    
  } catch (error) {
    console.error('ClassRoom Helper: Error retrieving transfer data:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Retrieve stored Groq API key; throws if missing. */
async function getApiKey() {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get(['groqApiKey'], (result) => {
      if (result.groqApiKey && result.groqApiKey.trim() !== '') {
        resolve(result.groqApiKey.trim());
      } else {
        reject(new Error('Groq API Key is not set. Open Extension Settings to add it.'));
      }
    });
  });
}

/**
 * OCR using multiple fallback methods - Groq Vision (if available) + Free OCR API
 */
async function handleOCR(dataUrl) {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('[ClassNotes-OCR] 🚀 handleOCR() STARTED');
  console.log(`[ClassNotes-OCR] Data URL size: ${(dataUrl.length / 1024).toFixed(2)} KB`);
  console.log('═══════════════════════════════════════════════════════════════');

  // Method 1: Groq Vision - PERMANENTLY DISABLED
  // Note: Groq removed all vision models (llama-3.2-*-vision-*) permanently as of Jan 2025
  // Using OCR.space + Tesseract.js instead
  console.log('[ClassNotes-OCR] ⏭️ Skipping Groq Vision (all vision models decommissioned by Groq)');

  // Method 1: Try OCR.space API (with custom or free tier key)
  if (isOCRSpaceAvailable()) {
    try {
      console.log('[ClassNotes-OCR] 📝 METHOD 1: OCR.space');
      const ocrSpaceResult = await tryOCRSpace(dataUrl);
      if (ocrSpaceResult) {
        console.log('[ClassNotes-OCR] ✅ SUCCESS: OCR completed with OCR.space');
        console.log('═══════════════════════════════════════════════════════════════');
        return ocrSpaceResult;
      }
      console.log('[ClassNotes-OCR] ⚠️ OCR.space did not return results, trying next method...');
    } catch (err) {
      console.error('[ClassNotes-OCR] ❌ OCR.space error:', err);
    }
  } else {
    console.log('[ClassNotes-OCR] ⏭️ Skipping OCR.space (rate limited)');
  }

  // Method 2: Tesseract.js runs in content script, not here
  console.log('[ClassNotes-OCR] 📝 METHOD 2: Tesseract.js (delegated to content script)');
  
  console.log('[ClassNotes-OCR] ❌❌❌ ALL REMOTE OCR METHODS FAILED OR UNAVAILABLE ❌❌❌');
  console.log('═══════════════════════════════════════════════════════════════');

  // Signal content script to try Tesseract.js fallback
  throw new Error('OCR temporarily unavailable (rate limit or quota exceeded). Please wait or use text selection.');
}

/**
 * Try Groq Vision API
 */
async function tryGroqVision(dataUrl) {
  console.log('[ClassNotes-OCR] 🔍 Attempting Groq Vision API...');
  
  try {
    const apiKey = await getApiKey();
    console.log(`[ClassNotes-OCR] API key present: ${apiKey ? 'YES' : 'NO'}`);
    
    if (!apiKey) {
      console.warn('[ClassNotes-OCR] ⚠️ No Groq API key configured');
      return null;
    }
    
    // Try a few current vision models (skip models marked unavailable)
    const visionModels = [
      'llama-3.2-11b-vision-preview',
      'llama-3.2-90b-vision-preview',
      'llama-3.2-11b-vision-instruct',
      'llama-3.2-90b-vision-instruct'
    ];

    for (const model of visionModels) {
      // Skip models that recently returned 404
      if (ocrProviderState.groqVision.modelStatus[model]?.available === false) {
        const checkedAt = ocrProviderState.groqVision.modelStatus[model].checkedAt;
        const hoursSince = (Date.now() - checkedAt) / (1000 * 60 * 60);
        if (hoursSince < 24) {  // Skip for 24 hours
          console.log(`[ClassNotes-OCR] ⏭️ Skipping model ${model} (unavailable, checked ${Math.floor(hoursSince)}h ago)`);
          continue;
        }
      }
      
      try {
        console.log(`[ClassNotes-OCR] Trying vision model: ${model}...`);
        
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            messages: [{
              role: 'user',
              content: [
                { 
                  type: 'text', 
                  text: 'Extract all visible text from this image. Return ONLY the extracted text, no explanations.'
                },
                { type: 'image_url', image_url: { url: dataUrl } }
              ],
            }],
            temperature: 0.1,
            max_tokens: 2048,
          }),
        });

        if (response.status === 404) {
          console.error(`[ClassNotes-OCR] ❌ Vision model ${model} not found (404)`);
          markGroqVisionModelUnavailable(model, 86400); // 24 hours
          continue; // Try next model
        }

        if (response.ok) {
          const data = await response.json();
          const text = data.choices?.[0]?.message?.content || '';
          
          console.log(`[ClassNotes-OCR] Vision model ${model} response received`);
          console.log(`[ClassNotes-OCR] Extracted text length: ${text.length} chars`);
          
          if (text.length > 10) {
            console.log('[ClassNotes-OCR] ✅ Groq Vision extraction SUCCESS');
            // Mark model as working
            ocrProviderState.groqVision.modelStatus[model] = {
              available: true,
              checkedAt: Date.now()
            };
            return text;
          } else {
            console.warn(`[ClassNotes-OCR] ⚠️ Groq Vision returned text too short: ${text.length} chars`);
          }
        } else {
          console.error(`[ClassNotes-OCR] ❌ Vision model ${model} failed: ${response.status} ${response.statusText}`);
          const errorText = await response.text();
          console.error(`[ClassNotes-OCR] Error response: ${errorText}`);
        }
      } catch (err) {
        console.error(`[ClassNotes-OCR] ❌ Vision model ${model} exception:`, err);
        continue; // Try next model
      }
    }
    
    console.warn('[ClassNotes-OCR] ⚠️ All Groq vision models failed or unavailable');
    return null;
  } catch (err) {
    console.error('[ClassNotes-OCR] ❌ Groq Vision method failed:', err);
    return null;
  }
}

/**
 * Try free OCR.space API with rate limit handling
 */
/**
 * Try free OCR.space API with rate limit handling
 */
async function tryOCRSpace(dataUrl) {
  console.log('[ClassNotes-OCR] 🔍 Attempting OCR.space API...');
  
  try {
    // Get user's OCR.space API key from storage
    const storage = await chrome.storage.local.get(['ocrApiKey']);
    const apiKey = storage.ocrApiKey || 'helloworld';
    
    if (storage.ocrApiKey) {
      console.log('[ClassNotes-OCR] Using custom OCR.space API key (500 req/day)');
    } else {
      console.log('[ClassNotes-OCR] Using free tier API key (30 req/hour)');
    }
    
    // Convert data URL to blob for OCR.space
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    
    console.log(`[ClassNotes-OCR] Image blob size: ${(blob.size / 1024).toFixed(2)} KB, type: ${blob.type}`);
    
    const formData = new FormData();
    formData.append('file', blob, 'screenshot.jpg');
    formData.append('apikey', apiKey);
    formData.append('language', 'eng');
    formData.append('isOverlayRequired', 'false');
    formData.append('detectOrientation', 'true');
    formData.append('scale', 'true');

    console.log('[ClassNotes-OCR] Sending request to OCR.space API...');
    const ocrResponse = await fetch('https://api.ocr.space/parse/image', {
      method: 'POST',
      body: formData
    });

    console.log(`[ClassNotes-OCR] OCR.space response status: ${ocrResponse.status}`);
    
    // Handle rate limiting (HTTP 429)
    if (ocrResponse.status === 429) {
      console.error('[ClassNotes-OCR] 🚫 OCR.space rate limit exceeded (HTTP 429)');
      
      // Try to get Retry-After header
      const retryAfter = ocrResponse.headers.get('Retry-After') || 
                         ocrResponse.headers.get('retry-after');
      const retrySeconds = retryAfter ? parseInt(retryAfter) : 3600; // Default 1 hour
      
      markOCRSpaceRateLimited(retrySeconds);
      
      // Try to parse error message
      try {
        const errorData = await ocrResponse.json();
        if (errorData.error) {
          console.error(`[ClassNotes-OCR] Error: ${errorData.error}`);
        }
      } catch (e) {
        // Ignore parsing errors
      }
      
      ocrProviderState.ocrSpace.consecutiveFailures++;
      return null;
    }
    
    if (ocrResponse.ok) {
      const result = await ocrResponse.json();
      console.log('[ClassNotes-OCR] OCR.space API response received');
      
      // Check for API errors
      if (result.IsErroredOnProcessing) {
        console.error('[ClassNotes-OCR] ❌ OCR.space processing error:', result.ErrorMessage || result.ErrorDetails);
        ocrProviderState.ocrSpace.consecutiveFailures++;
        return null;
      }
      
      if (result.ParsedResults && result.ParsedResults.length > 0) {
        const extractedText = result.ParsedResults[0].ParsedText || '';
        const exitCode = result.ParsedResults[0].FileParseExitCode;
        const errorMessage = result.ParsedResults[0].ParsedTextError;
        
        console.log(`[ClassNotes-OCR] OCR.space exit code: ${exitCode}`);
        console.log(`[ClassNotes-OCR] Extracted text length: ${extractedText.length} chars`);
        
        if (exitCode !== 1) {
          console.error(`[ClassNotes-OCR] ❌ OCR.space parse error: ${errorMessage}`);
          ocrProviderState.ocrSpace.consecutiveFailures++;
          return null;
        }
        
        if (extractedText.trim().length > 5) {
          console.log('[ClassNotes-OCR] ✅ OCR.space extraction SUCCESS');
          
          // Reset failure counter on success
          ocrProviderState.ocrSpace.consecutiveFailures = 0;
          
          // Return raw text (no formatting for Class Notes)
          return extractedText;
        } else {
          console.warn(`[ClassNotes-OCR] ⚠️ OCR.space returned text too short: ${extractedText.length} chars`);
        }
      } else {
        console.warn('[ClassNotes-OCR] ⚠️ OCR.space returned no ParsedResults');
      }
    } else {
      console.error(`[ClassNotes-OCR] ❌ OCR.space HTTP error: ${ocrResponse.status} ${ocrResponse.statusText}`);
      ocrProviderState.ocrSpace.consecutiveFailures++;
    }
    
    return null;
  } catch (err) {
    console.error('[ClassNotes-OCR] ❌ OCR.space exception:', err);
    ocrProviderState.ocrSpace.consecutiveFailures++;
    return null;
  }
}

/**
 * Try Tesseract.js (client-side OCR)
 * NOTE: This is now handled in content.js where DOM is available.
 * This function is kept as a stub for backward compatibility.
 */
async function tryTesseractJS(dataUrl) {
  // Tesseract.js OCR is now executed in content.js (content script context)
  // where DOM/canvas APIs are available. Service workers don't have document/canvas.
  console.log('[ClassNotes-OCR] Tesseract.js should be called from content script, not service worker');
  return null;
}

// ═══════════════════════════════════════════════════════════════════════════════
// SYNC INTEGRATION - NEW v1.3.4
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Extract topic name from captured text
 * Uses first heading or first sentence as topic name
 */
function extractTopicFromText(text) {
  if (!text || typeof text !== 'string') {
    return 'Untitled Topic';
  }

  // Try to find a markdown heading
  const headingMatch = text.match(/^#\s+(.+)$/m);
  if (headingMatch) {
    return headingMatch[1].trim().substring(0, 100);
  }

  // Try to find first bold text
  const boldMatch = text.match(/\*\*(.+?)\*\*/);
  if (boldMatch) {
    return boldMatch[1].trim().substring(0, 100);
  }

  // Use first line or first sentence
  const firstLine = text.split('\n')[0].trim();
  if (firstLine.length > 0 && firstLine.length < 150) {
    return firstLine.substring(0, 100);
  }

  // Use first sentence
  const firstSentence = text.match(/^.+?[.!?]/);
  if (firstSentence) {
    return firstSentence[0].trim().substring(0, 100);
  }

  // Fallback to first 100 chars
  return text.substring(0, 100).trim() || 'Untitled Topic';
}

/**
 * Get current tab info for source metadata
 */
async function getCurrentTabInfo(tabId = null) {
  try {
    const tabs = await chrome.tabs.query({ 
      active: true, 
      currentWindow: true 
    });

    const tab = tabId 
      ? await chrome.tabs.get(tabId)
      : tabs[0];

    if (!tab) {
      return {
        url: 'unknown',
        title: 'Unknown Source',
        domain: 'unknown',
        timestamp: new Date().toISOString()
      };
    }

    const url = new URL(tab.url || 'about:blank');

    return {
      url: tab.url,
      title: tab.title || 'Untitled',
      domain: url.hostname,
      timestamp: new Date().toISOString(),
      platform: detectPlatform(url.hostname)
    };
  } catch (error) {
    console.error('Error getting tab info:', error);
    return {
      url: 'unknown',
      title: 'Unknown Source',
      domain: 'unknown',
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Detect learning platform from URL
 */
function detectPlatform(hostname) {
  if (!hostname) return 'unknown';
  
  const lowercaseHost = hostname.toLowerCase();
  
  if (lowercaseHost.includes('youtube')) return 'YouTube';
  if (lowercaseHost.includes('coursera')) return 'Coursera';
  if (lowercaseHost.includes('udemy')) return 'Udemy';
  if (lowercaseHost.includes('edx')) return 'edX';
  if (lowercaseHost.includes('khan')) return 'Khan Academy';
  if (lowercaseHost.includes('udacity')) return 'Udacity';
  if (lowercaseHost.includes('linkedin')) return 'LinkedIn Learning';
  if (lowercaseHost.includes('pluralsight')) return 'Pluralsight';
  if (lowercaseHost.includes('skillshare')) return 'Skillshare';
  if (lowercaseHost.includes('github')) return 'GitHub';
  if (lowercaseHost.includes('stackoverflow')) return 'Stack Overflow';
  if (lowercaseHost.includes('medium')) return 'Medium';
  if (lowercaseHost.includes('wikipedia')) return 'Wikipedia';
  
  return 'Web';
}

/**
 * Save captured topic to IndexedDB and sync to backend
 * NON-BREAKING: Runs asynchronously, doesn't affect existing flow
 */
async function saveAndSyncTopic(capturedText, ocrMethod) {
  try {
    // Check if sync modules are available
    if (typeof extensionStorage === 'undefined' || typeof syncManager === 'undefined') {
      console.log('ℹ️ Sync modules not available - skipping sync');
      return;
    }

    // Wait for storage to be ready
    if (!extensionStorage.initialized) {
      console.log('⏳ Waiting for storage initialization...');
      await extensionStorage.initialize();
    }

    // Get tab info
    const source = await getCurrentTabInfo();

    // Extract topic name
    const topicName = extractTopicFromText(capturedText);

    // Create topic data
    const topicData = {
      topic: topicName,
      doubt: '', // Will be filled when user asks questions
      capturedText: capturedText,
      aiExplanation: '', // Will be filled from chat interactions
      notes: '', // User-generated notes
      importantPoints: [], // Extracted by AI later
      revision: '', // Generated on demand
      quiz: null, // Generated on demand
      source: source,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    console.log(`💾 Saving topic: "${topicName}"`);

    // Save and sync (async, non-blocking)
    const result = await syncManager.createAndSyncTopic(topicData);

    if (result.success) {
      console.log(`✅ Topic saved (localId: ${result.localId})`);
      
      if (result.synced) {
        console.log(`🌐 Topic synced to backend (backendId: ${result.backendId})`);
      } else if (result.reason === 'offline') {
        console.log('📴 Offline - will sync when online');
      }
    } else {
      console.error('❌ Failed to save topic:', result.error);
    }

  } catch (error) {
    // Don't let sync errors break existing functionality
    console.error('❌ Sync error (non-fatal):', error);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// END SYNC INTEGRATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Enhanced content analyzer with NLP-like processing for educational content
 */
function formatExtractedText(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    return rawText;
  }

  // First, try to detect content type and apply specific processing
  const contentType = detectContentType(rawText);
  
  if (contentType === 'jupyter') {
    return formatJupyterContent(rawText);
  } else if (contentType === 'code') {
    return formatCodeContent(rawText);
  } else if (contentType === 'mathematical') {
    return formatMathematicalDocument(rawText);
  }
  
  // Default educational content formatting
  return formatEducationalDocument(rawText);
}

/**
 * Detect the type of educational content
 */
function detectContentType(text) {
  const lowerText = text.toLowerCase();
  
  // Jupyter Notebook indicators
  if (lowerText.includes('jupyter') || 
      lowerText.includes('notebook') || 
      /in\s*\[\s*\d+\s*\]/.test(text) ||
      /out\s*\[\s*\d+\s*\]/.test(text) ||
      lowerText.includes('import ') ||
      lowerText.includes('def ') ||
      lowerText.includes('print(')) {
    return 'jupyter';
  }
  
  // Programming code indicators  
  if (lowerText.includes('function') ||
      lowerText.includes('class ') ||
      lowerText.includes('def ') ||
      lowerText.includes('import ') ||
      /\w+\s*\([^)]*\)\s*{/.test(text) ||
      /\w+\s*=\s*\w+\([^)]*\)/.test(text)) {
    return 'code';
  }
  
  // Mathematical content indicators
  if (/[=\+\-\*\/\^∑∫∂√π]/.test(text) ||
      /\b(sin|cos|tan|log|ln|lim)\b/i.test(text) ||
      /\b\w\s*=\s*\d+/.test(text) ||
      /\bd\/dx\b/i.test(text)) {
    return 'mathematical';
  }
  
  return 'educational';
}

/**
 * Format Jupyter Notebook content with intelligent parsing
 */
function formatJupyterContent(text) {
  console.log('Processing Jupyter content...');
  
  let formatted = text;
  
  // Extract the main topic from the content
  const topicMatch = formatted.match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/);
  const mainTopic = topicMatch ? topicMatch[1] : 'Programming Tutorial';
  
  // Start with a clean structure
  let result = `# ${mainTopic}\n\n`;
  
  // Extract and analyze import statements
  const imports = extractImports(formatted);
  if (imports.length > 0) {
    result += '## Libraries Used\n\n';
    imports.forEach(imp => {
      result += `- **${imp.library}**: ${getLibraryDescription(imp.library)}\n`;
    });
    result += '\n';
  }
  
  // Extract and format code cells
  const codeCells = extractCodeCells(formatted);
  if (codeCells.length > 0) {
    result += '## Code Examples\n\n';
    codeCells.forEach((cell, index) => {
      if (cell.code) {
        result += `### Example ${index + 1}\n\n`;
        result += '```python\n';
        result += cleanCode(cell.code);
        result += '\n```\n\n';
        
        if (cell.output) {
          result += '**Output:**\n';
          result += `\`${cell.output}\`\n\n`;
        }
      }
    });
  }
  
  // Extract functions and methods
  const functions = extractFunctions(formatted);
  if (functions.length > 0) {
    result += '## Key Functions\n\n';
    functions.forEach(func => {
      result += `- **${func.name}**: ${func.description}\n`;
    });
    result += '\n';
  }
  
  // Add educational summary
  result += '## Summary\n\n';
  result += generateSummary(formatted, imports, functions);
  
  return result.trim();
}

/**
 * Extract import statements and their purposes
 */
function extractImports(text) {
  const imports = [];
  const importMatches = text.match(/import\s+(\w+)|from\s+(\w+)\s+import/g);
  
  if (importMatches) {
    importMatches.forEach(match => {
      const libMatch = match.match(/import\s+(\w+)|from\s+(\w+)/);
      if (libMatch) {
        const library = libMatch[1] || libMatch[2];
        imports.push({ library, match });
      }
    });
  }
  
  return imports;
}

/**
 * Get description for common Python libraries
 */
function getLibraryDescription(library) {
  const descriptions = {
    'random': 'Generate random numbers and make random selections',
    'numpy': 'Numerical computing with arrays and mathematical functions',
    'pandas': 'Data manipulation and analysis',
    'matplotlib': 'Creating plots and visualizations',
    'seaborn': 'Statistical data visualization',
    'sklearn': 'Machine learning algorithms and tools',
    'requests': 'HTTP requests and web APIs',
    'json': 'Working with JSON data format',
    'os': 'Operating system interface functions',
    'sys': 'System-specific parameters and functions',
    'math': 'Mathematical functions and constants',
    'datetime': 'Date and time handling',
    'collections': 'Specialized container datatypes'
  };
  
  return descriptions[library] || 'Python library for specialized functionality';
}

/**
 * Extract code cells from Jupyter-like content
 */
function extractCodeCells(text) {
  const cells = [];
  
  // Look for patterns like "In [1]:" or "In[1]:"
  const cellMatches = text.match(/In\s*\[\s*\d*\s*\]\s*:?\s*([^]*?)(?=In\s*\[\s*\d*\s*\]|Out\s*\[\s*\d*\s*\]|$)/gi);
  
  if (cellMatches) {
    cellMatches.forEach(match => {
      const code = match.replace(/In\s*\[\s*\d*\s*\]\s*:?\s*/i, '').trim();
      
      // Look for corresponding output
      const outputMatch = text.match(new RegExp(`Out\\s*\\[\\s*\\d*\\s*\\]\\s*:?\\s*([^]*?)(?=In\\s*\\[|Out\\s*\\[|$)`, 'i'));
      const output = outputMatch ? outputMatch[1].trim() : null;
      
      if (code) {
        cells.push({ code, output });
      }
    });
  }
  
  return cells;
}

/**
 * Clean and format code for better readability
 */
function cleanCode(code) {
  return code
    .replace(/^\s*[\d\w]*\s*/, '') // Remove line numbers
    .replace(/\s+/g, ' ') // Normalize whitespace
    .replace(/;\s*$/, '') // Remove trailing semicolons
    .trim();
}

/**
 * Extract function definitions and their purposes
 */
function extractFunctions(text) {
  const functions = [];
  
  // Extract function calls and definitions
  const funcMatches = text.match(/(\w+)\s*\([^)]*\)/g);
  
  if (funcMatches) {
    const uniqueFunctions = [...new Set(funcMatches)];
    uniqueFunctions.forEach(func => {
      const name = func.match(/(\w+)/)[1];
      const description = getFunctionDescription(name, text);
      functions.push({ name, description });
    });
  }
  
  return functions.slice(0, 5); // Limit to top 5 functions
}

/**
 * Get description for common functions
 */
function getFunctionDescription(funcName, context) {
  const descriptions = {
    'choice': 'Randomly select an element from a sequence',
    'randrange': 'Generate a random integer within a specified range',
    'random': 'Generate a random float between 0 and 1',
    'shuffle': 'Randomly shuffle elements in a list',
    'uniform': 'Generate a random float between two values',
    'print': 'Display output to the console',
    'len': 'Get the length of an object',
    'range': 'Generate a sequence of numbers',
    'sum': 'Calculate the sum of values',
    'max': 'Find the maximum value',
    'min': 'Find the minimum value',
    'sort': 'Sort elements in order',
    'append': 'Add an element to the end of a list',
    'insert': 'Insert an element at a specific position'
  };
  
  // Try to infer from context if not in predefined descriptions
  if (descriptions[funcName]) {
    return descriptions[funcName];
  }
  
  // Simple context-based inference
  if (context.toLowerCase().includes('random') && funcName.includes('rand')) {
    return 'Random number generation function';
  }
  
  return 'Programming function or method';
}

/**
 * Generate an educational summary
 */
function generateSummary(text, imports, functions) {
  const lowerText = text.toLowerCase();
  
  if (lowerText.includes('random')) {
    return `This tutorial demonstrates random number generation in Python. It shows how to use the random module to generate random numbers, make random selections, and work with probability. The examples include practical applications like simulating dice rolls, random sampling, and creating random data for testing purposes.`;
  }
  
  if (lowerText.includes('data') || lowerText.includes('pandas')) {
    return `This content covers data analysis and manipulation techniques. It demonstrates how to work with datasets, perform calculations, and extract insights from data using Python programming.`;
  }
  
  if (lowerText.includes('plot') || lowerText.includes('graph')) {
    return `This tutorial focuses on data visualization and creating charts or graphs to represent information visually. It shows how to create meaningful visual representations of data.`;
  }
  
  // Generic programming summary
  return `This programming tutorial demonstrates key concepts in Python development. It covers important functions and methods that are commonly used in software development, with practical examples showing how to implement and use these programming techniques effectively.`;
}

/**
 * Format general code content
 */
function formatCodeContent(text) {
  let formatted = text;
  
  // Basic formatting for code
  formatted = formatted
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();
  
  let result = '# Code Analysis\n\n';
  
  // Extract functions
  const functions = extractFunctions(formatted);
  if (functions.length > 0) {
    result += '## Functions & Methods\n\n';
    functions.forEach(func => {
      result += `- **${func.name}**: ${func.description}\n`;
    });
    result += '\n';
  }
  
  // Add code block
  result += '## Code\n\n```\n';
  result += formatted;
  result += '\n```\n\n';
  
  result += '## Purpose\n\n';
  result += 'This code demonstrates programming concepts and implementation techniques.\n';
  
  return result;
}

/**
 * Format mathematical document
 */
function formatMathematicalDocument(text) {
  return formatEducationalDocument(text); // Use existing math formatting
}

/**
 * Format general educational document (original function enhanced)
 */
function formatEducationalDocument(rawText) {
  let formatted = rawText;

  // Step 1: Normalize line endings and remove excessive whitespace
  formatted = formatted
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\t/g, '  ')
    .replace(/[ \u00A0]+/g, ' ') // Replace multiple spaces and non-breaking spaces
    .trim();

  // Step 2: Detect and format headings (text that appears to be titles)
  const lines = formatted.split('\n');
  const processedLines = [];

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();
    
    if (!line) {
      processedLines.push('');
      continue;
    }

    // Detect main headings (short lines, often all caps or title case)
    if (isLikelyHeading(line, i, lines)) {
      // Add spacing before heading (except at start)
      if (processedLines.length > 0 && processedLines[processedLines.length - 1] !== '') {
        processedLines.push('');
      }
      
      // Format as markdown heading
      const level = determineHeadingLevel(line, i, lines);
      processedLines.push(`${'#'.repeat(level)} ${line}`);
      
      // Add spacing after heading
      processedLines.push('');
      continue;
    }

    // Detect and format bullet points
    if (isBulletPoint(line)) {
      line = formatBulletPoint(line);
    }
    
    // Detect and format numbered lists
    else if (isNumberedListItem(line)) {
      line = formatNumberedListItem(line);
    }
    
    // Detect mathematical expressions and equations
    else if (containsMathematicalContent(line)) {
      line = formatMathematicalContent(line);
    }

    // Add proper paragraph spacing
    if (line && i > 0 && lines[i - 1].trim() && !isContinuation(line, lines[i - 1])) {
      // Add spacing for new paragraphs/sections
      const prevLine = processedLines[processedLines.length - 1];
      if (prevLine && !prevLine.startsWith('#') && prevLine !== '') {
        processedLines.push('');
      }
    }

    processedLines.push(line);
  }

  // Step 3: Final cleanup and structure optimization
  let result = processedLines.join('\n');
  
  // Remove excessive blank lines but preserve intentional spacing
  result = result.replace(/\n{4,}/g, '\n\n\n');

  // Step 4: Format special educational content
  result = formatEducationalContentEnhanced(result);

  return result.trim();
}

/**
 * Determine if a line is likely a heading
 */
function isLikelyHeading(line, index, lines) {
  const text = line.trim();
  
  // Skip empty lines
  if (!text) return false;
  
  // Length-based heuristics
  if (text.length < 3 || text.length > 100) return false;
  
  // Check for common heading patterns
  const headingPatterns = [
    /^[A-Z][A-Z\s\d]{2,}$/,           // ALL CAPS
    /^[A-Z][a-z]+(\s+[A-Z][a-z]+)*:?$/, // Title Case
    /^\d+\.?\s+[A-Z]/,                // Numbered sections
    /^[IVX]+\.\s+[A-Z]/,             // Roman numerals
    /^(Chapter|Section|Part|Unit|Lesson)\s+\d+/i,
    /^[A-Z][^.!?]*[^.!?]$/           // Sentence without ending punctuation
  ];
  
  // Check if matches heading patterns
  for (const pattern of headingPatterns) {
    if (pattern.test(text)) {
      return true;
    }
  }
  
  // Check if it's isolated (surrounded by empty lines or start/end)
  const prevEmpty = index === 0 || !lines[index - 1].trim();
  const nextEmpty = index === lines.length - 1 || !lines[index + 1].trim();
  
  if (prevEmpty && nextEmpty && text.length < 50) {
    return true;
  }
  
  return false;
}

/**
 * Determine heading level (1-3)
 */
function determineHeadingLevel(line, index, lines) {
  const text = line.trim();
  
  // Level 1: Main titles (short, prominent)
  if (text.length < 30 && (index === 0 || /^[A-Z][A-Z\s]+$/.test(text))) {
    return 1;
  }
  
  // Level 2: Section headers
  if (/^(Chapter|Section|Part|Unit|Lesson)\s+\d+/i.test(text) || /^\d+\.\s+[A-Z]/.test(text)) {
    return 2;
  }
  
  // Level 3: Subsections
  return 3;
}

/**
 * Check if line is a bullet point
 */
function isBulletPoint(line) {
  return /^[•\-\*]\s+/.test(line.trim()) || /^\s*[•\-\*]\s+/.test(line);
}

/**
 * Format bullet points
 */
function formatBulletPoint(line) {
  return line.replace(/^[•\-\*]\s*/, '• ').replace(/^\s*/, '');
}

/**
 * Check if line is a numbered list item
 */
function isNumberedListItem(line) {
  return /^\d+[\.\)]\s+/.test(line.trim()) || /^\s*\d+[\.\)]\s+/.test(line);
}

/**
 * Format numbered list items
 */
function formatNumberedListItem(line) {
  return line.replace(/^(\d+)[\.\)]\s*/, '$1. ').replace(/^\s*/, '');
}

/**
 * Check if line contains mathematical content
 */
function containsMathematicalContent(line) {
  const mathPatterns = [
    /[=\+\-\*\/\^]/,              // Basic math operators
    /\b\d+[\s]*[x×]\s*\d+/,       // Multiplication
    /\b\d+\/\d+/,                 // Fractions
    /\b\w\s*=\s*\d+/,            // Equations
    /[∑∫∂√π]/,                   // Mathematical symbols
    /\b(sin|cos|tan|log|ln)\s*\(/i, // Functions
  ];
  
  return mathPatterns.some(pattern => pattern.test(line));
}

/**
 * Format mathematical content
 */
function formatMathematicalContent(line) {
  // Add proper spacing around operators
  return line
    .replace(/([^=])=([^=])/g, '$1 = $2')
    .replace(/\+/g, ' + ')
    .replace(/(?<!\s)-(?!\s)/g, ' - ')
    .replace(/\*/g, ' × ')
    .replace(/\//g, ' ÷ ')
    .replace(/\s{2,}/g, ' ');
}

/**
 * Check if line is a continuation of previous line
 */
function isContinuation(currentLine, previousLine) {
  if (!previousLine || !currentLine) return false;
  
  // Check if previous line ends with punctuation
  if (/[.!?]$/.test(previousLine.trim())) return false;
  
  // Check if current line starts with lowercase (likely continuation)
  if (/^[a-z]/.test(currentLine.trim())) return true;
  
  return false;
}

/**
 * Format special educational content (enhanced version)
 */
function formatEducationalContentEnhanced(text) {
  // Format definitions
  text = text.replace(/^([A-Z][a-zA-Z\s]+):\s*(.+)$/gm, '**$1**: $2');
  
  // Format formulas and equations on their own lines
  text = text.replace(/^([^=]*=.*[^=])$/gm, (match, equation) => {
    if (containsMathematicalContent(equation)) {
      return `\`\`\`\n${equation.trim()}\n\`\`\``;
    }
    return match;
  });
  
  // Format key terms (words in quotes or parentheses)
  text = text.replace(/"([^"]+)"/g, '**"$1"**');
  
  // Format code snippets
  text = text.replace(/(\w+\([^)]*\))/g, '`$1`');
  
  // Ensure proper spacing around code blocks
  text = text.replace(/```\n/g, '\n```\n');
  text = text.replace(/\n```/g, '\n```\n');
  
  return text;
}

/**
 * Ensure quality structure and grammar in the extracted content
 * Post-processes output to guarantee professional quality
 */
function ensureQualityStructure(text) {
  if (!text || typeof text !== 'string') return text;

  let enhanced = text.trim();

  // Step 1: Fix common spelling errors and OCR mistakes
  enhanced = fixSpellingErrors(enhanced);

  // Step 2: Merge fragmented lines into sentences
  enhanced = mergeFragmentsIntoSentences(enhanced);

  // Step 3: Ensure main title exists
  if (!enhanced.match(/^#\s+/)) {
    const firstLine = enhanced.split('\n').find(l => l.trim().length > 3);
    if (firstLine) {
      enhanced = `# ${firstLine.trim()}\n\n${enhanced.replace(firstLine, '').trim()}`;
    }
  }

  // Step 4: Fix grammar issues
  enhanced = fixCommonGrammarIssues(enhanced);
  
  // Step 5: Ensure proper spacing around headers
  enhanced = enhanced.replace(/(^#{1,6}\s+[^\n]+)\n([^\n#])/gm, '$1\n\n$2');
  enhanced = enhanced.replace(/([^\n])\n(#{1,6}\s+)/g, '$1\n\n$2');
  
  // Step 6: Ensure proper list spacing
  enhanced = enhanced.replace(/\n([•\-\*\d])/g, '\n\n$1');
  enhanced = enhanced.replace(/([•\-\*][^\n]+)\n([^•\-\*\n])/g, '$1\n\n$2');
  
  // Step 7: Remove excessive blank lines
  enhanced = enhanced.replace(/\n{3,}/g, '\n\n');
  
  // Step 8: Clean trailing spaces
  enhanced = enhanced.replace(/ +$/gm, '');

  return enhanced.trim();
}

/**
 * Fix common spelling errors and OCR mistakes
 */
function fixSpellingErrors(text) {
  let fixed = text;

  // Common OCR mistakes
  const corrections = {
    // Technical terms
    'aray': 'array',
    'arays': 'arrays',
    'algoritm': 'algorithm',
    'algoritms': 'algorithms',
    'variabl': 'variable',
    'functon': 'function',
    'functoin': 'function',
    'retun': 'return',
    'retur': 'return',
    'sring': 'string',
    'strng': 'string',
    'intger': 'integer',
    'integr': 'integer',
    'boolea': 'boolean',
    'bolean': 'boolean',
    
    // Common words
    'teh': 'the',
    'th': 'the',
    'adn': 'and',
    'nad': 'and',
    'fo': 'for',
    'fro': 'for',
    'taht': 'that',
    'whcih': 'which',
    'thsi': 'this',
    'wtih': 'with',
    'form': 'from',
    'mian': 'main',
    'frist': 'first',
    'scond': 'second',
    'thrid': 'third',
    
    // Data structure terms
    'likned': 'linked',
    'lnked': 'linked',
    'staack': 'stack',
    'queu': 'queue',
    'haash': 'hash',
    'tabl': 'table',
    'grapph': 'graph',
    'tre': 'tree',
    'nod': 'node',
    'poin': 'point',
    'poiter': 'pointer',
    
    // Common typos
    'recusion': 'recursion',
    'recursoin': 'recursion',
    'iteraton': 'iteration',
    'initializtion': 'initialization',
    'declartion': 'declaration',
    'implemntation': 'implementation',
  };

  // Apply corrections (case-insensitive, preserve original case)
  Object.entries(corrections).forEach(([wrong, right]) => {
    const regex = new RegExp(`\\b${wrong}\\b`, 'gi');
    fixed = fixed.replace(regex, (match) => {
      // Preserve capitalization pattern
      if (match[0] === match[0].toUpperCase()) {
        return right.charAt(0).toUpperCase() + right.slice(1);
      }
      return right;
    });
  });

  return fixed;
}

/**
 * Merge fragmented lines into complete sentences
 */
function mergeFragmentsIntoSentences(text) {
  const lines = text.split('\n');
  const merged = [];
  let currentParagraph = [];
  let inCodeBlock = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Track code blocks
    if (line.startsWith('```')) {
      if (currentParagraph.length > 0) {
        merged.push(currentParagraph.join(' ') + '.');
        currentParagraph = [];
      }
      merged.push(lines[i]);
      inCodeBlock = !inCodeBlock;
      continue;
    }

    // Pass through code block content as-is
    if (inCodeBlock) {
      merged.push(lines[i]);
      continue;
    }

    // Pass through headers as-is
    if (line.match(/^#{1,6}\s/)) {
      if (currentParagraph.length > 0) {
        merged.push(currentParagraph.join(' ') + '.');
        currentParagraph = [];
      }
      merged.push(lines[i]);
      merged.push(''); // Add spacing
      continue;
    }

    // Pass through lists as-is
    if (line.match(/^[•\-\*\d]\s/)) {
      if (currentParagraph.length > 0) {
        merged.push(currentParagraph.join(' ') + '.');
        currentParagraph = [];
      }
      merged.push(lines[i]);
      continue;
    }

    // Empty line = end of paragraph
    if (!line) {
      if (currentParagraph.length > 0) {
        let sentence = currentParagraph.join(' ');
        // Ensure sentence ends with punctuation
        if (!/[.!?]$/.test(sentence)) {
          sentence += '.';
        }
        merged.push(sentence);
        currentParagraph = [];
      }
      merged.push('');
      continue;
    }

    // Short fragments (likely part of a larger concept)
    if (line.length < 50 && !line.match(/[.!?]$/)) {
      currentParagraph.push(line);
    } else {
      // Complete sentence or long line
      if (currentParagraph.length > 0) {
        currentParagraph.push(line);
        let sentence = currentParagraph.join(' ');
        if (!/[.!?]$/.test(sentence)) {
          sentence += '.';
        }
        merged.push(sentence);
        currentParagraph = [];
      } else {
        merged.push(lines[i]);
      }
    }
  }

  // Flush any remaining paragraph
  if (currentParagraph.length > 0) {
    let sentence = currentParagraph.join(' ');
    if (!/[.!?]$/.test(sentence)) {
      sentence += '.';
    }
    merged.push(sentence);
  }

  return merged.join('\n');
}

/**
 * Fix common grammar issues in text
 */
function fixCommonGrammarIssues(text) {
  let fixed = text;

  // Fix missing spaces after punctuation
  fixed = fixed.replace(/([.!?])([A-Z])/g, '$1 $2');

  // Fix missing capital letters at start of sentences
  fixed = fixed.replace(/([.!?]\s+)([a-z])/g, (match, punct, letter) => {
    return punct + letter.toUpperCase();
  });

  // Fix double spaces
  fixed = fixed.replace(/  +/g, ' ');

  // Capitalize first letter after bullet points
  fixed = fixed.replace(/^([•\-\*]\s+)([a-z])/gm, (match, bullet, letter) => {
    return bullet + letter.toUpperCase();
  });

  // Fix common contraction issues
  fixed = fixed.replace(/\bi\s/g, 'I ');
  fixed = fixed.replace(/\bdont\b/gi, "don't");
  fixed = fixed.replace(/\bcant\b/gi, "can't");
  fixed = fixed.replace(/\bwont\b/gi, "won't");
  fixed = fixed.replace(/\bisnt\b/gi, "isn't");
  fixed = fixed.replace(/\barent\b/gi, "aren't");
  fixed = fixed.replace(/\bwasnt\b/gi, "wasn't");
  fixed = fixed.replace(/\bwerent\b/gi, "weren't");

  // Ensure proper article usage (basic)
  fixed = fixed.replace(/\ba\s+([aeiouAEIOU])/g, 'an $1');

  return fixed;
}

/**
 * Chatbot via Groq text model with improved performance and error handling.
 * Injects the current board content as system context.
 */
async function handleChatbot(messages) {
  const apiKey = await getApiKey();

  const store = await new Promise((resolve) => {
    chrome.storage.local.get(['boardContent', 'chatModel'], resolve);
  });
  const boardContent = store.boardContent || 'No board content captured yet.';
  
  // Updated working models for September 2026 (based on Groq's current free tier)
  const textModels = [
    'openai/gpt-oss-20b',          // Fastest - 1000 T/sec (Production ready)
    'openai/gpt-oss-120b',         // Slower but more capable (Production ready)
    'qwen/qwen3.8-27b',            // Alternative model (Preview)
  ];

  const systemMessage = {
    role: 'system',
    content:
      'You are ClassRoom Helper, a helpful and friendly educational AI tutor. ' +
      'Answer student questions clearly, concisely, and in a supportive tone. ' +
      'Use Markdown formatting (bold, lists, code blocks where appropriate). ' +
      'Keep answers focused and pedagogical.\n\n' +
      `Current Board / Slide Content:\n"""\n${boardContent}\n"""`,
  };

  let lastError = null;

  for (const model of textModels) {
    try {
      console.log(`ClassRoom Helper: Trying chat model "${model}"…`);

      // Add timeout to prevent hanging
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [systemMessage, ...messages],
          temperature: 0.7,
          max_tokens: 1024,
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        const msg = err.error?.message || `HTTP ${response.status}`;
        
        console.warn(`ClassRoom Helper: Chat model "${model}" failed: ${msg}`);
        
        // Don't retry deprecated models
        if (response.status === 404 || 
            msg.toLowerCase().includes('model') || 
            msg.toLowerCase().includes('not found') ||
            msg.toLowerCase().includes('decommissioned')) {
          lastError = new Error(`Model "${model}" not available: ${msg}`);
          continue;
        }
        
        // Rate limit or other API errors → try next model quickly
        lastError = new Error(`API Error with "${model}": ${msg}`);
        continue;
      }

      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || 'No answer generated.';
      
      if (reply && reply.trim().length > 0) {
        console.log(`ClassRoom Helper: Chat succeeded with model "${model}".`);
        
        // Save successful model for future use
        chrome.storage.local.set({ chatModel: model });
        
        return reply;
      }
      
    } catch (err) {
      lastError = err;
      console.warn(`ClassRoom Helper: Chat failed with model "${model}":`, err.message);
      
      // Network errors or timeouts → don't retry other models
      if (err.message.includes('fetch') || 
          err.message.includes('network') || 
          err.name === 'AbortError') {
        throw new Error(`Network issue: ${err.message}. Please check your internet connection and try again.`);
      }
    }
  }

  // If all models failed, provide helpful error message
  throw lastError || new Error(`All chat models failed. Please check your API key and internet connection.

🔧 **Quick Fixes**:
1. Check your Groq API key in extension settings
2. Verify internet connection is working  
3. Try asking a simpler question
4. Wait a moment and try again

💡 **Note**: Some Groq models may be temporarily unavailable.`);
}

/**
 * Generate structured class notes from lecture context using Groq AI
 * Phase 6 Implementation - September 2026
 */
async function handleGenerateClassNotes(sessionId, outputLanguage, languageName, lectureContext) {
  console.log('[ClassNotes-AI] Starting note generation...');
  console.log(`[ClassNotes-AI] Language: ${languageName} (${outputLanguage})`);
  console.log(`[ClassNotes-AI] Context items: ${lectureContext.timeline?.length || 0}`);
  
  const apiKey = await getApiKey();
  
  // Validate context
  if (!lectureContext || !lectureContext.timeline || lectureContext.timeline.length === 0) {
    throw new Error('Insufficient lecture content to generate reliable notes. Please ensure you have captured speech or visual content during the class.');
  }
  
  // Build context string from timeline
  const contextString = buildContextString(lectureContext);
  
  if (contextString.length < 100) {
    throw new Error('Lecture context is too short to generate meaningful notes. Please capture more content during the class.');
  }
  
  console.log(`[ClassNotes-AI] Context size: ${contextString.length} characters`);
  
  // Check if context is too large (Groq limit is ~30k tokens, ~120k chars)
  const MAX_CONTEXT_CHARS = 80000; // Conservative limit
  let processedContext = contextString;
  
  if (contextString.length > MAX_CONTEXT_CHARS) {
    console.warn(`[ClassNotes-AI] Context too large (${contextString.length} chars), truncating to ${MAX_CONTEXT_CHARS}`);
    processedContext = contextString.substring(0, MAX_CONTEXT_CHARS) + '\n\n[Note: Content truncated due to length]';
  }
  
  // Build system prompt with language instruction
  const systemPrompt = buildSystemPrompt(languageName, outputLanguage);
  
  // Build user prompt with context
  const userPrompt = buildUserPrompt(lectureContext, processedContext, languageName);
  
  // Models optimized for long-form generation
  const generationModels = [
    'openai/gpt-oss-120b',         // Best for long-form content
    'openai/gpt-oss-20b',          // Faster fallback
    'qwen/qwen3.8-27b'             // Alternative
  ];
  
  let lastError = null;
  
  for (const model of generationModels) {
    try {
      console.log(`[ClassNotes-AI] Trying model: ${model}...`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout
      
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.3, // Lower temperature for more structured output
          max_tokens: 8000, // Allow long notes
        }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        const msg = err.error?.message || `HTTP ${response.status}`;
        console.warn(`[ClassNotes-AI] Model "${model}" failed: ${msg}`);
        lastError = new Error(`API Error with "${model}": ${msg}`);
        continue;
      }
      
      const data = await response.json();
      const generatedText = data.choices?.[0]?.message?.content || '';
      
      if (!generatedText || generatedText.trim().length < 50) {
        console.warn(`[ClassNotes-AI] Model "${model}" returned insufficient content`);
        lastError = new Error('Generated notes are too short');
        continue;
      }
      
      console.log(`[ClassNotes-AI] ✅ Notes generated successfully with ${model}`);
      console.log(`[ClassNotes-AI] Generated ${generatedText.length} characters`);
      
      // Parse structured notes from response
      const notes = parseGeneratedNotes(generatedText, lectureContext, outputLanguage, languageName);
      
      if (!notes || !notes.title) {
        console.warn(`[ClassNotes-AI] Failed to parse structured notes`);
        lastError = new Error('Could not parse generated notes structure');
        continue;
      }
      
      return notes;
      
    } catch (err) {
      lastError = err;
      console.warn(`[ClassNotes-AI] Generation failed with model "${model}":`, err.message);
      
      if (err.name === 'AbortError') {
        throw new Error('Note generation timed out. The lecture may be too long. Please try again or contact support.');
      }
    }
  }
  
  // All models failed
  throw new Error(`Unable to generate notes. ${lastError?.message || 'Please check your API key and try again.'}`);
}

/**
 * Build context string from lecture timeline
 */
function buildContextString(lectureContext) {
  const lines = [];
  
  // Add metadata
  lines.push(`Video: ${lectureContext.videoTitle || 'Untitled'}`);
  lines.push(`Duration: ${Math.floor((lectureContext.duration || 0) / 60)} minutes`);
  lines.push(`Source: ${lectureContext.sourceUrl || 'Unknown'}`);
  lines.push('');
  lines.push('=== LECTURE CONTENT ===');
  lines.push('');
  
  // Add timeline items
  for (const item of lectureContext.timeline) {
    const timestamp = formatTimestamp(item.timestamp);
    const type = item.type.toUpperCase();
    const text = (item.text || '').trim();
    
    if (text.length > 0) {
      lines.push(`[${timestamp}] [${type}]`);
      lines.push(text);
      lines.push('');
    }
  }
  
  return lines.join('\n');
}

/**
 * Build system prompt with language instruction
 */
function buildSystemPrompt(languageName, outputLanguage) {
  return `You are an educational note-generation assistant specialized in creating structured study notes.

CRITICAL LANGUAGE INSTRUCTION:
Generate ALL educational content entirely in ${languageName} (language code: ${outputLanguage}).
The lecture source material may be in English or another language.
You MUST translate ALL explanatory content, headings, summaries, and learning objectives into ${languageName}.

CONTENT PRESERVATION RULES:
While translating to ${languageName}, you MUST preserve these elements EXACTLY as they appear:
- Programming code (Python, JavaScript, Java, C++, etc.)
- Mathematical formulas and notation (O(n log n), x = y + z, a² + b² = c², etc.)
- Variable names and function names
- API names and endpoints
- Framework and library names (React, Node.js, MongoDB, TensorFlow, etc.)
- Technical acronyms (API, REST, HTTP, TCP/IP, SQL, JSON, XML, HTML, CSS, etc.)
- URLs and web addresses
- Version numbers and numerical values
- Scientific notation and chemical formulas (H₂O, CO₂, etc.)
- Command-line instructions and file paths

BILINGUAL TECHNICAL TERMS:
For well-known technical terms, you may use natural bilingual phrasing when it aids clarity.
Example: "Machine Learning అనేది data నుండి patterns నేర్చుకునే విధానం"
This is acceptable and natural. However, never translate technical terms into incorrect literal translations.

STRUCTURED OUTPUT FORMAT:
Generate notes in this structured format:

# [Title in ${languageName}]

## Overview
[Brief overview in ${languageName}]

## Learning Objectives
- [Objective 1 in ${languageName}]
- [Objective 2 in ${languageName}]

## Sections

### [Section Heading in ${languageName}]
[Explanation in ${languageName}]

**Key Points:**
- [Point 1 in ${languageName}]
- [Point 2 in ${languageName}]

**Examples:** (if present in lecture)
- [Example in ${languageName} with preserved code/formulas]

**Technical Terms:** (if present)
- Term: Definition in ${languageName}

### [Next Section...]

## Important Points
- [Critical point 1 in ${languageName}]
- [Critical point 2 in ${languageName}]

## Summary
[Concise summary in ${languageName}]

CRITICAL RULES:
1. DO NOT invent information not present in the lecture
2. DO NOT fabricate examples, code, or formulas
3. If information is unclear or missing, acknowledge it - don't make it up
4. Maintain chronological flow from the lecture
5. Include timestamps where useful (e.g., "Introduction (0:45)")
6. Generate ALL explanatory text in ${languageName}
7. Preserve ALL technical content exactly as shown

Your goal: Create comprehensive, accurate study notes in ${languageName} that help students review and understand the lecture material.`;
}

/**
 * Build user prompt with lecture context
 */
function buildUserPrompt(lectureContext, contextString, languageName) {
  return `Generate comprehensive educational notes in ${languageName} from this lecture:

${contextString}

Remember:
- Generate ALL explanatory content in ${languageName}
- Preserve code, formulas, technical terms, and numbers exactly
- Structure the notes clearly with headings and sections
- Include key points and important concepts
- Do not invent information not in the lecture
- Keep the chronological flow of the lecture
- Include timestamps for major sections where helpful

Generate the structured notes now:`;
}

/**
 * Parse generated notes into structured object
 */
function parseGeneratedNotes(generatedText, lectureContext, outputLanguage, languageName) {
  // The generated text is in Markdown format
  // Parse it into a structured object
  
  const lines = generatedText.split('\n');
  const notes = {
    title: '',
    overview: '',
    learningObjectives: [],
    sections: [],
    importantPoints: [],
    summary: '',
    rawMarkdown: generatedText,
    outputLanguage: outputLanguage,
    languageName: languageName,
    sessionId: lectureContext.sessionId,
    videoTitle: lectureContext.videoTitle,
    sourceUrl: lectureContext.sourceUrl,
    duration: lectureContext.duration,
    generatedAt: Date.now()
  };
  
  let currentSection = null;
  let currentField = null;
  let inCodeBlock = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    // Track code blocks
    if (trimmed.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
    }
    
    // Skip empty lines outside of content
    if (!trimmed && !inCodeBlock) continue;
    
    // Title (# Title)
    if (trimmed.startsWith('# ') && !notes.title) {
      notes.title = trimmed.substring(2).trim();
      continue;
    }
    
    // Section headings (### Heading)
    if (trimmed.startsWith('### ')) {
      if (currentSection) {
        notes.sections.push(currentSection);
      }
      currentSection = {
        heading: trimmed.substring(4).trim(),
        content: [],
        keyPoints: [],
        examples: [],
        technicalTerms: []
      };
      currentField = 'content';
      continue;
    }
    
    // Subsection markers
    if (trimmed.startsWith('## ')) {
      const heading = trimmed.substring(3).trim().toLowerCase();
      
      if (heading.includes('overview')) {
        currentField = 'overview';
      } else if (heading.includes('learning objective')) {
        currentField = 'learningObjectives';
      } else if (heading.includes('important point')) {
        currentField = 'importantPoints';
      } else if (heading.includes('summary')) {
        currentField = 'summary';
      } else if (heading.includes('section')) {
        currentField = 'sections';
      }
      continue;
    }
    
    // Field-specific markers
    if (trimmed.startsWith('**Key Points:**') || trimmed.startsWith('**Key points:**')) {
      if (currentSection) currentField = 'keyPoints';
      continue;
    }
    if (trimmed.startsWith('**Examples:**')) {
      if (currentSection) currentField = 'examples';
      continue;
    }
    if (trimmed.startsWith('**Technical Terms:**')) {
      if (currentSection) currentField = 'technicalTerms';
      continue;
    }
    
    // Bullet points
    if (trimmed.startsWith('- ')) {
      const content = trimmed.substring(2).trim();
      
      if (currentField === 'learningObjectives') {
        notes.learningObjectives.push(content);
      } else if (currentField === 'importantPoints') {
        notes.importantPoints.push(content);
      } else if (currentSection) {
        if (currentField === 'keyPoints') {
          currentSection.keyPoints.push(content);
        } else if (currentField === 'examples') {
          currentSection.examples.push(content);
        } else if (currentField === 'technicalTerms') {
          currentSection.technicalTerms.push(content);
        } else {
          currentSection.content.push(line);
        }
      }
      continue;
    }
    
    // Regular content
    if (currentField === 'overview' && trimmed) {
      notes.overview += (notes.overview ? '\n' : '') + trimmed;
    } else if (currentField === 'summary' && trimmed) {
      notes.summary += (notes.summary ? '\n' : '') + trimmed;
    } else if (currentSection && currentField === 'content') {
      currentSection.content.push(line);
    }
  }
  
  // Add last section
  if (currentSection) {
    notes.sections.push(currentSection);
  }
  
  // If no title was parsed, generate one
  if (!notes.title && lectureContext.videoTitle) {
    notes.title = lectureContext.videoTitle;
  } else if (!notes.title) {
    notes.title = 'Class Notes';
  }
  
  return notes;
}

/**
 * Format timestamp for display
 */
function formatTimestamp(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Full explanation for double-clicked / selected text with model fallbacks.
 */
async function handleExplain(selectedText, boardContext) {
  const apiKey = await getApiKey();

  // Current working models for explanation (updated September 2026)
  const explanationModels = [
    'openai/gpt-oss-120b',         // Most capable for detailed explanations
    'openai/gpt-oss-20b',          // Faster alternative
    'qwen/qwen3.8-27b',            // Additional fallback
  ];

  const systemPrompt =
    'You are an expert educational AI assistant — like Google + Wikipedia combined for students. ' +
    'When given a term or concept, provide a COMPLETE, rich explanation structured like this:\n\n' +
    '## [Term / Concept Name]\n\n' +
    '**What it is:** A clear, plain-English definition (2-3 sentences).\n\n' +
    '**How it works:** Step-by-step breakdown or key mechanism.\n\n' +
    '**Real-world example:** A concrete, relatable analogy or use case.\n\n' +
    '**Key points to remember:**\n' +
    '- Bullet 1\n- Bullet 2\n- Bullet 3\n\n' +
    '**Related concepts:** List 3-5 related terms the student should also know.\n\n' +
    'Use Markdown formatting throughout. Be thorough but student-friendly. ' +
    'If board context is provided, connect the explanation to what is on the board.';

  const userPrompt = `Explain this concept in full detail: "${selectedText.substring(0, 2000)}"` +
    (boardContext ? `\n\nContext from the class board:\n"""\n${boardContext.substring(0, 1000)}\n"""` : '');

  let lastError = null;

  for (const model of explanationModels) {
    try {
      console.log(`ClassRoom Helper: Trying explanation model "${model}"…`);

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.6,
          max_tokens: 2048, // Increased for longer explanations
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        const msg = err.error?.message || `HTTP ${response.status}`;
        
        console.warn(`ClassRoom Helper: Explanation model "${model}" failed: ${msg}`);
        
        if (response.status === 404 || 
            msg.toLowerCase().includes('model') || 
            msg.toLowerCase().includes('not found')) {
          lastError = new Error(`Model "${model}" not available: ${msg}`);
          continue;
        }
        
        lastError = new Error(`API Error with "${model}": ${msg}`);
        continue;
      }

      const data = await response.json();
      const explanation = data.choices?.[0]?.message?.content || 'No explanation generated.';
      
      console.log(`ClassRoom Helper: Explanation succeeded with model "${model}".`);
      return explanation;
      
    } catch (err) {
      lastError = err;
      console.warn(`ClassRoom Helper: Explanation failed with model "${model}":`, err.message);
      
      if (err.message.includes('fetch') || err.message.includes('network')) {
        throw err;
      }
    }
  }

  throw lastError || new Error('All explanation models failed.');
}

/**
 * Lightweight API key ping — used by Options page via message passing.
 */
async function testGroqKey(apiKey) {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'openai/gpt-oss-20b',  // Updated to current working model
      messages: [{ role: 'user', content: 'Say OK.' }],
      max_tokens: 5,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    return { success: false, error: err.error?.message || `HTTP ${response.status}` };
  }

  const data = await response.json();
  const reply = data.choices?.[0]?.message?.content?.trim() || '…';
  return { success: true, reply };
}

/**
 * Enhanced DoubtTree data transfer with deep linking and video context extraction
 */
async function handleDoubtTreeTransfer(data, tab) {
  const transferId = generateTransferId();
  const timestamp = Date.now();
  
  try {
    // Enhanced tab context extraction
    const tabContext = await extractTabContext(tab);
    
    // Prepare comprehensive transfer package
    const transferPackage = {
      // Core DoubtTree data
      ...data,
      
      // Enhanced metadata
      transferId,
      timestamp,
      version: '1.0.0',
      
      // Rich tab context
      source: {
        ...tabContext,
        captureMethod: detectCaptureMethod(tab.url),
        learningPlatform: detectLearningPlatform(tab.url)
      },
      
      // Extension state
      extensionVersion: chrome.runtime.getManifest().version,
      
      // Data validation
      validation: validateTransferData(data)
    };
    
    // Store transfer data with expiration
    await storeTransferData(transferId, transferPackage);
    
    // Generate deep link
    const deepLink = generateDeepLink(transferPackage);
    
    console.log('ClassRoom Helper: DoubtTree transfer prepared', {
      transferId,
      parentTopic: data.parentTopic,
      childTopic: data.childTopic,
      platform: transferPackage.source.learningPlatform
    });
    
    return { transferId, deepLink, transferPackage };
    
  } catch (error) {
    console.error('ClassRoom Helper: Transfer preparation failed:', error);
    throw new Error(`Transfer preparation failed: ${error.message}`);
  }
}

/**
 * Extract rich context from the current tab
 */
async function extractTabContext(tab) {
  const context = {
    url: tab.url,
    title: tab.title,
    timestamp: new Date().toISOString(),
    domain: new URL(tab.url).hostname
  };
  
  // Extract video-specific context if applicable
  if (isVideoLearningPlatform(tab.url)) {
    context.videoContext = await extractVideoContext(tab);
  }
  
  // Extract course context if applicable  
  if (isCoursePlatform(tab.url)) {
    context.courseContext = await extractCourseContext(tab);
  }
  
  return context;
}

/**
 * Extract video timestamp and metadata from learning platforms
 */
async function extractVideoContext(tab) {
  try {
    // Inject content script to extract video context
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const video = document.querySelector('video');
        const context = {
          hasVideo: !!video,
          currentTime: video?.currentTime || 0,
          duration: video?.duration || 0,
          videoTitle: document.title
        };
        
        // Platform-specific extraction
        if (window.location.hostname.includes('youtube.com')) {
          context.videoId = new URLSearchParams(window.location.search).get('v');
          context.platform = 'YouTube';
          context.channelName = document.querySelector('#upload-info #channel-name')?.textContent?.trim();
        } else if (window.location.hostname.includes('udemy.com')) {
          context.platform = 'Udemy';
          context.courseName = document.querySelector('h1')?.textContent?.trim();
          context.sectionName = document.querySelector('[data-purpose="curriculum-section-title"]')?.textContent?.trim();
        } else if (window.location.hostname.includes('coursera.org')) {
          context.platform = 'Coursera';
          context.courseName = document.querySelector('h1')?.textContent?.trim();
        }
        
        return context;
      }
    });
    
    return results[0]?.result || {};
  } catch (error) {
    console.warn('Video context extraction failed:', error);
    return {};
  }
}

/**
 * Extract course-specific context
 */
async function extractCourseContext(tab) {
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const context = {};
        
        // Extract course metadata based on platform
        const hostname = window.location.hostname;
        
        if (hostname.includes('udemy.com')) {
          context.courseName = document.querySelector('h1')?.textContent?.trim();
          context.instructor = document.querySelector('[data-purpose="instructor-name"]')?.textContent?.trim();
          context.lectureTitle = document.querySelector('[data-purpose="lecture-title"]')?.textContent?.trim();
        } else if (hostname.includes('coursera.org')) {
          context.courseName = document.querySelector('h1')?.textContent?.trim();
          context.weekNumber = document.querySelector('[data-testid="week-number"]')?.textContent?.trim();
        } else if (hostname.includes('edx.org')) {
          context.courseName = document.querySelector('.course-title')?.textContent?.trim();
          context.unitTitle = document.querySelector('.unit-title')?.textContent?.trim();
        }
        
        return context;
      }
    });
    
    return results[0]?.result || {};
  } catch (error) {
    console.warn('Course context extraction failed:', error);
    return {};
  }
}

/**
 * Generate unique transfer ID
 */
function generateTransferId() {
  return `dt_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Validate transfer data completeness
 */
function validateTransferData(data) {
  const validation = {
    isValid: true,
    errors: [],
    warnings: []
  };
  
  // Required fields
  if (!data.childTopic || data.childTopic.trim().length < 2) {
    validation.errors.push('Child topic is required and must be at least 2 characters');
    validation.isValid = false;
  }
  
  if (!data.selectedText || data.selectedText.trim().length < 5) {
    validation.errors.push('Selected text is required and must be meaningful');
    validation.isValid = false;
  }
  
  // Warnings for missing optional data
  if (!data.boardContent || data.boardContent.trim().length < 10) {
    validation.warnings.push('No board content available for context');
  }
  
  if (!data.chatHistory || data.chatHistory.length === 0) {
    validation.warnings.push('No chat history available for context');
  }
  
  return validation;
}

/**
 * Store transfer data with expiration and make it accessible to web app
 */
async function storeTransferData(transferId, transferPackage) {
  const storageData = {
    [`doubttree_transfer_${transferId}`]: {
      ...transferPackage,
      expiresAt: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
    }
  };
  
  await chrome.storage.local.set(storageData);
  
  // Also store in a transfer registry for cleanup
  const registry = await chrome.storage.local.get(['doubttree_transfer_registry']) || { doubttree_transfer_registry: [] };
  registry.doubttree_transfer_registry.push({
    transferId,
    timestamp: Date.now(),
    expiresAt: storageData[`doubttree_transfer_${transferId}`].expiresAt
  });
  
  // Clean up old transfers (keep only last 10)
  registry.doubttree_transfer_registry = registry.doubttree_transfer_registry
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 10);
  
  await chrome.storage.local.set({ doubttree_transfer_registry: registry.doubttree_transfer_registry });
  
  // IMPORTANT: Also store as a simplified access key for web app
  await chrome.storage.local.set({
    [`dt_${transferId}`]: {
      id: transferId,
      parentTopic: transferPackage.parentTopic,
      childTopic: transferPackage.childTopic,
      selectedText: transferPackage.selectedText,
      boardContent: transferPackage.boardContent,
      chatHistory: transferPackage.chatHistory,
      source: transferPackage.source,
      timestamp: transferPackage.timestamp,
      url: transferPackage.source?.url
    }
  });
  
  console.log('ClassRoom Helper: Transfer data stored with key:', transferId);
}

/**
 * Generate deep link URL for DoubtTree web app
 */
function generateDeepLink(transferPackage) {
  // Use local development server for DoubtTree web app
  const baseUrl = 'http://localhost:3000';
  // For production deployment: const baseUrl = 'https://doubttree.ai';
  
  const params = new URLSearchParams({
    parent: transferPackage.parentTopic || 'General Learning',
    child: transferPackage.childTopic,
    transferId: transferPackage.transferId,
    source: 'extension',
    timestamp: transferPackage.timestamp.toString(),
    platform: transferPackage.source?.learningPlatform || 'unknown'
  });
  
  // Use /topic route with query parameters (matching your web app's expected format)
  return `${baseUrl}/topic?${params.toString()}`;
}

/**
 * Platform detection utilities
 */
function isVideoLearningPlatform(url) {
  const videoPatterns = [
    'youtube.com/watch',
    'udemy.com/course',
    'coursera.org/learn',
    'edx.org/course',
    'khan academy.org/video',
    'pluralsight.com/courses',
    'linkedin.com/learning'
  ];
  
  return videoPatterns.some(pattern => url.includes(pattern));
}

function isCoursePlatform(url) {
  const coursePatterns = [
    'udemy.com',
    'coursera.org',
    'edx.org',
    'khanacademy.org',
    'pluralsight.com',
    'skillshare.com',
    'masterclass.com',
    'linkedin.com/learning'
  ];
  
  return coursePatterns.some(pattern => url.includes(pattern));
}

function detectLearningPlatform(url) {
  const hostname = new URL(url).hostname.toLowerCase();
  
  if (hostname.includes('youtube.com')) return 'YouTube';
  if (hostname.includes('udemy.com')) return 'Udemy';
  if (hostname.includes('coursera.org')) return 'Coursera';
  if (hostname.includes('edx.org')) return 'edX';
  if (hostname.includes('khanacademy.org')) return 'Khan Academy';
  if (hostname.includes('pluralsight.com')) return 'Pluralsight';
  if (hostname.includes('skillshare.com')) return 'Skillshare';
  if (hostname.includes('linkedin.com/learning')) return 'LinkedIn Learning';
  if (hostname.includes('masterclass.com')) return 'MasterClass';
  
  return 'Generic';
}

function detectCaptureMethod(url) {
  if (isVideoLearningPlatform(url)) return 'video_with_timestamp';
  if (isCoursePlatform(url)) return 'course_content';
  return 'web_page';
}

/**
 * Cleanup expired transfer data on extension startup
 */
chrome.runtime.onStartup.addListener(cleanupExpiredTransfers);
chrome.runtime.onInstalled.addListener(cleanupExpiredTransfers);

async function cleanupExpiredTransfers() {
  try {
    const registry = await chrome.storage.local.get(['doubttree_transfer_registry']);
    const transfers = registry.doubttree_transfer_registry || [];
    const now = Date.now();
    const keysToRemove = [];
    
    // Find expired transfers
    const activeTransfers = transfers.filter(transfer => {
      if (transfer.expiresAt < now) {
        keysToRemove.push(`doubttree_transfer_${transfer.transferId}`);
        return false;
      }
      return true;
    });
    
    // Remove expired data
    if (keysToRemove.length > 0) {
      await chrome.storage.local.remove(keysToRemove);
      await chrome.storage.local.set({ doubttree_transfer_registry: activeTransfers });
      console.log(`ClassRoom Helper: Cleaned up ${keysToRemove.length} expired transfers`);
    }
  } catch (error) {
    console.warn('ClassRoom Helper: Transfer cleanup failed:', error);
  }
}
