/**
 * ClassRoom Helper — Options / Settings Controller v1.2.0
 *
 * FIX vs v1.1.0:
 *   The "Test" button no longer calls the Groq API directly from the
 *   options page. Extension options pages run in a regular browser
 *   context (not a service worker), so the fetch would hit CORS
 *   pre-flight restrictions on some platforms and would expose the
 *   API key in DevTools network logs.
 *
 *   Instead we pass a 'testApiKey' message to background.js, which
 *   runs as a service worker and is exempt from CORS restrictions.
 *   background.js already implements handleTestGroqKey() for this.
 */

document.addEventListener('DOMContentLoaded', () => {
  // ── DOM refs ────────────────────────────────────────────────────────────────
  const apiKeyInput       = document.getElementById('api-key-input');
  const ocrApiKeyInput    = document.getElementById('ocr-api-key-input');
  const toggleVisBtn      = document.getElementById('toggle-visibility');
  const toggleOcrVisBtn   = document.getElementById('toggle-ocr-visibility');
  const saveBtn           = document.getElementById('save-settings-btn');
  const testBtn           = document.getElementById('test-api-btn');
  const statusMsg         = document.getElementById('status-message');
  const chatModelSelect   = document.getElementById('chat-model-select');

  // ── Load saved values ───────────────────────────────────────────────────────
  chrome.storage.local.get(['groqApiKey', 'ocrApiKey', 'chatModel'], (result) => {
    if (result.groqApiKey)  apiKeyInput.value     = result.groqApiKey;
    if (result.ocrApiKey)   ocrApiKeyInput.value  = result.ocrApiKey;
    if (result.chatModel)   chatModelSelect.value = result.chatModel;
  });

  // ── Toggle password visibility ──────────────────────────────────────────────
  toggleVisBtn.addEventListener('click', () => {
    const isHidden = apiKeyInput.type === 'password';
    apiKeyInput.type        = isHidden ? 'text'    : 'password';
    toggleVisBtn.textContent = isHidden ? 'HIDE'   : 'SHOW';
  });

  // Toggle OCR API key visibility
  toggleOcrVisBtn.addEventListener('click', () => {
    const isHidden = ocrApiKeyInput.type === 'password';
    ocrApiKeyInput.type        = isHidden ? 'text'    : 'password';
    toggleOcrVisBtn.textContent = isHidden ? 'HIDE'   : 'SHOW';
  });

  // ── Save settings ───────────────────────────────────────────────────────────
  saveBtn.addEventListener('click', () => {
    const apiKey    = apiKeyInput.value.trim();
    const ocrApiKey = ocrApiKeyInput.value.trim();
    const model     = chatModelSelect.value;

    clearStatus();

    if (!apiKey) {
      showStatus('Please enter your Groq API Key. Get one free at console.groq.com.', 'error');
      return;
    }

    if (!apiKey.startsWith('gsk_')) {
      // Show warning but still save — some users may have non-standard keys
      chrome.storage.local.set({ groqApiKey: apiKey, ocrApiKey, chatModel: model }, () => {
        if (chrome.runtime.lastError) {
          showStatus(`Save error: ${chrome.runtime.lastError.message}`, 'error');
        } else {
          showStatus(
            '⚠️ Saved, but your Groq key does not start with "gsk_". ' +
            'Please verify it is correct using the Test button.',
            'warning'
          );
        }
      });
      return;
    }

    chrome.storage.local.set({ groqApiKey: apiKey, ocrApiKey, chatModel: model }, () => {
      if (chrome.runtime.lastError) {
        showStatus(`Save error: ${chrome.runtime.lastError.message}`, 'error');
      } else {
        const ocrMsg = ocrApiKey ? ' OCR.space API key saved!' : ' (No OCR.space key - using free tier)';
        showStatus('✅ Configuration saved!' + ocrMsg, 'success');
      }
    });
  });

  // ── Test API key via background service worker ──────────────────────────────
  // FIX: We send the key to background.js so it makes the Groq fetch from a
  //      service-worker context (no CORS issues, key not visible in page network tab).
  testBtn.addEventListener('click', () => {
    const apiKey = apiKeyInput.value.trim();

    if (!apiKey) {
      showStatus('Enter an API key first, then click Test.', 'error');
      return;
    }

    setTestBtnState(true);
    clearStatus();

    chrome.runtime.sendMessage({ action: 'testApiKey', apiKey }, (response) => {
      setTestBtnState(false);

      // Handle extension messaging errors (e.g., background not awake yet)
      if (chrome.runtime.lastError) {
        showStatus(
          `Extension error: ${chrome.runtime.lastError.message}. ` +
          'Try reloading the extension from chrome://extensions.',
          'error'
        );
        return;
      }

      if (response && response.success) {
        showStatus(`✅ API key works! Groq replied: "${response.reply}"`, 'success');
      } else {
        const errMsg = response?.error || 'Unknown error.';
        showStatus(`❌ API Error: ${errMsg}`, 'error');
      }
    });
  });

  // ── Helpers ─────────────────────────────────────────────────────────────────
  function setTestBtnState(loading) {
    testBtn.disabled    = loading;
    testBtn.textContent = loading ? '⏳ Testing…' : '🔬 Test';
  }

  function showStatus(message, type /* 'success' | 'error' | 'warning' */) {
    statusMsg.textContent  = message;
    statusMsg.className    = `status-msg ${type}`;
    statusMsg.style.display = 'block';
    if (type === 'success') {
      setTimeout(clearStatus, 5000);
    }
  }

  function clearStatus() {
    statusMsg.className    = 'status-msg';
    statusMsg.style.display = 'none';
    statusMsg.textContent  = '';
  }
});
