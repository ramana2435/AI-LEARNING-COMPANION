'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  X, 
  Filter, 
  Clock, 
  MessageSquare, 
  BookOpen, 
  Zap, 
  Tag, 
  TrendingUp,
  Sparkles,
  Target,
  Lightbulb,
  ArrowRight,
  Brain,
  Layers
} from 'lucide-react';
import { useAppStore } from '@/store/app-store';
import { advancedSearchEngine } from '@/lib/advanced-search';
import type { SearchResult, SemanticSearchResult, ConceptSuggestion } from '@/types';

interface EnhancedSearchViewProps {
  className?: string;
}

export default function EnhancedSearchView({ className = '' }: EnhancedSearchViewProps) {
  const { 
    searchQuery, 
    searchResults, 
    topics, 
    setSearchQuery, 
    performAdvancedSearch,
    clearSearch,
    setCurrentTopic,
    setActiveView
  } = useAppStore();
  
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [semanticResults, setSemanticResults] = useState<SemanticSearchResult[]>([]);
  const [conceptSuggestions, setConceptSuggestions] = useState<ConceptSuggestion[]>([]);
  const [searchMode, setSearchMode] = useState<'basic' | 'semantic'>('semantic');
  const [isSearching, setIsSearching] = useState(false);

  // Perform search when query changes
  useEffect(() => {
    if (localQuery.trim()) {
      const debounceTimer = setTimeout(async () => {
        setSearchQuery(localQuery);
        setIsSearching(true);
        
        if (searchMode === 'semantic') {
          try {
            const results = await advancedSearchEngine.performSemanticSearch({
              query: localQuery,
              filters: {
                contentTypes: ['topics', 'notes', 'messages', 'flashcards'],
                dateRange: undefined,
                difficulty: undefined,
                tags: undefined,
                mastery: undefined,
                topicIds: undefined
              },
              options: {
                maxResults: 50,
                includeRelated: true,
                semanticThreshold: 0.3,
                boostRecent: true,
                personalized: true
              }
            });
            setSemanticResults(results);
          } catch (error) {
            console.error('Semantic search failed:', error);
            performAdvancedSearch(localQuery);
          }
        } else {
          performAdvancedSearch(localQuery);
        }
        
        setIsSearching(false);
      }, 300);
      
      return () => clearTimeout(debounceTimer);
    } else {
      clearSearch();
      setSemanticResults([]);
    }
  }, [localQuery, searchMode, performAdvancedSearch, setSearchQuery, clearSearch]);

  return (
    <div className={`flex-1 flex flex-col bg-gradient-to-br from-slate-50 to-white ${className}`}>
      <div className="p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Enhanced Search</h2>
        <p className="text-slate-600">AI-powered semantic search with concept discovery.</p>
      </div>
    </div>
  );
}