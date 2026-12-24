/**
 * DoubtTree Advanced Search Engine - Module 4A
 * Semantic search, concept discovery, and intelligent content retrieval
 */

import type { 
  Topic, 
  Note, 
  Flashcard, 
  ChatMessage,
  SearchResult,
  SemanticSearchResult,
  SearchFilter,
  SearchAnalytics,
  ConceptSuggestion,
  SearchAction,
  SearchOptions,
  SemanticSearchQuery,
  SearchPattern
} from '@/types';
import { dbManager } from './indexeddb';
import { knowledgeGraphManager } from './knowledge-graph';

class AdvancedSearchEngine {
  private searchHistory: SearchQuery[] = [];
  private conceptIndex: Map<string, ConceptSuggestion> = new Map();
  private searchCache: Map<string, CachedSearchResult> = new Map();
  
  // Main search interface
  async performSemanticSearch(query: SemanticSearchQuery): Promise<SemanticSearchResult[]> {
    const startTime = Date.now();
    
    // Check cache first
    const cacheKey = this.generateCacheKey(query);
    if (this.searchCache.has(cacheKey)) {
      const cached = this.searchCache.get(cacheKey)!;
      if (Date.now() - cached.timestamp < 300000) { // 5 minute cache
        return cached.results;
      }
    }
    
    // Perform search
    const results = await this.executeSemanticSearch(query);
    
    // Cache results
    this.searchCache.set(cacheKey, {
      results,
      timestamp: Date.now(),
      queryHash: cacheKey
    });
    
    // Track analytics
    this.trackSearchAnalytics(query, results, Date.now() - startTime);
    
    return results;
  }
  
  private async executeSemanticSearch(query: SemanticSearchQuery): Promise<SemanticSearchResult[]> {
    // Get basic search results
    const basicResults = await this.performBasicSearch(query);
    
    // Enhance with semantic analysis
    const semanticResults = await Promise.all(
      basicResults.map(result => this.enhanceWithSemantics(result, query.query))
    );
    
    // Apply filters
    let filteredResults = this.applyFilters(semanticResults, query.filters);
    
    // Add related content if requested
    if (query.options.includeRelated) {
      const relatedResults = await this.findRelatedContent(filteredResults, query.query);
      filteredResults = [...filteredResults, ...relatedResults];
    }
    
    // Rank and sort results
    filteredResults = this.rankResults(filteredResults, query);
    
    // Limit results
    return filteredResults.slice(0, query.options.maxResults);
  }
  private async performBasicSearch(query: SemanticSearchQuery): Promise<SearchResult[]> {
    const results: SearchResult[] = [];
    const searchTerm = query.query.toLowerCase();
    
    // Search topics
    if (query.filters.contentTypes.includes('topics')) {
      const topics = await dbManager.getAll('topics');
      topics.forEach(topic => {
        const relevance = this.calculateBasicRelevance(searchTerm, topic);
        if (relevance > 0) {
          results.push({
            type: 'topic',
            id: topic.id,
            title: topic.name,
            content: topic.description || '',
            timestamp: topic.updatedAt,
            relevanceScore: relevance
          });
        }
      });
    }
    
    // Search notes
    if (query.filters.contentTypes.includes('notes')) {
      const notes = await dbManager.getAll('notes');
      notes.forEach(note => {
        const relevance = this.calculateBasicRelevance(searchTerm, note);
        if (relevance > 0) {
          results.push({
            type: 'note',
            id: note.id,
            title: note.title,
            content: note.content,
            timestamp: note.updatedAt,
            relevanceScore: relevance
          });
        }
      });
    }
    
    // Search messages
    if (query.filters.contentTypes.includes('messages')) {
      const messages = await dbManager.getAll('messages');
      messages.forEach(message => {
        const relevance = this.calculateBasicRelevance(searchTerm, message);
        if (relevance > 0) {
          results.push({
            type: 'message',
            id: message.id,
            title: `${message.role} message`,
            content: message.content,
            timestamp: message.timestamp,
            relevanceScore: relevance
          });
        }
      });
    }
    
    // Search flashcards
    if (query.filters.contentTypes.includes('flashcards')) {
      const flashcards = await dbManager.getAll('flashcards');
      flashcards.forEach(flashcard => {
        const relevance = this.calculateBasicRelevance(searchTerm, flashcard);
        if (relevance > 0) {
          results.push({
            type: 'flashcard',
            id: flashcard.id,
            title: flashcard.front,
            content: flashcard.back,
            timestamp: flashcard.createdAt,
            relevanceScore: relevance
          });
        }
      });
    }
    
    return results;
  }
  
