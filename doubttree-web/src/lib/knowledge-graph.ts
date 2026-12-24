/**
 * DoubtTree Knowledge Graph Manager - Module 4A
 * Interactive knowledge visualization and concept mapping system
 */

import type { 
  Topic, 
  Note, 
  Flashcard
} from '@/types';
import { dbManager } from './indexeddb';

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

class KnowledgeGraphManager {
  private graph: ConceptGraph | null = null;
  private readonly version = '4.0.0';

  // Graph Generation
  async generateKnowledgeGraph(topics: Topic[]): Promise<ConceptGraph> {
    const nodes = await this.extractNodes(topics);
    const connections = await this.inferConnections(nodes, topics);
    const layout = this.calculateLayout(nodes, connections);

    this.graph = {
      nodes,
      connections,
      layout,
      metadata: {
        totalConcepts: nodes.length,
        totalConnections: connections.length,
        avgMastery: nodes.reduce((sum, node) => sum + node.mastery, 0) / nodes.length,
        avgImportance: nodes.reduce((sum, node) => sum + node.importance, 0) / nodes.length,
        lastUpdated: Date.now(),
        version: this.version
      }
    };

    // Cache the graph
    await this.saveGraph(this.graph);
    return this.graph;
  }
  private async extractNodes(topics: Topic[]): Promise<ConceptNode[]> {
    const nodes: ConceptNode[] = [];
    
    for (const topic of topics) {
      // Main topic node
      const topicNode = await this.createTopicNode(topic);
      nodes.push(topicNode);
      
      // Extract concept nodes from content
      const conceptNodes = await this.extractConceptsFromContent(topic);
      nodes.push(...conceptNodes);
    }
    
    return this.deduplicateNodes(nodes);
  }

  private async createTopicNode(topic: Topic): Promise<ConceptNode> {
    const stats = await this.calculateTopicStats(topic);
    
    return {
      id: `topic-${topic.id}`,
      topicId: topic.id,
      name: topic.name,
      type: 'topic',
      x: 0, // Will be set by layout algorithm
      y: 0,
      size: Math.max(20, Math.min(60, stats.totalContent / 10)),
      color: this.getTopicColor(topic.tags, stats.mastery),
      connections: [],
      importance: this.calculateImportance(stats),
      mastery: stats.mastery,
      difficulty: this.assessDifficulty(topic),
      metadata: stats
    };
  }

