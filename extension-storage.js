/**
 * Extension Storage Manager - IndexedDB wrapper for Chrome Extension
 * 
 * Purpose: Store captured topics/doubts locally with sync status tracking
 * Works alongside chrome.storage.local (non-breaking addition)
 * 
 * Data Structure:
 * {
 *   localId: string (UUID),
 *   backendId: string | null,
 *   syncStatus: 'pending' | 'syncing' | 'synced' | 'failed',
 *   topic: string,
 *   doubt: string,
 *   capturedText: string,
 *   aiExplanation: string,
 *   notes: string,
 *   importantPoints: string[],
 *   revision: string,
 *   quiz: object,
 *   source: { url, title, domain, timestamp },
 *   createdAt: number,
 *   updatedAt: number,
 *   lastSyncedAt: number | null,
 *   syncError: string | null,
 *   syncAttempts: number
 * }
 */

class ExtensionStorageManager {
  constructor() {
    this.dbName = 'ClassRoomHelperDB';
    this.version = 1;
    this.db = null;
    this.initialized = false;
  }

  /**
   * Initialize IndexedDB
   */
  async initialize() {
    if (this.initialized) return;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => {
        console.error('❌ Failed to open IndexedDB:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        this.initialized = true;
        console.log('✅ Extension IndexedDB initialized');
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        this.createObjectStores(db);
      };
    });
  }

  /**
   * Create object stores (database schema)
   */
  createObjectStores(db) {
    // Topics/Doubts store
    if (!db.objectStoreNames.contains('topics')) {
      const topicsStore = db.createObjectStore('topics', { keyPath: 'localId' });
      topicsStore.createIndex('backendId', 'backendId', { unique: false });
      topicsStore.createIndex('syncStatus', 'syncStatus', { unique: false });
      topicsStore.createIndex('createdAt', 'createdAt', { unique: false });
      topicsStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      topicsStore.createIndex('topic', 'topic', { unique: false });
      console.log('✅ Created topics object store');
    }

    // Sync queue store (for retry management)
    if (!db.objectStoreNames.contains('sync_queue')) {
      const syncStore = db.createObjectStore('sync_queue', { keyPath: 'id', autoIncrement: true });
      syncStore.createIndex('localId', 'localId', { unique: false });
      syncStore.createIndex('timestamp', 'timestamp', { unique: false });
      syncStore.createIndex('attempts', 'attempts', { unique: false });
      console.log('✅ Created sync_queue object store');
    }
  }

  /**
   * Save or update a topic
   */
  async saveTopic(data) {
    if (!this.db) throw new Error('Database not initialized');

    // Ensure required fields
    const topic = {
      localId: data.localId || this.generateUUID(),
      backendId: data.backendId || null,
      syncStatus: data.syncStatus || 'pending',
      topic: data.topic || 'Untitled Topic',
      doubt: data.doubt || '',
      capturedText: data.capturedText || '',
      aiExplanation: data.aiExplanation || '',
      notes: data.notes || '',
      importantPoints: data.importantPoints || [],
      revision: data.revision || '',
      quiz: data.quiz || null,
      source: data.source || {},
      createdAt: data.createdAt || Date.now(),
      updatedAt: Date.now(),
      lastSyncedAt: data.lastSyncedAt || null,
      syncError: data.syncError || null,
      syncAttempts: data.syncAttempts || 0
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['topics'], 'readwrite');
      const store = transaction.objectStore('topics');
      const request = store.put(topic);

      request.onsuccess = () => {
        console.log(`✅ Topic saved: ${topic.localId}`);
        resolve(topic);
      };

      request.onerror = () => {
        console.error('❌ Failed to save topic:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Get a topic by localId
   */
  async getTopic(localId) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['topics'], 'readonly');
      const store = transaction.objectStore('topics');
      const request = store.get(localId);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get all topics
   */
  async getAllTopics() {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['topics'], 'readonly');
      const store = transaction.objectStore('topics');
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get topics that need to be synced
   */
  async getPendingTopics() {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['topics'], 'readonly');
      const store = transaction.objectStore('topics');
      const index = store.index('syncStatus');
      const request = index.getAll('pending');

      request.onsuccess = () => {
        const topics = request.result || [];
        console.log(`📋 Found ${topics.length} pending topics to sync`);
        resolve(topics);
      };

      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get failed topics (for retry)
   */
  async getFailedTopics() {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['topics'], 'readonly');
      const store = transaction.objectStore('topics');
      const index = store.index('syncStatus');
      const request = index.getAll('failed');

      request.onsuccess = () => {
        const topics = request.result || [];
        // Filter: retry only if attempts < 3
        const retryable = topics.filter(t => t.syncAttempts < 3);
        console.log(`🔄 Found ${retryable.length} failed topics to retry`);
        resolve(retryable);
      };

      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Update sync status
   */
  async updateSyncStatus(localId, status, backendId = null, error = null) {
    if (!this.db) throw new Error('Database not initialized');

    const topic = await this.getTopic(localId);
    if (!topic) {
      console.warn(`⚠️ Topic not found: ${localId}`);
      return;
    }

    topic.syncStatus = status;
    topic.updatedAt = Date.now();

    if (backendId) {
      topic.backendId = backendId;
    }

    if (status === 'synced') {
      topic.lastSyncedAt = Date.now();
      topic.syncError = null;
      topic.syncAttempts = 0;
    } else if (status === 'failed') {
      topic.syncAttempts = (topic.syncAttempts || 0) + 1;
      topic.syncError = error;
    } else if (status === 'syncing') {
      topic.syncAttempts = (topic.syncAttempts || 0) + 1;
    }

    await this.saveTopic(topic);
    console.log(`📊 Updated sync status for ${localId}: ${status}`);
  }

  /**
   * Delete a topic
   */
  async deleteTopic(localId) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['topics'], 'readwrite');
      const store = transaction.objectStore('topics');
      const request = store.delete(localId);

      request.onsuccess = () => {
        console.log(`🗑️ Deleted topic: ${localId}`);
        resolve();
      };

      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get statistics
   */
  async getStats() {
    if (!this.db) throw new Error('Database not initialized');

    const allTopics = await this.getAllTopics();

    const stats = {
      total: allTopics.length,
      pending: allTopics.filter(t => t.syncStatus === 'pending').length,
      syncing: allTopics.filter(t => t.syncStatus === 'syncing').length,
      synced: allTopics.filter(t => t.syncStatus === 'synced').length,
      failed: allTopics.filter(t => t.syncStatus === 'failed').length,
      lastCreated: allTopics.length > 0 
        ? Math.max(...allTopics.map(t => t.createdAt))
        : null
    };

    return stats;
  }

  /**
   * Clear all data (for testing/debugging)
   */
  async clearAll() {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['topics', 'sync_queue'], 'readwrite');
      
      const topicsStore = transaction.objectStore('topics');
      const syncStore = transaction.objectStore('sync_queue');
      
      const request1 = topicsStore.clear();
      const request2 = syncStore.clear();

      transaction.oncomplete = () => {
        console.log('🧹 Cleared all IndexedDB data');
        resolve();
      };

      transaction.onerror = () => reject(transaction.error);
    });
  }

  /**
   * Generate UUID v4
   */
  generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Check if topic exists by backendId (prevent duplicates)
   */
  async findTopicByBackendId(backendId) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['topics'], 'readonly');
      const store = transaction.objectStore('topics');
      const index = store.index('backendId');
      const request = index.get(backendId);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Search topics by text
   */
  async searchTopics(query) {
    if (!this.db) throw new Error('Database not initialized');

    const allTopics = await this.getAllTopics();
    const lowercaseQuery = query.toLowerCase();

    return allTopics.filter(topic => 
      topic.topic.toLowerCase().includes(lowercaseQuery) ||
      topic.doubt.toLowerCase().includes(lowercaseQuery) ||
      topic.capturedText.toLowerCase().includes(lowercaseQuery)
    );
  }
}

// Export singleton instance
const extensionStorage = new ExtensionStorageManager();

// Auto-initialize (with retry)
if (typeof window !== 'undefined') {
  (async () => {
    let attempts = 0;
    const maxAttempts = 3;

    while (attempts < maxAttempts) {
      try {
        await extensionStorage.initialize();
        console.log('✅ Extension storage ready');
        break;
      } catch (error) {
        attempts++;
        console.error(`❌ Storage init failed (attempt ${attempts}/${maxAttempts}):`, error);
        if (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempts));
        }
      }
    }
  })();
}
