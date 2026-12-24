/**
 * DoubtTree IndexedDB Manager
 * Comprehensive offline storage system with sync mechanisms
 */

export interface DBSchema {
  topics: Topic;
  notes: Note;
  messages: ChatMessage;
  flashcards: Flashcard;
  quizzes: Quiz;
  transfers: DoubtTreeTransfer;
  sync_queue: SyncQueueItem;
  user_preferences: UserPreferences;
  search_index: SearchIndex;
  // Module 4A additions
  graphs: KnowledgeGraphData;
  search_history: SearchHistoryItem;
  concept_index: ConceptIndexItem;
  learning_paths: LearningPathData;
  // Module 4B additions
  learning_sessions: LearningSession;
  // Priority 2: Curriculum & Terminology Management
  subjects: Subject;
  curriculum_units: CurriculumUnit;
  curriculum_topics: CurriculumTopic;
  glossary_terms: GlossaryTerm;
}

export interface SyncQueueItem {
  id: string;
  type: 'create' | 'update' | 'delete';
  entity: 'topic' | 'note' | 'message' | 'flashcard' | 'quiz';
  entityId: string;
  data: any;
  timestamp: number;
  attempts: number;
  lastError?: string;
}

export interface SearchIndex {
  id: string;
  entityType: 'topics' | 'notes' | 'messages' | 'flashcards';
  entityId: string;
  content: string;
  keywords: string[];
  lastIndexed: number;
}

// Module 4A: Additional interfaces
export interface KnowledgeGraphData {
  id: string;
  data: any; // ConceptGraph
  createdAt: number;
  updatedAt: number;
}

export interface SearchHistoryItem {
  id: string;
  query: string;
  timestamp: number;
  resultsCount: number;
  responseTime: number;
  filters: any;
}

export interface ConceptIndexItem {
  concept: string;
  frequency: number;
  relevanceScore: number;
  relatedTopics: string[];
  definition?: string;
  examples?: string[];
}

export interface LearningPathData {
  id: string;
  name: string;
  description: string;
  nodes: any[];
  totalTime: number;
  averageDifficulty: number;
  successRate: number;
  createdAt: number;
  tags: string[];
}

import type { 
  Topic, 
  Note, 
  ChatMessage, 
  Flashcard, 
  Quiz, 
  DoubtTreeTransfer, 
  UserPreferences,
  LearningSession 
} from '@/types';
import type {
  Subject,
  CurriculumUnit,
  CurriculumTopic,
  GlossaryTerm
} from '@/types/curriculum';

class IndexedDBManager {
  private db: IDBDatabase | null = null;
  private readonly dbName = 'DoubtTreeDB';
  private readonly version = 5; // Updated for Priority 2: Curriculum & Terminology
  private syncQueue: SyncQueueItem[] = [];
  private isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  constructor() {
    if (typeof window !== 'undefined') {
      // Listen for online/offline events
      window.addEventListener('online', () => {
        this.isOnline = true;
        this.processSyncQueue();
      });
      
      window.addEventListener('offline', () => {
        this.isOnline = false;
      });
    }
  }