  private async extractConceptsFromContent(topic: Topic): Promise<ConceptNode[]> {
    const concepts: ConceptNode[] = [];
    
    // Extract from ALL notes (not just definition/summary)
    for (const note of topic.notes) {
      const conceptNode: ConceptNode = {
        id: `concept-note-${note.id}`,
        topicId: topic.id,
        name: note.title,
        type: 'concept',
        x: 0,
        y: 0,
        size: Math.max(15, Math.min(40, note.content.length / 20)),
        color: this.getConceptColor(note.type),
        connections: [],
        importance: this.calculateNoteImportance(note),
        mastery: 0.5,
        difficulty: this.assessNoteDifficulty(note),
        metadata: {
          noteCount: 1,
          flashcardCount: 0,
          messageCount: 0,
          lastStudied: note.updatedAt,
          studyTime: Math.ceil(note.content.length / 200),
          successRate: 0.5
        }
      };
      concepts.push(conceptNode);
    }
    
    // Extract from flashcards
    for (const flashcard of topic.flashcards) {
      const conceptNode: ConceptNode = {
        id: `concept-flashcard-${flashcard.id}`,
        topicId: topic.id,
        name: flashcard.front,
        type: 'skill',
        x: 0,
        y: 0,
        size: 20,
        color: '#f59e0b', // Orange for flashcards
        connections: [],
        importance: 0.7,
        mastery: flashcard.reviewCount > 0 ? flashcard.correctCount / flashcard.reviewCount : 0.3,
        difficulty: flashcard.difficulty,
        metadata: {
          noteCount: 0,
          flashcardCount: 1,
          messageCount: 0,
          lastStudied: flashcard.createdAt,
          studyTime: 2,
          successRate: flashcard.reviewCount > 0 ? flashcard.correctCount / flashcard.reviewCount : 0.5
        }
      };
      concepts.push(conceptNode);
    }
    
    // Extract key concepts from chat messages
    const keyMessages = topic.chatHistory
      .filter(msg => msg.role === 'assistant' && msg.content.length > 50)
      .slice(-5); // Last 5 assistant messages
    
    for (const message of keyMessages) {
      // Extract first meaningful sentence as concept
      const sentences = message.content.split(/[.!?]+/).filter(s => s.trim().length > 20);
      if (sentences.length > 0) {
        const conceptName = sentences[0].trim().substring(0, 60) + (sentences[0].length > 60 ? '...' : '');
        const conceptNode: ConceptNode = {
          id: `concept-message-${message.id}`,
          topicId: topic.id,
          name: conceptName,
          type: 'concept',
          x: 0,
          y: 0,
          size: 18,
          color: '#06b6d4', // Cyan for chat concepts
          connections: [],
          importance: 0.6,
          mastery: 0.5,
          difficulty: 0.5,
          metadata: {
            noteCount: 0,
            flashcardCount: 0,
            messageCount: 1,
            lastStudied: message.timestamp,
            studyTime: 3,
            successRate: 0.5
          }
        };
        concepts.push(conceptNode);
      }
    }
    
    return concepts;
  }
  private async inferConnections(nodes: ConceptNode[], topics: Topic[]): Promise<Connection[]> {
    const connections: Connection[] = [];
    
    // Parent-child topic relationships
    connections.push(...this.createHierarchicalConnections(nodes, topics));
    
    // Connections between concepts in the same topic
    connections.push(...this.createIntraTopicConnections(nodes, topics));
    
    // Tag-based relationships
    connections.push(...this.createTagBasedConnections(nodes, topics));
    
    // Content similarity relationships
    connections.push(...await this.createContentSimilarityConnections(nodes, topics));
    
    // Flashcard performance relationships
    connections.push(...this.createPerformanceBasedConnections(nodes, topics));
    
    return this.deduplicateConnections(connections);
  }
  
  private createIntraTopicConnections(nodes: ConceptNode[], topics: Topic[]): Connection[] {
    const connections: Connection[] = [];
    
    // Connect all concepts within the same topic to the topic node
    topics.forEach(topic => {
      const topicNode = nodes.find(n => n.id === `topic-${topic.id}`);
      if (!topicNode) return;
      
      const topicConcepts = nodes.filter(n => n.topicId === topic.id && n.id !== topicNode.id);
      
      // Connect topic to its concepts
      topicConcepts.forEach(concept => {
        connections.push({
          id: `intra-${topicNode.id}-${concept.id}`,
          sourceId: topicNode.id,
          targetId: concept.id,
          type: 'builds-on',
          strength: 0.8,
          bidirectional: false,
          metadata: {
            sharedConcepts: [],
            connectionReason: 'Topic contains concept',
            confidence: 1.0
          }
        });
      });
      
      // Connect related concepts within the topic
      for (let i = 0; i < topicConcepts.length; i++) {
        for (let j = i + 1; j < Math.min(i + 3, topicConcepts.length); j++) {
          connections.push({
            id: `peer-${topicConcepts[i].id}-${topicConcepts[j].id}`,
            sourceId: topicConcepts[i].id,
            targetId: topicConcepts[j].id,
            type: 'related',
            strength: 0.5,
            bidirectional: true,
            metadata: {
              sharedConcepts: [topic.name],
              connectionReason: 'Related concepts in same topic',
              confidence: 0.8
            }
          });
        }
      }
    });
    
    return connections;
  }

  private createHierarchicalConnections(nodes: ConceptNode[], topics: Topic[]): Connection[] {
    const connections: Connection[] = [];
    
    topics.forEach(topic => {
      if (topic.parentTopicId) {
        const childNode = nodes.find(n => n.id === `topic-${topic.id}`);
        const parentNode = nodes.find(n => n.id === `topic-${topic.parentTopicId}`);
        
        if (childNode && parentNode) {
          connections.push({
            id: `hierarchy-${parentNode.id}-${childNode.id}`,
            sourceId: parentNode.id,
            targetId: childNode.id,
            type: 'prerequisite',
            strength: 0.9,
            bidirectional: false,
            metadata: {
              sharedConcepts: [],
              connectionReason: 'Parent-child relationship',
              confidence: 1.0
            }
          });
        }
      }
    });
    
    return connections;
  }

