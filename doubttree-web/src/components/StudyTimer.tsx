'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { Clock, TrendingUp } from 'lucide-react';

export function StudyTimer() {
  const { currentStudySession, getTotalStudyTime } = useAppStore();
  const [elapsedTime, setElapsedTime] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  
  // Update elapsed time for current session
  useEffect(() => {
    if (currentStudySession?.isActive) {
      const interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - currentStudySession.startTime) / 1000);
        setElapsedTime(elapsed);
      }, 1000);
      
      return () => clearInterval(interval);
    } else {
      setElapsedTime(0);
    }
  }, [currentStudySession]);
  
  // Update total study time
  useEffect(() => {
    const updateTotal = () => {
      const total = getTotalStudyTime?.() || 0;
      setTotalTime(total);
    };
    
    updateTotal();
    const interval = setInterval(updateTotal, 30000); // Update every 30 seconds
    
    return () => clearInterval(interval);
  }, [getTotalStudyTime]);
  
  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };
  
  const formatTotalTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m total`;
    } else if (minutes > 0) {
      return `${minutes}m total`;
    } else {
      return `${seconds}s total`;
    }
  };
  
  if (!currentStudySession?.isActive && totalTime === 0) {
    return null;
  }
  
  return (
    <div className="flex items-center space-x-4 text-sm">
      {/* Current Session Timer */}
      {currentStudySession?.isActive && (
        <div className="flex items-center space-x-2 bg-green-500/10 border border-green-500/30 rounded-lg px-3 py-2">
          <Clock className="h-4 w-4 text-green-400 animate-pulse" />
          <div className="flex flex-col">
            <span className="text-green-400 font-mono font-semibold">
              {formatTime(elapsedTime)}
            </span>
            <span className="text-green-400/60 text-xs">Active</span>
          </div>
        </div>
      )}
      
      {/* Total Study Time */}
      {totalTime > 0 && (
        <div className="flex items-center space-x-2 bg-blue-500/10 border border-blue-500/30 rounded-lg px-3 py-2">
          <TrendingUp className="h-4 w-4 text-blue-400" />
          <div className="flex flex-col">
            <span className="text-blue-400 font-mono font-semibold">
              {formatTotalTime(totalTime)}
            </span>
            <span className="text-blue-400/60 text-xs">Total</span>
          </div>
        </div>
      )}
    </div>
  );
}