  private calculateBasicRelevance(searchTerm: string, item: any): number {
    let score = 0;
    const searchWords = searchTerm.split(/\s+/).filter(w => w.length > 2);
    
    // Title/name match
    const title = (item.name || item.title || '').toLowerCase();
    searchWords.forEach(word => {
      if (title.includes(word)) {
        score += title === word ? 1.0 : 0.8;
      }
    });
    
    // Content match
    const content = (item.description || item.content || '').toLowerCase();
    searchWords.forEach(word => {
      const matches = (content.match(new RegExp(word, 'g')) || []).length;
      score += matches * 0.3;
    });
    
    // Tag match
    if (item.tags) {
      item.tags.forEach((tag: string) => {
        searchWords.forEach(word => {
          if (tag.toLowerCase().includes(word)) {
            score += 0.5;
          }
        });
      });
    }
    
    return Math.min(score, 2.0);
  }
  private async enhanceWithSemantics(result: SearchResult, query: string): Promise<SemanticSearchResult> {
    // Extract concepts from the content
    const conceptMatches = this.extractConcepts(result.content, query);
    const relatedConcepts = await this.findRelatedConcepts(conceptMatches);
    
    // Calculate semantic score
    const semanticScore = this.calculateSemanticScore(result, query, conceptMatches);
    
    // Generate explanation
    const explanation = this.generateSearchExplanation(result, conceptMatches, semanticScore);
    
    // Extract context snippets
    const contextSnippets = this.extractContextSnippets(result.content, query);
    
    // Suggest actions
    const suggestedActions = this.generateSuggestedActions(result, conceptMatches);
    
    return {
      ...result,
      semanticScore,
      conceptMatches,
      relatedConcepts,
      explanation,
      contextSnippets,
      suggestedActions
    };
  }
  
  private extractConcepts(content: string, query: string): string[] {
    // Simple concept extraction - in a real implementation, you might use NLP
    const concepts: string[] = [];
    const words = content.toLowerCase().match(/\b\w{4,}\b/g) || [];
    const queryWords = query.toLowerCase().split(/\s+/);
    
    // Find technical terms and concepts
    words.forEach(word => {
      if (this.isConcept(word) || queryWords.includes(word)) {
        concepts.push(word);
      }
    });
    
    return Array.from(new Set(concepts)).slice(0, 10);
  }
  
  private isConcept(word: string): boolean {
    // Simple heuristics for identifying concepts
    return word.length > 5 || 
           word.endsWith('tion') || 
           word.endsWith('ment') || 
           word.endsWith('ness') ||
           /^[A-Z]/.test(word); // Proper nouns
  }
  
  private async findRelatedConcepts(concepts: string[]): Promise<string[]> {
    const related: string[] = [];
    
    // Use knowledge graph to find related concepts
    try {
      const graph = await knowledgeGraphManager.loadGraph();
      if (graph) {
        concepts.forEach(concept => {
          const node = graph.nodes.find(n => n.name.toLowerCase().includes(concept));
          if (node) {
            const connections = graph.connections.filter(c => 
              c.sourceId === node.id || c.targetId === node.id
            );
            connections.forEach(conn => {
              const relatedNodeId = conn.sourceId === node.id ? conn.targetId : conn.sourceId;
              const relatedNode = graph.nodes.find(n => n.id === relatedNodeId);
              if (relatedNode) {
                related.push(relatedNode.name);
              }
            });
          }
        });
      }
    } catch (error) {
      console.warn('Could not load knowledge graph for related concepts:', error);
    }
    
    return Array.from(new Set(related)).slice(0, 5);
  }
  
