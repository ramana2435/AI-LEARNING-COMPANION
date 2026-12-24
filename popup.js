/**
 * ClassRoom Helper - Popup Controller
 * Handles extension popup UI: status check, opening sidebar, navigation
 */

document.addEventListener('DOMContentLoaded', () => {
  const apiStatus = document.getElementById('api-status');
  const apiStatusText = document.getElementById('api-status-text');
  const apiWarning = document.getElementById('api-warning');
  const infoCard = document.getElementById('info-card');
  const openSidebarBtn = document.getElementById('open-sidebar-btn');
  const settingsBtn = document.getElementById('settings-btn');
  const lastCaptureTime = document.getElementById('last-capture-time');

  // Check API key status on load
  chrome.storage.local.get(['groqApiKey', 'lastCaptureTimestamp', 'boardContent'], (result) => {
    const hasKey = result.groqApiKey && result.groqApiKey.trim() !== '';

    if (hasKey) {
      apiStatus.className = 'api-status connected';
      apiStatusText.textContent = 'Ready';
      apiWarning.style.display = 'none';
      infoCard.style.display = 'block';

      // Show last capture time
      if (result.lastCaptureTimestamp) {
        const date = new Date(result.lastCaptureTimestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);

        if (diffMins < 1) {
          lastCaptureTime.textContent = 'Just now';
        } else if (diffMins < 60) {
          lastCaptureTime.textContent = `${diffMins}m ago`;
        } else if (diffHours < 24) {
          lastCaptureTime.textContent = `${diffHours}h ago`;
        } else {
          lastCaptureTime.textContent = date.toLocaleDateString();
        }
      } else {
        lastCaptureTime.textContent = 'None yet';
      }
    } else {
      apiStatus.className = 'api-status disconnected';
      apiStatusText.textContent = 'No Key';
      apiWarning.style.display = 'flex';
      infoCard.style.display = 'none';
    }
  });

  // Open/toggle sidebar on current active tab
  openSidebarBtn.addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs.length === 0) return;
      const tab = tabs[0];

      // Send message to content script to open sidebar
      chrome.tabs.sendMessage(tab.id, { action: 'openSidebarFromPopup' }, (response) => {
        if (chrome.runtime.lastError) {
          // Content script may not be injected yet (e.g., on chrome:// pages)
          console.warn('Could not send message to content script:', chrome.runtime.lastError.message);
        }
        window.close(); // Close popup
      });
    });
  });

  // Open settings/options page
  settingsBtn.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
    window.close();
  });
});