  private createTagBasedConnections(nodes: ConceptNode[], topics: Topic[]): Connection[] {
    const connections: Connection[] = [];
    const tagMap = new Map<string, ConceptNode[]>();
    
    // Group nodes by tags
    topics.forEach(topic => {
      const topicNode = nodes.find(n => n.id === `topic-${topic.id}`);
      if (topicNode) {
        topic.tags.forEach(tag => {
          if (!tagMap.has(tag)) tagMap.set(tag, []);
          tagMap.get(tag)!.push(topicNode);
        });
      }
    });
    
    // Create connections between nodes with shared tags
    tagMap.forEach(tagNodes => {
      for (let i = 0; i < tagNodes.length; i++) {
        for (let j = i + 1; j < tagNodes.length; j++) {
          const node1 = tagNodes[i];
          const node2 = tagNodes[j];
          
          connections.push({
            id: `tag-${node1.id}-${node2.id}`,
            sourceId: node1.id,
            targetId: node2.id,
            type: 'related',
            strength: 0.6,
            bidirectional: true,
            metadata: {
              sharedConcepts: [], // Will be filled with shared tags
              connectionReason: 'Shared tags',
              confidence: 0.7
            }
          });
        }
      }
    });
    
    return connections;
  }
  private async createContentSimilarityConnections(nodes: ConceptNode[], topics: Topic[]): Promise<Connection[]> {
    const connections: Connection[] = [];
    
    // Use simple keyword-based similarity for now
    // In a real implementation, you might use NLP libraries or API calls
    for (let i = 0; i < topics.length; i++) {
      for (let j = i + 1; j < topics.length; j++) {
        const similarity = this.calculateContentSimilarity(topics[i], topics[j]);
        
        if (similarity > 0.3) {
          const node1 = nodes.find(n => n.id === `topic-${topics[i].id}`);
          const node2 = nodes.find(n => n.id === `topic-${topics[j].id}`);
          
          if (node1 && node2) {
            connections.push({
              id: `similarity-${node1.id}-${node2.id}`,
              sourceId: node1.id,
              targetId: node2.id,
              type: 'related',
              strength: similarity,
              bidirectional: true,
              metadata: {
                sharedConcepts: this.extractSharedConcepts(topics[i], topics[j]),
                connectionReason: 'Content similarity',
                confidence: similarity
              }
            });
          }
        }
      }
    }
    
    return connections;
  }

  private calculateContentSimilarity(topic1: Topic, topic2: Topic): number {
    // Simple keyword-based similarity
    const words1 = this.extractKeywords(topic1);
    const words2 = this.extractKeywords(topic2);
    
    const intersection = words1.filter(w => words2.includes(w));
    const union = Array.from(new Set([...words1, ...words2]));
    
    return intersection.length / union.length;
  }

  private extractKeywords(topic: Topic): string[] {
    const text = [
      topic.name,
      topic.description || '',
      ...topic.notes.map(n => n.title + ' ' + n.content),
      ...topic.chatHistory.map(m => m.content)
    ].join(' ').toLowerCase();
    
    // Extract meaningful words (filter out common words)
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were']);
    
    return text
      .match(/\b\w{3,}\b/g) || []
      .filter(word => !stopWords.has(word))
      .slice(0, 20); // Limit to top 20 keywords
  }
  // Layout Algorithms
  private calculateLayout(nodes: ConceptNode[], connections: Connection[]): GraphLayout {
    const layout: GraphLayout = {
      algorithm: 'force-directed',
      maxDepth: 3,
      spacing: 100,
      repulsion: 50,
      attraction: 0.1
    };
    
    this.applyForceDirectedLayout(nodes, connections, layout);
    return layout;
  }

