/**
 * DoubtTree Export/Import Manager - Module 3B
 * Advanced ZIP-based topic pack creation and peer sharing system
 */

import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { 
  Topic, 
  Note, 
  ChatMessage, 
  Flashcard, 
  Quiz,
  TopicPack,
  SearchResult 
} from '@/types';
import { dbManager } from './indexeddb';

// Enhanced topic pack interfaces for Module 3B
export interface AdvancedTopicPack {
  version: string;
  format: 'doubttree-pack-v2';
  exportedAt: number;
  exporter: ExporterInfo;
  topic: EnhancedTopicData;
  dependencies?: TopicDependency[];
  resources: ResourceCollection;
  metadata: PackMetadata;
  compatibility: CompatibilityInfo;
}

export interface ExporterInfo {
  platform: 'web' | 'desktop' | 'mobile';
  version: string;
  userId?: string;
  deviceId?: string;
  exportMethod: 'manual' | 'auto' | 'scheduled';
}

export interface EnhancedTopicData extends Topic {
  // Enhanced data with complete relationships
  parentPath?: string[];
  childTopics?: string[];
  relatedTopics?: string[];
  statistics: TopicStatistics;
  learningProgress: LearningProgress;
}

export interface TopicStatistics {
  totalNotes: number;
  totalFlashcards: number;
  totalMessages: number;
  studyTimeMinutes: number;
  lastAccessedAt: number;
  masteryLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  completionPercentage: number;
}

export interface LearningProgress {
  notesCreated: number;
  flashcardsReviewed: number;
  quizzesTaken: number;
  conceptsMastered: string[];
  weakAreas: string[];
  studySessions: StudySession[];
}

export interface StudySession {
  startTime: number;
  endTime: number;
  activitiesCompleted: string[];
  focusScore: number; // 0-100
}

export interface TopicDependency {
  id: string;
  name: string;
  relationship: 'parent' | 'prerequisite' | 'related' | 'continuation';
  importance: 'critical' | 'recommended' | 'optional';
  available: boolean;
}

export interface ResourceCollection {
  notes: Note[];
  messages: ChatMessage[];
  flashcards: Flashcard[];
  quizzes: Quiz[];
  attachments: AttachmentInfo[];
  generatedContent: GeneratedContent[];
}

export interface AttachmentInfo {
  id: string;
  name: string;
  type: 'image' | 'document' | 'audio' | 'video' | 'link';
  size: number;
  url?: string;
  localPath?: string;
  metadata: Record<string, any>;
}

export interface GeneratedContent {
  id: string;
  type: 'summary' | 'flashcards' | 'quiz' | 'revision' | 'explanation';
  title: string;
  content: string;
  generatedAt: number;
  aiModel: string;
  prompt?: string;
  confidence: number; // 0-1
}

export interface PackMetadata {
  title: string;
  description: string;
  tags: string[];
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedStudyTime: number; // minutes
  language: string;
  subject: string;
  author?: AuthorInfo;
  license: 'public' | 'private' | 'educational';
  downloadCount?: number;
  rating?: number;
  reviews?: PackReview[];
}

export interface AuthorInfo {
  name?: string;
  institution?: string;
  email?: string;
  verified: boolean;
}

export interface PackReview {
  rating: number;
  comment: string;
  reviewedAt: number;
  helpful: number;
}

export interface CompatibilityInfo {
  minVersion: string;
  supportedPlatforms: string[];
  requiredFeatures: string[];
  optionalFeatures: string[];
  dataFormatVersion: number;
}

export interface ImportResult {
  success: boolean;
  topicId?: string;
  warnings: string[];
  errors: string[];
  imported: {
    topic: boolean;
    notes: number;
    messages: number;
    flashcards: number;
    quizzes: number;
    attachments: number;
  };
  skipped: {
    duplicates: number;
    incompatible: number;
    corrupted: number;
  };
  metadata: PackMetadata;
}

export interface ExportOptions {
  includeAttachments: boolean;
  includeProgress: boolean;
  includeDependencies: boolean;
  compressionLevel: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  format: 'zip' | 'json' | 'pdf';
  encryption?: {
    enabled: boolean;
    password?: string;
  };
}

export interface ImportOptions {
  overwriteExisting: boolean;
  mergeWithExisting: boolean;
  preserveIds: boolean;
  skipIncompatible: boolean;
  createBackup: boolean;
}

