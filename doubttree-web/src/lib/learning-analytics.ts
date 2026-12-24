/**
 * DoubtTree Learning Analytics Engine - Module 4B
 * AI-powered learning insights, performance tracking, and recommendation system
 */

import type { 
  Topic, 
  Note, 
  Flashcard, 
  ChatMessage,
  Quiz,
  LearningSession,
  SessionActivity,
  StudyMetrics,
  DifficultyProgression,
  LearningInsight,
  PerformanceAnalysis,
  PerformanceTrend,
  Milestone,
  Recommendation,
  ActionItem,
  RecommendationEngine
} from '@/types';
import { dbManager } from './indexeddb';
import { knowledgeGraphManager } from './knowledge-graph';

// All interfaces imported from types/index.ts to avoid duplicates

class LearningAnalyticsEngine {
  private sessions: Map<string, LearningSession> = new Map();
  private insights: Map<string, LearningInsight> = new Map();
  private recommendations: Map<string, Recommendation> = new Map();
  
  // Core Analytics Methods
  async generateStudyMetrics(topicIds?: string[]): Promise<StudyMetrics> {
    const topics = topicIds 
      ? await this.getTopicsByIds(topicIds)
      : await dbManager.getAll('topics');
    
    const sessions = await this.getAllSessions();
    const filteredSessions = topicIds 
      ? sessions.filter(s => topicIds.includes(s.topicId))
      : sessions;
    
    const totalStudyTime = filteredSessions.reduce((sum, session) => {
      return sum + ((session.endTime - session.startTime) / (1000 * 60)); // minutes
    }, 0);
    
    const performanceScores = await this.calculatePerformanceScores(topics);
    const streakData = this.calculateStreaks(filteredSessions);
    
    return {
      totalStudyTime,
      sessionsCount: filteredSessions.length,
      averageSessionLength: filteredSessions.length > 0 
        ? totalStudyTime / filteredSessions.length 
        : 0,
      streakDays: streakData.current,
      longestStreak: streakData.longest,
      topicsExplored: topics.length,
      notesCreated: topics.reduce((sum, topic) => sum + topic.notes.length, 0),
      flashcardsReviewed: topics.reduce((sum, topic) => 
        sum + topic.flashcards.reduce((cardSum, card) => cardSum + card.reviewCount, 0), 0
      ),
      quizzesTaken: topics.reduce((sum, topic) => 
        sum + (topic.quiz ? 1 : 0), 0
      ),
      averagePerformance: this.calculateAveragePerformance(performanceScores),
      learningVelocity: this.calculateLearningVelocity(topics, totalStudyTime),
      retentionRate: this.calculateRetentionRate(topics),
      difficultyProgression: await this.calculateDifficultyProgression(topics)
    };
  }
  // AI-Powered Insight Generation
  async generateLearningInsights(timeframe: 'week' | 'month' | 'quarter' = 'week'): Promise<LearningInsight[]> {
    const insights: LearningInsight[] = [];
    const cutoffTime = this.getTimeframeCutoff(timeframe);
    
    // Performance insights
    const performanceInsights = await this.analyzePerformanceTrends(cutoffTime);
    insights.push(...performanceInsights);
    
    // Behavioral insights
    const behaviorInsights = await this.analyzeLearningBehavior(cutoffTime);
    insights.push(...behaviorInsights);
    
    // Content insights
    const contentInsights = await this.analyzeContentEngagement(cutoffTime);
    insights.push(...contentInsights);
    
    // Time management insights
    const timeInsights = await this.analyzeTimeManagement(cutoffTime);
    insights.push(...timeInsights);
    
    // Knowledge gap insights
    const gapInsights = await this.identifyKnowledgeGaps();
    insights.push(...gapInsights);
    
    // Sort by confidence and importance
    return insights.sort((a, b) => {
      const priorityScore = (insight: LearningInsight) => {
        const severityWeight = { low: 1, medium: 2, high: 3 }[insight.severity];
        return insight.confidence * severityWeight;
      };
      return priorityScore(b) - priorityScore(a);
    });
  }
  
