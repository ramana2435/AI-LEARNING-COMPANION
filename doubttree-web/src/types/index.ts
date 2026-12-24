// DoubtTree Core Types and Interfaces

export interface DoubtTreeTransfer {
  transferId: string;
  parentTopic: string;
  childTopic: string;
  selectedText: string;
  boardContent?: string;
  chatHistory?: ChatMessage[];
  timestamp: number;
  version: string;
  source: TransferSource;
  validation: TransferValidation;
  metadata: TransferMetadata;
  expiresAt?: number;
}

export interface TransferSource {
  url: string;
  title: string;
  domain: string;
  timestamp: string;
  platform?: string;
  learningPlatform?: string;
  captureMethod?: string;
  videoContext?: VideoContext;
  courseContext?: CourseContext;
}

export interface VideoContext {
  hasVideo: boolean;
  currentTime: number;
  duration: number;
  videoTitle?: string;
  videoId?: string;
  platform?: string;
  channelName?: string;
}

export interface CourseContext {
  courseName?: string;
  instructor?: string;
  lectureTitle?: string;
  sectionName?: string;
  weekNumber?: string;
  unitTitle?: string;
}

export interface TransferValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface TransferMetadata {
  extensionVersion: string;
  selectedTextLength: number;
  hasContext: boolean;
}

export interface ChatMessage {
  id: string;
  topicId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  parentId?: string;
}

export interface Topic {
  id: string;
  parentTopicId?: string;
  name: string;
  description?: string;
  createdAt: number;
  updatedAt: number;
  source?: TransferSource;
  chatHistory: ChatMessage[];
  notes: Note[];
  flashcards: Flashcard[];
  quiz?: Quiz;
  status: 'active' | 'completed' | 'archived';
  tags: string[];
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
}

export interface Note {
  id: string;
  topicId: string;
  title: string;
  content: string;
  type: 'summary' | 'definition' | 'example' | 'question' | 'insight';
  createdAt: number;
  updatedAt: number;
  tags: string[];
}

export interface Flashcard {
  id: string;
  topicId: string;
  front: string;
  back: string;
  difficulty: number;
  lastReviewed?: number;
  nextReview?: number;
  reviewCount: number;
  correctCount: number;
  createdAt: number;
}

export interface Quiz {
  id: string;
  topicId: string;
  title: string;
  questions: QuizQuestion[];
  createdAt: number;
  completedAt?: number;
  score?: number;
}

export interface QuizQuestion {
  id: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer' | 'fill-blank';
  question: string;
  options?: string[];
  correctAnswer: string | string[];
  explanation?: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  topicId: string;
  topicName: string;
  startTime: number;
  endTime: number;
  score: number;
  totalQuestions: number;
  percentage: number;
  timeSpent: number; // in seconds
  answers: Record<number, string>;
  violations: number; // tab switches, fullscreen exits
}

export interface StudySession {
  id: string;
  topicId?: string;
  startTime: number;
  endTime?: number;
  duration: number; // in seconds
  activeTime: number; // actual study time excluding idle
  isActive: boolean;
}

// Module 4A: Knowledge Graph Types
export interface KnowledgeNode {
  id: string;
  topicId: string;
  name: string;
  x: number;
  y: number;
  connections: string[];
  importance: number;
  mastery: number;
}

export interface ConceptNode {
  id: string;
  topicId: string;
  name: string;
  type: 'topic' | 'concept' | 'skill' | 'prerequisite';
  x: number;
  y: number;
  size: number;
  color: string;
  connections: Connection[];
  importance: number; // 0-1
  mastery: number; // 0-1
  difficulty: number; // 0-1
  metadata: {
    noteCount: number;
    flashcardCount: number;
    messageCount: number;
    lastStudied: number;
    studyTime: number;
    successRate: number;
  };
}

export interface Connection {
  id: string;
  sourceId: string;
  targetId: string;
  type: 'prerequisite' | 'related' | 'builds-on' | 'applies-to' | 'example-of';
  strength: number; // 0-1
  bidirectional: boolean;
  metadata: {
    sharedConcepts: string[];
    connectionReason: string;
    confidence: number;
  };
}

export interface ConceptGraph {
  nodes: ConceptNode[];
  connections: Connection[];
  layout: GraphLayout;
  metadata: {
    totalConcepts: number;
    totalConnections: number;
    avgMastery: number;
    avgImportance: number;
    lastUpdated: number;
    version: string;
  };
}

