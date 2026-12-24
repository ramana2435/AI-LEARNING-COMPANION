'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAppStore } from '@/store/app-store';
import { 
  Network, 
  Zap, 
  Target, 
  BookOpen, 
  Brain,
  Maximize2,
  Minimize2,
  RotateCcw,
  Search,
  Filter
} from 'lucide-react';
import type { Topic, KnowledgeNode } from '@/types';

interface GraphNode {
  id: string;
  name: string;
  x: number;
  y: number;
  connections: string[];
  importance: number;
  mastery: number;
  type: 'current' | 'parent' | 'child' | 'related';
  topic?: Topic;
}

interface GraphEdge {
  source: string;
  target: string;
  strength: number;
  type: 'parent' | 'child' | 'related';
}

export function GraphView() {
  const { 
    currentTopic, 
    topics, 
    setCurrentTopic,
    getTopicHierarchy,
    getChildTopics 
  } = useAppStore();
  
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'hierarchy' | 'related'>('all');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentTopic) {
      generateGraph();
    }
  }, [currentTopic, topics]);

  useEffect(() => {
    drawGraph();
  }, [nodes, edges, selectedNode]);

  const generateGraph = () => {
    if (!currentTopic) return;

    const graphNodes: GraphNode[] = [];
    const graphEdges: GraphEdge[] = [];

    // Add current topic as center node
    graphNodes.push({
      id: currentTopic.id,
      name: currentTopic.name,
      x: 400,
      y: 300,
      connections: [],
      importance: 1.0,
      mastery: calculateMastery(currentTopic),
      type: 'current',
      topic: currentTopic
    });

    // Add parent hierarchy
    const hierarchy = getTopicHierarchy(currentTopic.id);
    hierarchy.slice(0, -1).forEach((topic, index) => {
      const angle = Math.PI + (index * 0.5);
      const distance = 150 + (index * 50);
      
      graphNodes.push({
        id: topic.id,
        name: topic.name,
        x: 400 + Math.cos(angle) * distance,
        y: 300 + Math.sin(angle) * distance,
        connections: [currentTopic.id],
        importance: 0.8 - (index * 0.1),
        mastery: calculateMastery(topic),
        type: 'parent',
        topic
      });

      graphEdges.push({
        source: topic.id,
        target: currentTopic.id,
        strength: 0.8,
        type: 'parent'
      });
    });

    // Add child topics
    const children = getChildTopics(currentTopic.id);
    children.forEach((topic, index) => {
      const angle = (index * (2 * Math.PI)) / Math.max(children.length, 1);
      const distance = 200;
      
      graphNodes.push({
        id: topic.id,
        name: topic.name,
        x: 400 + Math.cos(angle) * distance,
        y: 300 + Math.sin(angle) * distance,
        connections: [currentTopic.id],
        importance: 0.6,
        mastery: calculateMastery(topic),
        type: 'child',
        topic
      });

      graphEdges.push({
        source: currentTopic.id,
        target: topic.id,
        strength: 0.7,
        type: 'child'
      });
    });

    // Add related topics (based on tags)
    const relatedTopics = topics.filter(topic => 
      topic.id !== currentTopic.id &&
      !hierarchy.some(h => h.id === topic.id) &&
      !children.some(c => c.id === topic.id) &&
      topic.tags.some(tag => currentTopic.tags.includes(tag))
    );

    relatedTopics.slice(0, 6).forEach((topic, index) => {
      const angle = (index * (2 * Math.PI)) / 6 + Math.PI / 3;
      const distance = 250;
      
      graphNodes.push({
        id: topic.id,
        name: topic.name,
        x: 400 + Math.cos(angle) * distance,
        y: 300 + Math.sin(angle) * distance,
        connections: [currentTopic.id],
        importance: 0.4,
        mastery: calculateMastery(topic),
        type: 'related',
        topic
      });

      graphEdges.push({
        source: currentTopic.id,
        target: topic.id,
        strength: 0.3,
        type: 'related'
      });
    });

    setNodes(graphNodes);
    setEdges(graphEdges);
  };

  const calculateMastery = (topic: Topic): number => {
    const noteCount = topic.notes.length;
    const chatCount = Math.max(0, topic.chatHistory.length - 1);
    const flashcardCount = topic.flashcards.length;
    const hasQuiz = topic.quiz?.completedAt ? 1 : 0;
    
    const maxScore = 10 + 10 + 5 + 1; // Max possible score
    const actualScore = Math.min(noteCount, 10) + Math.min(chatCount, 10) + Math.min(flashcardCount, 5) + hasQuiz;
    
    return actualScore / maxScore;
  };
  const drawGraph = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const container = containerRef.current;
    if (!container) return;

    // Set canvas size
    const rect = container.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    // Clear canvas
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw edges
    edges.forEach(edge => {
      const sourceNode = nodes.find(n => n.id === edge.source);
      const targetNode = nodes.find(n => n.id === edge.target);
      
      if (!sourceNode || !targetNode) return;

      ctx.beginPath();
      ctx.moveTo(sourceNode.x, sourceNode.y);
      ctx.lineTo(targetNode.x, targetNode.y);
      
      ctx.strokeStyle = edge.type === 'parent' ? '#10b981' :
                       edge.type === 'child' ? '#3b82f6' : '#6b7280';
      ctx.lineWidth = edge.strength * 3;
      ctx.globalAlpha = 0.6;
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    // Draw nodes
    nodes.forEach(node => {
      // Filter nodes based on search and filter
      const matchesSearch = !searchTerm || 
        node.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = filterType === 'all' ||
        (filterType === 'hierarchy' && (node.type === 'parent' || node.type === 'current' || node.type === 'child')) ||
        (filterType === 'related' && node.type === 'related');

      if (!matchesSearch || !matchesFilter) return;

      // Node circle
      const radius = node.type === 'current' ? 40 : 30;
      const isSelected = selectedNode?.id === node.id;
      
      ctx.beginPath();
      ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI);
      
      // Node color based on type
      const nodeColor = node.type === 'current' ? '#8b5cf6' :
                       node.type === 'parent' ? '#10b981' :
                       node.type === 'child' ? '#3b82f6' : '#6b7280';
      
      ctx.fillStyle = nodeColor;
      ctx.globalAlpha = isSelected ? 1 : 0.8;
      ctx.fill();
      
      // Mastery ring
      ctx.beginPath();
      ctx.arc(node.x, node.y, radius + 4, 0, 2 * Math.PI * node.mastery);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.stroke();
      
      // Selection ring
      if (isSelected) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius + 8, 0, 2 * Math.PI);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.8;
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;

      // Node label
      ctx.fillStyle = '#ffffff';
      ctx.font = `${node.type === 'current' ? '14px' : '12px'} Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const maxWidth = radius * 2 - 8;
      const words = node.name.split(' ');
      let line = '';
      let y = node.y;
      
      for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + ' ';
        const metrics = ctx.measureText(testLine);
        
        if (metrics.width > maxWidth && i > 0) {
          ctx.fillText(line.trim(), node.x, y - 6);
          line = words[i] + ' ';
          y += 12;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line.trim(), node.x, y + 6);
    });
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Find clicked node
    const clickedNode = nodes.find(node => {
      const distance = Math.sqrt((x - node.x) ** 2 + (y - node.y) ** 2);
      const radius = node.type === 'current' ? 40 : 30;
      return distance <= radius;
    });

    if (clickedNode) {
      setSelectedNode(clickedNode);
    } else {
      setSelectedNode(null);
    }
  };

  const handleNodeNavigation = (node: GraphNode) => {
    if (node.topic && node.id !== currentTopic?.id) {
      setCurrentTopic(node.topic);
      setSelectedNode(null);
    }
  };

  if (!currentTopic) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400">
        <div className="text-center">
          <Network className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Select a topic to view knowledge graph</p>
        </div>
      </div>
    );
  }

  if (topics.length === 1) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center max-w-md space-y-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-500/20 rounded-full">
            <Network className="h-8 w-8 text-purple-400" />
          </div>
          
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">
              Build Your Knowledge Graph
            </h2>
            <p className="text-gray-400">
              Create more topics to see connections and relationships visualized in an interactive graph.
            </p>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-6 backdrop-blur-sm">
            <h3 className="font-semibold text-white mb-4">Get started by:</h3>
            <ul className="space-y-2 text-sm text-gray-300 text-left">
              <li className="flex items-center">
                <BookOpen className="w-4 h-4 text-blue-400 mr-3" />
                Creating child topics from your current discussions
              </li>
              <li className="flex items-center">
                <Brain className="w-4 h-4 text-purple-400 mr-3" />
                Highlighting text in conversations to create related topics
              </li>
              <li className="flex items-center">
                <Target className="w-4 h-4 text-green-400 mr-3" />
                Adding tags to topics to show conceptual relationships
              </li>
            </ul>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className={`h-full flex flex-col ${isFullscreen ? 'fixed inset-0 z-50 bg-gray-900' : ''}`}>
      {/* Controls Bar */}
      <div className="flex items-center justify-between p-4 bg-gray-800/50 backdrop-blur-sm border-b border-gray-700">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Network className="h-5 w-5 text-purple-400" />
            <h3 className="font-semibold text-white">Knowledge Graph</h3>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search topics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition-all w-48"
              />
            </div>
            
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition-all"
            >
              <option value="all">All Topics</option>
              <option value="hierarchy">Hierarchy Only</option>
              <option value="related">Related Only</option>
            </select>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => generateGraph()}
            className="flex items-center space-x-2 px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="text-sm">Refresh</span>
          </button>
          
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="flex items-center space-x-2 px-3 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            <span className="text-sm">{isFullscreen ? 'Exit' : 'Full'}</span>
          </button>
        </div>
      </div>

      {/* Graph Canvas */}
      <div ref={containerRef} className="flex-1 relative overflow-hidden">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="w-full h-full cursor-pointer"
        />
        
        {/* Legend */}
        <div className="absolute top-4 left-4 bg-gray-800/90 backdrop-blur-sm rounded-lg p-4 space-y-3">
          <h4 className="text-sm font-semibold text-white mb-2">Legend</h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-purple-500"></div>
              <span className="text-gray-300">Current Topic</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-green-500"></div>
              <span className="text-gray-300">Parent Topics</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-blue-500"></div>
              <span className="text-gray-300">Child Topics</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-gray-500"></div>
              <span className="text-gray-300">Related Topics</span>
            </div>
          </div>
          <div className="border-t border-gray-600 pt-2">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-1 bg-yellow-400 rounded"></div>
              <span className="text-gray-300">Mastery Level</span>
            </div>
          </div>
        </div>

        {/* Node Info Panel */}
        {selectedNode && (
          <div className="absolute top-4 right-4 bg-gray-800/90 backdrop-blur-sm rounded-lg p-4 w-64">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-white truncate">{selectedNode.name}</h4>
                <span className={`text-xs px-2 py-1 rounded ${
                  selectedNode.type === 'current' ? 'bg-purple-500/20 text-purple-400' :
                  selectedNode.type === 'parent' ? 'bg-green-500/20 text-green-400' :
                  selectedNode.type === 'child' ? 'bg-blue-500/20 text-blue-400' :
                  'bg-gray-500/20 text-gray-400'
                }`}>
                  {selectedNode.type}
                </span>
              </div>
              
              {selectedNode.topic && (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Mastery:</span>
                    <span className="text-yellow-400">{Math.round(selectedNode.mastery * 100)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Notes:</span>
                    <span className="text-white">{selectedNode.topic.notes.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Messages:</span>
                    <span className="text-white">{Math.max(0, selectedNode.topic.chatHistory.length - 1)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Flashcards:</span>
                    <span className="text-white">{selectedNode.topic.flashcards.length}</span>
                  </div>
                </div>
              )}

              {selectedNode.id !== currentTopic?.id && (
                <button
                  onClick={() => handleNodeNavigation(selectedNode)}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg text-sm transition-colors"
                >
                  Open Topic
                </button>
              )}
            </div>
          </div>
        )}

        {/* Stats Panel */}
        <div className="absolute bottom-4 left-4 bg-gray-800/90 backdrop-blur-sm rounded-lg p-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-center">
              <div className="text-lg font-bold text-white">{nodes.length}</div>
              <div className="text-gray-400">Topics</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-white">{edges.length}</div>
              <div className="text-gray-400">Connections</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}