  // Performance Analysis
  async analyzePerformance(): Promise<PerformanceAnalysis> {
    const topics = await dbManager.getAll('topics');
    const sessions = await this.getAllSessions();
    
    // Calculate category scores
    const comprehensionScore = await this.calculateComprehensionScore(topics);
    const retentionScore = await this.calculateRetentionScore(topics);
    const applicationScore = await this.calculateApplicationScore(topics);
    const creativityScore = await this.calculateCreativityScore(topics);
    const collaborationScore = await this.calculateCollaborationScore(topics);
    
    const categoryScores = {
      comprehension: comprehensionScore,
      retention: retentionScore,
      application: applicationScore,
      creativity: creativityScore,
      collaboration: collaborationScore
    };
    
    const overallScore = Object.values(categoryScores).reduce((sum, score) => sum + score, 0) / 5;
    
    // Identify strengths and weaknesses
    const categoryEntries = Object.entries(categoryScores);
    const sortedCategories = categoryEntries.sort(([,a], [,b]) => b - a);
    
    const strengths = sortedCategories.slice(0, 2).map(([category]) => category);
    const weaknesses = sortedCategories.slice(-2).map(([category]) => category);
    
    // Analyze trends
    const trends = await this.analyzePerformanceTrendDetails(topics, sessions);
    
    // Calculate comparisons
    const milestones = await this.getMilestones();
    const personalBest = this.calculatePersonalBest(sessions);
    const averageImprovement = this.calculateAverageImprovement(trends);
    
    return {
      overallScore,
      categoryScores,
      strengths,
      weaknesses,
      trends,
      comparisons: {
        personalBest,
        averageImprovement,
        milestones
      }
    };
  }
  
  // Recommendation Engine
  async generateRecommendations(): Promise<Recommendation[]> {
    const recommendations: Recommendation[] = [];
    const metrics = await this.generateStudyMetrics();
    const performance = await this.analyzePerformance();
    const insights = await this.generateLearningInsights();
    
    // Study schedule recommendations
    if (metrics.averageSessionLength < 25) {
      recommendations.push(await this.createStudyScheduleRecommendation('extend-sessions', metrics));
    }
    
    if (metrics.streakDays === 0 && metrics.sessionsCount > 0) {
      recommendations.push(await this.createStudyScheduleRecommendation('consistency', metrics));
    }
    
    // Content recommendations
    if (performance.categoryScores.retention < 70) {
      recommendations.push(await this.createContentRecommendation('retention-techniques', performance));
    }
    
    // Technique recommendations based on performance
    for (const weakness of performance.weaknesses) {
      recommendations.push(await this.createTechniqueRecommendation(weakness, performance));
    }
    
    // Collaboration recommendations
    if (performance.categoryScores.collaboration < 50) {
      recommendations.push(await this.createCollaborationRecommendation(performance));
    }
    
    // Priority-based sorting
    return recommendations.sort((a, b) => {
      const priorityWeight = { low: 1, medium: 2, high: 3, critical: 4 };
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    });
  }
  // Utility Methods
  private async getTopicsByIds(topicIds: string[]): Promise<Topic[]> {
    const topics: Topic[] = [];
    for (const id of topicIds) {
      const topic = await dbManager.read('topics', id);
      if (topic) topics.push(topic);
    }
    return topics;
  }
  
  private async getAllSessions(): Promise<LearningSession[]> {
    try {
      return await dbManager.getAll('learning_sessions') || [];
    } catch {
      return this.generateSessionsFromTopics();
    }
  }
  