export interface GraphLayout {
  algorithm: 'force-directed' | 'hierarchical' | 'circular' | 'grid';
  centerNode?: string;
  maxDepth: number;
  spacing: number;
  repulsion: number;
  attraction: number;
}

export interface LearningPathNode {
  nodeId: string;
  order: number;
  estimatedTime: number; // minutes
  difficulty: number;
  prerequisites: string[];
  outcomes: string[];
}

export interface LearningPath {
  id: string;
  name: string;
  description: string;
  nodes: LearningPathNode[];
  totalTime: number;
  averageDifficulty: number;
  successRate: number;
  createdAt: number;
  tags: string[];
}

export interface SearchResult {
  type: 'topic' | 'note' | 'message' | 'flashcard';
  id: string;
  title: string;
  content: string;
  topicName?: string;
  timestamp: number;
  relevanceScore: number;
}

// Module 4A: Advanced Search Types
export interface SemanticSearchResult extends SearchResult {
  semanticScore: number;
  conceptMatches: string[];
  relatedConcepts: string[];
  explanation: string;
  contextSnippets: string[];
  suggestedActions: SearchAction[];
}

export interface SearchAction {
  type: 'study' | 'review' | 'create-note' | 'create-flashcard' | 'explore-topic';
  label: string;
  targetId?: string;
  metadata?: Record<string, any>;
}

export interface ConceptSuggestion {
  concept: string;
  relevanceScore: number;
  frequency: number;
  relatedTopics: string[];
  definition?: string;
  examples?: string[];
}

export interface SearchFilter {
  contentTypes: ('topics' | 'notes' | 'messages' | 'flashcards')[];
  dateRange?: {
    start: number;
    end: number;
  };
  difficulty?: ('beginner' | 'intermediate' | 'advanced')[];
  tags?: string[];
  mastery?: {
    min: number;
    max: number;
  };
  topicIds?: string[];
}

export interface SearchOptions {
  maxResults: number;
  includeRelated: boolean;
  semanticThreshold: number;
  boostRecent: boolean;
  personalized: boolean;
}

export interface SemanticSearchQuery {
  query: string;
  filters: SearchFilter;
  options: SearchOptions;
}

export interface SearchAnalytics {
  totalQueries: number;
  averageResultsPerQuery: number;
  mostSearchedTerms: { term: string; count: number }[];
  searchPatterns: SearchPattern[];
  performanceMetrics: {
    averageResponseTime: number;
    cacheHitRate: number;
    semanticAccuracy: number;
  };
}

export interface SearchPattern {
  pattern: string;
  frequency: number;
  successRate: number;
  avgResultsClicked: number;
}

export interface AppState {
  currentTopic?: Topic;
  topics: Topic[];
  searchQuery: string;
  searchResults: SearchResult[];
  isLoading: boolean;
  error?: string;
  transferData?: DoubtTreeTransfer;
  sidebarOpen: boolean;
  activeView: 'chat' | 'notes' | 'flashcards' | 'quiz' | 'graph' | 'search' | 'knowledge-graph' | 'analytics' | 'learning-profile' | 'personalized-dashboard';
  
  // PS-41 Personalized Learning State
  learningProfile?: LearningProfile;
  academicPerformance: AcademicPerformance[];
  learningBehavior?: LearningBehavior;
  currentStudyPlan?: PersonalizedStudyPlan;
  learningResources: LearningResource[];
  personalizedInsights: PersonalizedInsight[];
  adaptiveLearningData: AdaptiveLearningData[];
  
  // Quiz Attempt Tracking
  quizAttempts: QuizAttempt[];
  
  // Study Time Tracking
  studySessions: StudySession[];
  currentStudySession?: StudySession;
}

// Module 4B: Learning Analytics Types
export interface LearningSession {
  id: string;
  topicId: string;
  startTime: number;
  endTime: number;
  activities: SessionActivity[];
  focusScore: number; // 0-100
  productivityScore: number; // 0-100
  engagementLevel: 'low' | 'medium' | 'high';
  learningGoals: string[];
  achievedGoals: string[];
}

export interface SessionActivity {
  type: 'chat' | 'note' | 'flashcard' | 'quiz' | 'reading' | 'research';
  startTime: number;
  duration: number; // milliseconds
  content: string;
  success?: boolean;
  difficulty?: number;
  metadata?: Record<string, any>;
}

