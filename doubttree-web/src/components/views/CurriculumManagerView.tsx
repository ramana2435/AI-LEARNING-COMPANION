/**
 * Curriculum & Terminology Manager View
 * Priority 2: PS-040 Hackathon Implementation
 */

'use client';

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  ChevronRight, 
  ChevronDown,
  BookMarked,
  FileText,
  Database,
  AlertCircle,
  CheckCircle,
  Loader2,
  Download,
  Upload
} from 'lucide-react';
import { curriculumManager } from '@/lib/curriculumManager';
import { seedDemoCSCurriculum, hasDemoData } from '@/lib/demoData/csCurriculum';
import type { 
  Subject, 
  CurriculumUnit, 
  CurriculumTopic, 
  GlossaryTerm 
} from '@/types/curriculum';

type ViewMode = 'subjects' | 'glossary';
type TabMode = 'hierarchy' | 'glossary';

export default function CurriculumManagerView() {
  const [viewMode, setViewMode] = useState<TabMode>('hierarchy');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [units, setUnits] = useState<CurriculumUnit[]>([]);
  const [topics, setTopics] = useState<CurriculumTopic[]>([]);
  const [glossaryTerms, setGlossaryTerms] = useState<GlossaryTerm[]>([]);
  const [expandedUnits, setExpandedUnits] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasSeedData, setHasSeedData] = useState(false);

  // Load data on mount
  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedSubject) {
      loadUnitsAndTopics(selectedSubject.id);
    }
  }, [selectedSubject]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [subjectsData, glossaryData, hasDemo] = await Promise.all([
        curriculumManager.getAllSubjects(),
        curriculumManager.getAllGlossaryTerms(),
        hasDemoData()
      ]);

      setSubjects(subjectsData);
      setGlossaryTerms(glossaryData);
      setHasSeedData(hasDemo);

      if (subjectsData.length > 0 && !selectedSubject) {
        setSelectedSubject(subjectsData[0]);
      }
    } catch (error) {
      showMessage('error', 'Failed to load curriculum data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadUnitsAndTopics = async (subjectId: string) => {
    try {
      const [unitsData, topicsData] = await Promise.all([
        curriculumManager.getUnitsBySubject(subjectId),
        curriculumManager.getTopicsBySubject(subjectId)
      ]);

      setUnits(unitsData);
      setTopics(topicsData);
    } catch (error) {
      showMessage('error', 'Failed to load units and topics');
      console.error(error);
    }
  };

  const handleSeedDemoData = async () => {
    try {
      setLoading(true);
      showMessage('success', 'Seeding demo CS curriculum...');
      
      const result = await seedDemoCSCurriculum();
      
      if (result.success) {
        showMessage('success', result.message);
        await loadData();
      } else {
        showMessage('error', result.message);
      }
    } catch (error) {
      showMessage('error', 'Failed to seed demo data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleUnit = (unitId: string) => {
    const newExpanded = new Set(expandedUnits);
    if (newExpanded.has(unitId)) {
      newExpanded.delete(unitId);
    } else {
      newExpanded.add(unitId);
    }
    setExpandedUnits(newExpanded);
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const filteredGlossaryTerms = glossaryTerms.filter(term => {
    if (!searchQuery) return selectedSubject ? term.subjectId === selectedSubject.id : true;
    
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      term.term.toLowerCase().includes(query) ||
      term.definition.toLowerCase().includes(query) ||
      Object.values(term.translations).some(t => t && t.toLowerCase().includes(query));
    
    const matchesSubject = selectedSubject ? term.subjectId === selectedSubject.id : true;
    
    return matchesSearch && matchesSubject;
  });

  if (loading && subjects.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto" />
          <p className="text-gray-600 dark:text-gray-400">Loading curriculum data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Database className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Curriculum & Terminology Manager</h2>
              <p className="text-purple-100 text-sm">
                Manage curriculum hierarchy and multilingual glossary
              </p>
            </div>
          </div>
          
          {!hasSeedData && (
            <button
              onClick={handleSeedDemoData}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2 bg-white text-purple-600 rounded-lg hover:bg-purple-50 transition-colors disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>Seed Demo CS Curriculum</span>
            </button>
          )}
        </div>

        {/* Demo Data Warning */}
        {hasSeedData && (
          <div className="mt-4 bg-yellow-500/20 border border-yellow-400/30 rounded-lg p-3 flex items-start space-x-2">
            <AlertCircle className="w-5 h-5 text-yellow-300 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-yellow-100">
              <strong>Note:</strong> This is DEMO data for demonstration purposes only. 
              It is NOT an official curriculum and should not be treated as such.
            </div>
          </div>
        )}
      </div>

      {/* Message Banner */}
      {message && (
        <div className={`px-6 py-3 flex items-center space-x-2 ${
          message.type === 'success' 
            ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300 border-b border-green-200 dark:border-green-800'
            : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 border-b border-red-200 dark:border-red-800'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 px-6">
        <button
          onClick={() => setViewMode('hierarchy')}
          className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
            viewMode === 'hierarchy'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400'
              : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          <div className="flex items-center space-x-2">
            <BookOpen className="w-4 h-4" />
            <span>Curriculum Hierarchy</span>
          </div>
        </button>
        <button
          onClick={() => setViewMode('glossary')}
          className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
            viewMode === 'glossary'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400'
              : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          <div className="flex items-center space-x-2">
            <BookMarked className="w-4 h-4" />
            <span>Glossary ({glossaryTerms.length} terms)</span>
          </div>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex">
        {/* Sidebar - Subjects */}
        <div className="w-64 border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 overflow-y-auto">
          <div className="p-4">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Subjects</h3>
            {subjects.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">No subjects yet</p>
            ) : (
              <div className="space-y-1">
                {subjects.map(subject => (
                  <button
                    key={subject.id}
                    onClick={() => setSelectedSubject(subject)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                      selectedSubject?.id === subject.id
                        ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-900 dark:text-purple-100'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-sm">{subject.name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{subject.code}</div>
                      </div>
                      {subject.isDemo && (
                        <span className="text-xs bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 px-2 py-0.5 rounded">
                          Demo
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main Panel */}
        <div className="flex-1 overflow-y-auto">
          {viewMode === 'hierarchy' ? (
            <div className="p-6">
              {!selectedSubject ? (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                  <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>Select a subject to view curriculum</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Subject Header */}
                  <div className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-lg p-6 border border-purple-100 dark:border-purple-800">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                          {selectedSubject.name}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                          {selectedSubject.description}
                        </p>
                        <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                          <span>Code: <strong>{selectedSubject.code}</strong></span>
                          <span>•</span>
                          <span>{units.length} units</span>
                          <span>•</span>
                          <span>{topics.length} topics</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Units & Topics */}
                  {units.length === 0 ? (
                    <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                      <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No units in this subject yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {units.map((unit, index) => {
                        const unitTopics = topics.filter(t => t.unitId === unit.id);
                        const isExpanded = expandedUnits.has(unit.id);

                        return (
                          <div
                            key={unit.id}
                            className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden"
                          >
                            {/* Unit Header */}
                            <button
                              onClick={() => toggleUnit(unit.id)}
                              className="w-full px-6 py-4 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors flex items-center justify-between"
                            >
                              <div className="flex items-center space-x-3 text-left">
                                {isExpanded ? (
                                  <ChevronDown className="w-5 h-5 text-gray-400" />
                                ) : (
                                  <ChevronRight className="w-5 h-5 text-gray-400" />
                                )}
                                <div className="flex-shrink-0 w-8 h-8 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg flex items-center justify-center font-bold">
                                  {index + 1}
                                </div>
                                <div>
                                  <h4 className="font-semibold text-gray-900 dark:text-white">
                                    {unit.name}
                                  </h4>
                                  <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {unit.description}
                                  </p>
                                </div>
                              </div>
                              <span className="text-sm text-gray-500 dark:text-gray-400">
                                {unitTopics.length} topics
                              </span>
                            </button>

                            {/* Topics */}
                            {isExpanded && (
                              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                                {unitTopics.length === 0 ? (
                                  <div className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                                    No topics in this unit
                                  </div>
                                ) : (
                                  unitTopics.map(topic => (
                                    <div
                                      key={topic.id}
                                      className="px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                                    >
                                      <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                          <h5 className="font-medium text-gray-900 dark:text-white">
                                            {topic.name}
                                          </h5>
                                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            {topic.description}
                                          </p>
                                          
                                          {/* Learning Objectives */}
                                          <div className="mt-3 space-y-2">
                                            <div className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                              Learning Objectives:
                                            </div>
                                            {topic.objectives.map(obj => (
                                              <div
                                                key={obj.id}
                                                className="flex items-start space-x-2 text-sm"
                                              >
                                                <span className={`flex-shrink-0 px-2 py-0.5 rounded text-xs font-medium ${
                                                  obj.level === 'beginner'
                                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                                                    : obj.level === 'intermediate'
                                                    ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                                                    : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                                                }`}>
                                                  {obj.level}
                                                </span>
                                                <span className="text-gray-700 dark:text-gray-300">
                                                  {obj.description}
                                                </span>
                                              </div>
                                            ))}
                                          </div>

                                          {/* Meta */}
                                          <div className="mt-3 flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                                            <span>⏱️ {topic.estimatedHours}h</span>
                                            <span>•</span>
                                            <span>📚 {topic.tags.join(', ')}</span>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  ))
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* Glossary View */
            <div className="p-6">
              {/* Search */}
              <div className="mb-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search glossary terms..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Glossary Terms */}
              {filteredGlossaryTerms.length === 0 ? (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                  <BookMarked className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>No glossary terms found</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {filteredGlossaryTerms.map(term => (
                    <div
                      key={term.id}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg p-5 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="text-lg font-bold text-gray-900 dark:text-white">
                          {term.term}
                        </h4>
                        {term.preservationNote && (
                          <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-2 py-1 rounded">
                            Preserve
                          </span>
                        )}
                      </div>

                      <p className="text-gray-700 dark:text-gray-300 mb-4">
                        {term.definition}
                      </p>

                      {/* Translations */}
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
                        {Object.entries(term.translations).map(([lang, translation]) => 
                          translation ? (
                            <div key={lang} className="text-sm">
                              <span className="font-medium text-gray-600 dark:text-gray-400 capitalize">
                                {lang}:
                              </span>{' '}
                              <span className="text-gray-900 dark:text-white">{translation}</span>
                            </div>
                          ) : null
                        )}
                      </div>

                      {/* Examples */}
                      {term.examples.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                          <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">
                            Examples:
                          </div>
                          <div className="space-y-1">
                            {term.examples.map((ex, i) => (
                              <code
                                key={i}
                                className="block text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-800 dark:text-gray-200"
                              >
                                {ex}
                              </code>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
