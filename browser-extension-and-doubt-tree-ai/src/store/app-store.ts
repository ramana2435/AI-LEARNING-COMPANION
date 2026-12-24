'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { 
  AppState, 
  Topic, 
  ChatMessage, 
  Note, 
  Flashcard, 
  DoubtTreeTransfer,
  SearchResult 
} from '@/types';

// Helper functions for AI-powered features
function extractContentForRevision(topic: Topic): string {
  const content = [
    `Topic: ${topic.name}`,
    topic.description ? `Description: ${topic.description}` : '',
    '',
    'Chat History:',
    ...topic.chatHistory.map(msg => `${msg.role}: ${msg.content}`),
    '',
    'Notes:',
    ...topic.notes.map(note => `${note.title}: ${note.content}`),
    '',
    'Flashcards:',
    ...topic.flashcards.map(card => `Q: ${card.front} | A: ${card.back}`),
  ].filter(Boolean).join('\n');

  return content.slice(0, 4000); // Limit content for AI processing
}

function generateSearchSuggestions(query: string, topics: Topic[]): SearchResult[] {
  const suggestions: SearchResult[] = [];
  const queryLower = query.toLowerCase();
  
  // Find related topics based on tags and descriptions
  topics.forEach(topic => {
    const relevanceScore = calculateRelevance(query, topic);
    if (relevanceScore > 0.3) {
      suggestions.push({
        type: 'topic',
        id: topic.id,
        title: `Related: ${topic.name}`,
        content: topic.description || '',
        timestamp: topic.createdAt,
        relevanceScore,
      });
    }
  });
  
  return suggestions.slice(0, 5); // Limit suggestions
}

function calculateRelevance(query: string, topic: Topic): number {
  const queryLower = query.toLowerCase();
  let score = 0;
  
  // Name match
  if (topic.name.toLowerCase().includes(queryLower)) score += 0.8;
  
  // Tag match
  topic.tags.forEach(tag => {
    if (tag.toLowerCase().includes(queryLower)) score += 0.6;
  });
  
  // Description match
  if (topic.description?.toLowerCase().includes(queryLower)) score += 0.4;
  
  return Math.min(score, 1.0);
}

interface AppStore extends AppState {
  // Actions
  setCurrentTopic: (topic: Topic | undefined) => void;
  addTopic: (topic: Omit<Topic, 'id' | 'createdAt' | 'updatedAt'>) => Topic;
  updateTopic: (id: string, updates: Partial<Topic>) => void;
  deleteTopic: (id: string) => void;
  
  // Chat actions
  addMessage: (topicId: string, message: Omit<ChatMessage, 'id' | 'timestamp' | 'topicId'>) => void;
  updateMessage: (topicId: string, messageId: string, updates: Partial<ChatMessage>) => void;
  
  // Notes actions
  addNote: (topicId: string, note: Omit<Note, 'id' | 'createdAt' | 'updatedAt' | 'topicId'>) => Note;
  updateNote: (noteId: string, updates: Partial<Note>) => void;
  deleteNote: (noteId: string) => void;
  
  // Flashcards actions
  addFlashcard: (topicId: string, flashcard: Omit<Flashcard, 'id' | 'createdAt' | 'topicId' | 'reviewCount' | 'correctCount'>) => Flashcard;
  updateFlashcard: (flashcardId: string, updates: Partial<Flashcard>) => void;
  deleteFlashcard: (flashcardId: string) => void;
  
  // Search actions
  setSearchQuery: (query: string) => void;
  performSearch: (query: string) => void;
  performAdvancedSearch: (query: string) => Promise<void>;
  clearSearch: () => void;
  
  // Transfer actions
  setTransferData: (data: DoubtTreeTransfer | undefined) => void;
  processTransfer: (transferId: string) => Promise<Topic | null>;
  