export interface StudyMetrics {
  totalStudyTime: number; // minutes
  sessionsCount: number;
  averageSessionLength: number;
  streakDays: number;
  longestStreak: number;
  topicsExplored: number;
  notesCreated: number;
  flashcardsReviewed: number;
  quizzesTaken: number;
  averagePerformance: number; // 0-100
  learningVelocity: number; // concepts per hour
  retentionRate: number; // 0-100
  difficultyProgression: DifficultyProgression[];
}

export interface DifficultyProgression {
  date: number;
  averageDifficulty: number;
  successRate: number;
  topicsCount: number;
}

export interface LearningInsight {
  id: string;
  type: 'strength' | 'weakness' | 'opportunity' | 'trend' | 'achievement';
  category: 'performance' | 'behavior' | 'content' | 'time-management' | 'social';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  confidence: number; // 0-1
  actionable: boolean;
  recommendations: Recommendation[];
  supportingData: any;
  generatedAt: number;
}

export interface Recommendation {
  id: string;
  type: 'study-plan' | 'content' | 'technique' | 'scheduling' | 'collaboration';
  priority: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  actions: ActionItem[];
  estimatedImpact: number; // 0-100
  estimatedEffort: number; // hours
  deadline?: number;
  prerequisites?: string[];
}

export interface ActionItem {
  id: string;
  description: string;
  completed: boolean;
  completedAt?: number;
  estimatedTime: number; // minutes
}

export interface PerformanceAnalysis {
  overallScore: number; // 0-100
  categoryScores: {
    comprehension: number;
    retention: number;
    application: number;
    creativity: number;
    collaboration: number;
  };
  strengths: string[];
  weaknesses: string[];
  trends: PerformanceTrend[];
  comparisons: {
    personalBest: number;
    averageImprovement: number;
    milestones: Milestone[];
  };
}

export interface PerformanceTrend {
  metric: string;
  direction: 'improving' | 'declining' | 'stable';
  magnitude: number; // percentage change
  timeframe: string;
  significance: 'low' | 'medium' | 'high';
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  achievedAt: number;
  category: string;
  value: number;
}

export interface RecommendationEngine {
  generateRecommendations: (metrics: StudyMetrics, performance: PerformanceAnalysis) => Promise<Recommendation[]>;
  applyRecommendation: (recommendation: Recommendation) => Promise<void>;
  trackProgress: (recommendationId: string) => Promise<number>;
}

// Groq API Types
export interface GroqMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface GroqResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

// Export/Import Types
export interface TopicPack {
  version: string;
  exportedAt: number;
  topic: Topic;
  dependencies?: string[];
  metadata: {
    exportedBy: string;
    platform: string;
    totalSize: number;
  };
}

// Enhanced Export/Import Types for Module 3B
export interface AdvancedTopicPack {
  version: string;
  format: 'doubttree-pack-v2';
  exportedAt: number;
  exporter: {
    platform: 'web' | 'desktop' | 'mobile';
    version: string;
    userId?: string;
    deviceId?: string;
    exportMethod: 'manual' | 'auto' | 'scheduled';
  };
  topic: EnhancedTopicData;
  dependencies?: TopicDependency[];
  resources: {
    notes: Note[];
    messages: ChatMessage[];
    flashcards: Flashcard[];
    quizzes: Quiz[];
    attachments: AttachmentInfo[];
    generatedContent: GeneratedContent[];
  };
  metadata: PackMetadata;
  compatibility: {
    minVersion: string;
    supportedPlatforms: string[];
    requiredFeatures: string[];
    optionalFeatures: string[];
    dataFormatVersion: number;
  };
}

export interface EnhancedTopicData extends Topic {
  parentPath?: string[];
  childTopics?: string[];
  relatedTopics?: string[];
  statistics: {
    totalNotes: number;
    totalFlashcards: number;
    totalMessages: number;
    studyTimeMinutes: number;
    lastAccessedAt: number;
    masteryLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
    completionPercentage: number;
  };
  learningProgress: {
    notesCreated: number;
    flashcardsReviewed: number;
    quizzesTaken: number;
    conceptsMastered: string[];
    weakAreas: string[];
    studySessions: StudySession[];
  };
}

export interface StudySession {
  startTime: number;
  endTime: number;
  activitiesCompleted: string[];
  focusScore: number;
}

export interface TopicDependency {
  id: string;
  name: string;
  relationship: 'parent' | 'prerequisite' | 'related' | 'continuation';
  importance: 'critical' | 'recommended' | 'optional';
  available: boolean;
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
  confidence: number;
}

