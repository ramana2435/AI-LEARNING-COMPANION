/**
 * Extension Sync Handler for DoubtTree Web App
 * 
 * Handles incoming sync requests from Chrome Extension
 * Saves synced topics to web app's IndexedDB
 */

import { dbManager } from './indexeddb';
import type { Topic } from '@/types';

export class ExtensionSyncHandler {
  /**
   * Process and save a synced topic from the extension
   */
  static async saveSyncedTopic(topicData: any): Promise<{ success: boolean; topicId?: string; error?: string }> {
    try {
      console.log('📥 Processing synced topic from extension:', topicData);

      // Check if topic already exists by localId (prevent duplicates)
      const existingTopics = await dbManager.getAll('topics');
      const existing = existingTopics.find((t: any) => 
        t.id === topicData.id || 
        (t.source?.url === topicData.source?.url && t.name === topicData.name)
      );

      if (existing) {
        console.log('ℹ️ Topic already exists, updating:', existing.id);
        
        // Update existing topic
        const updated = {
          ...existing,
          ...topicData,
          updatedAt: Date.now()
        };

        await dbManager.update('topics', updated);
        console.log('✅ Topic updated:', existing.id);
        
        return { success: true, topicId: existing.id };
      }

      // Create new topic
      await dbManager.create('topics', topicData);
      console.log('✅ New topic created:', topicData.id);

      // Save notes if present
      if (topicData.notes && Array.isArray(topicData.notes)) {
        for (const note of topicData.notes) {
          try {
            await dbManager.create('notes', note);
            console.log('✅ Note saved:', note.id);
          } catch (error) {
            console.warn('⚠️ Failed to save note:', error);
          }
        }
      }

      return { success: true, topicId: topicData.id };

    } catch (error) {
      console.error('❌ Failed to save synced topic:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Get all synced topics
   */
  static async getSyncedTopics(): Promise<Topic[]> {
    try {
      const topics = await dbManager.getAll('topics');
      return topics;
    } catch (error) {
      console.error('❌ Failed to get synced topics:', error);
      return [];
    }
  }

  /**
   * Search synced topics
   */
  static async searchSyncedTopics(query: string): Promise<any[]> {
    try {
      const results = await dbManager.searchContent(query);
      return results;
    } catch (error) {
      console.error('❌ Failed to search topics:', error);
      return [];
    }
  }

  /**
   * Listen for sync events from extension
   */
  static setupSyncListener() {
    if (typeof window === 'undefined') return;

    // Listen for messages from extension
    window.addEventListener('message', async (event) => {
      // Validate origin (in production, check specific extension origin)
      if (event.data.type === 'EXTENSION_TOPIC_SYNC') {
        console.log('📨 Received sync message from extension');
        
        const result = await ExtensionSyncHandler.saveSyncedTopic(event.data.topic);
        
        // Send response back to extension
        if (event.source) {
          (event.source as Window).postMessage({
            type: 'SYNC_RESPONSE',
            success: result.success,
            topicId: result.topicId,
            error: result.error
          }, '*');
        }
      }
    });

    console.log('👂 Extension sync listener setup complete');
  }
}

// Auto-setup listener when module loads in browser
if (typeof window !== 'undefined') {
  ExtensionSyncHandler.setupSyncListener();
}