class ExportImportManager {
  private readonly version = '2.0.0';
  private readonly formatVersion = 'doubttree-pack-v2';

  // Export functionality
  async exportTopicPack(
    topicId: string, 
    options: Partial<ExportOptions> = {}
  ): Promise<Blob> {
    const defaultOptions: ExportOptions = {
      includeAttachments: true,
      includeProgress: true,
      includeDependencies: false,
      compressionLevel: 6,
      format: 'zip',
      encryption: { enabled: false }
    };

    const exportOptions = { ...defaultOptions, ...options };

    try {
      // Gather topic data with all relationships
      const topicData = await this.gatherTopicData(topicId, exportOptions);
      
      // Create ZIP package
      if (exportOptions.format === 'zip') {
        return await this.createZipPackage(topicData, exportOptions);
      } else if (exportOptions.format === 'json') {
        return this.createJsonPackage(topicData);
      } else {
        throw new Error('PDF export not yet implemented');
      }
    } catch (error) {
      console.error('Export failed:', error);
      throw new Error(`Failed to export topic pack: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async gatherTopicData(
    topicId: string, 
    options: ExportOptions
  ): Promise<AdvancedTopicPack> {
    // Get main topic data
    const topic = await dbManager.read('topics', topicId);
    if (!topic) {
      throw new Error('Topic not found');
    }

    // Get all related data
    const [notes, messages, flashcards, quizzes] = await Promise.all([
      dbManager.getAll('notes', 'topicId', topicId),
      dbManager.getAll('messages', 'topicId', topicId),
      dbManager.getAll('flashcards', 'topicId', topicId),
      dbManager.getAll('quizzes', 'topicId', topicId),
    ]);

    // Calculate statistics
    const statistics: TopicStatistics = {
      totalNotes: notes.length,
      totalFlashcards: flashcards.length,
      totalMessages: messages.length,
      studyTimeMinutes: this.calculateStudyTime(messages),
      lastAccessedAt: Math.max(
        topic.updatedAt,
        ...notes.map(n => n.updatedAt),
        ...messages.map(m => m.timestamp)
      ),
      masteryLevel: this.calculateMasteryLevel(notes, flashcards, messages),
      completionPercentage: this.calculateCompletionPercentage(topic, notes, flashcards)
    };

    // Generate learning progress
    const learningProgress: LearningProgress = {
      notesCreated: notes.length,
      flashcardsReviewed: flashcards.reduce((sum, card) => sum + card.reviewCount, 0),
      quizzesTaken: quizzes.filter(q => q.completedAt).length,
      conceptsMastered: this.extractMasteredConcepts(notes, flashcards),
      weakAreas: this.identifyWeakAreas(flashcards, quizzes),
      studySessions: this.generateStudySessions(messages)
    };

    // Enhanced topic data
    const enhancedTopic: EnhancedTopicData = {
      ...topic,
      statistics,
      learningProgress,
      parentPath: await this.getParentPath(topicId),
      childTopics: await this.getChildTopicIds(topicId),
      relatedTopics: await this.getRelatedTopicIds(topicId)
    };

    // Generate comprehensive metadata
    const metadata: PackMetadata = {
      title: topic.name,
      description: topic.description || `Comprehensive learning pack for ${topic.name}`,
      tags: [...topic.tags, 'doubttree', 'ai-generated'],
      category: this.categorizeContent(topic, notes),
      difficulty: this.assessDifficulty(topic, notes, flashcards),
      estimatedStudyTime: statistics.studyTimeMinutes || this.estimateStudyTime(notes, flashcards),
      language: 'en', // Could be detected from content
      subject: this.identifySubject(topic.tags, notes),
      license: 'educational',
      author: {
        name: 'DoubtTree AI Student',
        verified: false
      }
    };

    // Create the complete package
    const topicPack: AdvancedTopicPack = {
      version: this.version,
      format: this.formatVersion,
      exportedAt: Date.now(),
      exporter: {
        platform: 'web',
        version: this.version,
        exportMethod: 'manual'
      },
      topic: enhancedTopic,
      resources: {
        notes,
        messages: messages.sort((a, b) => a.timestamp - b.timestamp),
        flashcards,
        quizzes,
        attachments: [], // Future: implement attachment support
        generatedContent: this.extractGeneratedContent(notes, flashcards)
      },
      metadata,
      compatibility: {
        minVersion: '2.0.0',
        supportedPlatforms: ['web', 'desktop', 'mobile'],
        requiredFeatures: ['indexeddb', 'jszip'],
        optionalFeatures: ['ai-generation', 'offline-sync'],
        dataFormatVersion: 2
      }
    };

    // Add dependencies if requested
    if (options.includeDependencies) {
      topicPack.dependencies = await this.gatherDependencies(topicId);
    }

    return topicPack;
  }
  
  private async createZipPackage(
    topicPack: AdvancedTopicPack, 
    options: ExportOptions
  ): Promise<Blob> {
    const zip = new JSZip();

    // Main topic pack data
    zip.file('topic-pack.json', JSON.stringify(topicPack, null, 2));

    // Create structured folders
    const dataFolder = zip.folder('data')!;
    const resourcesFolder = zip.folder('resources')!;
    const metadataFolder = zip.folder('metadata')!;

    // Add individual resource files for better organization
    dataFolder.file('topic.json', JSON.stringify(topicPack.topic, null, 2));
    dataFolder.file('notes.json', JSON.stringify(topicPack.resources.notes, null, 2));
    dataFolder.file('messages.json', JSON.stringify(topicPack.resources.messages, null, 2));
    dataFolder.file('flashcards.json', JSON.stringify(topicPack.resources.flashcards, null, 2));
    
    if (topicPack.resources.quizzes.length > 0) {
      dataFolder.file('quizzes.json', JSON.stringify(topicPack.resources.quizzes, null, 2));
    }

    // Add human-readable exports
    resourcesFolder.file('README.md', this.generateReadme(topicPack));
    resourcesFolder.file('study-guide.md', this.generateStudyGuide(topicPack));
    resourcesFolder.file('flashcards.txt', this.exportFlashcardsAsText(topicPack.resources.flashcards));
    
    if (topicPack.resources.notes.length > 0) {
      resourcesFolder.file('notes-summary.md', this.exportNotesAsMarkdown(topicPack.resources.notes));
    }

    // Add metadata files
    metadataFolder.file('statistics.json', JSON.stringify(topicPack.topic.statistics, null, 2));
    metadataFolder.file('progress.json', JSON.stringify(topicPack.topic.learningProgress, null, 2));
    metadataFolder.file('compatibility.json', JSON.stringify(topicPack.compatibility, null, 2));

    // Add manifest for easy identification
    const manifest = {
      name: topicPack.metadata.title,
      version: topicPack.version,
      format: topicPack.format,
      createdAt: new Date(topicPack.exportedAt).toISOString(),
      description: topicPack.metadata.description,
      estimatedSize: this.calculatePackSize(topicPack),
      contentSummary: {
        notes: topicPack.resources.notes.length,
        flashcards: topicPack.resources.flashcards.length,
        messages: topicPack.resources.messages.length,
        quizzes: topicPack.resources.quizzes.length
      }
    };
    
    zip.file('manifest.json', JSON.stringify(manifest, null, 2));

    // Generate the ZIP file
    return await zip.generateAsync({
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: {
        level: options.compressionLevel
      }
    });
  }

  private createJsonPackage(topicPack: AdvancedTopicPack): Blob {
    return new Blob([JSON.stringify(topicPack, null, 2)], {
      type: 'application/json'
    });
  }

  // Import functionality
  async importTopicPack(
    file: File, 
    options: Partial<ImportOptions> = {}
  ): Promise<ImportResult> {
    const defaultOptions: ImportOptions = {
      overwriteExisting: false,
      mergeWithExisting: true,
      preserveIds: false,
      skipIncompatible: true,
      createBackup: true
    };

    const importOptions = { ...defaultOptions, ...options };
    
    const result: ImportResult = {
      success: false,
      warnings: [],
      errors: [],
      imported: {
        topic: false,
        notes: 0,
        messages: 0,
        flashcards: 0,
        quizzes: 0,
        attachments: 0
      },
      skipped: {
        duplicates: 0,
        incompatible: 0,
        corrupted: 0
      },
      metadata: {} as PackMetadata
    };

    try {
      let topicPack: AdvancedTopicPack;

      // Handle different file types
      if (file.name.endsWith('.zip')) {
        topicPack = await this.extractFromZip(file);
      } else if (file.name.endsWith('.json')) {
        topicPack = await this.parseJsonFile(file);
      } else {
        throw new Error('Unsupported file format. Please use .zip or .json files.');
      }

      // Validate compatibility
      const compatibilityCheck = this.checkCompatibility(topicPack);
      if (!compatibilityCheck.compatible) {
        result.errors.push(...compatibilityCheck.errors);
        result.warnings.push(...compatibilityCheck.warnings);
        
        if (!importOptions.skipIncompatible) {
          return result;
        }
      }

      // Create backup if requested
      if (importOptions.createBackup) {
        await this.createBackup();
        result.warnings.push('Backup created before import');
      }

      // Import the topic pack
      const importedTopic = await this.importTopic(topicPack, importOptions, result);
      if (importedTopic) {
        result.topicId = importedTopic.id;
        result.imported.topic = true;
        result.metadata = topicPack.metadata;
        result.success = true;
      }

    } catch (error) {
      console.error('Import failed:', error);
      result.errors.push(error instanceof Error ? error.message : 'Unknown import error');
    }

    return result;
  }

  private async extractFromZip(file: File): Promise<AdvancedTopicPack> {
    const zip = await JSZip.loadAsync(file);
    
    // Try to find the main topic pack file
    const mainFile = zip.file('topic-pack.json');
    if (mainFile) {
      const content = await mainFile.async('text');
      return JSON.parse(content);
    }

    // Fallback: try to reconstruct from individual files
    const topicFile = zip.file('data/topic.json');
    const notesFile = zip.file('data/notes.json');
    const messagesFile = zip.file('data/messages.json');
    const flashcardsFile = zip.file('data/flashcards.json');

    if (!topicFile) {
      throw new Error('Invalid topic pack: missing topic data');
    }

    const topic = JSON.parse(await topicFile.async('text'));
    const notes = notesFile ? JSON.parse(await notesFile.async('text')) : [];
    const messages = messagesFile ? JSON.parse(await messagesFile.async('text')) : [];
    const flashcards = flashcardsFile ? JSON.parse(await flashcardsFile.async('text')) : [];
    
    // Reconstruct the topic pack
    return {
      version: '2.0.0',
      format: 'doubttree-pack-v2',
      exportedAt: Date.now(),
      exporter: { platform: 'web', version: '2.0.0', exportMethod: 'manual' },
      topic,
      resources: { notes, messages, flashcards, quizzes: [], attachments: [], generatedContent: [] },
      metadata: {
        title: topic.name,
        description: topic.description || '',
        tags: topic.tags || [],
        category: 'imported',
        difficulty: 'intermediate',
        estimatedStudyTime: 60,
        language: 'en',
        subject: 'general',
        license: 'educational'
      },
      compatibility: {
        minVersion: '2.0.0',
        supportedPlatforms: ['web'],
        requiredFeatures: ['indexeddb'],
        optionalFeatures: [],
        dataFormatVersion: 2
      }
    };
  }

  private async parseJsonFile(file: File): Promise<AdvancedTopicPack> {
    const text = await file.text();
    const data = JSON.parse(text);
    
    // Validate the structure
    if (!data.topic || !data.resources) {
      throw new Error('Invalid topic pack format');
    }
    
    return data;
  }

  private checkCompatibility(topicPack: AdvancedTopicPack): {
    compatible: boolean;
    errors: string[];
    warnings: string[];
  } {
    const result = {
      compatible: true,
      errors: [] as string[],
      warnings: [] as string[]
    };

    // Check version compatibility
    if (topicPack.version && this.compareVersions(topicPack.version, '1.0.0') < 0) {
      result.errors.push(`Incompatible version: ${topicPack.version}. Minimum required: 1.0.0`);
      result.compatible = false;
    }

    // Check format compatibility
    if (topicPack.format && !['doubttree-pack-v2', 'doubttree-pack-v1'].includes(topicPack.format)) {
      result.warnings.push(`Unknown format: ${topicPack.format}. Attempting to import anyway.`);
    }

    // Check required features
    if (topicPack.compatibility?.requiredFeatures) {
      const unsupportedFeatures = topicPack.compatibility.requiredFeatures.filter(
        feature => !this.isFeatureSupported(feature)
      );
      
      if (unsupportedFeatures.length > 0) {
        result.warnings.push(`Some features may not work: ${unsupportedFeatures.join(', ')}`);
      }
    }

    return result;
  }

  private async importTopic(
    topicPack: AdvancedTopicPack, 
    options: ImportOptions, 
    result: ImportResult
  ): Promise<Topic | null> {
    try {
      // Create new topic (generate new ID unless preserveIds is true)
      const topicData = { ...topicPack.topic };
      if (!options.preserveIds) {
        delete (topicData as any).id;
        delete (topicData as any).createdAt;
        delete (topicData as any).updatedAt;
      }
      
      // Add imported tag
      topicData.tags = [...(topicData.tags || []), 'imported'];
      topicData.name = `${topicData.name} (Imported)`;

      // Use the app store to create the topic
      const { useAppStore } = await import('@/store/app-store');
      const store = useAppStore.getState();
      const newTopic = store.addTopic(topicData);

      // Import related resources
      await this.importResources(newTopic.id, topicPack.resources, options, result);

      return newTopic;
    } catch (error) {
      console.error('Failed to import topic:', error);
      result.errors.push(`Topic import failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return null;
    }
  }

  private async importResources(
    topicId: string,
    resources: ResourceCollection,
    options: ImportOptions,
    result: ImportResult
  ): Promise<void> {
    const { useAppStore } = await import('@/store/app-store');
    const store = useAppStore.getState();

    // Import notes
    for (const note of resources.notes) {
      try {
        const noteData = { ...note };
        if (!options.preserveIds) {
          delete (noteData as any).id;
          delete (noteData as any).createdAt;
          delete (noteData as any).updatedAt;
        }
        
        store.addNote(topicId, noteData);
        result.imported.notes++;
      } catch (error) {
        console.error('Failed to import note:', error);
        result.skipped.corrupted++;
      }
    }

    // Import flashcards
    for (const flashcard of resources.flashcards) {
      try {
        const flashcardData = { ...flashcard };
        if (!options.preserveIds) {
          delete (flashcardData as any).id;
          delete (flashcardData as any).createdAt;
        }
        
        store.addFlashcard(topicId, flashcardData);
        result.imported.flashcards++;
      } catch (error) {
        console.error('Failed to import flashcard:', error);
        result.skipped.corrupted++;
      }
    }

    // Import messages
    for (const message of resources.messages) {
      try {
        const messageData = { ...message };
        if (!options.preserveIds) {
          delete (messageData as any).id;
          delete (messageData as any).timestamp;
        }
        
        store.addMessage(topicId, messageData);
        result.imported.messages++;
      } catch (error) {
        console.error('Failed to import message:', error);
        result.skipped.corrupted++;
      }
    }
  }
  // Utility methods
  private calculateStudyTime(messages: ChatMessage[]): number {
    // Estimate study time based on message frequency and content
    if (messages.length === 0) return 0;
    
    const firstMessage = messages[0];
    const lastMessage = messages[messages.length - 1];
    const totalTimeMs = lastMessage.timestamp - firstMessage.timestamp;
    const estimatedActiveTime = Math.min(totalTimeMs / (1000 * 60), messages.length * 2);
    
    return Math.round(estimatedActiveTime);
  }

  private calculateMasteryLevel(
    notes: Note[], 
    flashcards: Flashcard[], 
    messages: ChatMessage[]
  ): TopicStatistics['masteryLevel'] {
    const complexity = notes.length + flashcards.length + (messages.length / 10);
    const performance = flashcards.length > 0 
      ? flashcards.reduce((sum, card) => sum + (card.correctCount / Math.max(card.reviewCount, 1)), 0) / flashcards.length
      : 0.5;

    if (complexity > 20 && performance > 0.8) return 'expert';
    if (complexity > 10 && performance > 0.7) return 'advanced';
    if (complexity > 5 && performance > 0.6) return 'intermediate';
    return 'beginner';
  }

  private calculateCompletionPercentage(
    topic: Topic, 
    notes: Note[], 
    flashcards: Flashcard[]
  ): number {
    // Basic completion algorithm
    const hasNotes = notes.length > 0 ? 30 : 0;
    const hasFlashcards = flashcards.length > 0 ? 30 : 0;
    const hasDescription = topic.description ? 20 : 0;
    const reviewProgress = flashcards.length > 0 
      ? (flashcards.reduce((sum, card) => sum + Math.min(card.reviewCount / 5, 1), 0) / flashcards.length) * 20
      : 0;

    return Math.round(hasNotes + hasFlashcards + hasDescription + reviewProgress);
  }

  private extractMasteredConcepts(notes: Note[], flashcards: Flashcard[]): string[] {
    const concepts = new Set<string>();
    
    // Extract from note titles
    notes.forEach(note => {
      if (note.type === 'definition' || note.type === 'summary') {
        concepts.add(note.title);
      }
    });
    
    // Extract from well-reviewed flashcards
    flashcards.forEach(flashcard => {
      if (flashcard.reviewCount >= 3 && flashcard.correctCount / flashcard.reviewCount >= 0.8) {
        const concept = flashcard.front.split(' ').slice(0, 3).join(' ');
        concepts.add(concept);
      }
    });
    
    return Array.from(concepts).slice(0, 10);
  }

  private identifyWeakAreas(flashcards: Flashcard[], quizzes: Quiz[]): string[] {
    const weakAreas = new Set<string>();
    
    // Identify from poorly performing flashcards
    flashcards.forEach(flashcard => {
      if (flashcard.reviewCount >= 2 && flashcard.correctCount / flashcard.reviewCount < 0.5) {
        const area = flashcard.front.split(' ').slice(0, 2).join(' ');
        weakAreas.add(area);
      }
    });
    
    return Array.from(weakAreas).slice(0, 5);
  }

  private generateStudySessions(messages: ChatMessage[]): StudySession[] {
    const sessions: StudySession[] = [];
    const sessionThreshold = 30 * 60 * 1000; // 30 minutes
    
    let currentSession: StudySession | null = null;
    
    messages.forEach(message => {
      if (!currentSession || message.timestamp - currentSession.endTime > sessionThreshold) {
        // Start new session
        currentSession = {
          startTime: message.timestamp,
          endTime: message.timestamp,
          activitiesCompleted: [message.role === 'user' ? 'question' : 'answer'],
          focusScore: 85 // Default focus score
        };
        sessions.push(currentSession);
      } else {
        // Continue current session
        currentSession.endTime = message.timestamp;
        const activity = message.role === 'user' ? 'question' : 'answer';
        if (!currentSession.activitiesCompleted.includes(activity)) {
          currentSession.activitiesCompleted.push(activity);
        }
      }
    });
    
    return sessions.slice(-10); // Keep last 10 sessions
  }

  private async getParentPath(topicId: string): Promise<string[]> {
    const path: string[] = [];
    let currentTopicId: string | undefined = topicId;
    
    while (currentTopicId) {
      const topic: any = await dbManager.read('topics', currentTopicId);
      if (topic && topic.parentTopicId) {
        const parent: any = await dbManager.read('topics', topic.parentTopicId);
        if (parent) {
          path.unshift(parent.name);
          currentTopicId = parent.parentTopicId;
        } else {
          break;
        }
      } else {
        break;
      }
    }
    
    return path;
  }

  private async getChildTopicIds(topicId: string): Promise<string[]> {
    const allTopics = await dbManager.getAll('topics');
    return allTopics
      .filter(topic => topic.parentTopicId === topicId)
      .map(topic => topic.id);
  }

  private async getRelatedTopicIds(topicId: string): Promise<string[]> {
    const topic = await dbManager.read('topics', topicId);
    if (!topic) return [];
    
    const allTopics = await dbManager.getAll('topics');
    const related = allTopics.filter(otherTopic => 
      otherTopic.id !== topicId &&
      topic.tags.some(tag => otherTopic.tags.includes(tag))
    );
    
    return related.slice(0, 5).map(t => t.id);
  }

  private categorizeContent(topic: Topic, notes: Note[]): string {
    const categories = ['computer-science', 'mathematics', 'science', 'language', 'business', 'arts', 'general'];
    
    // Simple categorization based on tags and content
    const allText = [topic.name, topic.description || '', ...notes.map(n => n.content)].join(' ').toLowerCase();
    
    if (allText.includes('programming') || allText.includes('algorithm')) return 'computer-science';
    if (allText.includes('math') || allText.includes('equation')) return 'mathematics';
    if (allText.includes('physics') || allText.includes('chemistry')) return 'science';
    if (allText.includes('language') || allText.includes('grammar')) return 'language';
    if (allText.includes('business') || allText.includes('marketing')) return 'business';
    
    return 'general';
  }

  private assessDifficulty(topic: Topic, notes: Note[], flashcards: Flashcard[]): PackMetadata['difficulty'] {
    const contentComplexity = notes.reduce((sum, note) => sum + note.content.length, 0) / 1000;
    const flashcardDifficulty = flashcards.reduce((sum, card) => sum + card.difficulty, 0) / Math.max(flashcards.length, 1);
    
    const overallScore = (contentComplexity + flashcardDifficulty) / 2;
    
    if (overallScore > 2) return 'advanced';
    if (overallScore > 1) return 'intermediate';
    return 'beginner';
  }

  private estimateStudyTime(notes: Note[], flashcards: Flashcard[]): number {
    return Math.round((notes.length * 5) + (flashcards.length * 2));
  }

  private identifySubject(tags: string[], notes: Note[]): string {
    const subjects = ['computer science', 'mathematics', 'physics', 'chemistry', 'biology', 'history', 'literature'];
    
    for (const subject of subjects) {
      if (tags.some(tag => tag.toLowerCase().includes(subject)) ||
          notes.some(note => note.content.toLowerCase().includes(subject))) {
        return subject;
      }
    }
    
    return 'general studies';
  }

  private extractGeneratedContent(notes: Note[], flashcards: Flashcard[]): GeneratedContent[] {
    const generated: GeneratedContent[] = [];
    
    // Identify AI-generated notes
    notes.filter(note => note.tags.includes('ai-generated')).forEach(note => {
      generated.push({
        id: note.id,
        type: note.type === 'summary' ? 'summary' : 'revision',
        title: note.title,
        content: note.content,
        generatedAt: note.createdAt,
        aiModel: 'llama-3.1-8b-instant',
        confidence: 0.85
      });
    });
    
    return generated;
  }

  private async gatherDependencies(topicId: string): Promise<TopicDependency[]> {
    const dependencies: TopicDependency[] = [];
    const topic = await dbManager.read('topics', topicId);
    
    if (topic?.parentTopicId) {
      const parent = await dbManager.read('topics', topic.parentTopicId);
      if (parent) {
        dependencies.push({
          id: parent.id,
          name: parent.name,
          relationship: 'parent',
          importance: 'recommended',
          available: true
        });
      }
    }
    
    return dependencies;
  }

  private generateReadme(topicPack: AdvancedTopicPack): string {
    return `# ${topicPack.metadata.title}

${topicPack.metadata.description}

## 📊 Learning Statistics
- **Notes:** ${topicPack.resources.notes.length}
- **Flashcards:** ${topicPack.resources.flashcards.length}
- **Messages:** ${topicPack.resources.messages.length}
- **Estimated Study Time:** ${topicPack.metadata.estimatedStudyTime} minutes
- **Difficulty:** ${topicPack.metadata.difficulty}

## 🏷️ Tags
${topicPack.metadata.tags.map(tag => `\`${tag}\``).join(' ')}

## 📚 Content Summary
This topic pack contains comprehensive learning materials generated through AI-assisted study sessions. 

### Notes Summary
${topicPack.resources.notes.map(note => `- **${note.title}** (${note.type})`).join('\n')}

### Learning Progress
- **Mastery Level:** ${topicPack.topic.statistics.masteryLevel}
- **Completion:** ${topicPack.topic.statistics.completionPercentage}%
- **Study Time:** ${topicPack.topic.statistics.studyTimeMinutes} minutes

## 🚀 How to Use
1. Import this pack into DoubtTree AI
2. Review the notes and flashcards
3. Continue building on the existing knowledge base
4. Share with classmates for collaborative learning

Generated by DoubtTree AI on ${new Date(topicPack.exportedAt).toLocaleString()}
`;
  }

  private generateStudyGuide(topicPack: AdvancedTopicPack): string {
    let guide = `# Study Guide: ${topicPack.metadata.title}\n\n`;
    
