/**
 * ONE-WAY Sync Client for DoubtTree Web App
 * 
 * Polls the sync API for new topics from the Chrome Extension
 * and passes them to the app store.
 * 
 * IMPORTANT: This is ONE-WAY ONLY
 * - Extension → Web App (receive only)
 * - Never sends data back to extension
 * - Extension deletions don't affect web app
 */

import type { Topic } from '@/types';

export class OneWaySyncClient {
  private pollInterval: number = 10000; // Poll every 10 seconds
  private isPolling: boolean = false;
  private pollTimer: NodeJS.Timeout | null = null;
  private listeners: Set<(topic: Topic) => void> = new Set();
  private topicHandler: ((topic: Topic) => void) | null = null;

  /**
   * Set a handler function to process received topics
   * This should be called from React component to integrate with app store
   */
  setTopicHandler(handler: (topic: Topic) => void) {
    this.topicHandler = handler;
    console.log('✅ [ONE-WAY SYNC] Topic handler registered');
  }

  /**
   * Start polling for new synced topics
   */
  startPolling(intervalMs: number = 10000) {
    if (this.isPolling) {
      console.log('⚠️ [ONE-WAY SYNC] Already polling');
      return;
    }

    this.pollInterval = intervalMs;
    this.isPolling = true;

    console.log(`🔄 [ONE-WAY SYNC] Started polling every ${intervalMs}ms`);

    // Initial fetch
    this.fetchAndSave();

    // Start interval
    this.pollTimer = setInterval(() => {
      this.fetchAndSave();
    }, this.pollInterval);
  }

  /**
   * Stop polling
   */
  stopPolling() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    this.isPolling = false;
    console.log('🛑 [ONE-WAY SYNC] Stopped polling');
  }

  /**
   * Fetch pending topics from API and pass to handler
   */
  private async fetchAndSave() {
    try {
      const response = await fetch('/api/sync/receive');
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const result = await response.json();

      if (result.success && result.data && result.data.length > 0) {
        console.log(`📥 [ONE-WAY SYNC] Received ${result.count} topics from extension`);

        for (const topic of result.data) {
          await this.saveTopic(topic);
        }
      }

    } catch (error) {
      console.error('❌ [ONE-WAY SYNC] Fetch error:', error);
    }
  }

  /**
   * Process a received topic
   */
  private async saveTopic(topic: Topic) {
    try {
      console.log('💾 [ONE-WAY SYNC] Processing topic:', {
        id: topic.id,
        name: topic.name,
        notesCount: topic.notes?.length || 0
      });

      // Call the topic handler (which adds to Zustand store)
      if (this.topicHandler) {
        this.topicHandler(topic);
        console.log('✅ [ONE-WAY SYNC] Topic passed to handler');
      } else {
        console.warn('⚠️ [ONE-WAY SYNC] No topic handler registered!');
      }

      // Notify listeners
      this.notifyListeners(topic);

    } catch (error) {
      console.error('❌ [ONE-WAY SYNC] Failed to process topic:', error);
      console.error('Topic data:', topic);
    }
  }

  /**
   * Manual trigger to fetch and save now
   */
  async syncNow() {
    console.log('🔄 [ONE-WAY SYNC] Manual sync triggered');
    await this.fetchAndSave();
  }

  /**
   * Add listener for new topics
   */
  onTopicReceived(callback: (topic: Topic) => void) {
    this.listeners.add(callback);
  }

  /**
   * Remove listener
   */
  offTopicReceived(callback: (topic: Topic) => void) {
    this.listeners.delete(callback);
  }

  /**
   * Notify all listeners
   */
  private notifyListeners(topic: Topic) {
    this.listeners.forEach(listener => {
      try {
        listener(topic);
      } catch (error) {
        console.error('❌ [ONE-WAY SYNC] Listener error:', error);
      }
    });
  }

  /**
   * Get sync status
   */
  getStatus() {
    return {
      isPolling: this.isPolling,
      pollInterval: this.pollInterval,
      listenerCount: this.listeners.size
    };
  }
}

// Export singleton instance
export const oneWaySyncClient = new OneWaySyncClient();

// Auto-start polling when in browser
if (typeof window !== 'undefined') {
  // Wait for page load
  window.addEventListener('load', () => {
    console.log('🚀 [ONE-WAY SYNC] Initializing client');
    oneWaySyncClient.startPolling(10000); // Poll every 10 seconds
  });

  // Stop polling before page unload
  window.addEventListener('beforeunload', () => {
    oneWaySyncClient.stopPolling();
  });
}
