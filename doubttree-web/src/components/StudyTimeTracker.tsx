'use client';

import { useEffect, useRef } from 'react';
import { useAppStore } from '@/store/app-store';

export function StudyTimeTracker() {
  const { 
    currentTopic, 
    activeView, 
    startStudySession, 
    endStudySession,
    currentStudySession 
  } = useAppStore();
  
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastActivityRef = useRef<number>(Date.now());
  const IDLE_THRESHOLD = 5 * 60 * 1000; // 5 minutes of inactivity
  
  // Track user activity
  useEffect(() => {
    const updateActivity = () => {
      lastActivityRef.current = Date.now();
    };
    
    // Listen for user activity
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      window.addEventListener(event, updateActivity);
    });
    
    // Check for idle state every minute
    const idleCheckInterval = setInterval(() => {
      const idleTime = Date.now() - lastActivityRef.current;
      
      if (idleTime > IDLE_THRESHOLD && currentStudySession?.isActive) {
        console.log('User idle detected, ending study session');
        endStudySession?.();
      }
    }, 60000); // Check every minute
    
    return () => {
      events.forEach(event => {
        window.removeEventListener(event, updateActivity);
      });
      clearInterval(idleCheckInterval);
    };
  }, [currentStudySession, endStudySession]);
  
  // Start/end sessions based on topic and view changes
  useEffect(() => {
    // Only track study time in these views
    const trackableViews = ['chat', 'notes', 'flashcards', 'quiz', 'graph'];
    
    if (trackableViews.includes(activeView)) {
      // Start session if not already active
      if (!currentStudySession?.isActive) {
        console.log('Starting study session for:', currentTopic?.name || 'general study');
        startStudySession?.(currentTopic?.id);
      } else if (currentStudySession.topicId !== currentTopic?.id) {
        // Topic changed, end current and start new
        console.log('Topic changed, switching study session');
        endStudySession?.();
        startStudySession?.(currentTopic?.id);
      }
    } else {
      // In non-trackable view, end session
      if (currentStudySession?.isActive) {
        console.log('Left study area, ending session');
        endStudySession?.();
      }
    }
  }, [currentTopic?.id, activeView, currentStudySession, startStudySession, endStudySession]);
  
  // End session on unmount (app close)
  useEffect(() => {
    return () => {
      if (currentStudySession?.isActive) {
        endStudySession?.();
      }
    };
  }, [currentStudySession, endStudySession]);
  
  // This component doesn't render anything
  return null;
}