  private applyForceDirectedLayout(nodes: ConceptNode[], connections: Connection[], layout: GraphLayout): void {
    const iterations = 100;
    const width = 800;
    const height = 600;
    
    // Initialize random positions
    nodes.forEach(node => {
      if (node.x === 0 && node.y === 0) {
        node.x = Math.random() * width;
        node.y = Math.random() * height;
      }
    });
    
    // Force-directed algorithm
    for (let i = 0; i < iterations; i++) {
      // Reset forces
      const forces = new Map<string, { fx: number; fy: number }>();
      nodes.forEach(node => {
        forces.set(node.id, { fx: 0, fy: 0 });
      });
      
      // Repulsive forces between all nodes
      for (let j = 0; j < nodes.length; j++) {
        for (let k = j + 1; k < nodes.length; k++) {
          const node1 = nodes[j];
          const node2 = nodes[k];
          const dx = node2.x - node1.x;
          const dy = node2.y - node1.y;
          const distance = Math.sqrt(dx * dx + dy * dy) || 1;
          
          if (distance < layout.spacing * 2) {
            const force = layout.repulsion / (distance * distance);
            const fx = (dx / distance) * force;
            const fy = (dy / distance) * force;
            
            const f1 = forces.get(node1.id)!;
            const f2 = forces.get(node2.id)!;
            f1.fx -= fx;
            f1.fy -= fy;
            f2.fx += fx;
            f2.fy += fy;
          }
        }
      }
      
      // Attractive forces along connections
      connections.forEach(conn => {
        const node1 = nodes.find(n => n.id === conn.sourceId);
        const node2 = nodes.find(n => n.id === conn.targetId);
        
        if (node1 && node2) {
          const dx = node2.x - node1.x;
          const dy = node2.y - node1.y;
          const distance = Math.sqrt(dx * dx + dy * dy) || 1;
          
          const force = layout.attraction * distance * conn.strength;
          const fx = (dx / distance) * force;
          const fy = (dy / distance) * force;
          
          const f1 = forces.get(node1.id)!;
          const f2 = forces.get(node2.id)!;
          f1.fx += fx;
          f1.fy += fy;
          f2.fx -= fx;
          f2.fy -= fy;
        }
      });
      
      // Apply forces with damping
      const damping = 0.1;
      nodes.forEach(node => {
        const force = forces.get(node.id)!;
        node.x += force.fx * damping;
        node.y += force.fy * damping;
        
        // Keep nodes within bounds
        node.x = Math.max(50, Math.min(width - 50, node.x));
        node.y = Math.max(50, Math.min(height - 50, node.y));
      });
    }
  }
  // Learning Path Generation
  async generateOptimalLearningPath(
    startNodeId: string, 
    targetNodeId: string, 
    userPreferences: LearningPreferences = {}
  ): Promise<LearningPath | null> {
    if (!this.graph) {
      throw new Error('Knowledge graph not initialized');
    }
    
    const path = this.findShortestPath(startNodeId, targetNodeId, userPreferences);
    if (!path) return null;
    
    const learningPath: LearningPath = {
      id: `path-${Date.now()}`,
      name: `Learning Path: ${this.getNodeName(startNodeId)} → ${this.getNodeName(targetNodeId)}`,
      description: `Optimized learning path with ${path.length} concepts`,
      nodes: path.map((nodeId, index) => ({
        nodeId,
        order: index,
        estimatedTime: this.estimateStudyTime(nodeId),
        difficulty: this.getNodeDifficulty(nodeId),
        prerequisites: this.getPrerequisites(nodeId),
        outcomes: this.getLearningOutcomes(nodeId)
      })),
      totalTime: path.reduce((sum, nodeId) => sum + this.estimateStudyTime(nodeId), 0),
      averageDifficulty: path.reduce((sum, nodeId) => sum + this.getNodeDifficulty(nodeId), 0) / path.length,
      successRate: this.estimatePathSuccessRate(path),
      createdAt: Date.now(),
      tags: ['auto-generated', 'optimized']
    };
    
    return learningPath;
  }