  // UI actions
  setSidebarOpen: (open: boolean) => void;
  setActiveView: (view: AppState['activeView']) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | undefined) => void;
  
  // Topic hierarchy actions
  getTopicHierarchy: (topicId: string) => Topic[];
  getChildTopics: (parentTopicId: string) => Topic[];
  
  // Utility actions
  exportTopic: (topicId: string) => Promise<Blob>;
  exportTopicPack: (topicId: string) => Promise<Blob>;
  exportAdvancedTopicPack: (topicId: string, options?: any) => Promise<void>;
  importTopic: (topicPack: any) => Promise<Topic>;
  importTopicPack: (file: File) => Promise<{ success: boolean; topic: Topic; metadata: any }>;
  importAdvancedTopicPack: (file: File, options?: any) => Promise<any>;
  clearAllData: () => void;
  
  // AI-powered features
  generateRevisionNotes: (topicId: string) => Promise<void>;
  generateSmartFlashcards: (topicId: string) => Promise<void>;
  
  // IndexedDB integration
  syncToIndexedDB: () => Promise<void>;
  loadFromIndexedDB: () => Promise<void>;
}
export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => {
      // Auto-load from IndexedDB on initialization
      if (typeof window !== 'undefined') {
        setTimeout(async () => {
          try {
            await get().loadFromIndexedDB();
          } catch (error) {
            console.error('Failed to load from IndexedDB on initialization:', error);
          }
        }, 100);
      }

      return {
        // Initial state
        topics: [],
        searchQuery: '',
        searchResults: [],
        isLoading: false,
        sidebarOpen: true,
        activeView: 'chat' as const,
        
        // Topic actions
        setCurrentTopic: (topic) => set({ currentTopic: topic }),
        
        addTopic: (topicData) => {
          const topic: Topic = {
            id: uuidv4(),
            createdAt: Date.now(),
            updatedAt: Date.now(),
            ...topicData,
            chatHistory: topicData.chatHistory || [],
            notes: topicData.notes || [],
            flashcards: topicData.flashcards || [],
            status: topicData.status || 'active',
            tags: topicData.tags || [],
          };
          
          set((state) => ({
            topics: [...state.topics, topic],
            currentTopic: topic,
          }));
          
          // Sync to IndexedDB
          if (typeof window !== 'undefined') {
            import('@/lib/indexeddb').then(({ dbManager }) => {
              dbManager.create('topics', topic).catch(console.error);
            });
          }
          
          return topic;
        },
        
        updateTopic: (id, updates) => {
          let updatedTopic: Topic | undefined;
          
          set((state) => {
            const newTopics = state.topics.map((topic) => {
              if (topic.id === id) {
                updatedTopic = { ...topic, ...updates, updatedAt: Date.now() };
                return updatedTopic;
              }
              return topic;
            });
            
            return {
              topics: newTopics,
              currentTopic: state.currentTopic?.id === id ? updatedTopic : state.currentTopic,
            };
          });
          
          // Sync to IndexedDB
          if (updatedTopic && typeof window !== 'undefined') {
            import('@/lib/indexeddb').then(({ dbManager }) => {
              dbManager.update('topics', updatedTopic!).catch(console.error);
            });
          }
        },
        
        deleteTopic: (id) => {
          set((state) => ({
            topics: state.topics.filter((topic) => topic.id !== id),
            currentTopic: state.currentTopic?.id === id ? undefined : state.currentTopic,
          }));
          
          // Sync to IndexedDB
          if (typeof window !== 'undefined') {
            import('@/lib/indexeddb').then(({ dbManager }) => {
              // Delete topic and all related data
              dbManager.delete('topics', id).catch(console.error);
              
              // Clean up related data
              dbManager.getAll('notes', 'topicId', id).then(notes => {
                notes.forEach(note => dbManager.delete('notes', note.id));
              });
              dbManager.getAll('messages', 'topicId', id).then(messages => {
                messages.forEach(message => dbManager.delete('messages', message.id));
              });
              dbManager.getAll('flashcards', 'topicId', id).then(flashcards => {
                flashcards.forEach(flashcard => dbManager.delete('flashcards', flashcard.id));
              });
            });
          }
        },
        
        // Chat actions
        addMessage: (topicId, messageData) => {
          const message: ChatMessage = {
            id: uuidv4(),
            timestamp: Date.now(),
            topicId,
            ...messageData,
          };
          
          set((state) => ({
            topics: state.topics.map((topic) =>
              topic.id === topicId
                ? { 
                    ...topic, 
                    chatHistory: [...topic.chatHistory, message],
                    updatedAt: Date.now(),
                  }
                : topic
            ),
            currentTopic: state.currentTopic?.id === topicId
              ? {
                  ...state.currentTopic,
                  chatHistory: [...state.currentTopic.chatHistory, message],
                  updatedAt: Date.now(),
                }
              : state.currentTopic,
          }));
          
          // Sync to IndexedDB
          if (typeof window !== 'undefined') {
            import('@/lib/indexeddb').then(({ dbManager }) => {
              dbManager.create('messages', message).catch(console.error);
            });
          }
        },
        
        updateMessage: (topicId, messageId, updates) => {
          let updatedMessage: ChatMessage | undefined;
          
          set((state) => ({
            topics: state.topics.map((topic) =>
              topic.id === topicId
                ? {
                    ...topic,
                    chatHistory: topic.chatHistory.map((msg) => {
                      if (msg.id === messageId) {
                        updatedMessage = { ...msg, ...updates };
                        return updatedMessage;
                      }
                      return msg;
                    }),
                    updatedAt: Date.now(),
                  }
                : topic
            ),
            currentTopic: state.currentTopic?.id === topicId
              ? {
                  ...state.currentTopic,
                  chatHistory: state.currentTopic.chatHistory.map((msg) => {
                    if (msg.id === messageId) {
                      updatedMessage = { ...msg, ...updates };
                      return updatedMessage;
                    }
                    return msg;
                  }),
                  updatedAt: Date.now(),
                }
              : state.currentTopic,
          }));
          
          // Sync to IndexedDB
          if (updatedMessage && typeof window !== 'undefined') {
            import('@/lib/indexeddb').then(({ dbManager }) => {
              dbManager.update('messages', updatedMessage!).catch(console.error);
            });
          }
        },
        
        // Notes actions
        addNote: (topicId, noteData) => {
          const note: Note = {
            id: uuidv4(),
            createdAt: Date.now(),
            updatedAt: Date.now(),
            ...noteData,
            topicId,
            tags: noteData.tags || [],
          };
          
          set((state) => ({
            topics: state.topics.map((topic) =>
              topic.id === topicId
                ? { 
                    ...topic, 
                    notes: [...topic.notes, note],
                    updatedAt: Date.now(),
                  }
                : topic
            ),
            currentTopic: state.currentTopic?.id === topicId
              ? {
                  ...state.currentTopic,
                  notes: [...state.currentTopic.notes, note],
                  updatedAt: Date.now(),
                }
              : state.currentTopic,
          }));
          
          // Sync to IndexedDB
          if (typeof window !== 'undefined') {
            import('@/lib/indexeddb').then(({ dbManager }) => {
              dbManager.create('notes', note).catch(console.error);
            });
          }
          
          return note;
        },
        
        updateNote: (noteId, updates) => {
          let updatedNote: Note | undefined;
          
          set((state) => ({
            topics: state.topics.map((topic) => ({
              ...topic,
              notes: topic.notes.map((note) => {
                if (note.id === noteId) {
                  updatedNote = { ...note, ...updates, updatedAt: Date.now() };
                  return updatedNote;
                }
                return note;
              }),
            })),
            currentTopic: state.currentTopic
              ? {
                  ...state.currentTopic,
                  notes: state.currentTopic.notes.map((note) => {
                    if (note.id === noteId) {
                      updatedNote = { ...note, ...updates, updatedAt: Date.now() };
                      return updatedNote;
                    }
                    return note;
                  }),
                }
              : undefined,
          }));
          
          // Sync to IndexedDB
          if (updatedNote && typeof window !== 'undefined') {
            import('@/lib/indexeddb').then(({ dbManager }) => {
              dbManager.update('notes', updatedNote!).catch(console.error);
            });
          }
        },
        
        deleteNote: (noteId) => {
          set((state) => ({
            topics: state.topics.map((topic) => ({
              ...topic,
              notes: topic.notes.filter((note) => note.id !== noteId),
            })),
            currentTopic: state.currentTopic
              ? {
                  ...state.currentTopic,
                  notes: state.currentTopic.notes.filter((note) => note.id !== noteId),
                }
              : undefined,
          }));
          
          // Sync to IndexedDB
          if (typeof window !== 'undefined') {
            import('@/lib/indexeddb').then(({ dbManager }) => {
              dbManager.delete('notes', noteId).catch(console.error);
            });
          }
        },
        
        // Flashcards actions
        addFlashcard: (topicId, flashcardData) => {
          const flashcard: Flashcard = {
            id: uuidv4(),
            createdAt: Date.now(),
            ...flashcardData,
            topicId,
            difficulty: flashcardData.difficulty || 0,
            reviewCount: 0,
            correctCount: 0,
          };
          
          set((state) => ({
            topics: state.topics.map((topic) =>
              topic.id === topicId
                ? { 
                    ...topic, 
                    flashcards: [...topic.flashcards, flashcard],
                    updatedAt: Date.now(),
                  }
                : topic
            ),
            currentTopic: state.currentTopic?.id === topicId
              ? {
                  ...state.currentTopic,
                  flashcards: [...state.currentTopic.flashcards, flashcard],
                  updatedAt: Date.now(),
                }
              : state.currentTopic,
          }));
          
          // Sync to IndexedDB
          if (typeof window !== 'undefined') {
            import('@/lib/indexeddb').then(({ dbManager }) => {
              dbManager.create('flashcards', flashcard).catch(console.error);
            });
          }
          
          return flashcard;
        },
        
        updateFlashcard: (flashcardId, updates) => {
          let updatedFlashcard: Flashcard | undefined;
          
          set((state) => ({
            topics: state.topics.map((topic) => ({
              ...topic,
              flashcards: topic.flashcards.map((flashcard) => {
                if (flashcard.id === flashcardId) {
                  updatedFlashcard = { ...flashcard, ...updates };
                  return updatedFlashcard;
                }
                return flashcard;
              }),
            })),
            currentTopic: state.currentTopic
              ? {
                  ...state.currentTopic,
                  flashcards: state.currentTopic.flashcards.map((flashcard) => {
                    if (flashcard.id === flashcardId) {
                      updatedFlashcard = { ...flashcard, ...updates };
                      return updatedFlashcard;
                    }
                    return flashcard;
                  }),
                }
              : undefined,
          }));
          
          // Sync to IndexedDB
          if (updatedFlashcard && typeof window !== 'undefined') {
            import('@/lib/indexeddb').then(({ dbManager }) => {
              dbManager.update('flashcards', updatedFlashcard!).catch(console.error);
            });
          }
        },
        
        deleteFlashcard: (flashcardId) => {
          set((state) => ({
            topics: state.topics.map((topic) => ({
              ...topic,
              flashcards: topic.flashcards.filter((flashcard) => flashcard.id !== flashcardId),
            })),
            currentTopic: state.currentTopic
              ? {
                  ...state.currentTopic,
                  flashcards: state.currentTopic.flashcards.filter((flashcard) => flashcard.id !== flashcardId),
                }
              : undefined,
          }));
          
          // Sync to IndexedDB
          if (typeof window !== 'undefined') {
            import('@/lib/indexeddb').then(({ dbManager }) => {
              dbManager.delete('flashcards', flashcardId).catch(console.error);
            });
          }
        },
        
        // Search actions
        setSearchQuery: (query) => set({ searchQuery: query }),
        
        performSearch: (query) => {
          const state = get();
          if (!query.trim()) {
            set({ searchResults: [], searchQuery: query });
            return;
          }
          
          const results: SearchResult[] = [];
          const lowerQuery = query.toLowerCase();
          
          state.topics.forEach((topic) => {
            // Search in topic names
            if (topic.name.toLowerCase().includes(lowerQuery)) {
              results.push({
                type: 'topic',
                id: topic.id,
                title: topic.name,
                content: topic.description || '',
                timestamp: topic.createdAt,
                relevanceScore: 1.0,
              });
            }
            
            // Search in notes
            topic.notes.forEach((note) => {
              if (
                note.title.toLowerCase().includes(lowerQuery) ||
                note.content.toLowerCase().includes(lowerQuery)
              ) {
                results.push({
                  type: 'note',
                  id: note.id,
                  title: note.title,
                  content: note.content,
                  topicName: topic.name,
                  timestamp: note.createdAt,
                  relevanceScore: 0.8,
                });
              }
            });
            
            // Search in chat messages
            topic.chatHistory.forEach((message) => {
              if (message.content.toLowerCase().includes(lowerQuery)) {
                results.push({
                  type: 'message',
                  id: message.id,
                  title: `${message.role} message`,
                  content: message.content,
                  topicName: topic.name,
                  timestamp: message.timestamp,
                  relevanceScore: 0.6,
                });
              }
            });
            
            // Search in flashcards
            topic.flashcards.forEach((flashcard) => {
              if (
                flashcard.front.toLowerCase().includes(lowerQuery) ||
                flashcard.back.toLowerCase().includes(lowerQuery)
              ) {
                results.push({
                  type: 'flashcard',
                  id: flashcard.id,
                  title: flashcard.front,
                  content: flashcard.back,
                  topicName: topic.name,
                  timestamp: flashcard.createdAt,
                  relevanceScore: 0.7,
                });
              }
            });
          });
          
          // Sort by relevance score and timestamp
          results.sort((a, b) => {
            if (a.relevanceScore !== b.relevanceScore) {
              return b.relevanceScore - a.relevanceScore;
            }
            return b.timestamp - a.timestamp;
          });
          
          set({ searchResults: results, searchQuery: query });
        },

        // Enhanced search with IndexedDB integration
        performAdvancedSearch: async (query: string) => {
          if (!query.trim()) {
            set({ searchResults: [], searchQuery: query });
            return;
          }

          try {
            set({ isLoading: true });
            
            const { dbManager } = await import('@/lib/indexeddb');
            
            // Use IndexedDB search capabilities
            const searchResults = await dbManager.searchContent(query);
            
            // Convert to SearchResult format
            const formattedResults: SearchResult[] = await Promise.all(
              searchResults.map(async (result) => {
                let title = '';
                let content = '';
                let topicName = '';
                
                if (result.entityType === 'topics') {
                  const topic = await dbManager.read('topics', result.entityId);
                  title = topic?.name || 'Unknown Topic';
                  content = topic?.description || '';
                } else if (result.entityType === 'notes') {
                  const note = await dbManager.read('notes', result.entityId);
                  const topic = note ? await dbManager.read('topics', note.topicId) : null;
                  title = note?.title || 'Unknown Note';
                  content = note?.content || '';
                  topicName = topic?.name || '';
                } else if (result.entityType === 'messages') {
                  const message = await dbManager.read('messages', result.entityId);
                  const topic = message ? await dbManager.read('topics', message.topicId) : null;
                  title = `${message?.role} message` || 'Unknown Message';
                  content = message?.content || '';
                  topicName = topic?.name || '';
                } else if (result.entityType === 'flashcards') {
                  const flashcard = await dbManager.read('flashcards', result.entityId);
                  const topic = flashcard ? await dbManager.read('topics', flashcard.topicId) : null;
                  title = flashcard?.front || 'Unknown Flashcard';
                  content = flashcard?.back || '';
                  topicName = topic?.name || '';
                }
                
                return {
                  type: result.entityType.slice(0, -1) as SearchResult['type'], // Remove 's' from end
                  id: result.entityId,
                  title,
                  content,
                  topicName,
                  timestamp: result.lastIndexed,
                  relevanceScore: 1.0,
                };
              })
            );
            
            set({ 
              searchResults: formattedResults,
              searchQuery: query 
            });
            
          } catch (error) {
            console.error('Advanced search failed:', error);
            // Fallback to regular search
            get().performSearch(query);
          } finally {
            set({ isLoading: false });
          }
        },
        
        clearSearch: () => set({ searchQuery: '', searchResults: [] }),
        
        // Transfer actions
        setTransferData: (data) => set({ transferData: data }),
        
        processTransfer: async (transferId) => {
          const { transferData, addTopic } = get();
          if (!transferData || transferData.transferId !== transferId) {
            throw new Error('Transfer data not found or expired');
          }
          
          const topic = addTopic({
            name: transferData.childTopic,
            description: `Created from: ${transferData.selectedText.slice(0, 100)}...`,
            parentTopicId: transferData.parentTopic !== 'General Learning' 
              ? transferData.parentTopic 
              : undefined,
            source: transferData.source,
            chatHistory: transferData.chatHistory || [],
            notes: [],
            flashcards: [],
            status: 'active' as const,
            tags: [
              transferData.source.platform || 'web',
              transferData.source.learningPlatform || 'generic',
            ].filter(Boolean),
          });
          
          // Add initial context message
          get().addMessage(topic.id, {
            role: 'assistant',
            content: `Welcome to your ${transferData.childTopic} learning space! 

I received this context from your browser extension:
"${transferData.selectedText}"

${transferData.boardContent ? `\n**Board Content:**\n${transferData.boardContent.slice(0, 500)}...` : ''}

What would you like to explore about ${transferData.childTopic}?`,
          });
          
          // Clear transfer data after processing
          set({ transferData: undefined });
          
          return topic;
        },
        
        // UI actions
        setSidebarOpen: (open) => set({ sidebarOpen: open }),
        setActiveView: (view) => set({ activeView: view }),
        setLoading: (loading) => set({ isLoading: loading }),
        setError: (error) => set({ error }),
        
        // Topic hierarchy actions
        getTopicHierarchy: (topicId) => {
          const state = get();
          const hierarchy: Topic[] = [];
          const topic = state.topics.find(t => t.id === topicId);
          
          if (!topic) return hierarchy;
          
          hierarchy.unshift(topic);
          
          let currentTopic = topic;
          while (currentTopic.parentTopicId) {
            const parent = state.topics.find(t => t.id === currentTopic.parentTopicId);
            if (parent) {
              hierarchy.unshift(parent);
              currentTopic = parent;
            } else {
              break;
            }
          }
          
          return hierarchy;
        },
        
        getChildTopics: (parentTopicId) => {
          const state = get();
          return state.topics.filter(topic => topic.parentTopicId === parentTopicId);
        },
        
        // Utility actions
        exportTopic: async (topicId) => {
          const state = get();
          const topic = state.topics.find(t => t.id === topicId);
          if (!topic) throw new Error('Topic not found');
          
          const exportData = {
            version: '1.0.0',
            exportedAt: Date.now(),
            topic,
            metadata: {
              exportedBy: 'DoubtTree Web App',
              platform: 'web',
              totalSize: JSON.stringify(topic).length,
            },
          };
          
          return new Blob([JSON.stringify(exportData, null, 2)], {
            type: 'application/json',
          });
        },
        
        exportTopicPack: async (topicId) => {
          const state = get();
          const topic = state.topics.find(t => t.id === topicId);
          if (!topic) throw new Error('Topic not found');
          
          // Create a comprehensive export package
          const exportData = {
            version: '2.0.0',
            exportedAt: Date.now(),
            topic: {
              ...topic,
              // Include all related data
              notes: topic.notes || [],
              flashcards: topic.flashcards || [],
              chatHistory: topic.chatHistory || [],
              quiz: topic.quiz || null,
            },
            dependencies: [], // Future: include parent/child topics
            metadata: {
              exportedBy: 'DoubtTree AI',
              platform: 'web',
              topicName: topic.name,
              totalSize: JSON.stringify(topic).length,
              contentCounts: {
                notes: topic.notes.length,
                flashcards: topic.flashcards.length,
                messages: topic.chatHistory.length,
                hasQuiz: !!topic.quiz,
              },
              exportFeatures: [
                'complete-topic-data',
                'offline-compatible',
                'cross-platform-support',
                'peer-shareable'
              ],
            },
          };
          
          return new Blob([JSON.stringify(exportData, null, 2)], {
            type: 'application/json',
          });
        },
        
        importTopic: async (topicPack) => {
          const { addTopic } = get();
          const { topic } = topicPack;
          
          // Remove IDs to create new topic
          const { id, createdAt, updatedAt, ...topicData } = topic;
          
          return addTopic(topicData);
        },

        importTopicPack: async (file: File) => {
          const { addTopic } = get();
          
          try {
            const text = await file.text();
            const topicPack = JSON.parse(text);
            
            // Validate the topic pack
            if (!topicPack.version || !topicPack.topic) {
              throw new Error('Invalid topic pack format');
            }
            
            const { topic } = topicPack;
            
            // Create new topic with imported data
            const { id, createdAt, updatedAt, ...topicData } = topic;
            
            const newTopic = addTopic({
              ...topicData,
              name: `${topicData.name} (Imported)`,
              tags: [...(topicData.tags || []), 'imported'],
            });
            
            return {
              success: true,
              topic: newTopic,
              metadata: topicPack.metadata,
            };
            
          } catch (error) {
            console.error('Import failed:', error);
            throw new Error(`Failed to import topic pack: ${error instanceof Error ? error.message : 'Invalid file'}`);
          }
        },

        exportAdvancedTopicPack: async (topicId: string, options: any = {}) => {
          try {
            set({ isLoading: true });
            
            const { exportImportManager } = await import('@/lib/export-import-manager');
            await exportImportManager.downloadTopicPack(topicId);
            
            set({ 
              isLoading: false,
              error: undefined
            });
          } catch (error) {
            console.error('Export failed:', error);
            set({ 
              isLoading: false,
              error: error instanceof Error ? error.message : 'Export failed'
            });
            throw error;
          }
        },

        importAdvancedTopicPack: async (file: File, options: any = {}) => {
          try {
            set({ isLoading: true });
            
            const { exportImportManager } = await import('@/lib/export-import-manager');
            const result = await exportImportManager.importTopicPack(file, options);
            
            if (result.success && result.topicId) {
              // Refresh data from IndexedDB
              await get().loadFromIndexedDB();
              
              // Set the imported topic as current
              const importedTopic = get().topics.find(t => t.id === result.topicId);
              if (importedTopic) {
                set({ currentTopic: importedTopic });
              }
            }
            
            set({ 
              isLoading: false,
              error: result.errors.length > 0 ? result.errors[0] : undefined
            });
            
            return result;
          } catch (error) {
            console.error('Import failed:', error);
            set({ 
              isLoading: false,
              error: error instanceof Error ? error.message : 'Import failed'
            });
            throw error;
          }
        },
        
        // AI-powered features
        generateRevisionNotes: async (topicId: string) => {
          const state = get();
          const topic = state.topics.find(t => t.id === topicId);
          if (!topic) throw new Error('Topic not found');

          try {
            set({ isLoading: true });
            
            // Extract content for revision
            const content = extractContentForRevision(topic);
            
            const prompt = `Create comprehensive revision notes for "${topic.name}" based on this content:

${content}

Generate 4 different types of revision notes:
1. Key Concepts Summary (brief bullet points)
2. Important Definitions (term: definition format)
3. Quick Review Questions (Q: A: format)
4. Memory Aids (mnemonics, analogies, examples)

Return as JSON:
{
  "summary": ["Key point 1", "Key point 2", ...],
  "definitions": [{"term": "...", "definition": "..."}],
  "questions": [{"question": "...", "answer": "..."}],
  "memoryAids": [{"type": "mnemonic|analogy|example", "content": "..."}]
}`;

            const response = await fetch('/api/chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                messages: [{ role: 'user', content: prompt }],
                model: 'llama-3.1-8b-instant',
              }),
            });

            if (!response.ok) throw new Error('AI service unavailable');
            
            const data = await response.json();
            const content_result = data.choices?.[0]?.message?.content;
            
            if (content_result) {
              const jsonMatch = content_result.match(/\{[\s\S]*\}/);
              if (jsonMatch) {
                const revisionData = JSON.parse(jsonMatch[0]);
                
                // Add revision notes to topic
                state.addNote(topicId, {
                  title: 'Key Concepts Summary',
                  content: revisionData.summary.map((item: string) => `• ${item}`).join('\n'),
                  type: 'summary',
                  tags: ['ai-generated', 'revision'],
                });
                state.addNote(topicId, {
                  title: 'Important Definitions',
                  content: revisionData.definitions.map((def: any) => `**${def.term}**: ${def.definition}`).join('\n\n'),
                  type: 'definition',
                  tags: ['ai-generated', 'revision'],
                });
                state.addNote(topicId, {
                  title: 'Quick Review Questions',
                  content: revisionData.questions.map((qa: any) => `**Q:** ${qa.question}\n**A:** ${qa.answer}`).join('\n\n'),
                  type: 'question',
                  tags: ['ai-generated', 'revision'],
                });
                state.addNote(topicId, {
                  title: 'Memory Aids',
                  content: revisionData.memoryAids.map((aid: any) => `**${aid.type.toUpperCase()}:** ${aid.content}`).join('\n\n'),
                  type: 'insight',
                  tags: ['ai-generated', 'revision'],
                });
              }
            }
          } catch (error) {
            console.error('Revision generation failed:', error);
            set({ error: error instanceof Error ? error.message : 'Failed to generate revision notes' });
            throw error;
          } finally {
            set({ isLoading: false });
          }
        },
        generateSmartFlashcards: async (topicId: string) => {
          const state = get();
          const topic = state.topics.find(t => t.id === topicId);
          if (!topic) throw new Error('Topic not found');

          try {
            set({ isLoading: true });
            
            const content = extractContentForRevision(topic);
            
            const prompt = `Create 8 high-quality flashcards for "${topic.name}" based on this content:

${content}

Create a mix of:
- Definition cards (What is X?)
- Concept application cards (How/When/Why would you use X?)
- Comparison cards (What's the difference between X and Y?)
- Example cards (Give an example of X)

Return as JSON array:
[
  {
    "front": "Clear, concise question",
    "back": "Complete but concise answer",
    "difficulty": "easy|medium|hard"
  }
]`;

            const response = await fetch('/api/chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                messages: [{ role: 'user', content: prompt }],
                model: 'llama-3.1-8b-instant',
              }),
            });

            if (!response.ok) throw new Error('AI service unavailable');
            
            const data = await response.json();
            const content_result = data.choices?.[0]?.message?.content;
            
            if (content_result) {
              const jsonMatch = content_result.match(/\[[\s\S]*\]/);
              if (jsonMatch) {
                const flashcards = JSON.parse(jsonMatch[0]);
                
                // Add flashcards to topic
                flashcards.forEach((card: any) => {
                  state.addFlashcard(topicId, {
                    front: card.front,
                    back: card.back,
                    difficulty: card.difficulty === 'easy' ? 0 : card.difficulty === 'medium' ? 1 : 2,
                  });
                });
              }
            }
          } catch (error) {
            console.error('Flashcard generation failed:', error);
            set({ error: error instanceof Error ? error.message : 'Failed to generate flashcards' });
            throw error;
          } finally {
            set({ isLoading: false });
          }
        },
        
        // IndexedDB integration
        syncToIndexedDB: async () => {
          const state = get();
          try {
            const { dbManager } = await import('@/lib/indexeddb');
            
            // Sync all topics to IndexedDB
            for (const topic of state.topics) {
              await dbManager.update('topics', topic);
              
              // Sync related data
              for (const note of topic.notes) {
                await dbManager.update('notes', note);
              }
              
              for (const message of topic.chatHistory) {
                await dbManager.update('messages', message);
              }
              
              for (const flashcard of topic.flashcards) {
                await dbManager.update('flashcards', flashcard);
              }
              
              if (topic.quiz) {
                await dbManager.update('quizzes', topic.quiz);
              }
            }
          } catch (error) {
            console.error('Failed to sync to IndexedDB:', error);
          }
        },
        loadFromIndexedDB: async () => {
          try {
            const { dbManager } = await import('@/lib/indexeddb');
            
            // Load all topics with related data
            const topics = await dbManager.getAll('topics');
            
            const enrichedTopics = await Promise.all(
              topics.map(async (topic) => {
                const [notes, messages, flashcards, quizzes] = await Promise.all([
                  dbManager.getAll('notes', 'topicId', topic.id),
                  dbManager.getAll('messages', 'topicId', topic.id),
                  dbManager.getAll('flashcards', 'topicId', topic.id),
                  dbManager.getAll('quizzes', 'topicId', topic.id),
                ]);

                return {
                  ...topic,
                  notes,
                  chatHistory: messages.sort((a, b) => a.timestamp - b.timestamp),
                  flashcards,
                  quiz: quizzes[0] || null,
                };
              })
            );

            set({ topics: enrichedTopics });
          } catch (error) {
            console.error('Failed to load from IndexedDB:', error);
          }
        },
        
        clearAllData: () => {
          set({
            topics: [],
            currentTopic: undefined,
            searchQuery: '',
            searchResults: [],
            transferData: undefined,
            error: undefined,
          });
          
          // Also clear IndexedDB
          if (typeof window !== 'undefined') {
            import('@/lib/indexeddb').then(({ dbManager }) => {
              ['topics', 'notes', 'messages', 'flashcards', 'quizzes'].forEach(async (store) => {
                try {
                  await dbManager.clearStore(store as any);
                } catch (error) {
                  console.error(`Failed to clear ${store}:`, error);
                }
              });
            });
          }
        },
      };
    },
    {
      name: 'doubttree-app-store',
      storage: createJSONStorage(() => {
        // Use simplified storage for Zustand persistence
        // IndexedDB integration is handled separately through our dbManager
        if (typeof window !== 'undefined') {
          return {
            getItem: async (key: string): Promise<string | null> => {
              try {
                return localStorage.getItem(key);
              } catch (error) {
                console.error('localStorage getItem error:', error);
                return null;
              }
            },
            setItem: async (key: string, value: string): Promise<void> => {
              try {
                localStorage.setItem(key, value);
              } catch (error) {
                console.error('localStorage setItem error:', error);
              }
            },
            removeItem: async (key: string): Promise<void> => {
              try {
                localStorage.removeItem(key);
              } catch (error) {
                console.error('localStorage removeItem error:', error);
              }
            },
          };
        }
        
        // Fallback for SSR
        return {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        };
      }),
    }
  )
);