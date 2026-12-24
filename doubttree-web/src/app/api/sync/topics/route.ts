/**
 * DoubtTree Backend API - Topic Synchronization
 * 
 * Handles synchronization of topics from Chrome Extension to DoubtTree Web App
 * 
 * Endpoints:
 * - POST /api/sync/topics - Create or update topic from extension
 * - GET /api/sync/topics - Get all topics for user
 * - PUT /api/sync/topics/[id] - Update existing topic
 */

import { NextRequest, NextResponse } from 'next/server';
import type { Topic, Note } from '@/types';

/**
 * POST /api/sync/topics
 * Create or update a topic from the extension
 */
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    console.log('📥 Sync request received:', {
      localId: data.localId,
      topic: data.topic,
      hasContent: !!data.capturedText
    });

    // Validate required fields
    if (!data.localId) {
      return NextResponse.json({
        success: false,
        error: 'localId is required'
      }, { status: 400 });
    }

    // TODO: Authentication - Extract user from request
    // For now, we'll work with the browser's IndexedDB
    // In production, validate user session/JWT here:
    // const userId = await getUserFromRequest(request);
    // if (!userId) {
    //   return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    // }

    // Generate backend ID
    const backendId = generateId();

    // Create Topic object matching the DoubtTree schema
    const topic: Topic = {
      id: backendId,
      parentTopicId: undefined,
      name: data.topic || 'Untitled Topic',
      description: data.doubt || '',
      createdAt: data.createdAt || Date.now(),
      updatedAt: Date.now(),
      source: data.source || {
        url: 'unknown',
        title: 'Unknown Source',
        domain: 'unknown',
        timestamp: new Date().toISOString()
      },
      chatHistory: [],
      notes: [],
      flashcards: [],
      quiz: undefined,
      status: 'active',
      tags: extractTags(data.capturedText || ''),
      difficulty: undefined
    };

    // Add captured text as a note if present
    if (data.capturedText && data.capturedText.trim().length > 0) {
      const note: Note = {
        id: generateId(),
        topicId: backendId,
        title: 'Captured Content',
        content: data.capturedText,
        type: 'summary',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        tags: []
      };
      topic.notes = [note];
    }

    // Add AI explanation as a note if present
    if (data.aiExplanation && data.aiExplanation.trim().length > 0) {
      const explanationNote: Note = {
        id: generateId(),
        topicId: backendId,
        title: 'AI Explanation',
        content: data.aiExplanation,
        type: 'definition',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        tags: []
      };
      topic.notes.push(explanationNote);
    }

    // Add user notes if present
    if (data.notes && data.notes.trim().length > 0) {
      const userNote: Note = {
        id: generateId(),
        topicId: backendId,
        title: 'My Notes',
        content: data.notes,
        type: 'insight',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        tags: []
      };
      topic.notes.push(userNote);
    }

    // NOTE: One-way sync - Extension → Web App only
    // Web app keeps permanent archive, independent of extension deletions
    
    console.log('✅ Topic prepared for sync:', {
      backendId,
      localId: data.localId,
      name: topic.name,
      notesCount: topic.notes.length
    });

    // Return topic data + instruction to save to IndexedDB
    // The client-side will persist this using IndexedDBManager
    return NextResponse.json({
      success: true,
      data: {
        id: backendId,
        localId: data.localId, // Extension's local ID (for reference only)
        ...topic
      },
      message: 'Topic synced successfully',
      action: 'SAVE_TO_INDEXEDDB' // Instruction for client-side
    });

  } catch (error) {
    console.error('❌ Sync error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

/**
 * GET /api/sync/topics
 * Get all topics (for debugging and viewing synced data)
 */
export async function GET(request: NextRequest) {
  try {
    // TODO: Authentication
    // const userId = await getUserFromRequest(request);
    
    // For now, return a success response
    // In production, fetch from database filtered by userId
    console.log('📋 Topics list requested');

    return NextResponse.json({
      success: true,
      data: [],
      message: 'Topics retrieved (using IndexedDB in browser)'
    });

  } catch (error) {
    console.error('❌ Get topics error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

/**
 * PUT /api/sync/topics (update existing)
 * Update an existing topic
 */
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json();
    console.log('📝 Update request received:', {
      localId: data.localId,
      backendId: data.backendId
    });

    // TODO: Authentication
    // TODO: Validate user owns this topic

    if (!data.localId) {
      return NextResponse.json({
        success: false,
        error: 'localId is required'
      }, { status: 400 });
    }

    // Use existing backendId if available, otherwise generate new one
    const backendId = data.backendId || generateId();

    // Create updated topic
    const topic: Partial<Topic> = {
      id: backendId,
      name: data.topic || 'Untitled Topic',
      description: data.doubt || '',
      updatedAt: Date.now(),
      source: data.source,
      tags: extractTags(data.capturedText || '')
    };

    console.log('✅ Topic updated:', { backendId, localId: data.localId });

    return NextResponse.json({
      success: true,
      data: {
        id: backendId,
        localId: data.localId,
        ...topic
      },
      message: 'Topic updated successfully'
    });

  } catch (error) {
    console.error('❌ Update error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

/**
 * Helper: Generate unique ID
 */
function generateId(): string {
  return `topic_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
}

/**
 * Helper: Extract tags from text content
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

  // Common technical keywords
  const techKeywords = [
    'algorithm', 'data structure', 'programming', 'python', 'javascript',
    'array', 'list', 'tree', 'graph', 'sorting', 'search', 'recursion',
    'loop', 'function', 'class', 'object', 'database', 'api', 'web',
    'machine learning', 'ai', 'neural network', 'optimization',
    'complexity', 'performance', 'security', 'testing'
  ];

  const lowerText = text.toLowerCase();
  techKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) {
      tags.add(keyword);
    }
  });

  // Limit to 10 tags
  return Array.from(tags).slice(0, 10);
}

/**
 * Helper: Find topic by localId (placeholder for database query)
 */
async function findTopicByLocalId(localId: string): Promise<Topic | null> {
  // TODO: Implement database query
  // In production, query MongoDB/PostgreSQL:
  // return await db.topics.findOne({ localId, userId });
  return null;
}
