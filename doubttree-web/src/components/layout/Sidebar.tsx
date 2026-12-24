'use client';

import { useAppStore } from '@/store/app-store';
import { 
  TreePine, 
  MessageSquare, 
  FileText, 
  Brain, 
  BarChart3, 
  Network, 
  Search,
  Settings,
  Plus,
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  TrendingUp,
  Activity,
  User,
  Languages,
  CheckCircle,
  BookOpen
} from 'lucide-react';
import { useState } from 'react';

export function Sidebar() {
  const { 
    topics, 
    currentTopic, 
    activeView, 
    setActiveView, 
    setCurrentTopic, 
    sidebarOpen,
    getChildTopics 
  } = useAppStore();
  
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set());

  const toggleTopicExpansion = (topicId: string) => {
    const newExpanded = new Set(expandedTopics);
    if (newExpanded.has(topicId)) {
      newExpanded.delete(topicId);
    } else {
      newExpanded.add(topicId);
    }
    setExpandedTopics(newExpanded);
  };

  const navigation = [
    { id: 'chat', icon: MessageSquare, label: 'Chat', shortcut: 'C' },
    { id: 'notes', icon: FileText, label: 'Notes', shortcut: 'N' },
    { id: 'flashcards', icon: Brain, label: 'Flashcards', shortcut: 'F' },
    { id: 'quiz', icon: BarChart3, label: 'Quiz', shortcut: 'Q' },
    { id: 'graph', icon: Network, label: 'Graph', shortcut: 'G' },
    { id: 'knowledge-graph', icon: TrendingUp, label: 'Knowledge Graph', shortcut: 'K' },
    { id: 'analytics', icon: Activity, label: 'Analytics', shortcut: 'A' },
    { id: 'search', icon: Search, label: 'Search', shortcut: 'S' },
  ] as const;

  const multilingualNav = [
    { id: 'educational-generator', icon: Languages, label: 'Content Generator', shortcut: 'M' },
    { id: 'multilingual', icon: Languages, label: 'AI Translator', shortcut: 'X' },
    { id: 'teacher-dashboard', icon: CheckCircle, label: 'Teacher Dashboard', shortcut: 'T' },
    { id: 'curriculum-manager', icon: BookOpen, label: 'Curriculum Manager', shortcut: 'R' },
  ] as const;

  const personalizationNav = [
    { id: 'personalized-dashboard', icon: BarChart3, label: 'Personal Dashboard', shortcut: 'P' },
    { id: 'learning-profile', icon: User, label: 'Learning Profile', shortcut: 'L' },
  ] as const;

  // Organize topics by parent-child hierarchy
  const rootTopics = topics.filter(topic => !topic.parentTopicId);
  
  const renderTopicTree = (topic: any, level = 0) => {
    const children = getChildTopics(topic.id);
    const hasChildren = children.length > 0;
    const isExpanded = expandedTopics.has(topic.id);
    const isActive = currentTopic?.id === topic.id;

    return (
      <div key={topic.id} className="select-none">
        <div
          className={`
            flex items-center px-3 py-2 mx-2 rounded-lg cursor-pointer transition-all duration-200
            ${isActive 
              ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/25' 
              : 'text-gray-300 hover:text-white hover:bg-white/10'
            }
          `}
          style={{ paddingLeft: `${12 + level * 16}px` }}
          onClick={() => setCurrentTopic(topic)}
        >
          {hasChildren && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleTopicExpansion(topic.id);
              }}
              className="mr-2 p-0.5 hover:bg-white/10 rounded"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
          )}
          
          {!hasChildren && level > 0 && (
            <div className="w-5 mr-2" />
          )}
          
          <div className="mr-2">
            {hasChildren ? (
              isExpanded ? <FolderOpen className="w-4 h-4" /> : <Folder className="w-4 h-4" />
            ) : (
              <FileText className="w-4 h-4" />
            )}
          </div>
          
          {sidebarOpen && (
            <span className="flex-1 truncate text-sm font-medium">
              {topic.name}
            </span>
          )}
        </div>

        {hasChildren && isExpanded && sidebarOpen && (
          <div className="ml-2">
            {children.map(child => renderTopicTree(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full bg-gray-800 border-r border-gray-700 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-br from-primary-500 to-purple-600 rounded-lg shadow-lg shadow-primary-500/25">
            <TreePine className="w-6 h-6 text-white" />
          </div>
          {sidebarOpen && (
            <div>
              <h1 className="text-lg font-bold text-white">DoubtTree AI</h1>
              <p className="text-xs text-gray-400">Learning Workspace</p>
            </div>
          )}
        </div>
      </div>

      {/* Current Topic Info */}
      {sidebarOpen && currentTopic && (
        <div className="p-4 border-b border-gray-700">
          <div className="glass rounded-lg p-3">
            <h3 className="font-semibold text-white text-sm mb-1">
              {currentTopic.name}
            </h3>
            <div className="flex items-center space-x-4 text-xs text-gray-400">
              <span>{currentTopic.chatHistory.length} messages</span>
              <span>{currentTopic.notes.length} notes</span>
              <span>{currentTopic.flashcards.length} cards</span>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="p-4 border-b border-gray-700">
        <div className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`
                  w-full flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 group
                  ${isActive 
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/25' 
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                  }
                `}
                title={sidebarOpen ? undefined : item.label}
              >
                <Icon className="w-5 h-5" />
                {sidebarOpen && (
                  <>
                    <span className="ml-3 font-medium">{item.label}</span>
                    <span className="ml-auto text-xs opacity-60">
                      {item.shortcut}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Personalized Learning Navigation */}
      <div className="p-4 border-b border-gray-700">
        {sidebarOpen && (
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
            PS-41 Personalized Learning
          </h3>
        )}
        <div className="space-y-1">
          {personalizationNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`
                  w-full flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 group
                  ${isActive 
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg' 
                    : 'text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-purple-500/20 hover:to-pink-500/20'
                  }
                `}
                title={sidebarOpen ? undefined : item.label}
              >
                <Icon className="w-5 h-5" />
                {sidebarOpen && (
                  <>
                    <span className="ml-3 font-medium">{item.label}</span>
                    <span className="ml-auto text-xs opacity-60">
                      {item.shortcut}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Multilingual Education Navigation */}
      <div className="p-4 border-b border-gray-700">
        {sidebarOpen && (
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
            🌍 Multilingual Education
          </h3>
        )}
        <div className="space-y-1">
          {multilingualNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`
                  w-full flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 group
                  ${isActive 
                    ? 'bg-gradient-to-r from-green-600 to-teal-600 text-white shadow-lg' 
                    : 'text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-green-500/20 hover:to-teal-500/20'
                  }
                `}
                title={sidebarOpen ? undefined : item.label}
              >
                <Icon className="w-5 h-5" />
                {sidebarOpen && (
                  <>
                    <span className="ml-3 font-medium">{item.label}</span>
                    <span className="ml-auto text-xs opacity-60">
                      {item.shortcut}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Topics List */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          {sidebarOpen && (
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">
                Topics
              </h3>
              <button 
                className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                title="Add Topic"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
          
          <div className="space-y-1">
            {rootTopics.length === 0 ? (
              sidebarOpen && (
                <div className="text-center py-8">
                  <FileText className="w-8 h-8 text-gray-500 mx-auto mb-3" />
                  <p className="text-sm text-gray-400">No topics yet</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Create your first topic to get started
                  </p>
                </div>
              )
            ) : (
              rootTopics.map(topic => renderTopicTree(topic))
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700">
        <button className={`
          w-full flex items-center px-3 py-2.5 rounded-lg transition-colors
          text-gray-400 hover:text-white hover:bg-white/10
        `}>
          <Settings className="w-5 h-5" />
          {sidebarOpen && (
            <span className="ml-3 font-medium">Settings</span>
          )}
        </button>
      </div>
    </div>
  );
}