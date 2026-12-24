'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search,
  Filter,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Settings,
  Share,
  Download,
  Play,
  BookOpen,
  Target,
  TrendingUp
} from 'lucide-react';
import { useAppStore } from '@/store/app-store';
import { knowledgeGraphManager } from '@/lib/knowledge-graph';
import type { 
  ConceptGraph, 
  ConceptNode, 
  Connection, 
  LearningPath,
  GraphLayout 
} from '@/types';

interface KnowledgeGraphViewProps {
  className?: string;
}

export default function KnowledgeGraphView({ className = '' }: KnowledgeGraphViewProps) {
  const { topics, currentTopic } = useAppStore();
  const [graph, setGraph] = useState<ConceptGraph | null>(null);
  const [selectedNode, setSelectedNode] = useState<ConceptNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<ConceptNode | null>(null);
  const [learningPath, setLearningPath] = useState<LearningPath | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showControls, setShowControls] = useState(true);
  const [filterOptions, setFilterOptions] = useState({
    showTopics: true,
    showConcepts: true,
    showConnections: true,
    minMastery: 0,
    maxDifficulty: 1
  });
  
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize knowledge graph
  useEffect(() => {
    const initializeGraph = async () => {
      setIsLoading(true);
      try {
        // Try to load existing graph first
        let existingGraph = await knowledgeGraphManager.loadGraph();
        
        if (!existingGraph || topics.length > 0) {
          // Generate new graph from current topics
          existingGraph = await knowledgeGraphManager.generateKnowledgeGraph(topics);
        }
        
        setGraph(existingGraph);
        
        // Center the graph
        if (existingGraph && containerRef.current) {
          const container = containerRef.current;
          const centerX = container.clientWidth / 2;
          const centerY = container.clientHeight / 2;
          setPan({ x: centerX, y: centerY });
        }
      } catch (error) {
        console.error('Failed to initialize knowledge graph:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeGraph();
  }, [topics]);

  // Handle node selection
  const handleNodeClick = useCallback((node: ConceptNode) => {
    setSelectedNode(node);
    
    // If it's a topic node, set as current topic
    if (node.type === 'topic') {
      const topic = topics.find(t => t.id === node.topicId);
      if (topic) {
        useAppStore.getState().setCurrentTopic(topic);
      }
    }
  }, [topics]);

  // Generate learning path
  const generateLearningPath = useCallback(async (startNode: ConceptNode, targetNode: ConceptNode) => {
    try {
      const path = await knowledgeGraphManager.generateOptimalLearningPath(
        startNode.id,
        targetNode.id,
        {
          preferredDifficulty: 'medium',
          maxPathLength: 10
        }
      );
      setLearningPath(path);
    } catch (error) {
      console.error('Failed to generate learning path:', error);
    }
  }, []);

  // Zoom and pan controls
  const handleZoom = useCallback((delta: number) => {
    setZoom(prev => Math.max(0.1, Math.min(3, prev + delta)));
  }, []);

  const handlePan = useCallback((deltaX: number, deltaY: number) => {
    setPan(prev => ({
      x: prev.x + deltaX,
      y: prev.y + deltaY
    }));
  }, []);

  const resetView = useCallback(() => {
    setZoom(1);
    if (containerRef.current) {
      const container = containerRef.current;
      setPan({ 
        x: container.clientWidth / 2, 
        y: container.clientHeight / 2 
      });
    }
  }, []);

  // Filter nodes and connections
  const filteredGraph = React.useMemo(() => {
    if (!graph) return null;
    
    const filteredNodes = graph.nodes.filter(node => {
      if (!filterOptions.showTopics && node.type === 'topic') return false;
      if (!filterOptions.showConcepts && node.type === 'concept') return false;
      if (node.mastery < filterOptions.minMastery) return false;
      if (node.difficulty > filterOptions.maxDifficulty) return false;
      return true;
    });
    
    const nodeIds = new Set(filteredNodes.map(n => n.id));
    const filteredConnections = filterOptions.showConnections 
      ? graph.connections.filter(conn => 
          nodeIds.has(conn.sourceId) && nodeIds.has(conn.targetId)
        )
      : [];
    
    return {
      ...graph,
      nodes: filteredNodes,
      connections: filteredConnections
    };
  }, [graph, filterOptions]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-50 to-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-600">Analyzing your learning content...</p>
          <p className="text-sm text-slate-400 mt-2">Building knowledge connections</p>
        </div>
      </div>
    );
  }
  
  // Check if graph is empty
  if (!graph || graph.nodes.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-50 to-white p-8">
        <div className="text-center max-w-md">
          <TrendingUp className="w-16 h-16 text-blue-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-800 mb-2">
            No Knowledge Graph Yet
          </h3>
          <p className="text-slate-600 mb-6">
            Create topics, add notes, flashcards, or chat messages to build your personalized knowledge graph.
          </p>
          <div className="bg-blue-50 rounded-lg p-4 text-left">
            <h4 className="font-semibold text-blue-900 mb-2">To get started:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Create a topic in Chat view</li>
              <li>• Add notes about what you're learning</li>
              <li>• Create flashcards for practice</li>
              <li>• The graph will automatically connect related concepts</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className={`flex-1 flex flex-col bg-gradient-to-br from-slate-50 to-white ${className}`}>
      {/* Header Controls */}
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        <div className="flex items-center space-x-2">
          <TrendingUp className="h-6 w-6 text-blue-500" />
          <h2 className="text-xl font-semibold text-slate-800">Knowledge Graph</h2>
          {graph && (
            <span className="text-sm text-slate-500">
              {graph.nodes.length} concepts • {graph.connections.length} connections
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Regenerate Button */}
          <button
            onClick={async () => {
              setIsLoading(true);
              try {
                const newGraph = await knowledgeGraphManager.generateKnowledgeGraph(topics);
                setGraph(newGraph);
              } catch (error) {
                console.error('Failed to regenerate graph:', error);
              } finally {
                setIsLoading(false);
              }
            }}
            className="px-3 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Regenerate
          </button>
          
          {/* View Controls */}
          <button
            onClick={() => handleZoom(-0.2)}
            className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          
          <button
            onClick={() => handleZoom(0.2)}
            className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          
          <button
            onClick={resetView}
            className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          
          <button
            onClick={() => setShowControls(!showControls)}
            className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 relative overflow-hidden">
        {/* Graph Canvas */}
        <div 
          ref={containerRef}
          className="w-full h-full relative cursor-grab active:cursor-grabbing"
          onWheel={(e) => {
            e.preventDefault();
            handleZoom(e.deltaY > 0 ? -0.1 : 0.1);
          }}
        >
          {filteredGraph && (
            <svg
              ref={svgRef}
              width="100%"
              height="100%"
              className="absolute inset-0"
              viewBox={`${-pan.x / zoom} ${-pan.y / zoom} ${(containerRef.current?.clientWidth || 800) / zoom} ${(containerRef.current?.clientHeight || 600) / zoom}`}
            >
              {/* Connections */}
              <g className="connections">
                {filteredGraph.connections.map(connection => {
                  const sourceNode = filteredGraph.nodes.find(n => n.id === connection.sourceId);
                  const targetNode = filteredGraph.nodes.find(n => n.id === connection.targetId);
                  
                  if (!sourceNode || !targetNode) return null;
                  
                  const isHighlighted = selectedNode && 
                    (selectedNode.id === connection.sourceId || selectedNode.id === connection.targetId);
                  
                  return (
                    <motion.line
                      key={connection.id}
                      x1={sourceNode.x}
                      y1={sourceNode.y}
                      x2={targetNode.x}
                      y2={targetNode.y}
                      stroke={isHighlighted ? '#3b82f6' : '#e2e8f0'}
                      strokeWidth={isHighlighted ? 3 : Math.max(1, connection.strength * 3)}
                      strokeOpacity={isHighlighted ? 0.8 : 0.4}
                      strokeDasharray={connection.type === 'prerequisite' ? '5,5' : 'none'}
                      initial={{ strokeOpacity: 0 }}
                      animate={{ strokeOpacity: isHighlighted ? 0.8 : 0.4 }}
                      transition={{ duration: 0.3 }}
                    />
                  );
                })}
              </g>

              {/* Nodes */}
              <g className="nodes">
                {filteredGraph.nodes.map(node => {
                  const isSelected = selectedNode?.id === node.id;
                  const isHovered = hoveredNode?.id === node.id;
                  const isHighlighted = isSelected || isHovered;
                  
                  return (
                    <g key={node.id}>
                      {/* Node Circle */}
                      <motion.circle
                        cx={node.x}
                        cy={node.y}
                        r={node.size}
                        fill={node.color}
                        stroke={isHighlighted ? '#1f2937' : 'white'}
                        strokeWidth={isHighlighted ? 3 : 2}
                        className="cursor-pointer"
                        initial={{ scale: 0 }}
                        animate={{ scale: isHighlighted ? 1.2 : 1 }}
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => handleNodeClick(node)}
                        onMouseEnter={() => setHoveredNode(node)}
                        onMouseLeave={() => setHoveredNode(null)}
                      />
                      
                      {/* Node Label */}
                      <motion.text
                        x={node.x}
                        y={node.y + node.size + 15}
                        textAnchor="middle"
                        className="text-xs font-medium pointer-events-none"
                        fill={isHighlighted ? '#1f2937' : '#64748b'}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: isHighlighted || zoom > 0.8 ? 1 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        {node.name}
                      </motion.text>
                      
                      {/* Mastery Indicator */}
                      <motion.circle
                        cx={node.x + node.size * 0.7}
                        cy={node.y - node.size * 0.7}
                        r={6}
                        fill={node.mastery > 0.8 ? '#10b981' : node.mastery > 0.5 ? '#f59e0b' : '#ef4444'}
                        stroke="white"
                        strokeWidth={2}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.1 }}
                      />
                    </g>
                  );
                })}
              </g>
            </svg>
          )}
        </div>

        {/* Side Panel */}
        <AnimatePresence>
          {showControls && (
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="absolute right-0 top-0 h-full w-80 bg-white/95 backdrop-blur-sm border-l border-slate-200 shadow-xl"
            >
              <div className="p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Graph Controls</h3>
                
                {/* Filters */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-slate-700 mb-2">Show Elements</h4>
                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={filterOptions.showTopics}
                          onChange={(e) => setFilterOptions(prev => ({ ...prev, showTopics: e.target.checked }))}
                          className="mr-2"
                        />
                        <span className="text-sm">Topics</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={filterOptions.showConcepts}
                          onChange={(e) => setFilterOptions(prev => ({ ...prev, showConcepts: e.target.checked }))}
                          className="mr-2"
                        />
                        <span className="text-sm">Concepts</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={filterOptions.showConnections}
                          onChange={(e) => setFilterOptions(prev => ({ ...prev, showConnections: e.target.checked }))}
                          className="mr-2"
                        />
                        <span className="text-sm">Connections</span>
                      </label>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-slate-700 mb-2">
                      Mastery Filter: {Math.round(filterOptions.minMastery * 100)}%+
                    </h4>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={filterOptions.minMastery}
                      onChange={(e) => setFilterOptions(prev => ({ ...prev, minMastery: parseFloat(e.target.value) }))}
                      className="w-full"
                    />
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-slate-700 mb-2">
                      Max Difficulty: {Math.round(filterOptions.maxDifficulty * 100)}%
                    </h4>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={filterOptions.maxDifficulty}
                      onChange={(e) => setFilterOptions(prev => ({ ...prev, maxDifficulty: parseFloat(e.target.value) }))}
                      className="w-full"
                    />
                  </div>
                </div>
                
                {/* Selected Node Info */}
                {selectedNode && (
                  <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-2">{selectedNode.name}</h4>
                    <div className="space-y-1 text-sm">
                      <div>Type: <span className="font-medium">{selectedNode.type}</span></div>
                      <div>Mastery: <span className="font-medium">{Math.round(selectedNode.mastery * 100)}%</span></div>
                      <div>Importance: <span className="font-medium">{Math.round(selectedNode.importance * 100)}%</span></div>
                      <div>Difficulty: <span className="font-medium">{Math.round(selectedNode.difficulty * 100)}%</span></div>
                    </div>
                    
                    <div className="flex space-x-2 mt-4">
                      <button
                        onClick={() => {
                          if (selectedNode.type === 'topic') {
                            const topic = topics.find(t => t.id === selectedNode.topicId);
                            if (topic) {
                              useAppStore.getState().setCurrentTopic(topic);
                              useAppStore.getState().setActiveView('chat');
                            }
                          }
                        }}
                        className="flex-1 px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors"
                      >
                        <BookOpen className="h-3 w-3 inline mr-1" />
                        Study
                      </button>
                    </div>
                  </div>
                )}
                
                {/* Graph Stats */}
                {graph && (
                  <div className="mt-6 p-4 bg-slate-50 rounded-lg">
                    <h4 className="font-semibold text-slate-800 mb-2">Graph Statistics</h4>
                    <div className="space-y-1 text-sm text-slate-600">
                      <div>Concepts: {graph.nodes.length}</div>
                      <div>Connections: {graph.connections.length}</div>
                      <div>Avg. Mastery: {Math.round(graph.metadata.avgMastery * 100)}%</div>
                      <div>Avg. Importance: {Math.round(graph.metadata.avgImportance * 100)}%</div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}