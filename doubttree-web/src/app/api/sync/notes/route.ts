/**
 * Class Notes Sync Endpoint - Extension → Web App
 * 
 * This endpoint receives generated class notes from the Chrome Extension
 * and makes them available in the Notes module of the web app.
 * 
 * Flow:
 * 1. Extension generates class notes from lecture capture
 * 2. Extension POSTs notes to this endpoint
 * 3. Web app stores notes and makes them available in Notes view
 */

import { NextRequest, NextResponse } from 'next/server';
import type { Note } from '@/types';

// In-memory storage for class notes
// In production, this would be a database
const classNotesStorage: Map<string, Note> = new Map();
const MAX_STORAGE_SIZE = 200;

interface ClassNoteData {
  sessionId: string;
  title: string;
  content: string;
  language: string;
  sessionDuration?: number;
  captureStats?: {
    speechChunks: number;
    ocrChunks: number;
    visualCaptures: number;
  };
  timestamp: number;
}

/**
 * POST /api/sync/notes
 * Receive generated class notes from the extension
 */
export async function POST(request: NextRequest) {
  try {
    const data: ClassNoteData = await request.json();
    console.log('📥 [CLASS NOTES SYNC] Received from extension:', {
      sessionId: data.sessionId,
      title: data.title,
      contentLength: data.content?.length || 0
    });

    // Validate required fields
    if (!data.sessionId || !data.content) {
      return NextResponse.json({
        success: false,
        error: 'sessionId and content are required'
      }, { status: 400 });
    }

    // Generate unique note ID for web app
    const noteId = `class_note_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;

    // Create Note object
    const note: Note = {
      id: noteId,
      topicId: undefined, // Class notes are standalone, not tied to a specific topic
      title: data.title || `Class Notes - ${new Date(data.timestamp || Date.now()).toLocaleDateString()}`,
      content: data.content,
      type: 'summary',
      createdAt: data.timestamp || Date.now(),
      updatedAt: Date.now(),
      tags: extractTagsFromNotes(data.content, data.language),
      metadata: {
        source: 'chrome-extension-class-notes',
        sessionId: data.sessionId,
        language: data.language || 'English',
        sessionDuration: data.sessionDuration,
        captureStats: data.captureStats,
        syncedAt: Date.now()
      }
    };

    // Add to storage
    if (classNotesStorage.size >= MAX_STORAGE_SIZE) {
      // Remove oldest note if storage is full
      const oldestKey = classNotesStorage.keys().next().value;
      classNotesStorage.delete(oldestKey);
    }
    classNotesStorage.set(noteId, note);

    console.log('✅ [CLASS NOTES SYNC] Note stored successfully:', {
      noteId,
      storageSize: classNotesStorage.size
    });

    // Return success to extension
    return NextResponse.json({
      success: true,
      data: {
        id: noteId,
        message: 'Class notes synced successfully',
        viewUrl: `/notes/${noteId}`
      }
    });

  } catch (error) {
    console.error('❌ [CLASS NOTES SYNC] Error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

/**
 * GET /api/sync/notes
 * Fetch all class notes for the Notes module
 */
export async function GET(request: NextRequest) {
  try {
    console.log('📤 [CLASS NOTES SYNC] Fetching all class notes');

    // Get all notes, sorted by creation date (newest first)
    const notes = Array.from(classNotesStorage.values())
      .sort((a, b) => b.createdAt - a.createdAt);

    console.log(`✅ [CLASS NOTES SYNC] Returning ${notes.length} notes`);

    return NextResponse.json({
      success: true,
      data: notes,
      count: notes.length
    });

  } catch (error) {
    console.error('❌ [CLASS NOTES SYNC] Fetch error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

/**
 * DELETE /api/sync/notes/:id
 * Delete a specific class note
 */
export async function DELETE(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const noteId = url.searchParams.get('id');

    if (!noteId) {
      return NextResponse.json({
        success: false,
        error: 'Note ID is required'
      }, { status: 400 });
    }

    const deleted = classNotesStorage.delete(noteId);

    if (deleted) {
      console.log('✅ [CLASS NOTES SYNC] Note deleted:', noteId);
      return NextResponse.json({
        success: true,
        message: 'Note deleted successfully'
      });
    } else {
      return NextResponse.json({
        success: false,
        error: 'Note not found'
      }, { status: 404 });
    }

  } catch (error) {
    console.error('❌ [CLASS NOTES SYNC] Delete error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

/**
 * Helper: Extract tags from class notes content
 */
function extractTagsFromNotes(content: string, language: string): string[] {
  if (!content || typeof content !== 'string') {
    return [language || 'English'];
  }

  const tags: Set<string> = new Set();

  // Add language tag
  if (language) {
    tags.add(language.toLowerCase());
  }

  // Extract from markdown headers (## Topic Name)
  const headers = content.match(/^#{1,3}\s+(.+)$/gm);
  if (headers) {
    headers.forEach(header => {
      const cleaned = header.replace(/^#+\s+/, '').trim();
      // Take first 2-3 words as tag
      const words = cleaned.split(/\s+/).filter(w => w.length > 3);
      words.slice(0, 2).forEach(word => tags.add(word.toLowerCase()));
    });
  }

  // Extract from bullet points with emojis (📝 Topic:, 🎯 Key Point:)
  const bulletPoints = content.match(/[📝🎯💡🔑]\s*([^:\n]+):/g);
  if (bulletPoints) {
    bulletPoints.forEach(point => {
      const cleaned = point.replace(/[📝🎯💡🔑]\s*/, '').replace(/:$/, '').trim();
      if (cleaned.length > 3) {
        tags.add(cleaned.toLowerCase());
      }
    });
  }

  // Common educational topics
  const eduTopics = [
    'algorithm', 'programming', 'java', 'python', 'javascript',
    'database', 'web development', 'data structures',
    'machine learning', 'ai', 'math', 'calculus', 'physics',
    'chemistry', 'biology', 'history', 'literature'
  ];

  const lowerContent = content.toLowerCase();
  eduTopics.forEach(topic => {
    if (lowerContent.includes(topic)) {
      tags.add(topic);
    }
  });

  // Add generic tags
  tags.add('class-notes');
  tags.add('lecture-capture');

  return Array.from(tags).slice(0, 12);
}
