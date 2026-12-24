'use client';

import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '@/store/app-store';
import { 
  Menu, 
  PanelLeftClose, 
  PanelLeft,
  ChevronRight,
  ExternalLink,
  Clock,
  Tag,
  Download,
  Upload,
  Share2,
  MoreHorizontal
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import ExportImportDialog from '@/components/ExportImportDialog';
import { StudyTimer } from '@/components/StudyTimer';

interface TopBarProps {
  onToggleSidebar: () => void;
  onToggleMobileMenu: () => void;
}

export function TopBar({ onToggleSidebar, onToggleMobileMenu }: TopBarProps) {
  const { currentTopic, sidebarOpen, getTopicHierarchy } = useAppStore();
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showActionsMenu, setShowActionsMenu] = useState(false);
  const actionsMenuRef = useRef<HTMLDivElement>(null);

  const hierarchy = currentTopic ? [currentTopic] : [];

  // Close actions menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (actionsMenuRef.current && !actionsMenuRef.current.contains(event.target as Node)) {
        setShowActionsMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const openOriginalSource = () => {
    if (currentTopic?.source?.url) {
      window.open(currentTopic.source.url, '_blank');
    }
  };

  return (
    <header className="h-16 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-6">
      {/* Left Section */}
      <div className="flex items-center space-x-4">
        {/* Mobile Menu Button */}
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Desktop Sidebar Toggle */}
        <button
          onClick={onToggleSidebar}
          className="hidden lg:flex p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {sidebarOpen ? (
            <PanelLeftClose className="w-5 h-5" />
          ) : (
            <PanelLeft className="w-5 h-5" />
          )}
        </button>

        {/* Breadcrumb Navigation */}
        {currentTopic && (
          <nav className="flex items-center space-x-2 text-sm">
            {hierarchy.map((topic, index) => (
              <div key={topic.id} className="flex items-center space-x-2">
                {index > 0 && (
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                )}
                <button className="text-gray-300 hover:text-white transition-colors font-medium">
                  {topic.name}
                </button>
              </div>
            ))}
          </nav>
        )}
      </div>

      {/* Right Section */}
      <div className="flex items-center space-x-4">
        {/* Study Time Tracker */}
        <StudyTimer />
        
        {/* Topic Actions */}
        {currentTopic && (
          <div className="relative" ref={actionsMenuRef}>
            <button
              onClick={() => setShowActionsMenu(!showActionsMenu)}
              className="flex items-center space-x-2 px-3 py-2 bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white rounded-lg transition-colors"
            >
              <MoreHorizontal className="w-4 h-4" />
              <span className="text-sm font-medium hidden sm:inline">Actions</span>
            </button>

            {showActionsMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-50">
                <div className="p-2">
                  <button
                    onClick={() => {
                      setShowExportDialog(true);
                      setShowActionsMenu(false);
                    }}
                    className="w-full flex items-center space-x-2 px-3 py-2 text-gray-300 hover:text-white hover:bg-white/10 rounded transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span className="text-sm">Export Topic Pack</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      setShowImportDialog(true);
                      setShowActionsMenu(false);
                    }}
                    className="w-full flex items-center space-x-2 px-3 py-2 text-gray-300 hover:text-white hover:bg-white/10 rounded transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    <span className="text-sm">Import Topic Pack</span>
                  </button>

                  {currentTopic?.source?.url && (
                    <button
                      onClick={() => {
                        openOriginalSource();
                        setShowActionsMenu(false);
                      }}
                      className="w-full flex items-center space-x-2 px-3 py-2 text-gray-300 hover:text-white hover:bg-white/10 rounded transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span className="text-sm">Open Source</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Topic Info */}
        {currentTopic && (
          <div className="hidden md:flex items-center space-x-4 text-sm">
            {/* Last Updated */}
            <div className="flex items-center space-x-1 text-gray-400">
              <Clock className="w-4 h-4" />
              <span>
                Updated {formatDistanceToNow(currentTopic.updatedAt)} ago
              </span>
            </div>

            {/* Tags */}
            {currentTopic.tags.length > 0 && (
              <div className="flex items-center space-x-2">
                <Tag className="w-4 h-4 text-gray-400" />
                <div className="flex items-center space-x-1">
                  {currentTopic.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-primary-500/20 text-primary-300 text-xs rounded-full border border-primary-500/30"
                    >
                      {tag}
                    </span>
                  ))}
                  {currentTopic.tags.length > 2 && (
                    <span className="text-gray-400 text-xs">
                      +{currentTopic.tags.length - 2} more
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Topic Status Indicator */}
        {currentTopic && (
          <div className="flex items-center space-x-2">
            <div className={`
              w-2 h-2 rounded-full
              ${currentTopic.status === 'active' ? 'bg-green-400' : 
                currentTopic.status === 'completed' ? 'bg-blue-400' : 
                'bg-gray-400'}
            `} />
            <span className="text-xs text-gray-400 capitalize">
              {currentTopic.status}
            </span>
          </div>
        )}
      </div>

      {/* Export/Import Dialogs */}
      <ExportImportDialog
        isOpen={showExportDialog}
        onClose={() => setShowExportDialog(false)}
        mode="export"
        topic={currentTopic}
      />
      
      <ExportImportDialog
        isOpen={showImportDialog}
        onClose={() => setShowImportDialog(false)}
        mode="import"
      />
    </header>
  );
}