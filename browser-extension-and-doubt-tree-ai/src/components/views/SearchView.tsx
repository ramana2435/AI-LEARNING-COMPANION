'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAppStore } from '@/store/app-store';
import { 
  Search, 
  Filter, 
  FileText, 
  MessageSquare, 
  Brain, 
  Folder,
  Clock,
  ArrowRight,
  Download,
  Upload,
  Sparkles,
  Package,
  Share,
  ExternalLink,
  AlertCircle,
  CheckCircle,
  X,
  Zap,
  BookOpen
} from 'lucide-react';

export function SearchView() {
  const { 
    searchQuery, 
    searchResults, 
    setSearchQuery, 
    performSearch, 
    performAdvancedSearch,
    clearSearch,
    setCurrentTopic,
    setActiveView,
    currentTopic,
    topics,
    exportTopicPack,
    importTopicPack,
    generateRevisionNotes,
    generateSmartFlashcards
  } = useAppStore();
  
  const [filterType, setFilterType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'date'>('relevance');
  const [isAIMode, setIsAIMode] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [exportStatus, setExportStatus] = useState<'idle' | 'exporting' | 'success' | 'error'>('idle');
  const [importStatus, setImportStatus] = useState<'idle' | 'importing' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState<'revision' | 'flashcards' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchQuery.trim()) {
      if (isAIMode) {
        performAdvancedSearch(searchQuery);
      } else {
        performSearch(searchQuery);
      }
    }
  }, [searchQuery, isAIMode]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      if (isAIMode) {
        performAdvancedSearch(query);
      } else {
        performSearch(query);
      }
    } else {
      clearSearch();
    }
  };

  const handleExport = async () => {
    if (!currentTopic) return;
    
    setExportStatus('exporting');
    setStatusMessage('Creating topic pack...');
    
    try {
      const blob = await exportTopicPack(currentTopic.id);
      
      // Create download link
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${currentTopic.name.replace(/[^a-z0-9]/gi, '_')}_topic_pack.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setExportStatus('success');
      setStatusMessage('Topic pack exported successfully!');
      
      setTimeout(() => {
        setShowExportDialog(false);
        setExportStatus('idle');
      }, 2000);
    } catch (error) {
      setExportStatus('error');
      setStatusMessage(error instanceof Error ? error.message : 'Export failed');
    }
  };

  const handleImport = async (file: File) => {
    setImportStatus('importing');
    setStatusMessage('Importing topic pack...');
    
    try {
      const result = await importTopicPack(file);
      
      setImportStatus('success');
      setStatusMessage(`Successfully imported: ${result.topic.name}`);
      setCurrentTopic(result.topic);
      
      setTimeout(() => {
        setShowImportDialog(false);
        setImportStatus('idle');
      }, 2000);
    } catch (error) {
      setImportStatus('error');
      setStatusMessage(error instanceof Error ? error.message : 'Import failed');
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleImport(file);
    }
  };

  const handleGenerateRevision = async () => {
    if (!currentTopic) return;
    
    setIsGenerating('revision');
    try {
      await generateRevisionNotes(currentTopic.id);
      setStatusMessage('Revision notes generated successfully!');
      setActiveView('notes');
    } catch (error) {
      setStatusMessage('Failed to generate revision notes');
    } finally {
      setIsGenerating(null);
      setTimeout(() => setStatusMessage(''), 3000);
    }
  };

  const handleGenerateFlashcards = async () => {
    if (!currentTopic) return;
    
    setIsGenerating('flashcards');
    try {
      await generateSmartFlashcards(currentTopic.id);
      setStatusMessage('Smart flashcards generated successfully!');
      setActiveView('flashcards');
    } catch (error) {
      setStatusMessage('Failed to generate flashcards');
    } finally {
      setIsGenerating(null);
      setTimeout(() => setStatusMessage(''), 3000);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'topic':
        return <Folder className="w-4 h-4" />;
      case 'note':
        return <FileText className="w-4 h-4" />;
      case 'message':
        return <MessageSquare className="w-4 h-4" />;
      case 'flashcard':
        return <Brain className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'topic':
        return 'text-blue-400';
      case 'note':
        return 'text-green-400';
      case 'message':
        return 'text-purple-400';
      case 'flashcard':
        return 'text-orange-400';
      default:
        return 'text-gray-400';
    }
  };

  const filteredResults = searchResults
    .filter(result => filterType === 'all' || result.type === filterType)
    .sort((a, b) => {
      if (sortBy === 'relevance') {
        return b.relevanceScore - a.relevanceScore;
      }
      return b.timestamp - a.timestamp;
    });

  const handleResultClick = (result: any) => {
    // Handle AI suggestions
    if (result.id === 'suggestion-new-topic') {
      // Create new topic from suggestion
      const query = searchQuery.trim();
      if (query) {
        const newTopic = {
          name: query,
          description: `Learning about ${query}`,
          tags: ['manual-creation'],
          notes: [],
          flashcards: [],
          chatHistory: [],
          status: 'active' as const,
        };
        // This would need to be implemented in the store
        // For now, just navigate to create topic flow
        setSearchQuery('');
      }
      return;
    }

    // Find and navigate to the topic containing this result
    const topic = topics.find(t => 
      t.id === result.id || // Direct topic match
      t.notes.some(n => n.id === result.id) ||
      t.chatHistory.some(m => m.id === result.id) ||
      t.flashcards.some(f => f.id === result.id)
    );
    
    if (topic) {
      setCurrentTopic(topic);
      
      // Navigate to appropriate view based on result type
      if (result.type === 'note') {
        setActiveView('notes');
      } else if (result.type === 'message') {
        setActiveView('chat');
      } else if (result.type === 'flashcard') {
        setActiveView('flashcards');
      }
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-900">
      {/* Header */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Search & Tools</h2>
          
          {/* Quick Actions */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowImportDialog(true)}
              className="flex items-center space-x-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm"
            >
              <Upload className="h-4 w-4" />
              <span>Import</span>
            </button>
            
            {currentTopic && (
              <button
                onClick={() => setShowExportDialog(true)}
                className="flex items-center space-x-2 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors text-sm"
              >
                <Download className="h-4 w-4" />
                <span>Export</span>
              </button>
            )}
          </div>
        </div>
        
        {/* Search Input */}
        <div className="relative mb-6">
          <div className="flex items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder={isAIMode ? "Ask AI to help find content..." : "Search across all topics, notes, messages, and flashcards..."}
                className="w-full pl-12 pr-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 text-lg"
                autoFocus
              />
            </div>
            
            <button
              onClick={() => setIsAIMode(!isAIMode)}
              className={`ml-3 flex items-center space-x-2 px-4 py-3 rounded-xl transition-all ${
                isAIMode 
                  ? 'bg-purple-600 text-white border border-purple-500' 
                  : 'bg-gray-700 text-gray-300 border border-gray-600 hover:bg-gray-600'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              <span className="text-sm">AI</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="all">All Types</option>
                <option value="topic">Topics</option>
                <option value="note">Notes</option>
                <option value="message">Messages</option>
                <option value="flashcard">Flashcards</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-gray-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'relevance' | 'date')}
                className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="relevance">By Relevance</option>
                <option value="date">By Date</option>
              </select>
            </div>

            {searchQuery && (
              <button
                onClick={clearSearch}
                className="text-sm text-gray-400 hover:text-white transition-colors"
              >
                Clear Search
              </button>
            )}
          </div>

          {/* AI-Powered Tools */}
          {currentTopic && (
            <div className="flex items-center space-x-2">
              <button
                onClick={handleGenerateRevision}
                disabled={isGenerating === 'revision'}
                className="flex items-center space-x-2 px-3 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 text-white rounded-lg transition-colors text-sm"
              >
                {isGenerating === 'revision' ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                ) : (
                  <BookOpen className="h-4 w-4" />
                )}
                <span>Generate Revision</span>
              </button>
              
              <button
                onClick={handleGenerateFlashcards}
                disabled={isGenerating === 'flashcards'}
                className="flex items-center space-x-2 px-3 py-2 bg-orange-600 hover:bg-orange-700 disabled:bg-orange-800 text-white rounded-lg transition-colors text-sm"
              >
                {isGenerating === 'flashcards' ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                ) : (
                  <Zap className="h-4 w-4" />
                )}
                <span>Smart Cards</span>
              </button>
            </div>
          )}
        </div>

        {/* Status Message */}
        {statusMessage && (
          <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <p className="text-blue-300 text-sm">{statusMessage}</p>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto p-6">
        {!searchQuery ? (
          <div className="text-center py-12">
            <Search className="w-16 h-16 mx-auto mb-6 text-gray-500" />
            <h3 className="text-xl font-semibold text-white mb-2">
              {isAIMode ? 'AI-Powered Search' : 'Search Your Knowledge'}
            </h3>
            <p className="text-gray-400 max-w-md mx-auto">
              {isAIMode 
                ? 'Ask AI to help you find content, suggest related topics, or discover new learning paths.'
                : 'Find any content across all your topics. Search through notes, chat messages, flashcards, and topic names.'
              }
            </p>
          </div>
        ) : filteredResults.length === 0 ? (
          <div className="text-center py-12">
            <Search className="w-16 h-16 mx-auto mb-6 text-gray-500" />
            <h3 className="text-xl font-semibold text-white mb-2">
              No results found
            </h3>
            <p className="text-gray-400 max-w-md mx-auto">
              {isAIMode 
                ? 'Try asking AI in a different way or check your spelling.'
                : 'Try adjusting your search terms or filters. Make sure you\'re searching for content that exists in your topics.'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Results Header */}
            <div className="text-sm text-gray-400 mb-4 flex items-center justify-between">
              <span>
                Found {filteredResults.length} result{filteredResults.length !== 1 ? 's' : ''} 
                {searchQuery && ` for "${searchQuery}"`}
              </span>
              {isAIMode && (
                <span className="flex items-center space-x-1 text-purple-400">
                  <Sparkles className="h-3 w-3" />
                  <span className="text-xs">AI Enhanced</span>
                </span>
              )}
            </div>

            {/* Results List */}
            {filteredResults.map((result) => (
              <div
                key={`${result.type}-${result.id}`}
                onClick={() => handleResultClick(result)}
                className="glass-card p-4 hover:bg-white/10 cursor-pointer transition-colors group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${getTypeColor(result.type)} bg-current/10`}>
                      <div className={getTypeColor(result.type)}>
                        {getTypeIcon(result.type)}
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-semibold text-white group-hover:text-primary-300 transition-colors">
                        {result.title}
                      </h3>
                      <div className="flex items-center space-x-2 text-xs text-gray-400">
                        <span className="capitalize">{result.type}</span>
                        {result.topicName && (
                          <>
                            <span>•</span>
                            <span>in {result.topicName}</span>
                          </>
                        )}
                        <span>•</span>
                        <span>{new Date(result.timestamp).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-primary-400 opacity-0 group-hover:opacity-100 transition-all" />
                </div>

                <p className="text-gray-300 text-sm leading-relaxed line-clamp-3">
                  {result.content.length > 200 
                    ? `${result.content.slice(0, 200)}...`
                    : result.content
                  }
                </p>

                {/* AI Suggestion Indicator */}
                {result.id.startsWith('suggestion-') && (
                  <div className="mt-2 flex items-center space-x-2">
                    <Sparkles className="h-3 w-3 text-purple-400" />
                    <span className="text-xs text-purple-400">AI Suggestion</span>
                  </div>
                )}

                {/* Relevance Score (for debugging) */}
                {process.env.NODE_ENV === 'development' && (
                  <div className="mt-2 text-xs text-gray-500">
                    Relevance: {result.relevanceScore.toFixed(2)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Export Dialog */}
      {showExportDialog && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Export Topic Pack</h3>
              <button
                onClick={() => setShowExportDialog(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {exportStatus === 'idle' && (
              <div className="space-y-4">
                <p className="text-gray-300 text-sm">
                  Export "{currentTopic?.name}" as a complete learning package that can be shared with others or imported later.
                </p>
                
                <div className="bg-gray-700/50 rounded-lg p-4 space-y-2">
                  <h4 className="font-medium text-white">Package includes:</h4>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>• {currentTopic?.notes.length || 0} notes</li>
                    <li>• {Math.max(0, (currentTopic?.chatHistory.length || 1) - 1)} chat messages</li>
                    <li>• {currentTopic?.flashcards.length || 0} flashcards</li>
                    {currentTopic?.quiz && <li>• Quiz with questions</li>}
                  </ul>
                </div>

                <button
                  onClick={handleExport}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  <Download className="h-4 w-4" />
                  <span>Export Topic Pack</span>
                </button>
              </div>
            )}

            {exportStatus === 'exporting' && (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-green-500 border-t-transparent mx-auto mb-4" />
                <p className="text-gray-300">{statusMessage}</p>
              </div>
            )}

            {exportStatus === 'success' && (
              <div className="text-center py-8">
                <CheckCircle className="h-8 w-8 text-green-400 mx-auto mb-4" />
                <p className="text-green-400">{statusMessage}</p>
              </div>
            )}

            {exportStatus === 'error' && (
              <div className="text-center py-8">
                <AlertCircle className="h-8 w-8 text-red-400 mx-auto mb-4" />
                <p className="text-red-400">{statusMessage}</p>
                <button
                  onClick={() => setExportStatus('idle')}
                  className="mt-4 text-sm text-gray-400 hover:text-white"
                >
                  Try Again
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Import Dialog */}
      {showImportDialog && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Import Topic Pack</h3>
              <button
                onClick={() => setShowImportDialog(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {importStatus === 'idle' && (
              <div className="space-y-4">
                <p className="text-gray-300 text-sm">
                  Import a topic pack exported from DoubtTree to continue learning or explore shared content.
                </p>
                
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center cursor-pointer hover:border-gray-500 transition-colors"
                >
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-300 font-medium mb-1">Choose Topic Pack File</p>
                  <p className="text-gray-400 text-sm">Click to browse for .json files</p>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                  <p className="text-blue-300 text-xs">
                    💡 Topic packs can be shared via WhatsApp, email, or Bluetooth for offline collaboration.
                  </p>
                </div>
              </div>
            )}

            {importStatus === 'importing' && (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent mx-auto mb-4" />
                <p className="text-gray-300">{statusMessage}</p>
              </div>
            )}

            {importStatus === 'success' && (
              <div className="text-center py-8">
                <CheckCircle className="h-8 w-8 text-green-400 mx-auto mb-4" />
                <p className="text-green-400">{statusMessage}</p>
              </div>
            )}

            {importStatus === 'error' && (
              <div className="text-center py-8">
                <AlertCircle className="h-8 w-8 text-red-400 mx-auto mb-4" />
                <p className="text-red-400">{statusMessage}</p>
                <button
                  onClick={() => setImportStatus('idle')}
                  className="mt-4 text-sm text-gray-400 hover:text-white"
                >
                  Try Again
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}