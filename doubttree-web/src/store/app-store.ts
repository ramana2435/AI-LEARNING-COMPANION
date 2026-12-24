'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { 
  AppState, 
  Topic, 
  ChatMessage, 
  Note, 
  Flashcard, 
  DoubtTreeTransfer,
  SearchResult,
  LearningProfile,
  AcademicPerformance,
  LearningBehavior,
  PersonalizedStudyPlan,
  LearningResource,
  PersonalizedInsight,
  AdaptiveLearningData,
  QuizAttempt,
  StudySession
} from '@/types';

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
  performAdvancedSearch: (query: string) => void;
  clearSearch: () => void;
  
  // Transfer actions
  setTransferData: (data: DoubtTreeTransfer | undefined) => void;
  processTransfer: (transferId: string) => Promise<Topic>;
  
  // Topic hierarchy actions
  getTopicHierarchy: () => any[];
  getChildTopics: (parentId: string) => Topic[];
  
  // Export/Import actions
  exportTopicPack: (topicId: string) => Promise<Blob>;
  importTopicPack: (file: File) => Promise<{ topic: Topic }>;
  exportAdvancedTopicPack: (topicId: string, options: any) => Promise<void>;
  importAdvancedTopicPack: (file: File, options: any) => Promise<any>;
  
  // AI-powered learning actions
  generateRevisionNotes: (topicId: string) => Promise<void>;
  generateSmartFlashcards: (topicId: string) => Promise<void>;
  
  // UI actions
  setSidebarOpen: (open: boolean) => void;
  setActiveView: (view: AppState['activeView']) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | undefined) => void;
  
  // PS-41 Personalized Learning Actions
  setLearningProfile: (profile: LearningProfile) => void;
  updateLearningProfile: (updates: Partial<LearningProfile>) => void;
  addAcademicPerformance: (performance: Omit<AcademicPerformance, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateAcademicPerformance: (id: string, updates: Partial<AcademicPerformance>) => void;
  deleteAcademicPerformance: (id: string) => void;
  analyzeLearningBehavior: () => Promise<void>;
  generatePersonalizedStudyPlan: () => Promise<void>;
  generateLearningResources: (topics: string[]) => Promise<void>;
  updateAdaptiveLearning: (topicId: string, performance: number) => void;
  generatePersonalizedInsights: () => Promise<void>;
  markStudyTaskCompleted: (taskId: string) => void;
  acknowledgeInsight: (insightId: string) => void;
  
  // Quiz Attempt Tracking Actions
  addQuizAttempt: (attempt: Omit<QuizAttempt, 'id'>) => void;
  getQuizAttempts: (topicId?: string) => QuizAttempt[];
  getQuizRankings: () => Array<{ topicName: string; percentage: number; timeSpent: number; violations: number; timestamp: number }>;
  
  // Study Session Tracking Actions
  startStudySession: (topicId?: string) => void;
  endStudySession: () => void;
  getStudyTime: (topicId?: string) => number;
  getTotalStudyTime: () => number;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Initial state
      topics: [],
      searchQuery: '',
      searchResults: [],
      isLoading: false,
      sidebarOpen: true,
      activeView: 'chat' as const,
      
      // PS-41 Personalized Learning State
      academicPerformance: [],
      learningResources: [],
      personalizedInsights: [],
      adaptiveLearningData: [],
      
      // Quiz Attempt Tracking State
      quizAttempts: [],
      
      // Study Session Tracking State
      studySessions: [],
      
      // Basic actions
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
        
        return topic;
      },
      
      updateTopic: (id, updates) => {
        set((state) => {
          const updatedTopics = state.topics.map((topic) => 
            topic.id === id ? { ...topic, ...updates, updatedAt: Date.now() } : topic
          );
          
          // Also update currentTopic if it matches
          const updatedCurrentTopic = state.currentTopic?.id === id
            ? updatedTopics.find(t => t.id === id)
            : state.currentTopic;
          
          return {
            topics: updatedTopics,
            currentTopic: updatedCurrentTopic,
          };
        });
      },
      
      deleteTopic: (id) => {
        set((state) => ({
          topics: state.topics.filter((topic) => topic.id !== id),
          currentTopic: state.currentTopic?.id === id ? undefined : state.currentTopic,
        }));
      },
      
      // Chat actions
      addMessage: (topicId, messageData) => {
        const message: ChatMessage = {
          id: uuidv4(),
          timestamp: Date.now(),
          topicId,
          ...messageData,
        };
        
        set((state) => {
          const updatedTopics = state.topics.map((topic) =>
            topic.id === topicId
              ? { 
                  ...topic, 
                  chatHistory: [...topic.chatHistory, message],
                  updatedAt: Date.now(),
                }
              : topic
          );
          
          // Also update currentTopic if it matches
          const updatedCurrentTopic = state.currentTopic?.id === topicId
            ? updatedTopics.find(t => t.id === topicId)
            : state.currentTopic;
          
          return {
            topics: updatedTopics,
            currentTopic: updatedCurrentTopic,
          };
        });
      },
      
      updateMessage: (topicId, messageId, updates) => {
        set((state) => {
          const updatedTopics = state.topics.map((topic) =>
            topic.id === topicId
              ? {
                  ...topic,
                  chatHistory: topic.chatHistory.map((msg) =>
                    msg.id === messageId ? { ...msg, ...updates } : msg
                  ),
                  updatedAt: Date.now(),
                }
              : topic
          );
          
          // Also update currentTopic if it matches
          const updatedCurrentTopic = state.currentTopic?.id === topicId
            ? updatedTopics.find(t => t.id === topicId)
            : state.currentTopic;
          
          return {
            topics: updatedTopics,
            currentTopic: updatedCurrentTopic,
          };
        });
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
        
        set((state) => {
          const updatedTopics = state.topics.map((topic) =>
            topic.id === topicId
              ? { 
                  ...topic, 
                  notes: [...topic.notes, note],
                  updatedAt: Date.now(),
                }
              : topic
          );
          
          // Also update currentTopic if it matches
          const updatedCurrentTopic = state.currentTopic?.id === topicId
            ? updatedTopics.find(t => t.id === topicId)
            : state.currentTopic;
          
          return {
            topics: updatedTopics,
            currentTopic: updatedCurrentTopic,
          };
        });
        
        return note;
      },
      
      updateNote: (noteId, updates) => {
        set((state) => {
          const updatedTopics = state.topics.map((topic) => ({
            ...topic,
            notes: topic.notes.map((note) =>
              note.id === noteId 
                ? { ...note, ...updates, updatedAt: Date.now() }
                : note
            ),
            updatedAt: Date.now(),
          }));
          
          // Also update currentTopic if needed
          const updatedCurrentTopic = state.currentTopic
            ? updatedTopics.find(t => t.id === state.currentTopic!.id)
            : undefined;
          
          return {
            topics: updatedTopics,
            currentTopic: updatedCurrentTopic,
          };
        });
      },
      
      deleteNote: (noteId) => {
        set((state) => {
          const updatedTopics = state.topics.map((topic) => ({
            ...topic,
            notes: topic.notes.filter((note) => note.id !== noteId),
            updatedAt: Date.now(), // Mark as updated
          }));

          // Also update currentTopic if it has the deleted note
          const updatedCurrentTopic = state.currentTopic
            ? updatedTopics.find(t => t.id === state.currentTopic!.id)
            : undefined;

          return {
            topics: updatedTopics,
            currentTopic: updatedCurrentTopic,
          };
        });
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
        
        set((state) => {
          const updatedTopics = state.topics.map((topic) =>
            topic.id === topicId
              ? { 
                  ...topic, 
                  flashcards: [...topic.flashcards, flashcard],
                  updatedAt: Date.now(),
                }
              : topic
          );
          
          // Also update currentTopic if it matches
          const updatedCurrentTopic = state.currentTopic?.id === topicId
            ? updatedTopics.find(t => t.id === topicId)
            : state.currentTopic;
          
          return {
            topics: updatedTopics,
            currentTopic: updatedCurrentTopic,
          };
        });
        
        return flashcard;
      },
      
      updateFlashcard: (flashcardId, updates) => {
        set((state) => {
          const updatedTopics = state.topics.map((topic) => ({
            ...topic,
            flashcards: topic.flashcards.map((flashcard) =>
              flashcard.id === flashcardId ? { ...flashcard, ...updates } : flashcard
            ),
            updatedAt: Date.now(),
          }));
          
          // Also update currentTopic if needed
          const updatedCurrentTopic = state.currentTopic
            ? updatedTopics.find(t => t.id === state.currentTopic!.id)
            : undefined;
          
          return {
            topics: updatedTopics,
            currentTopic: updatedCurrentTopic,
          };
        });
      },
      
      deleteFlashcard: (flashcardId) => {
        set((state) => {
          const updatedTopics = state.topics.map((topic) => ({
            ...topic,
            flashcards: topic.flashcards.filter((flashcard) => flashcard.id !== flashcardId),
            updatedAt: Date.now(),
          }));
          
          // Also update currentTopic if needed
          const updatedCurrentTopic = state.currentTopic
            ? updatedTopics.find(t => t.id === state.currentTopic!.id)
            : undefined;
          
          return {
            topics: updatedTopics,
            currentTopic: updatedCurrentTopic,
          };
        });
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
            if (note.title.toLowerCase().includes(lowerQuery) || note.content.toLowerCase().includes(lowerQuery)) {
              results.push({
                type: 'note',
                id: note.id,
                title: note.title,
                content: note.content,
                timestamp: note.createdAt,
                relevanceScore: 0.9,
                topicName: topic.name,
              });
            }
          });
          
          // Search in messages
          topic.chatHistory.forEach((message) => {
            if (message.content.toLowerCase().includes(lowerQuery)) {
              results.push({
                type: 'message',
                id: message.id,
                title: `${message.role} message`,
                content: message.content,
                timestamp: message.timestamp,
                relevanceScore: 0.8,
                topicName: topic.name,
              });
            }
          });
          
          // Search in flashcards
          topic.flashcards.forEach((flashcard) => {
            if (flashcard.front.toLowerCase().includes(lowerQuery) || flashcard.back.toLowerCase().includes(lowerQuery)) {
              results.push({
                type: 'flashcard',
                id: flashcard.id,
                title: flashcard.front,
                content: flashcard.back,
                timestamp: flashcard.createdAt,
                relevanceScore: 0.7,
                topicName: topic.name,
              });
            }
          });
        });
        
        set({ searchResults: results, searchQuery: query });
      },
      
      performAdvancedSearch: (query) => {
        // For now, use the same as regular search
        // In the future, this could use AI to enhance search
        get().performSearch(query);
      },
      
      clearSearch: () => set({ searchQuery: '', searchResults: [] }),
      
      // Transfer actions
      setTransferData: (data) => set({ transferData: data }),
      
      processTransfer: async (transferId) => {
        const state = get();
        const transfer = state.transferData;
        
        if (!transfer || transfer.transferId !== transferId) {
          throw new Error('Transfer data not found');
        }
        
        // Create topic from transfer
        const topic = get().addTopic({
          name: transfer.childTopic,
          description: `Transferred from ${transfer.source.platform || transfer.source.domain}`,
          parentTopicId: transfer.parentTopic !== 'General Learning' ? transfer.parentTopic : undefined,
          tags: ['extension-transfer', transfer.source.platform || transfer.source.domain],
          notes: [],
          flashcards: [],
          chatHistory: [],
          status: 'active',
        });
        
        // Add initial message with context
        const contextInfo = transfer.metadata.hasContext 
          ? `**Context from ${transfer.source.platform || transfer.source.domain}:**\n${transfer.source.title}\n\n`
          : '';
        
        get().addMessage(topic.id, {
          role: 'assistant',
          content: `I've received your doubt about "${transfer.childTopic}" from ${transfer.source.platform || transfer.source.domain}!\n\n${transfer.selectedText ? `**Selected Text:**\n${transfer.selectedText}\n\n` : ''}${contextInfo}What would you like to know?`,
        });
        
        // Clear transfer data
        set({ transferData: undefined });
        
        return topic;
      },
      
      getTopicHierarchy: () => {
        const state = get();
        return state.topics.filter(topic => !topic.parentTopicId);
      },
      
      getChildTopics: (parentId) => {
        const state = get();
        return state.topics.filter(topic => topic.parentTopicId === parentId);
      },
      
      // Export/Import actions
      exportTopicPack: async (topicId) => {
        const state = get();
        const topic = state.topics.find(t => t.id === topicId);
        
        if (!topic) {
          throw new Error('Topic not found');
        }
        
        const pack = {
          version: '1.0',
          exportedAt: Date.now(),
          topic,
        };
        
        const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
        return blob;
      },
      
      importTopicPack: async (file) => {
        const text = await file.text();
        const pack = JSON.parse(text);
        
        if (!pack.topic) {
          throw new Error('Invalid topic pack format');
        }
        
        // Create new topic with new ID
        const topic = get().addTopic({
          ...pack.topic,
          name: `${pack.topic.name} (imported)`,
        });
        
        return { topic };
      },
      
      exportAdvancedTopicPack: async (topicId, options) => {
        const blob = await get().exportTopicPack(topicId);
        
        // Create download link
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const state = get();
        const topic = state.topics.find(t => t.id === topicId);
        a.download = `${topic?.name.replace(/[^a-z0-9]/gi, '_')}_advanced_pack.${options.format === 'zip' ? 'zip' : 'json'}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      },
      
      importAdvancedTopicPack: async (file, options) => {
        const result = await get().importTopicPack(file);
        
        return {
          success: true,
          metadata: {
            title: result.topic.name,
          },
          imported: {
            notes: result.topic.notes.length,
            flashcards: result.topic.flashcards.length,
            messages: result.topic.chatHistory.length,
            quizzes: result.topic.quiz ? 1 : 0,
          },
          warnings: [],
          errors: [],
        };
      },
      
      // AI-powered learning actions
      generateRevisionNotes: async (topicId) => {
        const state = get();
        const topic = state.topics.find(t => t.id === topicId);
        
        if (!topic) {
          throw new Error('Topic not found');
        }
        
        // Generate revision notes from chat history
        const revisionContent = `# Revision Notes: ${topic.name}\n\n${topic.chatHistory
          .filter(msg => msg.role === 'assistant')
          .map(msg => msg.content)
          .join('\n\n---\n\n')}`;
        
        get().addNote(topicId, {
          title: `Revision Notes - ${new Date().toLocaleDateString()}`,
          content: revisionContent,
          type: 'summary',
          tags: ['revision', 'ai-generated'],
        });
      },
      
      generateSmartFlashcards: async (topicId) => {
        const state = get();
        const topic = state.topics.find(t => t.id === topicId);
        
        if (!topic) {
          throw new Error('Topic not found');
        }
        
        // Generate smart flashcards from chat history
        const messages = topic.chatHistory.filter(msg => msg.role === 'assistant');
        
        messages.slice(0, 5).forEach((msg, index) => {
          const lines = msg.content.split('\n').filter(line => line.trim());
          if (lines.length >= 2) {
            get().addFlashcard(topicId, {
              front: lines[0],
              back: lines.slice(1).join('\n'),
              difficulty: 0.5,
            });
          }
        });
      },
      
      // UI actions
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setActiveView: (view) => set({ activeView: view }),
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      
      // PS-41 Personalized Learning Actions
      setLearningProfile: (profile) => {
        set({ learningProfile: { ...profile, updatedAt: Date.now() } });
      },
      
      updateLearningProfile: (updates) => {
        set((state) => ({
          learningProfile: state.learningProfile
            ? { ...state.learningProfile, ...updates, updatedAt: Date.now() }
            : undefined
        }));
      },
      
      addAcademicPerformance: (performanceData) => {
        const performance: AcademicPerformance = {
          id: uuidv4(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
          ...performanceData,
          percentage: Math.round((performanceData.marksObtained / performanceData.totalMarks) * 100),
        };
        
        set((state) => ({
          academicPerformance: [...state.academicPerformance, performance]
        }));
      },
      
      updateAcademicPerformance: (id, updates) => {
        set((state) => ({
          academicPerformance: state.academicPerformance.map(perf => 
            perf.id === id 
              ? { 
                  ...perf, 
                  ...updates, 
                  percentage: updates.marksObtained && updates.totalMarks 
                    ? Math.round((updates.marksObtained / updates.totalMarks) * 100)
                    : perf.percentage,
                  updatedAt: Date.now() 
                }
              : perf
          )
        }));
      },
      
      deleteAcademicPerformance: (id) => {
        set((state) => ({
          academicPerformance: state.academicPerformance.filter(perf => perf.id !== id)
        }));
      },
      
      analyzeLearningBehavior: async () => {
        const state = get();
        
        const behavior: LearningBehavior = {
          id: uuidv4(),
          topicsCreated: state.topics.length,
          topicsOpened: state.topics.length,
          doubtsAsked: state.topics.reduce((sum, topic) => sum + topic.chatHistory.filter(msg => msg.role === 'user').length, 0),
          doubtsSolved: state.topics.reduce((sum, topic) => sum + topic.chatHistory.filter(msg => msg.role === 'assistant').length, 0),
          totalStudyTime: 0,
          quizAttempts: state.topics.filter(topic => topic.quiz?.completedAt).length,
          averageQuizScore: state.topics.reduce((sum, topic) => sum + (topic.quiz?.score || 0), 0) / Math.max(1, state.topics.filter(topic => topic.quiz?.score).length),
          notesGenerated: state.topics.reduce((sum, topic) => sum + topic.notes.length, 0),
          revisionActivity: state.topics.reduce((sum, topic) => sum + topic.flashcards.length, 0),
          topicsCompleted: state.topics.filter(topic => topic.status === 'completed').length,
          studyStreak: 1,
          
          strongTopics: state.topics
            .filter(topic => topic.quiz?.score && topic.quiz.score >= 80)
            .map(topic => topic.name)
            .slice(0, 5),
          
          weakTopics: state.topics
            .filter(topic => topic.quiz?.score && topic.quiz.score < 60)
            .map(topic => topic.name)
            .slice(0, 5),
            
          frequentlyStudiedTopics: state.topics
            .sort((a, b) => b.chatHistory.length - a.chatHistory.length)
            .slice(0, 5)
            .map(topic => topic.name),
            
          topicsRequiringRevision: state.topics
            .filter(topic => topic.status === 'active' && topic.chatHistory.length > 0)
            .slice(0, 5)
            .map(topic => topic.name),
            
          frequentlyRevisitedTopics: state.topics
            .filter(topic => topic.flashcards.length > 0)
            .slice(0, 5)
            .map(topic => topic.name),
          
          preferredStudyTime: 'evening',
          averageSessionLength: 30,
          lastUpdated: Date.now()
        };
        
        set({ learningBehavior: behavior });
      },
      
      generatePersonalizedStudyPlan: async () => {
        const state = get();
        
        if (!state.learningProfile || !state.learningBehavior) {
          return;
        }
        
        const tasks: any[] = [];
        let taskCounter = 1;
        
        // Add tasks for weak subjects
        state.learningProfile.weakSubjects.forEach(subject => {
          tasks.push({
            id: `task-${taskCounter++}`,
            taskType: 'study',
            subject: subject,
            topic: `${subject} fundamentals`,
            duration: 45,
            priority: 'high',
            difficulty: 'medium',
            completed: false
          });
        });
        
        const studyPlan = {
          id: uuidv4(),
          planDate: Date.now(),
          totalDuration: tasks.reduce((sum, task) => sum + task.duration, 0),
          tasks,
          createdAt: Date.now(),
          completedTasks: 0,
          totalTasks: tasks.length,
          completionPercentage: 0
        };
        
        set({ currentStudyPlan: studyPlan });
      },
      
      generateLearningResources: async (topics) => {
        const resources: LearningResource[] = [];
        
        topics.forEach((topic, index) => {
          resources.push({
            id: `resource-${index + 1}`,
            title: `${topic} - Comprehensive Guide`,
            type: 'tutorial',
            subject: topic,
            topic: topic,
            description: `Complete tutorial covering ${topic} concepts and examples.`,
            difficulty: 'intermediate',
            estimatedTime: 45,
            relevanceScore: 0.9,
            source: 'DoubtTree AI'
          });
        });
        
        set({ learningResources: resources });
      },
      
      updateAdaptiveLearning: (topicId, performance) => {
        const recommendedAction: 'continue' | 'review' | 'advance' | 'remediate' = 
          performance < 60 ? 'remediate' : performance > 80 ? 'advance' : 'continue';
        
        const adaptiveData: AdaptiveLearningData = {
          id: uuidv4(),
          topicId,
          initialScore: performance,
          currentScore: performance,
          attempts: 1,
          totalTimeSpent: 0,
          difficultyLevel: performance < 60 ? 0.8 : performance > 80 ? 0.3 : 0.5,
          masteryLevel: performance / 100,
          retentionRate: performance / 100,
          recommendedAction,
          nextReviewDate: Date.now() + (7 * 24 * 60 * 60 * 1000),
          lastUpdated: Date.now()
        };
        
        set((state) => ({
          adaptiveLearningData: [...state.adaptiveLearningData.filter(data => data.topicId !== topicId), adaptiveData]
        }));
      },
      
      generatePersonalizedInsights: async () => {
        const insights = [
          {
            id: 'insight-1',
            type: 'opportunity' as const,
            category: 'behavior' as const,
            title: 'Great Learning Progress',
            description: 'You are making excellent progress with your studies!',
            actionable: false,
            priority: 'low' as const,
            createdAt: Date.now(),
            acknowledged: false
          }
        ];
        
        set({ personalizedInsights: insights });
      },
      
      markStudyTaskCompleted: (taskId) => {
        set((state) => {
          if (!state.currentStudyPlan) return state;
          
          const updatedTasks = state.currentStudyPlan.tasks.map(task =>
            task.id === taskId ? { ...task, completed: true, completedAt: Date.now() } : task
          );
          
          const completedTasks = updatedTasks.filter(task => task.completed).length;
          const totalTasks = updatedTasks.length;
          
          return {
            currentStudyPlan: {
              ...state.currentStudyPlan,
              tasks: updatedTasks,
              completedTasks,
              completionPercentage: Math.round((completedTasks / totalTasks) * 100)
            }
          };
        });
      },
      
      acknowledgeInsight: (insightId) => {
        set((state) => ({
          personalizedInsights: state.personalizedInsights.map(insight =>
            insight.id === insightId ? { ...insight, acknowledged: true } : insight
          )
        }));
      },
      
      // Quiz Attempt Tracking Implementation
      addQuizAttempt: (attemptData) => {
        const attempt: QuizAttempt = {
          id: uuidv4(),
          ...attemptData,
        };
        
        set((state) => ({
          quizAttempts: [...state.quizAttempts, attempt]
        }));
      },
      
      getQuizAttempts: (topicId) => {
        const state = get();
        if (topicId) {
          return state.quizAttempts.filter(attempt => attempt.topicId === topicId);
        }
        return state.quizAttempts;
      },
      
      getQuizRankings: () => {
        const state = get();
        return state.quizAttempts
          .map(attempt => ({
            topicName: attempt.topicName,
            percentage: attempt.percentage,
            timeSpent: attempt.timeSpent,
            violations: attempt.violations,
            timestamp: attempt.endTime,
          }))
          .sort((a, b) => b.percentage - a.percentage || a.timeSpent - b.timeSpent);
      },
      
      // Study Session Tracking Implementation
      startStudySession: (topicId) => {
        const state = get();
        
        // End current session if exists
        if (state.currentStudySession && state.currentStudySession.isActive) {
          get().endStudySession();
        }
        
        const session: StudySession = {
          id: uuidv4(),
          topicId,
          startTime: Date.now(),
          duration: 0,
          activeTime: 0,
          isActive: true,
        };
        
        set({
          currentStudySession: session,
        });
      },
      
      endStudySession: () => {
        const state = get();
        
        if (!state.currentStudySession || !state.currentStudySession.isActive) {
          return;
        }
        
        const endTime = Date.now();
        const duration = Math.floor((endTime - state.currentStudySession.startTime) / 1000); // in seconds
        
        const completedSession: StudySession = {
          ...state.currentStudySession,
          endTime,
          duration,
          activeTime: duration, // For now, assuming all time is active
          isActive: false,
        };
        
        set((state) => ({
          studySessions: [...state.studySessions, completedSession],
          currentStudySession: undefined,
        }));
      },
      
      getStudyTime: (topicId) => {
        const state = get();
        const sessions = topicId 
          ? state.studySessions.filter(s => s.topicId === topicId)
          : state.studySessions;
        
        return sessions.reduce((total, session) => total + session.duration, 0);
      },
      
      getTotalStudyTime: () => {
        const state = get();
        return state.studySessions.reduce((total, session) => total + session.duration, 0);
      },
    }),
    {
      name: 'doubttree-app-store',
    }
  )
);