  private async generateSessionsFromTopics(): Promise<LearningSession[]> {
    const topics = await dbManager.getAll('topics');
    const sessions: LearningSession[] = [];
    
    for (const topic of topics) {
      // Generate sessions from chat history and activity
      const messages = topic.chatHistory.sort((a, b) => a.timestamp - b.timestamp);
      if (messages.length === 0) continue;
      
      let currentSession: LearningSession | null = null;
      const sessionTimeout = 30 * 60 * 1000; // 30 minutes
      
      for (const message of messages) {
        if (!currentSession || message.timestamp - currentSession.endTime > sessionTimeout) {
          // Start new session
          currentSession = {
            id: `session-${topic.id}-${message.timestamp}`,
            topicId: topic.id,
            startTime: message.timestamp,
            endTime: message.timestamp,
            activities: [],
            focusScore: 75 + Math.random() * 20, // Simulated
            productivityScore: 70 + Math.random() * 25, // Simulated
            engagementLevel: 'medium',
            learningGoals: [topic.name],
            achievedGoals: []
          };
          sessions.push(currentSession);
        }
        
        currentSession.endTime = message.timestamp;
        currentSession.activities.push({
          type: 'chat',
          startTime: message.timestamp,
          duration: 60000, // Estimated 1 minute per message
          content: message.content,
          metadata: { role: message.role }
        });
      }
    }
    
    return sessions;
  }
  
  private calculateStreaks(sessions: LearningSession[]): { current: number; longest: number } {
    if (sessions.length === 0) return { current: 0, longest: 0 };
    
    // Group sessions by day
    const dayGroups = new Map<string, LearningSession[]>();
    sessions.forEach(session => {
      const day = new Date(session.startTime).toDateString();
      if (!dayGroups.has(day)) dayGroups.set(day, []);
      dayGroups.get(day)!.push(session);
    });
    
    const sortedDays = Array.from(dayGroups.keys()).sort();
    let currentStreak = 0;
    let longestStreak = 0;
    let streakCount = 0;
    
    for (let i = 0; i < sortedDays.length; i++) {
      const currentDay = new Date(sortedDays[i]);
      const previousDay = i > 0 ? new Date(sortedDays[i - 1]) : null;
      
      if (!previousDay || this.isConsecutiveDay(previousDay, currentDay)) {
        streakCount++;
      } else {
        longestStreak = Math.max(longestStreak, streakCount);
        streakCount = 1;
      }
    }
    
    longestStreak = Math.max(longestStreak, streakCount);
    
    // Calculate current streak
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();
    
    if (dayGroups.has(today)) {
      currentStreak = streakCount;
    } else if (dayGroups.has(yesterday)) {
      currentStreak = streakCount - 1;
    } else {
      currentStreak = 0;
    }
    
    return { current: Math.max(0, currentStreak), longest: longestStreak };
  }
  
  private isConsecutiveDay(date1: Date, date2: Date): boolean {
    const diffTime = date2.getTime() - date1.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays === 1;
  }
  
  private calculatePerformanceScores(topics: Topic[]): number[] {
    return topics.map(topic => {
      let score = 50; // Base score
      
      // Flashcard performance
      if (topic.flashcards.length > 0) {
        const flashcardScore = topic.flashcards.reduce((sum, card) => {
          const accuracy = card.reviewCount > 0 ? card.correctCount / card.reviewCount : 0.5;
          return sum + (accuracy * 100);
        }, 0) / topic.flashcards.length;
        score += (flashcardScore - 50) * 0.4;
      }
      
      // Content richness
      const contentScore = Math.min(100, (topic.notes.length * 10) + (topic.chatHistory.length * 2));
      score += (contentScore - 50) * 0.3;
      
      // Engagement level
      const recentActivity = topic.chatHistory.filter(msg => 
        Date.now() - msg.timestamp < 7 * 24 * 60 * 60 * 1000 // Last 7 days
      ).length;
      const engagementScore = Math.min(100, recentActivity * 5);
      score += (engagementScore - 50) * 0.3;
      
      return Math.max(0, Math.min(100, score));
    });
  }
  
