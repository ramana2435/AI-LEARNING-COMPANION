'use client';

import { TreePine, Loader2 } from 'lucide-react';

interface LoadingScreenProps {
  message?: string;
  progress?: number;
  showLogo?: boolean;
}

export function LoadingScreen({ 
  message = "Loading your learning space...", 
  progress,
  showLogo = true 
}: LoadingScreenProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-primary-900/20 to-gray-900 flex items-center justify-center">
      <div className="text-center">
        {showLogo && (
          <div className="flex items-center justify-center mb-8 animate-bounce-subtle">
            <div className="p-4 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl shadow-lg shadow-primary-500/25">
              <TreePine className="w-12 h-12 text-white" />
            </div>
          </div>
        )}

        <div className="flex items-center justify-center mb-6">
          <Loader2 className="w-8 h-8 text-primary-400 animate-spin mr-3" />
          <h2 className="text-2xl font-semibold text-white">
            {showLogo ? 'DoubtTree AI' : 'Loading'}
          </h2>
        </div>

        <p className="text-gray-300 text-lg mb-8 max-w-md">
          {message}
        </p>

        {progress !== undefined && (
          <div className="w-64 mx-auto mb-6">
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-primary-500 to-purple-500 h-2 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              />
            </div>
            <p className="text-sm text-gray-400 mt-2">
              {Math.round(progress)}% complete
            </p>
          </div>
        )}

        {/* Loading animation dots */}
        <div className="flex items-center justify-center space-x-2">
          <div className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
          <div className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
          <div className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
        </div>

        {/* Helpful tips during loading */}
        <div className="mt-12 p-6 glass-card max-w-md mx-auto">
          <p className="text-sm text-gray-300">
            💡 <strong>Tip:</strong> Use the browser extension to capture content 
            from YouTube, Udemy, and other learning platforms for instant topic creation.
          </p>
        </div>
      </div>
    </div>
  );
}