  private findShortestPath(
    startId: string, 
    targetId: string, 
    preferences: LearningPreferences
  ): string[] | null {
    if (!this.graph) return null;
    
    // Dijkstra's algorithm with preference weighting
    const distances = new Map<string, number>();
    const previous = new Map<string, string | null>();
    const unvisited = new Set<string>();
    
    this.graph.nodes.forEach(node => {
      distances.set(node.id, node.id === startId ? 0 : Infinity);
      previous.set(node.id, null);
      unvisited.add(node.id);
    });
    
    while (unvisited.size > 0) {
      // Find unvisited node with minimum distance
      let current: string | null = null;
      let minDistance = Infinity;
      
      unvisited.forEach(nodeId => {
        const distance = distances.get(nodeId)!;
        if (distance < minDistance) {
          minDistance = distance;
          current = nodeId;
        }
      });
      
      if (!current || minDistance === Infinity) break;
      if (current === targetId) break;
      
      unvisited.delete(current);
      
      // Check connections from current node
      const currentConnections = this.graph.connections.filter(
        conn => conn.sourceId === current || 
               (conn.bidirectional && conn.targetId === current)
      );
      
      currentConnections.forEach(conn => {
        const neighbor = conn.sourceId === current ? conn.targetId : conn.sourceId;
        if (!unvisited.has(neighbor)) return;
        
        const weight = this.calculatePathWeight(conn, preferences);
        const alt = distances.get(current!)! + weight;
        
        if (alt < distances.get(neighbor)!) {
          distances.set(neighbor, alt);
          previous.set(neighbor, current);
        }
      });
    }
    
    // Reconstruct path
    const path: string[] = [];
    let current: string | null = targetId;
    
    while (current) {
      path.unshift(current);
      current = previous.get(current)!;
    }
    
    return path[0] === startId ? path : null;
  }
  // Utility Methods
  private calculateTopicStats(topic: Topic): Promise<any> {
    return Promise.resolve({
      totalContent: topic.notes.length + topic.flashcards.length + topic.chatHistory.length,
      mastery: this.calculateTopicMastery(topic),
      noteCount: topic.notes.length,
      flashcardCount: topic.flashcards.length,
      messageCount: topic.chatHistory.length,
      lastStudied: Math.max(
        topic.updatedAt,
        ...topic.notes.map(n => n.updatedAt),
        ...topic.chatHistory.map(m => m.timestamp)
      ),
      studyTime: this.estimateTopicStudyTime(topic),
      successRate: this.calculateFlashcardSuccessRate(topic.flashcards)
    });
  }

  private calculateTopicMastery(topic: Topic): number {
    const flashcardMastery = topic.flashcards.length > 0 
      ? topic.flashcards.reduce((sum, card) => sum + (card.correctCount / Math.max(card.reviewCount, 1)), 0) / topic.flashcards.length
      : 0.5;
    
    const contentCompleteness = Math.min(1, (topic.notes.length + topic.flashcards.length) / 10);
    
    return (flashcardMastery * 0.7) + (contentCompleteness * 0.3);
  }

  private getTopicColor(tags: string[], mastery: number): string {
    // Color based on mastery level
    if (mastery > 0.8) return '#10b981'; // Green - mastered
    if (mastery > 0.6) return '#f59e0b'; // Amber - learning
    if (mastery > 0.3) return '#3b82f6'; // Blue - studying
    return '#ef4444'; // Red - needs attention
  }

  private getConceptColor(type: string): string {
    switch (type) {
      case 'definition': return '#8b5cf6'; // Purple
      case 'summary': return '#06b6d4'; // Cyan
      case 'example': return '#84cc16'; // Lime
      default: return '#64748b'; // Slate
    }
  }

  private calculateImportance(stats: any): number {
    // Importance based on content richness and connections
    const contentScore = Math.min(1, stats.totalContent / 20);
    const activityScore = Math.min(1, stats.studyTime / 60);
    
    return (contentScore * 0.6) + (activityScore * 0.4);
  }

