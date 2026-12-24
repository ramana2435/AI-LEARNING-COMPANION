/**
 * Extension Sync Manager - Synchronization between Extension and DoubtTree Web App
 * 
 * Purpose: 
 * - Sync captured topics from extension to backend
 * - Handle online/offline scenarios
 * - Retry failed syncs
 * - Prevent duplicate topics
 * - Update vs Create logic
 * 
 * Dependencies: extension-storage.js
 */

class ExtensionSyncManager {
  constructor() {
    this.backendUrl = 'http://localhost:3000'; // DoubtTree web app URL
    this.syncInterval = 60000; // 1 minute
    this.isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    this.isSyncing = false;
    this.syncTimer = null;
    this.listeners = new Map(); // Event listeners for sync status updates
  }

  /**
   * Initialize sync manager
   */
  async initialize() {
    console.log('🔄 Initializing Sync Manager...');

    // Wait for storage to be ready
    if (!extensionStorage.initialized) {
      await extensionStorage.initialize();
    }

    // Setup online/offline listeners
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        console.log('🌐 Network online - resuming sync');
        this.isOnline = true;
        this.syncPendingTopics();
      });

      window.addEventListener('offline', () => {
        console.log('📴 Network offline - pausing sync');
        this.isOnline = false;
      });
    }

    // Start periodic sync
    this.startPeriodicSync();

    // Sync any pending items immediately if online
    if (this.isOnline) {
      setTimeout(() => this.syncPendingTopics(), 2000);
    }

    console.log('✅ Sync Manager initialized');
  }

  /**
   * Start periodic sync process
   */
  startPeriodicSync() {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
    }

    this.syncTimer = setInterval(() => {
      if (this.isOnline && !this.isSyncing) {
        this.syncPendingTopics();
      }
    }, this.syncInterval);

    console.log(`⏰ Periodic sync started (every ${this.syncInterval / 1000}s)`);
  }

  /**
   * Stop periodic sync
   */
  stopPeriodicSync() {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
      console.log('⏸️ Periodic sync stopped');
    }
  }

  /**
   * Sync all pending topics
   */
  async syncPendingTopics() {
    if (!this.isOnline) {
      console.log('📴 Offline - skipping sync');
      return { success: false, reason: 'offline' };
    }

    if (this.isSyncing) {
      console.log('⏳ Sync already in progress - skipping');
      return { success: false, reason: 'already_syncing' };
    }

    this.isSyncing = true;

    try {
      // Get pending and failed topics
      const pending = await extensionStorage.getPendingTopics();
      const failed = await extensionStorage.getFailedTopics();
      const toSync = [...pending, ...failed];

      if (toSync.length === 0) {
        console.log('✅ No topics to sync');
        this.isSyncing = false;
        return { success: true, synced: 0 };
      }

      console.log(`🔄 Syncing ${toSync.length} topics...`);

      let successCount = 0;
      let failCount = 0;

      for (const topic of toSync) {
        const result = await this.syncTopic(topic);
        if (result.success) {
          successCount++;
        } else {
          failCount++;
        }

        // Small delay between requests to avoid overwhelming the server
        await this.delay(100);
      }

      console.log(`✅ Sync complete: ${successCount} success, ${failCount} failed`);

      this.isSyncing = false;
      return { 
        success: true, 
        synced: successCount, 
        failed: failCount 
      };

    } catch (error) {
      console.error('❌ Sync process error:', error);
      this.isSyncing = false;
      return { success: false, error: error.message };
    }
  }

  /**
   * Sync a single topic
   */
  async syncTopic(topic) {
    const localId = topic.localId;

    try {
      // Update status to syncing
      await extensionStorage.updateSyncStatus(localId, 'syncing');
      this.notifyListeners('syncing', topic);

      // Prepare payload
      const payload = {
        localId: topic.localId,
        topic: topic.topic,
        doubt: topic.doubt,
        capturedText: topic.capturedText,
        aiExplanation: topic.aiExplanation,
        notes: topic.notes,
        importantPoints: topic.importantPoints,
        revision: topic.revision,
        quiz: topic.quiz,
        source: topic.source,
        createdAt: topic.createdAt,
        updatedAt: topic.updatedAt
      };

      // Determine endpoint - use ONE-WAY sync endpoint
      const endpoint = '/api/sync/receive'; // ONE-WAY: Extension → Web App only
      const method = 'POST';

      console.log(`📤 ${method} ${endpoint} (localId: ${localId}) [ONE-WAY SYNC]`);

      // Make API request
      const response = await fetch(`${this.backendUrl}${endpoint}`, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          // TODO: Add authentication header when available
          // 'Authorization': `Bearer ${apiToken}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();

      if (result.success) {
        // Update local storage with backend ID
        await extensionStorage.updateSyncStatus(
          localId,
          'synced',
          result.data.id || result.data._id || result.data.backendId
        );

        console.log(`✅ Synced topic ${localId} → backend ${result.data.id}`);
        this.notifyListeners('synced', topic);

        return { success: true, backendId: result.data.id };
      } else {
        throw new Error(result.error || 'Sync failed');
      }

    } catch (error) {
      console.error(`❌ Failed to sync topic ${localId}:`, error);

      // Update status to failed
      await extensionStorage.updateSyncStatus(
        localId,
        'failed',
        null,
        error.message
      );

      this.notifyListeners('failed', { ...topic, syncError: error.message });

      return { success: false, error: error.message };
    }
  }

  /**
   * Manually trigger sync for a specific topic
   */
  async syncSpecificTopic(localId) {
    const topic = await extensionStorage.getTopic(localId);

    if (!topic) {
      console.error(`❌ Topic not found: ${localId}`);
      return { success: false, error: 'Topic not found' };
    }

    if (!this.isOnline) {
      console.log('📴 Offline - marking as pending');
      await extensionStorage.updateSyncStatus(localId, 'pending');
      return { success: false, reason: 'offline' };
    }

    return await this.syncTopic(topic);
  }

  /**
   * Create and sync a new topic immediately
   */
  async createAndSyncTopic(topicData) {
    try {
      // Save to local storage first
      const topic = await extensionStorage.saveTopic({
        ...topicData,
        syncStatus: 'pending'
      });

      console.log(`💾 Topic saved locally: ${topic.localId}`);

      // Attempt to sync if online
      if (this.isOnline) {
        const syncResult = await this.syncTopic(topic);
        return { 
          success: true, 
          localId: topic.localId,
          synced: syncResult.success,
          backendId: syncResult.backendId
        };
      } else {
        console.log('📴 Offline - will sync when online');
        return { 
          success: true, 
          localId: topic.localId,
          synced: false,
          reason: 'offline'
        };
      }

    } catch (error) {
      console.error('❌ Failed to create topic:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update existing topic and sync
   */
  async updateAndSyncTopic(localId, updates) {
    try {
      const topic = await extensionStorage.getTopic(localId);

      if (!topic) {
        throw new Error('Topic not found');
      }

      // Update local storage
      const updatedTopic = await extensionStorage.saveTopic({
        ...topic,
        ...updates,
        updatedAt: Date.now(),
        syncStatus: 'pending' // Mark for resync
      });

      console.log(`💾 Topic updated locally: ${localId}`);

      // Attempt to sync if online
      if (this.isOnline) {
        const syncResult = await this.syncTopic(updatedTopic);
        return { 
          success: true, 
          localId: updatedTopic.localId,
          synced: syncResult.success
        };
      } else {
        return { 
          success: true, 
          localId: updatedTopic.localId,
          synced: false,
          reason: 'offline'
        };
      }

    } catch (error) {
      console.error('❌ Failed to update topic:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get sync statistics
   */
  async getSyncStats() {
    const stats = await extensionStorage.getStats();
    
    return {
      ...stats,
      isOnline: this.isOnline,
      isSyncing: this.isSyncing,
      backendUrl: this.backendUrl
    };
  }

  /**
   * Test backend connectivity
   */
  async testConnection() {
    try {
      console.log(`🔍 Testing connection to ${this.backendUrl}...`);

      const response = await fetch(`${this.backendUrl}/api/sync/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        console.log('✅ Backend connection successful');
        return { success: true, status: response.status };
      } else {
        console.warn(`⚠️ Backend responded with ${response.status}`);
        return { success: false, status: response.status };
      }

    } catch (error) {
      console.error('❌ Backend connection failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Retry all failed topics
   */
  async retryFailedTopics() {
    console.log('🔄 Retrying failed topics...');

    const failed = await extensionStorage.getFailedTopics();

    if (failed.length === 0) {
      console.log('✅ No failed topics to retry');
      return { success: true, retried: 0 };
    }

    // Reset sync status to pending for retry
    for (const topic of failed) {
      await extensionStorage.updateSyncStatus(topic.localId, 'pending');
    }

    // Trigger sync
    return await this.syncPendingTopics();
  }

  /**
   * Configure backend URL
   */
  setBackendUrl(url) {
    this.backendUrl = url.replace(/\/$/, ''); // Remove trailing slash
    console.log(`🔧 Backend URL set to: ${this.backendUrl}`);
  }

  /**
   * Configure sync interval
   */
  setSyncInterval(milliseconds) {
    this.syncInterval = milliseconds;
    console.log(`⏰ Sync interval set to: ${milliseconds / 1000}s`);
    this.startPeriodicSync(); // Restart with new interval
  }

  /**
   * Add event listener for sync status changes
   */
  addEventListener(eventType, callback) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }
    this.listeners.get(eventType).push(callback);
  }

  /**
   * Remove event listener
   */
  removeEventListener(eventType, callback) {
    if (this.listeners.has(eventType)) {
      const callbacks = this.listeners.get(eventType);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  /**
   * Notify all listeners of status change
   */
  notifyListeners(status, topic) {
    if (this.listeners.has(status)) {
      const callbacks = this.listeners.get(status);
      callbacks.forEach(callback => {
        try {
          callback(topic);
        } catch (error) {
          console.error('❌ Listener error:', error);
        }
      });
    }
  }

  /**
   * Utility: delay
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Export all topics for debugging
   */
  async exportAllTopics() {
    const topics = await extensionStorage.getAllTopics();
    const stats = await this.getSyncStats();

    return {
      exportDate: new Date().toISOString(),
      stats: stats,
      topics: topics
    };
  }

  /**
   * Clear all sync data (for testing)
   */
  async clearAllData() {
    console.log('🧹 Clearing all sync data...');
    await extensionStorage.clearAll();
    console.log('✅ All data cleared');
  }
}

// Export singleton instance
const syncManager = new ExtensionSyncManager();

// Auto-initialize
if (typeof window !== 'undefined') {
  (async () => {
    try {
      await syncManager.initialize();
    } catch (error) {
      console.error('❌ Failed to initialize sync manager:', error);
    }
  })();
}

// Make available globally for debugging
if (typeof window !== 'undefined') {
  window.syncManager = syncManager;
  window.extensionStorage = extensionStorage;
}
