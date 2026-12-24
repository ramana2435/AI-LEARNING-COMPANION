'use client';

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Plus, Edit2, Trash2, Search, Filter, 
  Save, X, CheckCircle, Tag, GraduationCap, 
  FileText, Star, Globe, AlertCircle
} from 'lucide-react';
import { terminologyManager, TerminologyEntry, CurriculumStandard } from '@/lib/terminology-manager';

type TabType = 'terminology' | 'standards';

export default function CurriculumManagementView() {
  const [activeTab, setActiveTab] = useState<TabType>('terminology');
  const [terms, setTerms] = useState<TerminologyEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setTerms(terminologyManager.getAllTerms());
    setStats(terminologyManager.getStatistics());
  };

  const handleExport = () => {
    const blob = terminologyManager.exportDatabase();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `terminology-database-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredTerms = terms.filter(term => {
    const matchesSearch = term.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         term.definition.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || term.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="bg-gradient-to-r from-green-600 to-teal-600 text-white p-6 shadow-lg">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <BookOpen className="w-8 h-8" />
          Curriculum & Terminology Management
        </h1>
        <p className="text-green-100 mt-2">
          Manage educational terminology and technical terms
        </p>
      </div>

      {stats && (
        <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Terms</p>
                <p className="text-2xl font-bold">{stats.totalTerms}</p>
              </div>
              <FileText className="w-10 h-10 text-green-500 opacity-50" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Preserve Terms</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.preservableTerms}</p>
              </div>
              <Star className="w-10 h-10 text-yellow-500 opacity-50" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Categories</p>
                <p className="text-2xl font-bold text-blue-600">
                  {Object.keys(stats.termsByCategory).length}
                </p>
              </div>
              <Tag className="w-10 h-10 text-blue-500 opacity-50" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Subjects</p>
                <p className="text-2xl font-bold text-purple-600">
                  {Object.keys(stats.termsBySubject).length}
                </p>
              </div>
              <GraduationCap className="w-10 h-10 text-purple-500 opacity-50" />
            </div>
          </div>
        </div>
      )}

      <div className="bg-white border-b p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search terms..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 outline-none"
          >
            <option value="all">All Categories</option>
            {terminologyManager.getCategories().map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
          >
            Export Database
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="space-y-4">
          {filteredTerms.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No terms found. {stats?.totalTerms} total terms loaded.</p>
            </div>
          ) : (
            filteredTerms.map(term => (
              <div key={term.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold">{term.term}</h3>
                      {term.shouldPreserve && (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded flex items-center gap-1">
                          <Star className="w-3 h-3" />
                          Preserve
                        </span>
                      )}
                    </div>
                    <p className="text-gray-700 mb-3">{term.definition}</p>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                        {term.category}
                      </span>
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                        {term.subject}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