  private assessDifficulty(topic: Topic): number {
    const avgFlashcardDifficulty = topic.flashcards.length > 0
      ? topic.flashcards.reduce((sum, card) => sum + card.difficulty, 0) / topic.flashcards.length
      : 0.5;
    
    const contentComplexity = Math.min(1, topic.notes.reduce((sum, note) => sum + note.content.length, 0) / 5000);
    
    return (avgFlashcardDifficulty * 0.4) + (contentComplexity * 0.6);
  }

  private deduplicateNodes(nodes: ConceptNode[]): ConceptNode[] {
    const seen = new Set<string>();
    return nodes.filter(node => {
      const key = node.name.toLowerCase().trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  private deduplicateConnections(connections: Connection[]): Connection[] {
    const seen = new Set<string>();
    return connections.filter(conn => {
      const key = `${conn.sourceId}-${conn.targetId}-${conn.type}`;
      const reverseKey = `${conn.targetId}-${conn.sourceId}-${conn.type}`;
      
      if (seen.has(key) || seen.has(reverseKey)) return false;
      seen.add(key);
      return true;
    });
  }

  // Graph persistence
  private async saveGraph(graph: ConceptGraph): Promise<void> {
    try {
      // Use update to replace existing graph, or create if doesn't exist
      const existing = await dbManager.read('graphs', 'main-knowledge-graph');
      
      if (existing) {
        await dbManager.update('graphs', 'main-knowledge-graph', {
          data: graph,
          updatedAt: Date.now()
        });
      } else {
        await dbManager.create('graphs', {
          id: 'main-knowledge-graph',
          data: graph,
          createdAt: Date.now(),
          updatedAt: Date.now()
        });
      }
    } catch (error) {
      console.error('Failed to save knowledge graph:', error);
      // If error persists, try to delete and recreate
      try {
        await dbManager.delete('graphs', 'main-knowledge-graph');
        await dbManager.create('graphs', {
          id: 'main-knowledge-graph',
          data: graph,
          createdAt: Date.now(),
          updatedAt: Date.now()
        });
      } catch (retryError) {
        console.error('Failed to save graph after retry:', retryError);
      }
    }
  }

  async loadGraph(): Promise<ConceptGraph | null> {
    try {
      const saved = await dbManager.read('graphs', 'main-knowledge-graph');
      if (saved) {
        this.graph = saved.data;
        return this.graph;
      }
    } catch (error) {
      console.error('Failed to load knowledge graph:', error);
    }
    return null;
  }
  
  private calculateConceptRelevance(concept: string, query: string): number {
    if (concept === query) return 1.0;
    if (concept.startsWith(query)) return 0.9;
    if (concept.includes(query)) return 0.7;
    
    // Simple edit distance scoring
    const editDistance = this.levenshteinDistance(concept, query);
    return Math.max(0, 1 - (editDistance / Math.max(concept.length, query.length)));
  }
  
  private levenshteinDistance(str1: string, str2: string): number {
    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
    
    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
    
    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,     // deletion
          matrix[j - 1][i] + 1,     // insertion
          matrix[j - 1][i - 1] + indicator // substitution
        );
      }
    }
    
    return matrix[str2.length][str1.length];
  }
  
  private calculatePathWeight(connection: Connection, preferences: any): number {
    return 1 / connection.strength; // Lower weight for stronger connections
  }
  
  private getNodeName(nodeId: string): string {
    return this.graph?.nodes.find(n => n.id === nodeId)?.name || 'Unknown';
  }
  
  private estimateStudyTime(nodeId: string): number {
    const node = this.graph?.nodes.find(n => n.id === nodeId);
    return node?.metadata.studyTime || 30;
  }
  
  private getNodeDifficulty(nodeId: string): number {
    const node = this.graph?.nodes.find(n => n.id === nodeId);
    return node?.difficulty || 0.5;
  }
  
  private getPrerequisites(nodeId: string): string[] {
    if (!this.graph) return [];
    
    return this.graph.connections
      .filter(conn => conn.targetId === nodeId && conn.type === 'prerequisite')
      .map(conn => conn.sourceId);
  }
  