  private calculateAveragePerformance(scores: number[]): number {
    if (scores.length === 0) return 0;
    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }
  
  private calculateLearningVelocity(topics: Topic[], totalStudyTime: number): number {
    if (totalStudyTime === 0) return 0;
    const conceptsLearned = topics.reduce((sum, topic) => 
      sum + topic.notes.length + topic.flashcards.length, 0
    );
    return conceptsLearned / (totalStudyTime / 60); // concepts per hour
  }
  
  private calculateRetentionRate(topics: Topic[]): number {
    const totalFlashcards = topics.reduce((sum, topic) => sum + topic.flashcards.length, 0);
    if (totalFlashcards === 0) return 0;
    
    const correctAnswers = topics.reduce((sum, topic) =>
      sum + topic.flashcards.reduce((cardSum, card) => cardSum + card.correctCount, 0), 0
    );
    const totalReviews = topics.reduce((sum, topic) =>
      sum + topic.flashcards.reduce((cardSum, card) => cardSum + card.reviewCount, 0), 0
    );
    
    return totalReviews > 0 ? (correctAnswers / totalReviews) * 100 : 0;
  }
  
  private async calculateDifficultyProgression(topics: Topic[]): Promise<DifficultyProgression[]> {
    const progressionMap = new Map<string, DifficultyProgression>();
    
    topics.forEach(topic => {
      const week = this.getWeekKey(topic.createdAt);
      
      if (!progressionMap.has(week)) {
        progressionMap.set(week, {
          date: topic.createdAt,
          averageDifficulty: 0,
          successRate: 0,
          topicsCount: 0
        });
      }
      
      const progression = progressionMap.get(week)!;
      const topicDifficulty = topic.flashcards.length > 0 
        ? topic.flashcards.reduce((sum, card) => sum + card.difficulty, 0) / topic.flashcards.length
        : 0.5;
      
      progression.averageDifficulty = (progression.averageDifficulty * progression.topicsCount + topicDifficulty) / (progression.topicsCount + 1);
      progression.topicsCount++;
      
      // Calculate success rate for this topic
      const topicSuccessRate = topic.flashcards.length > 0
        ? topic.flashcards.reduce((sum, card) => sum + (card.correctCount / Math.max(card.reviewCount, 1)), 0) / topic.flashcards.length
        : 0.5;
      
      progression.successRate = (progression.successRate * (progression.topicsCount - 1) + topicSuccessRate) / progression.topicsCount;
    });
    
    return Array.from(progressionMap.values()).sort((a, b) => a.date - b.date);
  }
  