  private calculateSemanticScore(result: SearchResult, query: string, concepts: string[]): number {
    let score = result.relevanceScore;
    
    // Boost for concept matches
    score += concepts.length * 0.1;
    
    // Boost for exact phrase matches
    if (result.content.toLowerCase().includes(query.toLowerCase())) {
      score += 0.5;
    }
    
    // Boost for recent content
    const daysSinceUpdate = (Date.now() - result.timestamp) / (1000 * 60 * 60 * 24);
    if (daysSinceUpdate < 7) {
      score += 0.2;
    }
    
    return Math.min(score, 3.0);
  }
  // Concept Discovery and Suggestions
  async suggestConcepts(partialQuery: string): Promise<ConceptSuggestion[]> {
    await this.buildConceptIndex();
    
    const suggestions: ConceptSuggestion[] = [];
    const query = partialQuery.toLowerCase();
    
    this.conceptIndex.forEach((suggestion, concept) => {
      if (concept.includes(query) && concept !== query) {
        suggestions.push({
          ...suggestion,
          relevanceScore: this.calculateBasicRelevance(concept, query)
        });
      }
    });
    
    return suggestions
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, 10);
  }
  
  private async buildConceptIndex(): Promise<void> {
    if (this.conceptIndex.size > 0) return;
    
    // Build index from all content
    const [topics, notes, messages, flashcards] = await Promise.all([
      dbManager.getAll('topics'),
      dbManager.getAll('notes'),
      dbManager.getAll('messages'),
      dbManager.getAll('flashcards')
    ]);
    
    const allText = [
      ...topics.map(t => t.name + ' ' + (t.description || '')),
      ...notes.map(n => n.title + ' ' + n.content),
      ...messages.map(m => m.content),
      ...flashcards.map(f => f.front + ' ' + f.back)
    ].join(' ');
    
    // Extract concepts with frequency
    const conceptFreq = new Map<string, number>();
    const words = allText.toLowerCase().match(/\b\w{4,}\b/g) || [];
    
    words.forEach(word => {
      if (this.isConcept(word)) {
        conceptFreq.set(word, (conceptFreq.get(word) || 0) + 1);
      }
    });
    
    // Build concept suggestions
    conceptFreq.forEach((frequency, concept) => {
      if (frequency >= 2) { // Only concepts that appear multiple times
        this.conceptIndex.set(concept, {
          concept,
          relevanceScore: 0,
          frequency,
          relatedTopics: this.findTopicsForConcept(concept, topics),
          definition: this.extractDefinition(concept, notes),
          examples: this.extractExamples(concept, notes)
        });
      }
    });
  }
  
  private findTopicsForConcept(concept: string, topics: Topic[]): string[] {
    return topics
      .filter(topic => 
        topic.name.toLowerCase().includes(concept) ||
        (topic.description && topic.description.toLowerCase().includes(concept))
      )
      .map(topic => topic.name)
      .slice(0, 3);
  }
  
  private extractDefinition(concept: string, notes: Note[]): string | undefined {
    const definitionNote = notes.find(note => 
      note.type === 'definition' && 
      note.title.toLowerCase().includes(concept)
    );
    
    return definitionNote ? definitionNote.content.slice(0, 200) + '...' : undefined;
  }
  
  private extractExamples(concept: string, notes: Note[]): string[] {
    return notes
      .filter(note => 
        note.type === 'example' && 
        note.content.toLowerCase().includes(concept)
      )
      .map(note => note.title)
      .slice(0, 3);
  }
  
  // Search Analytics and Optimization
  private trackSearchAnalytics(query: SemanticSearchQuery, results: SemanticSearchResult[], responseTime: number): void {
    // Store search analytics for optimization
    this.searchHistory.push({
      query: query.query,
      timestamp: Date.now(),
      resultsCount: results.length,
      responseTime,
      filters: query.filters
    });
    
    // Keep only recent history
    if (this.searchHistory.length > 1000) {
      this.searchHistory = this.searchHistory.slice(-1000);
    }
  }
  
  async getSearchAnalytics(): Promise<SearchAnalytics> {
    const queries = this.searchHistory;
    
    return {
      totalQueries: queries.length,
      averageResultsPerQuery: queries.reduce((sum, q) => sum + q.resultsCount, 0) / queries.length || 0,
      mostSearchedTerms: this.extractMostSearchedTerms(queries),
      searchPatterns: this.identifySearchPatterns(queries),
      performanceMetrics: {
        averageResponseTime: queries.reduce((sum, q) => sum + q.responseTime, 0) / queries.length || 0,
        cacheHitRate: 0.75, // Placeholder
        semanticAccuracy: 0.85 // Placeholder - would be calculated based on user feedback
      }
    };
  }
  
  private generateSearchExplanation(result: SearchResult, conceptMatches: string[], semanticScore: number): string {
    if (conceptMatches.length === 0) {
      return `Found based on text similarity (${Math.round(semanticScore * 100)}% relevance)`;
    }
    
    return `Matches concepts: ${conceptMatches.slice(0, 3).join(', ')} (${Math.round(semanticScore * 100)}% relevance)`;
  }
  
  private extractContextSnippets(content: string, query: string): string[] {
    const snippets: string[] = [];
    const words = content.split(/\s+/);
    const queryWords = query.toLowerCase().split(/\s+/);
    
    for (let i = 0; i < words.length; i++) {
      const word = words[i].toLowerCase();
      if (queryWords.some(qw => word.includes(qw))) {
        const start = Math.max(0, i - 10);
        const end = Math.min(words.length, i + 10);
        const snippet = words.slice(start, end).join(' ');
        snippets.push(snippet);
      }
    }
    
    return snippets.slice(0, 3);
  }
  
  private generateSuggestedActions(result: SearchResult, conceptMatches: string[]): SearchAction[] {
    const actions: SearchAction[] = [];
    
    if (result.type === 'topic') {
      actions.push({
        type: 'study',
        label: 'Study Topic',
        targetId: result.id
      });
    }
    
    if (result.type === 'flashcard') {
      actions.push({
        type: 'review',
        label: 'Review Flashcard',
        targetId: result.id
      });
    }
    
    if (conceptMatches.length > 0) {
      actions.push({
        type: 'create-note',
        label: 'Create Note',
        metadata: { concepts: conceptMatches }
      });
    }
    
    return actions;
  }
  
  private async findRelatedContent(results: SemanticSearchResult[], query: string): Promise<SemanticSearchResult[]> {
    // Find content related to the search results
    const relatedResults: SemanticSearchResult[] = [];
    
    for (const result of results.slice(0, 5)) { // Only process top 5 results
      const relatedConcepts = result.conceptMatches;
      
      for (const concept of relatedConcepts.slice(0, 2)) {
        try {
          const conceptResults = await this.performBasicSearch({
            query: concept,
            filters: {
              contentTypes: ['topics', 'notes', 'messages', 'flashcards']
            },
            options: {
              maxResults: 3,
              includeRelated: false,
              semanticThreshold: 0.5,
              boostRecent: false,
              personalized: false
            }
          });
          
          const enhancedResults = await Promise.all(
            conceptResults.map(r => this.enhanceWithSemantics(r, concept))
          );
          
          relatedResults.push(...enhancedResults.filter(r => 
            !results.some(existing => existing.id === r.id)
          ));
        } catch (error) {
          console.warn('Failed to find related content for concept:', concept, error);
        }
      }
    }
    
    return relatedResults.slice(0, 10); // Limit related results
  }
  
  private extractMostSearchedTerms(queries: SearchQuery[]): { term: string; count: number }[] {
    const termCounts = new Map<string, number>();
    
    queries.forEach(query => {
      const terms = query.query.toLowerCase().split(/\s+/).filter(term => term.length > 2);
      terms.forEach(term => {
        termCounts.set(term, (termCounts.get(term) || 0) + 1);
      });
    });
    
    return Array.from(termCounts.entries())
      .map(([term, count]) => ({ term, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }
  
  private identifySearchPatterns(queries: SearchQuery[]): SearchPattern[] {
    const patterns = new Map<string, { count: number; clicks: number }>();
    
    queries.forEach(query => {
      const pattern = this.extractSearchPattern(query.query);
      if (!patterns.has(pattern)) {
        patterns.set(pattern, { count: 0, clicks: 0 });
      }
      patterns.get(pattern)!.count++;
    });
    
    return Array.from(patterns.entries())
      .map(([pattern, data]) => ({
        pattern,
        frequency: data.count,
        successRate: data.clicks / data.count,
        avgResultsClicked: data.clicks / data.count
      }))
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 5);
  }
  
  private extractSearchPattern(query: string): string {
    // Simple pattern extraction - in practice this would be more sophisticated
    if (query.includes('how to')) return 'how-to-question';
    if (query.includes('what is')) return 'definition-request';
    if (query.includes('example')) return 'example-request';
    if (query.split(' ').length === 1) return 'single-term';
    return 'multi-term-query';
  }
  
  // Utility methods
  private generateCacheKey(query: SemanticSearchQuery): string {
    return btoa(JSON.stringify({
      q: query.query,
      f: query.filters,
      o: query.options
    }));
  }
  
  private applyFilters(results: SemanticSearchResult[], filters: SearchFilter): SemanticSearchResult[] {
    let filtered = results;
    
    if (filters.dateRange) {
      filtered = filtered.filter(r => 
        r.timestamp >= filters.dateRange!.start && 
        r.timestamp <= filters.dateRange!.end
      );
    }
    
    if (filters.tags && filters.tags.length > 0) {
      // This would require additional metadata in search results
      // Implementation depends on how tags are stored with results
    }
    
    return filtered;
  }
  
  private rankResults(results: SemanticSearchResult[], query: SemanticSearchQuery): SemanticSearchResult[] {
    return results.sort((a, b) => {
      let scoreA = a.semanticScore;
      let scoreB = b.semanticScore;
      
      // Apply query-specific boosts
      if (query.options.boostRecent) {
        const recencyA = this.calculateRecencyBoost(a.timestamp);
        const recencyB = this.calculateRecencyBoost(b.timestamp);
        scoreA += recencyA;
        scoreB += recencyB;
      }
      
      return scoreB - scoreA;
    });
  }
  
  private calculateRecencyBoost(timestamp: number): number {
    const daysSince = (Date.now() - timestamp) / (1000 * 60 * 60 * 24);
    return Math.max(0, 1 - (daysSince / 30)); // Boost decreases over 30 days
  }
}

// Supporting interfaces and types
interface SearchQuery {
  query: string;
  timestamp: number;
  resultsCount: number;
  responseTime: number;
  filters: SearchFilter;
}

interface CachedSearchResult {
  results: SemanticSearchResult[];
  timestamp: number;
  queryHash: string;
}

export const advancedSearchEngine = new AdvancedSearchEngine();