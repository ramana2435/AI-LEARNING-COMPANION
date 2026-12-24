/**
 * Sync Initializer Component
 * 
 * Initializes the ONE-WAY sync client to receive topics from Chrome Extension
 * Displays notifications when new topics are received
 */

'use client';

import { useEffect } from 'react';
import { oneWaySyncClient } from '@/lib/one-way-sync-client';
import { useAppStore } from '@/store/app-store';
import type { Topic } from '@/types';

export function SyncInitializer() {
  const { addTopic, topics } = useAppStore();

  useEffect(() => {
    console.log('🔄 [SYNC INITIALIZER] Setting up one-way sync');

    // Pass the addTopic function to the sync client
    oneWaySyncClient.setTopicHandler((topic: Topic) => {
      console.log('📥 [SYNC INITIALIZER] Adding topic to store:', topic.name);
      
      // Check if topic already exists by metadata.extensionLocalId (more reliable)
      const extensionLocalId = (topic as any).metadata?.extensionLocalId;
      const existing = extensionLocalId 
        ? topics.find((t: any) => t.metadata?.extensionLocalId === extensionLocalId)
        : null;

      if (existing) {
        console.log('ℹ️ [SYNC INITIALIZER] Topic already in store (same extensionLocalId), skipping');
        return;
      }

      // Add to Zustand store (which auto-persists to localStorage)
      const { id, createdAt, updatedAt, ...topicData } = topic;
      const newTopic = addTopic(topicData);
      
      console.log('✅ [SYNC INITIALIZER] Topic added to app store:', newTopic.id);

      // Show notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('New Topic Synced', {
          body: `"${topic.name}" has been added from your browser extension`,
          icon: '/favicon-32x32.png'
        });
      }
    });

    // Listen for new topics
    const handleNewTopic = (topic: Topic) => {
      console.log('🎉 [SYNC INITIALIZER] New topic received:', topic.name);
    };

    oneWaySyncClient.onTopicReceived(handleNewTopic);

    // Trigger immediate sync on mount
    oneWaySyncClient.syncNow();

    // Cleanup
    return () => {
      oneWaySyncClient.offTopicReceived(handleNewTopic);
    };
  }, [addTopic, topics]);

  // This component doesn't render anything
  return null;
}