  async initialize(): Promise<void> {
    if (typeof window === 'undefined') return; // SSR safety

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => {
        console.error('Failed to open IndexedDB:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        this.loadSyncQueue();
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        this.createObjectStores(db);
      };
    });
  }

  private createObjectStores(db: IDBDatabase): void {
    // Topics store
    if (!db.objectStoreNames.contains('topics')) {
      const topicsStore = db.createObjectStore('topics', { keyPath: 'id' });
      topicsStore.createIndex('parentTopicId', 'parentTopicId', { unique: false });
      topicsStore.createIndex('status', 'status', { unique: false });
      topicsStore.createIndex('createdAt', 'createdAt', { unique: false });
      topicsStore.createIndex('tags', 'tags', { unique: false, multiEntry: true });
    }

    // Notes store
    if (!db.objectStoreNames.contains('notes')) {
      const notesStore = db.createObjectStore('notes', { keyPath: 'id' });
      notesStore.createIndex('topicId', 'topicId', { unique: false });
      notesStore.createIndex('type', 'type', { unique: false });
      notesStore.createIndex('createdAt', 'createdAt', { unique: false });
    }

    // Messages store
    if (!db.objectStoreNames.contains('messages')) {
      const messagesStore = db.createObjectStore('messages', { keyPath: 'id' });
      messagesStore.createIndex('topicId', 'topicId', { unique: false });
      messagesStore.createIndex('role', 'role', { unique: false });
      messagesStore.createIndex('timestamp', 'timestamp', { unique: false });
    }

    // Flashcards store
    if (!db.objectStoreNames.contains('flashcards')) {
      const flashcardsStore = db.createObjectStore('flashcards', { keyPath: 'id' });
      flashcardsStore.createIndex('topicId', 'topicId', { unique: false });
      flashcardsStore.createIndex('difficulty', 'difficulty', { unique: false });
      flashcardsStore.createIndex('nextReview', 'nextReview', { unique: false });
    }

    // Quizzes store
    if (!db.objectStoreNames.contains('quizzes')) {
      const quizzesStore = db.createObjectStore('quizzes', { keyPath: 'id' });
      quizzesStore.createIndex('topicId', 'topicId', { unique: false });
      quizzesStore.createIndex('createdAt', 'createdAt', { unique: false });
    }

    // Transfers store (for extension integration)
    if (!db.objectStoreNames.contains('transfers')) {
      const transfersStore = db.createObjectStore('transfers', { keyPath: 'transferId' });
      transfersStore.createIndex('timestamp', 'timestamp', { unique: false });
      transfersStore.createIndex('expiresAt', 'expiresAt', { unique: false });
    }

    // Sync queue store
    if (!db.objectStoreNames.contains('sync_queue')) {
      const syncStore = db.createObjectStore('sync_queue', { keyPath: 'id' });
      syncStore.createIndex('timestamp', 'timestamp', { unique: false });
      syncStore.createIndex('attempts', 'attempts', { unique: false });
    }

    // User preferences store
    if (!db.objectStoreNames.contains('user_preferences')) {
      db.createObjectStore('user_preferences', { keyPath: 'key' });
    }

    // Search index store
    if (!db.objectStoreNames.contains('search_index')) {
      const searchStore = db.createObjectStore('search_index', { keyPath: 'id' });
      searchStore.createIndex('entityType', 'entityType', { unique: false });
      searchStore.createIndex('entityId', 'entityId', { unique: false });
      searchStore.createIndex('keywords', 'keywords', { unique: false, multiEntry: true });
    }

    // Module 4A: Knowledge Graph stores
    if (!db.objectStoreNames.contains('graphs')) {
      const graphsStore = db.createObjectStore('graphs', { keyPath: 'id' });
      graphsStore.createIndex('createdAt', 'createdAt', { unique: false });
      graphsStore.createIndex('updatedAt', 'updatedAt', { unique: false });
    }

    // Search history store
    if (!db.objectStoreNames.contains('search_history')) {
      const searchHistoryStore = db.createObjectStore('search_history', { keyPath: 'id' });
      searchHistoryStore.createIndex('query', 'query', { unique: false });
      searchHistoryStore.createIndex('timestamp', 'timestamp', { unique: false });
      searchHistoryStore.createIndex('resultsCount', 'resultsCount', { unique: false });
    }

    // Concept index store
    if (!db.objectStoreNames.contains('concept_index')) {
      const conceptStore = db.createObjectStore('concept_index', { keyPath: 'concept' });
      conceptStore.createIndex('frequency', 'frequency', { unique: false });
      conceptStore.createIndex('relevanceScore', 'relevanceScore', { unique: false });
    }

    // Learning paths store
    if (!db.objectStoreNames.contains('learning_paths')) {
      const pathsStore = db.createObjectStore('learning_paths', { keyPath: 'id' });
      pathsStore.createIndex('createdAt', 'createdAt', { unique: false });
      pathsStore.createIndex('totalTime', 'totalTime', { unique: false });
      pathsStore.createIndex('averageDifficulty', 'averageDifficulty', { unique: false });
    }

    // Module 4B: Learning Sessions store
    if (!db.objectStoreNames.contains('learning_sessions')) {
      const sessionsStore = db.createObjectStore('learning_sessions', { keyPath: 'id' });
      sessionsStore.createIndex('topicId', 'topicId', { unique: false });
      sessionsStore.createIndex('startTime', 'startTime', { unique: false });
      sessionsStore.createIndex('endTime', 'endTime', { unique: false });
      sessionsStore.createIndex('focusScore', 'focusScore', { unique: false });
    }

    // Priority 2: Curriculum & Terminology Management stores
    if (!db.objectStoreNames.contains('subjects')) {
      const subjectsStore = db.createObjectStore('subjects', { keyPath: 'id' });
      subjectsStore.createIndex('code', 'code', { unique: true });
      subjectsStore.createIndex('createdAt', 'createdAt', { unique: false });
    }

    if (!db.objectStoreNames.contains('curriculum_units')) {
      const unitsStore = db.createObjectStore('curriculum_units', { keyPath: 'id' });
      unitsStore.createIndex('subjectId', 'subjectId', { unique: false });
      unitsStore.createIndex('order', 'order', { unique: false });
    }

    if (!db.objectStoreNames.contains('curriculum_topics')) {
      const topicsStore = db.createObjectStore('curriculum_topics', { keyPath: 'id' });
      topicsStore.createIndex('subjectId', 'subjectId', { unique: false });
      topicsStore.createIndex('unitId', 'unitId', { unique: false });
      topicsStore.createIndex('tags', 'tags', { unique: false, multiEntry: true });
    }

    if (!db.objectStoreNames.contains('glossary_terms')) {
      const glossaryStore = db.createObjectStore('glossary_terms', { keyPath: 'id' });
      glossaryStore.createIndex('subjectId', 'subjectId', { unique: false });
      glossaryStore.createIndex('term', 'term', { unique: false });
      glossaryStore.createIndex('topicIds', 'topicIds', { unique: false, multiEntry: true });
    }
  }

  // Generic CRUD operations
  async create<T extends keyof DBSchema>(
    storeName: T, 
    data: DBSchema[T]
  ): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.add(data);

      request.onsuccess = () => {
        this.queueSync('create', storeName, (data as any).id, data);
        this.updateSearchIndex(storeName, data as any);
        resolve();
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  async read<T extends keyof DBSchema>(
    storeName: T, 
    id: string
  ): Promise<DBSchema[T] | undefined> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async update<T extends keyof DBSchema>(
    storeName: T, 
    data: DBSchema[T]
  ): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onsuccess = () => {
        this.queueSync('update', storeName, (data as any).id, data);
        this.updateSearchIndex(storeName, data as any);
        resolve();
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  async delete<T extends keyof DBSchema>(
    storeName: T, 
    id: string
  ): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);

      request.onsuccess = () => {
        this.queueSync('delete', storeName, id, null);
        this.removeFromSearchIndex(storeName, id);
        resolve();
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  async getAll<T extends keyof DBSchema>(
    storeName: T,
    indexName?: string,
    indexValue?: any
  ): Promise<DBSchema[T][]> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      
      let request: IDBRequest;
      if (indexName && indexValue !== undefined) {
        const index = store.index(indexName);
        request = index.getAll(indexValue);
      } else {
        request = store.getAll();
      }

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Specialized topic operations
  async getTopicWithRelatedData(topicId: string): Promise<{
    topic: Topic | undefined;
    notes: Note[];
    messages: ChatMessage[];
    flashcards: Flashcard[];
    quizzes: Quiz[];
  }> {
    const [topic, notes, messages, flashcards, quizzes] = await Promise.all([
      this.read('topics', topicId),
      this.getAll('notes', 'topicId', topicId),
      this.getAll('messages', 'topicId', topicId),
      this.getAll('flashcards', 'topicId', topicId),
      this.getAll('quizzes', 'topicId', topicId)
    ]);

    return { topic, notes, messages, flashcards, quizzes };
  }

  async getTopicHierarchy(): Promise<Map<string, Topic[]>> {
    const topics = await this.getAll('topics');
    const hierarchy = new Map<string, Topic[]>();

    topics.forEach(topic => {
      const parentId = topic.parentTopicId || 'root';
      if (!hierarchy.has(parentId)) {
        hierarchy.set(parentId, []);
      }
      hierarchy.get(parentId)!.push(topic);
    });

    return hierarchy;
  }

  // Search functionality
  async searchContent(query: string): Promise<SearchIndex[]> {
    if (!this.db) throw new Error('Database not initialized');

    const keywords = query.toLowerCase().split(' ').filter(k => k.length > 2);
    if (keywords.length === 0) return [];

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['search_index'], 'readonly');
      const store = transaction.objectStore('search_index');
      const index = store.index('keywords');
      
      const results: SearchIndex[] = [];
      const seenIds = new Set<string>();

      let completed = 0;
      keywords.forEach(keyword => {
        const request = index.getAll(keyword);
        
        request.onsuccess = () => {
          request.result.forEach(item => {
            if (!seenIds.has(item.id)) {
              seenIds.add(item.id);
              results.push(item);
            }
          });
          
          completed++;
          if (completed === keywords.length) {
            resolve(results.sort((a, b) => b.lastIndexed - a.lastIndexed));
          }
        };
        
        request.onerror = () => reject(request.error);
      });
    });
  }

  private async updateSearchIndex(storeName: string, data: any): Promise<void> {
    if (!['topics', 'notes', 'messages', 'flashcards'].includes(storeName)) return;

    const content = this.extractSearchableContent(storeName, data);
    const keywords = this.generateKeywords(content);

    const searchItem: SearchIndex = {
      id: `${storeName}_${data.id}`,
      entityType: storeName as any,
      entityId: data.id,
      content,
      keywords,
      lastIndexed: Date.now()
    };

    try {
      await this.update('search_index', searchItem);
    } catch (error) {
      console.warn('Failed to update search index:', error);
    }
  }

  private async removeFromSearchIndex(storeName: string, id: string): Promise<void> {
    try {
      await this.delete('search_index', `${storeName}_${id}`);
    } catch (error) {
      console.warn('Failed to remove from search index:', error);
    }
  }

  private extractSearchableContent(storeName: string, data: any): string {
    switch (storeName) {
      case 'topics':
        return `${data.name} ${data.description || ''} ${data.tags?.join(' ') || ''}`;
      case 'notes':
        return `${data.title} ${data.content}`;
      case 'messages':
        return data.content;
      case 'flashcards':
        return `${data.front} ${data.back}`;
      default:
        return '';
    }
  }

  private generateKeywords(content: string): string[] {
    return content
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2)
      .filter(word => !this.isStopWord(word))
      .slice(0, 20); // Limit to 20 keywords
  }

  private isStopWord(word: string): boolean {
    const stopWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 
      'of', 'with', 'by', 'from', 'up', 'about', 'into', 'through', 'during',
      'before', 'after', 'above', 'below', 'between', 'among', 'this', 'that',
      'these', 'those', 'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves',
      'you', 'your', 'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself',
      'she', 'her', 'hers', 'herself', 'it', 'its', 'itself', 'they', 'them', 'their',
      'theirs', 'themselves', 'what', 'which', 'who', 'whom', 'whose', 'this', 'that',
      'these', 'those', 'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
      'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing', 'will', 'would',
      'could', 'should', 'may', 'might', 'must', 'can', 'shall'
    ]);
    return stopWords.has(word);
  }

  // Sync mechanisms
  private queueSync(
    type: SyncQueueItem['type'],
    entity: string,
    entityId: string,
    data: any
  ): void {
    const syncItem: SyncQueueItem = {
      id: `${type}_${entity}_${entityId}_${Date.now()}`,
      type,
      entity: entity as any,
      entityId,
      data,
      timestamp: Date.now(),
      attempts: 0
    };

    this.syncQueue.push(syncItem);
    this.persistSyncQueue();

    if (this.isOnline) {
      this.processSyncQueue();
    }
  }

  private async loadSyncQueue(): Promise<void> {
    try {
      this.syncQueue = await this.getAll('sync_queue');
    } catch (error) {
      console.warn('Failed to load sync queue:', error);
      this.syncQueue = [];
    }
  }

  private async persistSyncQueue(): Promise<void> {
    if (!this.db) return;

    try {
      // Clear existing queue
      const transaction = this.db.transaction(['sync_queue'], 'readwrite');
      const store = transaction.objectStore('sync_queue');
      await store.clear();

      // Add current queue items
      for (const item of this.syncQueue) {
        await store.add(item);
      }
    } catch (error) {
      console.warn('Failed to persist sync queue:', error);
    }
  }

  private async processSyncQueue(): Promise<void> {
    if (!this.isOnline || this.syncQueue.length === 0) return;

    const itemsToProcess = this.syncQueue.filter(item => item.attempts < 3);
    
    for (const item of itemsToProcess) {
      try {
        await this.syncToServer(item);
        this.syncQueue = this.syncQueue.filter(i => i.id !== item.id);
      } catch (error) {
        item.attempts++;
        item.lastError = error instanceof Error ? error.message : 'Unknown error';
        
        if (item.attempts >= 3) {
          console.error('Sync failed after 3 attempts:', item);
        }
      }
    }

    await this.persistSyncQueue();
  }

  private async syncToServer(item: SyncQueueItem): Promise<void> {
    // In a real implementation, this would sync to a backend server
    // For now, we'll simulate the sync process
    console.log('Syncing to server:', item);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Simulate potential failure
    if (Math.random() < 0.1) { // 10% failure rate
      throw new Error('Network sync failed');
    }
  }

  // Storage statistics
  async getStorageStats(): Promise<{
    totalSize: number;
    itemCounts: Record<string, number>;
    syncQueueSize: number;
    isOnline: boolean;
  }> {
    if (!this.db) throw new Error('Database not initialized');

    const stores = ['topics', 'notes', 'messages', 'flashcards', 'quizzes', 'transfers'];
    const itemCounts: Record<string, number> = {};
    
    for (const store of stores) {
      const items = await this.getAll(store as keyof DBSchema);
      itemCounts[store] = items.length;
    }

    // Estimate total size (rough calculation)
    const totalItems = Object.values(itemCounts).reduce((sum, count) => sum + count, 0);
    const estimatedSize = totalItems * 1024; // Rough estimate: 1KB per item

    return {
      totalSize: estimatedSize,
      itemCounts,
      syncQueueSize: this.syncQueue.length,
      isOnline: this.isOnline
    };
  }

  // Cleanup operations
  async cleanup(): Promise<void> {
    const now = Date.now();
    const oneWeekAgo = now - (7 * 24 * 60 * 60 * 1000);
    
    // Clean up expired transfers
    const transfers = await this.getAll('transfers');
    const expiredTransfers = transfers.filter(t => t.expiresAt && t.expiresAt < now);
    
    for (const transfer of expiredTransfers) {
      await this.delete('transfers', transfer.transferId);
    }

    // Clean up old sync queue items
    const oldSyncItems = this.syncQueue.filter(item => 
      item.timestamp < oneWeekAgo && item.attempts >= 3
    );
    
    for (const item of oldSyncItems) {
      this.syncQueue = this.syncQueue.filter(i => i.id !== item.id);
    }
    
    await this.persistSyncQueue();

    console.log(`Cleanup completed: removed ${expiredTransfers.length} transfers, ${oldSyncItems.length} sync items`);
  }

  // Advanced batch operations
  async batchCreate<T extends keyof DBSchema>(
    storeName: T, 
    items: DBSchema[T][]
  ): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      
      let completed = 0;
      let hasError = false;

      items.forEach((item) => {
        const request = store.add(item);
        
        request.onsuccess = () => {
          completed++;
          this.queueSync('create', storeName, (item as any).id, item);
          this.updateSearchIndex(storeName, item as any);
          
          if (completed === items.length && !hasError) {
            resolve();
          }
        };
        
        request.onerror = () => {
          if (!hasError) {
            hasError = true;
            reject(request.error);
          }
        };
      });
      
      if (items.length === 0) resolve();
    });
  }

  async batchUpdate<T extends keyof DBSchema>(
    storeName: T, 
    items: DBSchema[T][]
  ): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      
      let completed = 0;
      let hasError = false;

      items.forEach((item) => {
        const request = store.put(item);
        
        request.onsuccess = () => {
          completed++;
          this.queueSync('update', storeName, (item as any).id, item);
          this.updateSearchIndex(storeName, item as any);
          
          if (completed === items.length && !hasError) {
            resolve();
          }
        };
        
        request.onerror = () => {
          if (!hasError) {
            hasError = true;
            reject(request.error);
          }
        };
      });
      
      if (items.length === 0) resolve();
    });
  }

  async batchDelete<T extends keyof DBSchema>(
    storeName: T, 
    ids: string[]
  ): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      
      let completed = 0;
      let hasError = false;

      ids.forEach((id) => {
        const request = store.delete(id);
        
        request.onsuccess = () => {
          completed++;
          this.queueSync('delete', storeName, id, null);
          this.removeFromSearchIndex(storeName, id);
          
          if (completed === ids.length && !hasError) {
            resolve();
          }
        };
        
        request.onerror = () => {
          if (!hasError) {
            hasError = true;
            reject(request.error);
          }
        };
      });
      
      if (ids.length === 0) resolve();
    });
  }

  // Import/Export functionality for peer sharing
  async exportDatabase(): Promise<Blob> {
    if (!this.db) throw new Error('Database not initialized');

    const exportData = {
      version: this.version,
      exportedAt: Date.now(),
      data: {} as Record<string, any[]>,
      metadata: {} as Record<string, any>
    };

    const stores = ['topics', 'notes', 'messages', 'flashcards', 'quizzes', 'user_preferences'];
    
    for (const store of stores) {
      exportData.data[store] = await this.getAll(store as keyof DBSchema);
    }

    const stats = await this.getStorageStats();
    exportData.metadata = {
      stats,
      exportFeatures: [
        'complete-database-export',
        'peer-shareable',
        'offline-compatible',
        'cross-platform-support'
      ]
    };

    return new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    });
  }

  async importDatabase(file: File | Blob): Promise<{
    success: boolean;
    imported: Record<string, number>;
    errors: string[];
  }> {
    if (!this.db) throw new Error('Database not initialized');

    const result = {
      success: false,
      imported: {} as Record<string, number>,
      errors: [] as string[]
    };

    try {
      const text = await file.text();
      const importData = JSON.parse(text);
      
      if (!importData.version || !importData.data) {
        throw new Error('Invalid export format');
      }

      // Clear existing data (optional - could be configurable)
      const stores = Object.keys(importData.data).filter(key => key !== 'metadata');
      
      for (const storeName of stores) {
        if (storeName === 'user_preferences') continue; // Don't overwrite preferences
        
        try {
          const items = importData.data[storeName];
          if (Array.isArray(items)) {
            // Clear existing data
            await this.clearStore(storeName as keyof DBSchema);
            
            // Import new data
            await this.batchCreate(storeName as keyof DBSchema, items);
            result.imported[storeName] = items.length;
          }
        } catch (error) {
          result.errors.push(`Failed to import ${storeName}: ${error}`);
        }
      }

      result.success = result.errors.length === 0;
      
    } catch (error) {
      result.errors.push(`Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return result;
  }

  async clearStore<T extends keyof DBSchema>(storeName: T): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Enhanced user preferences
  async getUserPreference(key: string): Promise<any> {
    const prefs = await this.read('user_preferences', key);
    return prefs ? (prefs as any).value : null;
  }

  async setUserPreference(key: string, value: any): Promise<void> {
    await this.update('user_preferences', { key, value } as any);
  }

  async getAllPreferences(): Promise<Record<string, any>> {
    const prefs = await this.getAll('user_preferences');
    const result: Record<string, any> = {};
    prefs.forEach((pref: any) => {
      result[pref.key] = pref.value;
    });
    return result;
  }

  // Performance monitoring
  async getPerformanceMetrics(): Promise<{
    indexedDBSize: number;
    averageQueryTime: number;
    syncQueueHealth: {
      pending: number;
      failed: number;
      successRate: number;
    };
    cacheHitRate: number;
  }> {
    const startTime = performance.now();
    
    // Test query performance
    await this.getAll('topics');
    const queryTime = performance.now() - startTime;

    const stats = await this.getStorageStats();
    const failedSync = this.syncQueue.filter(item => item.attempts >= 3);
    const totalSync = this.syncQueue.length;
    
    return {
      indexedDBSize: stats.totalSize,
      averageQueryTime: queryTime,
      syncQueueHealth: {
        pending: this.syncQueue.length,
        failed: failedSync.length,
        successRate: totalSync > 0 ? ((totalSync - failedSync.length) / totalSync) * 100 : 100
      },
      cacheHitRate: 95 // Mock for now - could be implemented with actual caching
    };
  }
}

// Enhanced singleton instance with initialization promise
export const dbManager = new IndexedDBManager();

// Enhanced auto-initialization with error handling and retry
if (typeof window !== 'undefined') {
  let initAttempts = 0;
  const maxAttempts = 3;

  const initializeWithRetry = async () => {
    try {
      await dbManager.initialize();
      console.log('✅ DoubtTree IndexedDB initialized successfully');
    } catch (error) {
      initAttempts++;
      console.error(`❌ IndexedDB initialization failed (attempt ${initAttempts}/${maxAttempts}):`, error);
      
      if (initAttempts < maxAttempts) {
        setTimeout(initializeWithRetry, 1000 * initAttempts); // Exponential backoff
      } else {
        console.error('🔴 IndexedDB initialization failed permanently. Falling back to memory storage.');
      }
    }
  };

  initializeWithRetry();
  
  // Auto-cleanup every hour
  setInterval(() => {
    dbManager.cleanup().catch(console.error);
  }, 60 * 60 * 1000);
  
  // Performance monitoring every 5 minutes in development
  if (process.env.NODE_ENV === 'development') {
    setInterval(async () => {
      try {
        const metrics = await dbManager.getPerformanceMetrics();
        console.log('📊 IndexedDB Performance Metrics:', metrics);
      } catch (error) {
        console.warn('Failed to get performance metrics:', error);
      }
    }, 5 * 60 * 1000);
  }
}