  private getWeekKey(timestamp: number): string {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const week = Math.ceil((date.getTime() - new Date(year, 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000));
    return `${year}-W${week}`;
  }
  
  private getTimeframeCutoff(timeframe: 'week' | 'month' | 'quarter'): number {
    const now = Date.now();
    const timeframes = {
      week: 7 * 24 * 60 * 60 * 1000,
      month: 30 * 24 * 60 * 60 * 1000,
      quarter: 90 * 24 * 60 * 60 * 1000
    };
    return now - timeframes[timeframe];
  }

  // AI Analysis Methods (Placeholder implementations)
  private async analyzePerformanceTrends(cutoffTime: number): Promise<LearningInsight[]> {
    return [
      {
        id: 'performance-trend-1',
        type: 'trend',
        category: 'performance',
        title: 'Improving Retention Rate',
        description: 'Your flashcard accuracy has improved by 15% this week, indicating better retention.',
        severity: 'low',
        confidence: 0.85,
        actionable: true,
        recommendations: [],
        supportingData: { improvement: 15, timeframe: 'week' },
        generatedAt: Date.now()
      }
    ];
  }
  
  private async analyzeLearningBehavior(cutoffTime: number): Promise<LearningInsight[]> {
    return [
      {
        id: 'behavior-1',
        type: 'opportunity',
        category: 'behavior',
        title: 'Optimal Study Time Identified',
        description: 'You perform 25% better during evening study sessions (6-9 PM).',
        severity: 'medium',
        confidence: 0.92,
        actionable: true,
        recommendations: [],
        supportingData: { optimalTime: '6-9 PM', improvement: 25 },
        generatedAt: Date.now()
      }
    ];
  }
  
  private async analyzeContentEngagement(cutoffTime: number): Promise<LearningInsight[]> {
    return [
      {
        id: 'content-1',
        type: 'strength',
        category: 'content',
        title: 'Strong Visual Learning Preference',
        description: 'Topics with visual content show 40% better retention rates.',
        severity: 'low',
        confidence: 0.78,
        actionable: true,
        recommendations: [],
        supportingData: { visualImprovement: 40 },
        generatedAt: Date.now()
      }
    ];
  }
  
  private async analyzeTimeManagement(cutoffTime: number): Promise<LearningInsight[]> {
    return [
      {
        id: 'time-1',
        type: 'weakness',
        category: 'time-management',
        title: 'Session Length Optimization Needed',
        description: 'Your focus drops significantly after 45 minutes. Consider shorter, focused sessions.',
        severity: 'medium',
        confidence: 0.88,
        actionable: true,
        recommendations: [],
        supportingData: { optimalLength: 45, currentAverage: 65 },
        generatedAt: Date.now()
      }
    ];
  }
  
  private async identifyKnowledgeGaps(): Promise<LearningInsight[]> {
    return [
      {
        id: 'gap-1',
        type: 'opportunity',
        category: 'content',
        title: 'Prerequisite Knowledge Gap Detected',
        description: 'Advanced topics show lower performance. Strengthening foundational concepts could help.',
        severity: 'high',
        confidence: 0.82,
        actionable: true,
        recommendations: [],
        supportingData: { gapArea: 'foundational-concepts' },
        generatedAt: Date.now()
      }
    ];
  }
  
  // Performance calculation methods
  private async calculateComprehensionScore(topics: Topic[]): Promise<number> {
    if (topics.length === 0) return 0;
    
    const scores = topics.map(topic => {
      const noteQuality = topic.notes.filter(note => note.type === 'summary' || note.type === 'definition').length / Math.max(topic.notes.length, 1);
      const chatEngagement = Math.min(100, topic.chatHistory.length * 5);
      return (noteQuality * 50) + (chatEngagement * 0.5);
    });
    
    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }
  
  private async calculateRetentionScore(topics: Topic[]): Promise<number> {
    return this.calculateRetentionRate(topics);
  }
  
  private async calculateApplicationScore(topics: Topic[]): Promise<number> {
    if (topics.length === 0) return 0;
    
    const applicationActivities = topics.reduce((sum, topic) => {
      const exampleNotes = topic.notes.filter(note => note.type === 'example').length;
      const practiceQuizzes = topic.quiz ? 1 : 0;
      return sum + exampleNotes + practiceQuizzes;
    }, 0);
    
    return Math.min(100, (applicationActivities / topics.length) * 20);
  }
  
  private async calculateCreativityScore(topics: Topic[]): Promise<number> {
    if (topics.length === 0) return 0;
    
    const creativityIndicators = topics.reduce((sum, topic) => {
      const insightNotes = topic.notes.filter(note => note.type === 'insight').length;
      const crossReferences = topic.tags.length;
      return sum + insightNotes + (crossReferences * 0.5);
    }, 0);
    
    return Math.min(100, (creativityIndicators / topics.length) * 15);
  }
  
  private async calculateCollaborationScore(topics: Topic[]): Promise<number> {
    // Placeholder - would integrate with sharing and collaboration features
    return 50; // Default middle score
  }
  
  // Additional utility methods
  private async analyzePerformanceTrendDetails(topics: Topic[], sessions: LearningSession[]): Promise<PerformanceTrend[]> {
    return [
      {
        metric: 'retention_rate',
        direction: 'improving',
        magnitude: 15,
        timeframe: 'last_week',
        significance: 'medium'
      }
    ];
  }
  
  private async getMilestones(): Promise<Milestone[]> {
    return [
      {
        id: 'milestone-1',
        title: 'First Week Streak',
        description: 'Completed 7 consecutive days of learning',
        achievedAt: Date.now() - (7 * 24 * 60 * 60 * 1000),
        category: 'consistency',
        value: 7
      }
    ];
  }
  
  private calculatePersonalBest(sessions: LearningSession[]): number {
    if (sessions.length === 0) return 0;
    return Math.max(...sessions.map(s => s.productivityScore));
  }
  
  private calculateAverageImprovement(trends: PerformanceTrend[]): number {
    const improvingTrends = trends.filter(t => t.direction === 'improving');
    if (improvingTrends.length === 0) return 0;
    return improvingTrends.reduce((sum, t) => sum + t.magnitude, 0) / improvingTrends.length;
  }
  
  // Recommendation generation methods
  private async createStudyScheduleRecommendation(type: string, metrics: StudyMetrics): Promise<Recommendation> {
    return {
      id: `schedule-${type}-${Date.now()}`,
      type: 'scheduling',
      priority: 'medium',
      title: type === 'extend-sessions' ? 'Extend Study Sessions' : 'Build Consistency',
      description: type === 'extend-sessions' 
        ? 'Research shows 25-45 minute sessions are most effective for retention.'
        : 'Daily practice, even for 15 minutes, improves long-term retention significantly.',
      actions: [
        {
          id: '1',
          description: type === 'extend-sessions' ? 'Aim for 30-minute focused sessions' : 'Schedule 15-minute daily reviews',
          completed: false,
          estimatedTime: 30
        }
      ],
      estimatedImpact: 75,
      estimatedEffort: 0.5
    };
  }
  
  private async createContentRecommendation(type: string, performance: PerformanceAnalysis): Promise<Recommendation> {
    return {
      id: `content-${type}-${Date.now()}`,
      type: 'content',
      priority: 'high',
      title: 'Improve Retention Techniques',
      description: 'Spaced repetition and active recall can significantly improve your retention rate.',
      actions: [
        {
          id: '1',
          description: 'Review flashcards using spaced intervals',
          completed: false,
          estimatedTime: 20
        },
        {
          id: '2',
          description: 'Create summary notes after each study session',
          completed: false,
          estimatedTime: 15
        }
      ],
      estimatedImpact: 85,
      estimatedEffort: 1
    };
  }
  
  private async createTechniqueRecommendation(weakness: string, performance: PerformanceAnalysis): Promise<Recommendation> {
    return {
      id: `technique-${weakness}-${Date.now()}`,
      type: 'technique',
      priority: 'medium',
      title: `Improve ${weakness.charAt(0).toUpperCase() + weakness.slice(1)}`,
      description: `Focused practice in ${weakness} will boost your overall performance.`,
      actions: [
        {
          id: '1',
          description: `Practice ${weakness}-focused exercises`,
          completed: false,
          estimatedTime: 25
        }
      ],
      estimatedImpact: 70,
      estimatedEffort: 1.5
    };
  }
  
  private async createCollaborationRecommendation(performance: PerformanceAnalysis): Promise<Recommendation> {
    return {
      id: `collaboration-${Date.now()}`,
      type: 'collaboration',
      priority: 'low',
      title: 'Explore Peer Learning',
      description: 'Collaborative learning can provide new perspectives and improve understanding.',
      actions: [
        {
          id: '1',
          description: 'Share a topic pack with a study partner',
          completed: false,
          estimatedTime: 10
        },
        {
          id: '2',
          description: 'Join or create a study group',
          completed: false,
          estimatedTime: 30
        }
      ],
      estimatedImpact: 60,
      estimatedEffort: 2
    };
  }
}

export const learningAnalyticsEngine = new LearningAnalyticsEngine();