  private getLearningOutcomes(nodeId: string): string[] {
    const node = this.graph?.nodes.find(n => n.id === nodeId);
    return node ? [`Master ${node.name}`, `Apply ${node.name} concepts`] : [];
  }
  
  private estimatePathSuccessRate(path: string[]): number {
    if (!this.graph) return 0.5;
    
    const avgMastery = path.reduce((sum, nodeId) => {
      const node = this.graph!.nodes.find(n => n.id === nodeId);
      return sum + (node?.mastery || 0.5);
    }, 0) / path.length;
    
    return Math.min(0.95, Math.max(0.1, avgMastery * 0.8 + 0.2));
  }
  
  private extractSharedConcepts(topic1: Topic, topic2: Topic): string[] {
    const concepts1 = this.extractKeywords(topic1);
    const concepts2 = this.extractKeywords(topic2);
    
    return concepts1.filter(concept => concepts2.includes(concept)).slice(0, 5);
  }
  
  private calculateNoteImportance(note: Note): number {
    let importance = 0.5;
    
    // Longer notes are often more important
    importance += Math.min(0.3, note.content.length / 1000);
    
    // Definition and summary notes are important
    if (note.type === 'definition' || note.type === 'summary') {
      importance += 0.2;
    }
    
    return Math.min(1.0, importance);
  }
  
  private assessNoteDifficulty(note: Note): number {
    // Simple heuristic based on content length and complexity indicators
    let difficulty = 0.5;
    
    const complexWords = (note.content.match(/\b\w{8,}\b/g) || []).length;
    difficulty += Math.min(0.3, complexWords / 20);
    
    const technicalTerms = (note.content.match(/\b(algorithm|function|method|class|interface)\b/gi) || []).length;
    difficulty += Math.min(0.2, technicalTerms / 10);
    
    return Math.min(1.0, difficulty);
  }
  
  private calculateFlashcardSuccessRate(flashcards: Flashcard[]): number {
    if (flashcards.length === 0) return 0.5;
    
    const totalReviews = flashcards.reduce((sum, card) => sum + card.reviewCount, 0);
    const totalCorrect = flashcards.reduce((sum, card) => sum + card.correctCount, 0);
    
    return totalReviews > 0 ? totalCorrect / totalReviews : 0.5;
  }
  
  private estimateTopicStudyTime(topic: Topic): number {
    return (topic.notes.length * 5) + (topic.flashcards.length * 2) + (topic.chatHistory.length * 0.5);
  }
  
  private createPerformanceBasedConnections(nodes: ConceptNode[], topics: Topic[]): Connection[] {
    // This would create connections based on flashcard performance patterns
    return []; // Placeholder implementation
  }
  
  private calculatePackSize(topicPack: any): string {
    const sizeBytes = JSON.stringify(topicPack).length;
    const sizeKB = Math.round(sizeBytes / 1024);
    
    if (sizeKB < 1024) return `${sizeKB} KB`;
    const sizeMB = Math.round(sizeKB / 1024 * 10) / 10;
    return `${sizeMB} MB`;
  }
  
  private compareVersions(version1: string, version2: string): number {
    const v1 = version1.split('.').map(Number);
    const v2 = version2.split('.').map(Number);
    
    for (let i = 0; i < Math.max(v1.length, v2.length); i++) {
      const n1 = v1[i] || 0;
      const n2 = v2[i] || 0;
      
      if (n1 > n2) return 1;
      if (n1 < n2) return -1;
    }
    
    return 0;
  }
  
  private isFeatureSupported(feature: string): boolean {
    // Check if the current environment supports the feature
    const supportedFeatures = ['indexeddb', 'jszip', 'ai-generation', 'offline-sync'];
    return supportedFeatures.includes(feature);
  }
  
  async createBackup(): Promise<void> {
    // Implementation for creating a backup before import
    console.log('Creating backup...');
  }
}

// Learning Preferences Interface
export interface LearningPreferences {
  preferredDifficulty?: 'easy' | 'medium' | 'hard';
  maxPathLength?: number;
  focusAreas?: string[];
  avoidAreas?: string[];
  timeConstraint?: number; // minutes
}

export const knowledgeGraphManager = new KnowledgeGraphManager();