    // Add key concepts
    if (topicPack.topic.learningProgress.conceptsMastered.length > 0) {
      guide += `## 🎯 Key Concepts Mastered\n`;
      topicPack.topic.learningProgress.conceptsMastered.forEach(concept => {
        guide += `- ${concept}\n`;
      });
      guide += `\n`;
    }

    // Add study recommendations
    guide += `## 📖 Study Recommendations\n`;
    guide += `- Review flashcards daily for ${Math.ceil(topicPack.resources.flashcards.length / 5)} minutes\n`;
    guide += `- Re-read notes weekly\n`;
    guide += `- Practice with AI chat for deeper understanding\n\n`;

    // Add weak areas
    if (topicPack.topic.learningProgress.weakAreas.length > 0) {
      guide += `## ⚠️ Areas Needing Attention\n`;
      topicPack.topic.learningProgress.weakAreas.forEach(area => {
        guide += `- ${area}\n`;
      });
      guide += `\n`;
    }

    return guide;
  }

  private exportFlashcardsAsText(flashcards: Flashcard[]): string {
    let text = `# Flashcards Export\n\n`;
    text += `Total flashcards: ${flashcards.length}\n\n`;
    
    flashcards.forEach((card, index) => {
      text += `## Card ${index + 1}\n`;
      text += `**Q:** ${card.front}\n`;
      text += `**A:** ${card.back}\n`;
      text += `**Difficulty:** ${['Easy', 'Medium', 'Hard'][card.difficulty] || 'Easy'}\n`;
      text += `**Reviews:** ${card.reviewCount} (${card.correctCount} correct)\n\n`;
    });
    
    return text;
  }

  private exportNotesAsMarkdown(notes: Note[]): string {
    let markdown = `# Notes Summary\n\n`;
    
    const notesByType = notes.reduce((acc, note) => {
      if (!acc[note.type]) acc[note.type] = [];
      acc[note.type].push(note);
      return acc;
    }, {} as Record<string, Note[]>);

    Object.entries(notesByType).forEach(([type, typeNotes]) => {
      markdown += `## ${type.charAt(0).toUpperCase() + type.slice(1)} Notes\n\n`;
      
      typeNotes.forEach(note => {
        markdown += `### ${note.title}\n`;
        markdown += `${note.content}\n\n`;
        if (note.tags.length > 0) {
          markdown += `*Tags: ${note.tags.join(', ')}*\n\n`;
        }
      });
    });
    
    return markdown;
  }

  private calculatePackSize(topicPack: AdvancedTopicPack): number {
    return JSON.stringify(topicPack).length;
  }

  private compareVersions(version1: string, version2: string): number {
    const v1parts = version1.split('.').map(Number);
    const v2parts = version2.split('.').map(Number);
    
    for (let i = 0; i < Math.max(v1parts.length, v2parts.length); i++) {
      const v1part = v1parts[i] || 0;
      const v2part = v2parts[i] || 0;
      
      if (v1part > v2part) return 1;
      if (v1part < v2part) return -1;
    }
    
    return 0;
  }

  private isFeatureSupported(feature: string): boolean {
    const supportedFeatures = ['indexeddb', 'jszip', 'ai-generation', 'offline-sync'];
    return supportedFeatures.includes(feature);
  }

  private async createBackup(): Promise<void> {
    // Create a backup of current data before import
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupName = `doubttree-backup-${timestamp}.json`;
    
    try {
      const allTopics = await dbManager.getAll('topics');
      const backup = { 
        version: '2.0.0',
        backupDate: timestamp,
        topics: allTopics 
      };
      
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      saveAs(blob, backupName);
    } catch (error) {
      console.error('Failed to create backup:', error);
    }
  }

  // Public convenience methods
  async downloadTopicPack(topicId: string, filename?: string): Promise<void> {
    try {
      const blob = await this.exportTopicPack(topicId);
      const topic = await dbManager.read('topics', topicId);
      const defaultName = `${topic?.name || 'topic'}-pack.zip`;
      saveAs(blob, filename || defaultName);
    } catch (error) {
      console.error('Download failed:', error);
      throw error;
    }
  }

  async shareTopicPack(topicId: string): Promise<{ url?: string; error?: string }> {
    try {
      if (navigator.share) {
        const blob = await this.exportTopicPack(topicId);
        const file = new File([blob], 'topic-pack.zip', { type: 'application/zip' });
        
        await navigator.share({
          files: [file],
          title: 'DoubtTree Topic Pack',
          text: 'Check out this learning topic pack!'
        });
        
        return { url: 'shared' };
      } else {
        return { error: 'Sharing not supported on this device. Use download instead.' };
      }
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Share failed' };
    }
  }
}

// Export singleton instance
export const exportImportManager = new ExportImportManager();