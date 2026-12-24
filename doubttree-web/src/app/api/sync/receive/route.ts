/**
 * ONE-WAY Sync Receiver - Extension → Web App
 * 
 * This endpoint receives topics from the Chrome Extension
 * and makes them available for the web app to fetch and save.
 * 
 * IMPORTANT: This is ONE-WAY ONLY
 * - Extension sends topics to web app
 * - Web app saves them permanently
 * - Deleting in extension does NOT delete from web app
 * - Web app never syncs changes back to extension
 */

import { NextRequest, NextResponse } from 'next/server';
import type { Topic, Note } from '@/types';

// In-memory queue for pending sync items
// In production, this would be Redis or a database
const syncQueue: Map<string, Topic> = new Map();
const MAX_QUEUE_SIZE = 100;

/**
 * POST /api/sync/receive
 * Receive a topic from the extension (ONE-WAY)
 */
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    console.log('📥 [ONE-WAY SYNC] Received from extension:', {
      localId: data.localId,
      topic: data.topic
    });

    // Validate required fields
    if (!data.localId) {
      return NextResponse.json({
        success: false,
        error: 'localId is required'
      }, { status: 400 });
    }

    // Generate permanent web app ID (independent of extension)
    const webAppId = `webapp_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;

    // Create Topic object for web app
    const topic: Topic = {
      id: webAppId, // Web app's own ID
      parentTopicId: undefined,
      name: data.topic || 'Untitled Topic',
      description: data.doubt || '',
      createdAt: data.createdAt || Date.now(),
      updatedAt: Date.now(),
      source: data.source || {
        url: 'chrome-extension',
        title: 'Captured from Extension',
        domain: 'extension',
        timestamp: new Date().toISOString()
      },
      chatHistory: [],
      notes: [],
      flashcards: [],
      quiz: undefined,
      status: 'active',
      tags: extractTags(data.capturedText || data.topic || ''),
      difficulty: undefined,
      // Store extension's localId for reference (but never use for deletion)
      metadata: {
        extensionLocalId: data.localId,
        syncedAt: Date.now(),
        syncMethod: 'one-way-extension-to-webapp'
      }
    };

    // Add captured text as a note
    if (data.capturedText && data.capturedText.trim().length > 0) {
      const note: Note = {
        id: `note_${Date.now()}_1`,
        topicId: webAppId,
        title: 'Captured Content',
        content: data.capturedText,
        type: 'summary',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        tags: []
      };
      topic.notes.push(note);
    }

    // Add AI explanation as a note
    if (data.aiExplanation && data.aiExplanation.trim().length > 0) {
      const explanationNote: Note = {
        id: `note_${Date.now()}_2`,
        topicId: webAppId,
        title: 'AI Explanation',
        content: data.aiExplanation,
        type: 'definition',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        tags: []
      };
      topic.notes.push(explanationNote);
    }

    // Add user notes
    if (data.notes && data.notes.trim().length > 0) {
      const userNote: Note = {
        id: `note_${Date.now()}_3`,
        topicId: webAppId,
        title: 'My Notes',
        content: data.notes,
        type: 'insight',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        tags: []
      };
      topic.notes.push(userNote);
    }

    // Add to sync queue for web app to fetch
    if (syncQueue.size >= MAX_QUEUE_SIZE) {
      // Remove oldest item if queue is full
      const firstKey = syncQueue.keys().next().value;
      syncQueue.delete(firstKey);
    }
    syncQueue.set(webAppId, topic);

    console.log('✅ [ONE-WAY SYNC] Topic queued for web app:', {
      webAppId,
      extensionLocalId: data.localId,
      queueSize: syncQueue.size
    });

    // Return success to extension
    return NextResponse.json({
      success: true,
      data: {
        id: webAppId,
        message: 'Topic received and queued for web app'
      }
    });

  } catch (error) {
    console.error('❌ [ONE-WAY SYNC] Error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

/**
 * GET /api/sync/receive
 * Web app fetches pending sync items
 */
export async function GET(request: NextRequest) {
  try {
    console.log('📤 [ONE-WAY SYNC] Web app fetching pending topics');

    // Get all pending topics
    const pendingTopics = Array.from(syncQueue.values());

    // Clear the queue after fetching
    syncQueue.clear();

    console.log(`✅ [ONE-WAY SYNC] Sending ${pendingTopics.length} topics to web app`);

    return NextResponse.json({
      success: true,
      data: pendingTopics,
      count: pendingTopics.length
    });

  } catch (error) {
    console.error('❌ [ONE-WAY SYNC] Fetch error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

/**
 * Helper: Extract tags from text
 */
function extractTags(text: string): string[] {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const tags: Set<string> = new Set();

  // Extract from markdown headers
  const headers = text.match(/^#{1,6}\s+(.+)$/gm);
  if (headers) {
    headers.forEach(header => {
      const cleaned = header.replace(/^#+\s+/, '').toLowerCase();
      const words = cleaned.split(/\s+/).filter(w => w.length > 3);
      words.slice(0, 3).forEach(word => tags.add(word));
    });
  }

  // Common educational keywords
  const eduKeywords = [
    'math', 'physics', 'chemistry', 'biology', 'history',
    'algorithm', 'programming', 'calculus', 'algebra', 'geometry',
    'formula', 'equation', 'theory', 'concept', 'definition',
    'example', 'problem', 'solution', 'proof', 'explanation'
  ];

  const lowerText = text.toLowerCase();
  eduKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) {
      tags.add(keyword);
    }
  });

  return Array.from(tags).slice(0, 10);
}
