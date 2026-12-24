'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { ChatView } from '../views/ChatView';
import { TabbedChatView } from '../views/TabbedChatView';
import { NotesView } from '../views/NotesView';
import { FlashcardsView } from '../views/FlashcardsView';
import { EnhancedQuizView } from '../views/EnhancedQuizView';
import { GraphView } from '../views/GraphView';
import { SearchView } from '../views/SearchView';
import KnowledgeGraphView from '../views/KnowledgeGraphView';
import AnalyticsView from '../views/AnalyticsView';
import { LearningProfileView } from '../views/LearningProfileView';
import { PersonalizedDashboardView } from '../views/PersonalizedDashboardView';
import MultilingualContentView from '../views/MultilingualContentView';
import TeacherDashboardView from '../views/TeacherDashboardView';
import CurriculumManagementView from '../views/CurriculumManagementView';
import CurriculumManagerView from '../views/CurriculumManagerView';
import EducationalGeneratorView from '../views/EducationalGeneratorView';
import { StudyTimeTracker } from '../StudyTimeTracker';
import { Menu, X } from 'lucide-react';

export function MainLayout() {
  const { activeView, sidebarOpen, setSidebarOpen } = useAppStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderActiveView = () => {
    switch (activeView) {
      case 'chat':
        return <TabbedChatView />;
      case 'notes':
        return <NotesView />;
      case 'flashcards':
        return <FlashcardsView />;
      case 'quiz':
        return <EnhancedQuizView />;
      case 'graph':
        return <GraphView />;
      case 'search':
        return <SearchView />;
      case 'knowledge-graph':
        return <KnowledgeGraphView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'learning-profile':
        return <LearningProfileView />;
      case 'personalized-dashboard':
        return <PersonalizedDashboardView />;
      case 'educational-generator':
        return <EducationalGeneratorView />;
      case 'multilingual':
        return <MultilingualContentView />;
      case 'teacher-dashboard':
        return <TeacherDashboardView />;
      case 'curriculum':
        return <CurriculumManagementView />;
      case 'curriculum-manager':
        return <CurriculumManagerView />;
      default:
        return <TabbedChatView />;
    }
  };

  return (
    <div className="h-screen flex bg-gray-900">
      {/* Study Time Tracker - invisible component that tracks study time */}
      <StudyTimeTracker />
      
      {/* Desktop Sidebar */}
      <div className={`
        hidden lg:flex flex-col transition-all duration-300 ease-in-out
        ${sidebarOpen ? 'w-80' : 'w-16'}
      `}>
        <Sidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      <div className={`
        lg:hidden fixed inset-0 z-50 transition-transform duration-300 ease-in-out
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="absolute inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
        <div className="relative w-80 h-full bg-gray-800">
          <Sidebar />
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <TopBar 
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
        />

        {/* Content */}
        <main className="flex-1 overflow-hidden">
          {renderActiveView()}
        </main>
      </div>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileMenuOpen(true)}
        className="lg:hidden fixed bottom-6 left-6 z-40 p-4 bg-primary-600 text-white rounded-full shadow-lg shadow-primary-600/25 hover:bg-primary-700 transition-colors"
      >
        <Menu className="w-6 h-6" />
      </button>
    </div>
  );
}