export interface PackMetadata {
  title: string;
  description: string;
  tags: string[];
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedStudyTime: number;
  language: string;
  subject: string;
  author?: {
    name?: string;
    institution?: string;
    email?: string;
    verified: boolean;
  };
  license: 'public' | 'private' | 'educational';
  downloadCount?: number;
  rating?: number;
}

// Storage Types
export interface StorageQuota {
  used: number;
  available: number;
  total: number;
  percentage: number;
}

// User Preferences
export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  autoSave: boolean;
  notifications: boolean;
  aiModel: string;
  reviewReminders: boolean;
  offlineMode: boolean;
}

// PS-41 Personalized Learning Types
export interface LearningProfile {
  id: string;
  userId?: string;
  academicLevel: 'high-school' | 'undergraduate' | 'graduate' | 'professional' | 'phd' | 'mca' | 'bca' | 'btech' | 'mtech';
  subjects: string[];
  interests: string[];
  currentSkills: string[];
  strongSubjects: string[];
  weakSubjects: string[];
  careerGoal: string;
  learningGoal: string;
  preferredLanguage: string;
  dailyStudyTime: number; // minutes
  createdAt: number;
  updatedAt: number;
}

export interface AcademicPerformance {
  id: string;
  userId?: string;
  subject: string;
  marksObtained: number;
  totalMarks: number;
  percentage: number;
  attendance: number; // percentage
  assignmentScore: number; // percentage
  semester?: string;
  year?: string;
  createdAt: number;
  updatedAt: number;
}

export interface LearningBehavior {
  id: string;
  userId?: string;
  // Activity metrics
  topicsCreated: number;
  topicsOpened: number;
  doubtsAsked: number;
  doubtsSolved: number;
  totalStudyTime: number; // minutes
  quizAttempts: number;
  averageQuizScore: number;
  notesGenerated: number;
  revisionActivity: number;
  topicsCompleted: number;
  studyStreak: number; // days
  
  // Analysis results
  strongTopics: string[];
  weakTopics: string[];
  frequentlyStudiedTopics: string[];
  topicsRequiringRevision: string[];
  frequentlyRevisitedTopics: string[];
  
  // Behavioral patterns
  preferredStudyTime: 'morning' | 'afternoon' | 'evening' | 'night';
  averageSessionLength: number; // minutes
  
  lastUpdated: number;
}

export interface PersonalizedStudyPlan {
  id: string;
  userId?: string;
  planDate: number; // timestamp for which day
  totalDuration: number; // minutes
  
  tasks: StudyTask[];
  
  // Metadata
  createdAt: number;
  completedTasks: number;
  totalTasks: number;
  completionPercentage: number;
}

export interface StudyTask {
  id: string;
  taskType: 'study' | 'revision' | 'quiz' | 'practice' | 'notes';
  subject: string;
  topic: string;
  duration: number; // minutes
  priority: 'high' | 'medium' | 'low';
  difficulty: 'easy' | 'medium' | 'hard';
  completed: boolean;
  completedAt?: number;
  topicId?: string; // link to existing DoubtTree topic
}

export interface LearningResource {
  id: string;
  title: string;
  type: 'article' | 'video' | 'tutorial' | 'practice' | 'quiz' | 'documentation' | 'course';
  subject: string;
  topic: string;
  description: string;
  url?: string; // only if reliable
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: number; // minutes
  relevanceScore: number; // 0-1
  source: string;
}

export interface AdaptiveLearningData {
  id: string;
  userId?: string;
  topicId: string;
  
  // Performance tracking
  initialScore: number;
  currentScore: number;
  attempts: number;
  totalTimeSpent: number; // minutes
  
  // Adaptive factors
  difficultyLevel: number; // 0-1
  masteryLevel: number; // 0-1
  retentionRate: number; // 0-1
  
  // Recommendations
  recommendedAction: 'continue' | 'review' | 'advance' | 'remediate';
  nextReviewDate: number;
  
  lastUpdated: number;
}

export interface PersonalizedInsight {
  id: string;
  userId?: string;
  type: 'strength' | 'weakness' | 'opportunity' | 'achievement' | 'recommendation';
  category: 'performance' | 'behavior' | 'progress' | 'goals';
  title: string;
  description: string;
  actionable: boolean;
  priority: 'high' | 'medium' | 'low';
  createdAt: number;
  acknowledged: boolean;
}