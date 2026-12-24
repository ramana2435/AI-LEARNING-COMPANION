'use client';

import { AlertCircle, RefreshCw, ArrowRight, Home, TreePine } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ErrorScreenProps {
  title?: string;
  message: string;
  showRetry?: boolean;
  onRetry?: () => void;
  canContinue?: boolean;
  onContinue?: () => void;
  showHomeButton?: boolean;
}

export function ErrorScreen({
  title = "Something went wrong",
  message,
  showRetry = true,
  onRetry,
  canContinue = false,
  onContinue,
  showHomeButton = true,
}: ErrorScreenProps) {
  const router = useRouter();

  const handleGoHome = () => {
    router.push('/');
  };

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-900/10 to-gray-900 flex items-center justify-center">
      <div className="text-center max-w-lg mx-auto px-6">
        {/* Error icon */}
        <div className="flex items-center justify-center mb-8">
          <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-2xl">
            <AlertCircle className="w-12 h-12 text-red-400" />
          </div>
        </div>

        {/* Error content */}
        <h2 className="text-3xl font-bold text-white mb-4">
          {title}
        </h2>

        <div className="glass-card p-6 mb-8">
          <p className="text-gray-200 leading-relaxed whitespace-pre-line">
            {message}
          </p>
        </div>

        {/* Action buttons */}
        <div className="space-y-4">
          {canContinue && onContinue && (
            <button
              onClick={onContinue}
              className="btn-primary w-full text-lg py-3"
            >
              Continue Anyway
              <ArrowRight className="w-5 h-5 ml-2" />
            </button>
          )}

          {showRetry && (
            <button
              onClick={handleRetry}
              className="btn-secondary w-full text-lg py-3"
            >
              <RefreshCw className="w-5 h-5 mr-2" />
              Try Again
            </button>
          )}

          {showHomeButton && (
            <button
              onClick={handleGoHome}
              className="btn-ghost w-full text-lg py-3"
            >
              <Home className="w-5 h-5 mr-2" />
              Go Home
            </button>
          )}
        </div>

        {/* Help section */}
        <div className="mt-12 p-6 glass-card">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center justify-center">
            <TreePine className="w-5 h-5 mr-2 text-primary-400" />
            Need Help?
          </h3>
          
          <div className="space-y-3 text-sm text-gray-300">
            <p>
              <strong>Extension Issues:</strong> Try refreshing the page where you used the browser extension
            </p>
            <p>
              <strong>Transfer Problems:</strong> The data may have expired (24-hour limit) or been processed already
            </p>
            <p>
              <strong>Still Stuck:</strong> You can manually create topics and continue learning normally
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-white/10">
            <p className="text-xs text-gray-400">
              Error ID: {Date.now().toString(36).toUpperCase()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}