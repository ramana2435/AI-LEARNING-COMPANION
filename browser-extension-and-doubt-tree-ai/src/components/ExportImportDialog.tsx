'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Download, 
  Upload, 
  FileText, 
  Package, 
  Share2, 
  Settings, 
  CheckCircle, 
  AlertCircle,
  X,
  Loader2
} from 'lucide-react';
import { useAppStore } from '@/store/app-store';
import type { Topic } from '@/types';

interface ExportImportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  topic?: Topic;
  mode: 'export' | 'import';
}

interface ExportOptions {
  includeAttachments: boolean;
  includeProgress: boolean;
  includeDependencies: boolean;
  compressionLevel: number;
  format: 'zip' | 'json';
}

interface ImportOptions {
  overwriteExisting: boolean;
  mergeWithExisting: boolean;
  preserveIds: boolean;
  skipIncompatible: boolean;
  createBackup: boolean;
}

export default function ExportImportDialog({
  isOpen,
  onClose,
  topic,
  mode
}: ExportImportDialogProps) {
  const { 
    exportAdvancedTopicPack,
    importAdvancedTopicPack,
    isLoading,
    error,
    setError
  } = useAppStore();

  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    includeAttachments: true,
    includeProgress: true,
    includeDependencies: false,
    compressionLevel: 6,
    format: 'zip'
  });

  const [importOptions, setImportOptions] = useState<ImportOptions>({
    overwriteExisting: false,
    mergeWithExisting: true,
    preserveIds: false,
    skipIncompatible: true,
    createBackup: true
  });

  const [importResult, setImportResult] = useState<any>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    if (!topic) return;

    try {
      setError(undefined);
      await exportAdvancedTopicPack(topic.id, exportOptions);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const handleImport = async (file: File) => {
    try {
      setError(undefined);
      setImportResult(null);
      
      const result = await importAdvancedTopicPack(file, importOptions);
      setImportResult(result);
      
      if (result.success) {
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    } catch (error) {
      console.error('Import failed:', error);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleImport(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    
    const file = event.dataTransfer.files[0];
    if (file) {
      handleImport(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/10">
            <div className="flex items-center space-x-3">
              {mode === 'export' ? (
                <Download className="w-6 h-6 text-primary-400" />
              ) : (
                <Upload className="w-6 h-6 text-green-400" />
              )}
              <div>
                <h2 className="text-xl font-semibold">
                  {mode === 'export' ? 'Export Topic Pack' : 'Import Topic Pack'}
                </h2>
                <p className="text-sm text-gray-400">
                  {mode === 'export' 
                    ? 'Create a shareable learning package'
                    : 'Import learning materials from others'
                  }
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {mode === 'export' && topic && (
              <ExportSection 
                topic={topic}
                options={exportOptions}
                onOptionsChange={setExportOptions}
                onExport={handleExport}
                isLoading={isLoading}
              />
            )}

            {mode === 'import' && (
              <ImportSection
                options={importOptions}
                onOptionsChange={setImportOptions}
                onFileSelect={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                dragActive={dragActive}
                isLoading={isLoading}
                result={importResult}
              />
            )}

            {/* Error Display */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-red-500/20 border border-red-500/30 rounded-lg flex items-start space-x-3"
              >
                <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-red-300 font-medium">Error</p>
                  <p className="text-red-200 text-sm">{error}</p>
                </div>
              </motion.div>
            )}
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".zip,.json"
            onChange={handleFileSelect}
            className="hidden"
          />
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function ExportSection({
  topic,
  options,
  onOptionsChange,
  onExport,
  isLoading
}: {
  topic: Topic;
  options: ExportOptions;
  onOptionsChange: (options: ExportOptions) => void;
  onExport: () => void;
  isLoading: boolean;
}) {
  return (
    <div className="space-y-6">
      {/* Topic Info */}
      <div className="p-4 bg-white/5 rounded-lg">
        <h3 className="font-medium text-white mb-2">{topic.name}</h3>
        <p className="text-gray-400 text-sm mb-3">
          {topic.description || 'No description available'}
        </p>
        <div className="flex flex-wrap gap-2">
          {topic.tags.map(tag => (
            <span key={tag} className="px-2 py-1 bg-primary-500/20 text-primary-300 text-xs rounded-full">
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-gray-400">Notes:</span>
            <span className="ml-2 text-white">{topic.notes.length}</span>
          </div>
          <div>
            <span className="text-gray-400">Flashcards:</span>
            <span className="ml-2 text-white">{topic.flashcards.length}</span>
          </div>
          <div>
            <span className="text-gray-400">Messages:</span>
            <span className="ml-2 text-white">{topic.chatHistory.length}</span>
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium flex items-center space-x-2">
          <Settings className="w-5 h-5" />
          <span>Export Options</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={options.includeProgress}
              onChange={(e) => onOptionsChange({ ...options, includeProgress: e.target.checked })}
              className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-primary-500 focus:ring-primary-500/20"
            />
            <span className="text-sm">Include Learning Progress</span>
          </label>

          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={options.includeAttachments}
              onChange={(e) => onOptionsChange({ ...options, includeAttachments: e.target.checked })}
              className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-primary-500 focus:ring-primary-500/20"
            />
            <span className="text-sm">Include Attachments</span>
          </label>

          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={options.includeDependencies}
              onChange={(e) => onOptionsChange({ ...options, includeDependencies: e.target.checked })}
              className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-primary-500 focus:ring-primary-500/20"
            />
            <span className="text-sm">Include Dependencies</span>
          </label>

          <div className="flex items-center space-x-3">
            <span className="text-sm">Format:</span>
            <select
              value={options.format}
              onChange={(e) => onOptionsChange({ ...options, format: e.target.value as 'zip' | 'json' })}
              className="bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            >
              <option value="zip">ZIP Package</option>
              <option value="json">JSON File</option>
            </select>
          </div>
        </div>

        {options.format === 'zip' && (
          <div className="flex items-center space-x-3">
            <span className="text-sm">Compression:</span>
            <input
              type="range"
              min={1}
              max={9}
              value={options.compressionLevel}
              onChange={(e) => onOptionsChange({ ...options, compressionLevel: parseInt(e.target.value) })}
              className="flex-1"
            />
            <span className="text-xs text-gray-400">{options.compressionLevel}</span>
          </div>
        )}
      </div>

      {/* Export Button */}
      <button
        onClick={onExport}
        disabled={isLoading}
        className="w-full btn-primary flex items-center justify-center space-x-2"
      >
        {isLoading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <Download className="w-5 h-5" />
        )}
        <span>{isLoading ? 'Creating Package...' : 'Download Topic Pack'}</span>
      </button>
    </div>
  );
}
function ImportSection({
  options,
  onOptionsChange,
  onFileSelect,
  onDrop,
  onDragOver,
  onDragLeave,
  dragActive,
  isLoading,
  result
}: {
  options: ImportOptions;
  onOptionsChange: (options: ImportOptions) => void;
  onFileSelect: () => void;
  onDrop: (event: React.DragEvent<HTMLDivElement>) => void;
  onDragOver: (event: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave: () => void;
  dragActive: boolean;
  isLoading: boolean;
  result: any;
}) {
  return (
    <div className="space-y-6">
      {/* File Drop Zone */}
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={onFileSelect}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all
          ${dragActive 
            ? 'border-primary-400 bg-primary-400/10' 
            : 'border-gray-600 hover:border-gray-500 hover:bg-white/5'
          }
        `}
      >
        {isLoading ? (
          <div className="flex flex-col items-center space-y-3">
            <Loader2 className="w-12 h-12 text-primary-400 animate-spin" />
            <p className="text-gray-300">Processing topic pack...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-3">
            <Package className="w-12 h-12 text-gray-400" />
            <div>
              <p className="text-gray-300 font-medium">
                Drop your topic pack here or click to browse
              </p>
              <p className="text-gray-500 text-sm mt-1">
                Supports .zip and .json files
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Import Options */}
      {!result && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium flex items-center space-x-2">
            <Settings className="w-5 h-5" />
            <span>Import Options</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={options.mergeWithExisting}
                onChange={(e) => onOptionsChange({ ...options, mergeWithExisting: e.target.checked })}
                className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-primary-500 focus:ring-primary-500/20"
              />
              <span className="text-sm">Merge with Existing</span>
            </label>

            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={options.createBackup}
                onChange={(e) => onOptionsChange({ ...options, createBackup: e.target.checked })}
                className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-primary-500 focus:ring-primary-500/20"
              />
              <span className="text-sm">Create Backup</span>
            </label>

            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={options.skipIncompatible}
                onChange={(e) => onOptionsChange({ ...options, skipIncompatible: e.target.checked })}
                className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-primary-500 focus:ring-primary-500/20"
              />
              <span className="text-sm">Skip Incompatible</span>
            </label>

            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={options.preserveIds}
                onChange={(e) => onOptionsChange({ ...options, preserveIds: e.target.checked })}
                className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-primary-500 focus:ring-primary-500/20"
              />
              <span className="text-sm">Preserve IDs</span>
            </label>
          </div>
        </div>
      )}

      {/* Import Result */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className={`p-4 rounded-lg border ${
            result.success 
              ? 'bg-green-500/20 border-green-500/30' 
              : 'bg-red-500/20 border-red-500/30'
          }`}>
            <div className="flex items-start space-x-3">
              {result.success ? (
                <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
              )}
              <div className="flex-1">
                <p className={`font-medium ${result.success ? 'text-green-300' : 'text-red-300'}`}>
                  {result.success ? 'Import Successful!' : 'Import Failed'}
                </p>
                <p className={`text-sm mt-1 ${result.success ? 'text-green-200' : 'text-red-200'}`}>
                  {result.success 
                    ? `Successfully imported "${result.metadata.title}"`
                    : 'There were errors during the import process'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Import Statistics */}
          {result.success && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-white/5 rounded-lg">
              <div className="text-center">
                <div className="text-lg font-semibold text-primary-400">
                  {result.imported.notes}
                </div>
                <div className="text-xs text-gray-400">Notes</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-primary-400">
                  {result.imported.flashcards}
                </div>
                <div className="text-xs text-gray-400">Flashcards</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-primary-400">
                  {result.imported.messages}
                </div>
                <div className="text-xs text-gray-400">Messages</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-primary-400">
                  {result.imported.quizzes}
                </div>
                <div className="text-xs text-gray-400">Quizzes</div>
              </div>
            </div>
          )}

          {/* Warnings and Errors */}
          {(result.warnings?.length > 0 || result.errors?.length > 0) && (
            <div className="space-y-2">
              {result.warnings?.map((warning: string, index: number) => (
                <div key={index} className="p-3 bg-yellow-500/20 border border-yellow-500/30 rounded text-sm">
                  <strong className="text-yellow-300">Warning:</strong>
                  <span className="text-yellow-200 ml-2">{warning}</span>
                </div>
              ))}
              {result.errors?.map((error: string, index: number) => (
                <div key={index} className="p-3 bg-red-500/20 border border-red-500/30 rounded text-sm">
                  <strong className="text-red-300">Error:</strong>
                  <span className="text-red-200 ml-2">{error}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}