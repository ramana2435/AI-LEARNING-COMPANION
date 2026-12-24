/**
 * ClassRoom Helper - Lecture Speech Capture Module v2.0.0
 * 
 * Captures ACTUAL AUDIO from speaker's microphone using Web Speech API
 * NO LONGER relies on captions/transcripts
 * 
 * NEW: Real-time audio transcription using browser's native speech recognition
 * 
 * Supported:
 * - Chrome: webkitSpeechRecognition (built-in)
 * - Edge: webkitSpeechRecognition (built-in)
 * - Firefox: No native support (fallback to captions)
 * 
 * Features:
 * - Continuous audio capture
 * - Real-time transcription
 * - Multi-language support
 * - Background noise handling
 * - Auto-resume on interruption
 * 
 * Phase 3 v2 Implementation - October 2026
 */

(function() {
  'use strict';
  
  console.log('[ClassNotes-Audio] Speech Capture Module v2 loading...');
  
  // ══════════════════════════════════════════════════════════════════════════
  // CONFIGURATION
  // ══════════════════════════════════════════════════════════════════════════
  
  const CONFIG = {
    speech: {
      continuous: true,           // Continuous recognition
      interimResults: false,      // Only final results (more accurate)
      maxAlternatives: 1,         // Best result only
      lang: 'en-US'              // Default language (will be updated)
    },
    capture: {
      chunkMinLength: 10,        // Minimum characters per chunk
      restartDelay: 1000,        // Delay before auto-restart (ms)
      statusUpdateInterval: 5000 // Status check every 5s
    },
    fallback: {
      useCaptions: true,         // Fallback to captions if speech API fails
      captionSelector: '.ytp-caption-segment, .captions-text'
    }
  };
  
  // ══════════════════════════════════════════════════════════════════════════
  // STATE
  // ══════════════════════════════════════════════════════════════════════════
  
  let isCapturing = false;
  let sessionId = null;
  let sessionStartTime = null;
  let capturedChunks = new Map(); // For deduplication: hash -> chunk
  let chunkIdCounter = 0;
  let currentLanguage = 'en-US';
  
  // Speech Recognition
  let recognition = null;
  let isRecognitionActive = false;
  let recognitionStartTime = null;
  let lastRecognitionRestart = 0;
  let consecutiveErrors = 0;
  let totalTranscribed = 0;
  
  // Microphone permission state
  let micPermissionGranted = false;
  let micPermissionRequested = false;
  
  // Fallback caption state
  let captionFallbackActive = false;
  let captionInterval = null;
  let lastCaptionText = '';
  
  // Status
  let currentStatus = 'idle';
  let statusCheckInterval = null;
  
  // ══════════════════════════════════════════════════════════════════════════
  // BROWSER COMPATIBILITY CHECK
  // ══════════════════════════════════════════════════════════════════════════
  
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const isSpeechAPISupported = !!SpeechRecognition;
  
  console.log(`[ClassNotes-Audio] Speech API supported: ${isSpeechAPISupported}`);
  
  // ══════════════════════════════════════════════════════════════════════════
  // INITIALIZATION
  // ══════════════════════════════════════════════════════════════════════════
  
  // Listen for commands from content script
  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    
    const { action, sessionId: sid, language } = event.data;
    
    if (action === 'initSpeechCapture') {
      initSpeechCapture(sid, language);
    } else if (action === 'stopSpeechCapture') {
      stopSpeechCapture();
    } else if (action === 'updateLanguage') {
      updateLanguage(language);
    }
  });
  
  /**
   * Initialize speech capture
   */
  async function initSpeechCapture(sid, language = 'en-US') {
    console.log('[ClassNotes-Audio] Initializing audio speech capture...');
    
    if (isCapturing) {
      console.warn('[ClassNotes-Audio] Speech capture already active');
      return;
    }
    
    sessionId = sid;
    sessionStartTime = Date.now();
    isCapturing = true;
    currentLanguage = language || 'en-US';
    
    // Update status
    sendStatus('detecting', 'Requesting microphone...');
    
    // Check if Speech API is supported
    if (!isSpeechAPISupported) {
      console.warn('[ClassNotes-Audio] Speech API not supported, falling back to captions');
      initCaptionFallback();
      return;
    }
    
    // Request microphone permission and start recognition
    try {
      await requestMicrophonePermission();
      startSpeechRecognition();
      
      // Set up periodic status check
      statusCheckInterval = setInterval(() => {
        checkStatus();
      }, CONFIG.capture.statusUpdateInterval);
      
    } catch (error) {
      console.error('[ClassNotes-Audio] Failed to initialize:', error);
      sendStatus('error', 'Microphone access denied');
      
      // Fallback to captions
      if (CONFIG.fallback.useCaptions) {
        console.log('[ClassNotes-Audio] Falling back to caption capture');
        initCaptionFallback();
      }
    }
  }
  
  /**
   * Stop speech capture
   */
  function stopSpeechCapture() {
    console.log('[ClassNotes-Audio] Stopping speech capture...');
    
    isCapturing = false;
    
    // Stop speech recognition
    if (recognition) {
      try {
        recognition.stop();
      } catch (e) {
        console.warn('[ClassNotes-Audio] Error stopping recognition:', e);
      }
      recognition = null;
      isRecognitionActive = false;
    }
    
    // Stop caption fallback
    if (captionInterval) {
      clearInterval(captionInterval);
      captionInterval = null;
    }
    captionFallbackActive = false;
    
    // Stop status checks
    if (statusCheckInterval) {
      clearInterval(statusCheckInterval);
      statusCheckInterval = null;
    }
    
    sendStatus('idle', '—');
    
    console.log(`[ClassNotes-Audio] Speech capture stopped (captured ${capturedChunks.size} chunks, ${totalTranscribed} words transcribed)`);
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // MICROPHONE PERMISSION
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Request microphone permission
   */
  async function requestMicrophonePermission() {
    if (micPermissionGranted) {
      return true;
    }
    
    if (micPermissionRequested) {
      throw new Error('Microphone permission already requested');
    }
    
    micPermissionRequested = true;
    
    try {
      // Request microphone access (this will trigger browser permission prompt)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Permission granted!
      micPermissionGranted = true;
      
      // Stop the stream immediately (we only needed it for permission)
      stream.getTracks().forEach(track => track.stop());
      
      console.log('[ClassNotes-Audio] ✅ Microphone permission granted');
      return true;
      
    } catch (error) {
      console.error('[ClassNotes-Audio] ❌ Microphone permission denied:', error);
      micPermissionGranted = false;
      throw error;
    }
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // SPEECH RECOGNITION (PRIMARY METHOD)
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Start speech recognition
   */
  function startSpeechRecognition() {
    if (!SpeechRecognition) {
      throw new Error('Speech Recognition not supported');
    }
    
    console.log('[ClassNotes-Audio] Starting speech recognition...');
    
    // Create recognition instance
    recognition = new SpeechRecognition();
    recognition.continuous = CONFIG.speech.continuous;
    recognition.interimResults = CONFIG.speech.interimResults;
    recognition.maxAlternatives = CONFIG.speech.maxAlternatives;
    recognition.lang = currentLanguage;
    
    // Event handlers
    recognition.onstart = handleRecognitionStart;
    recognition.onresult = handleRecognitionResult;
    recognition.onerror = handleRecognitionError;
    recognition.onend = handleRecognitionEnd;
    
    // Start recognition
    try {
      recognition.start();
      recognitionStartTime = Date.now();
    } catch (error) {
      console.error('[ClassNotes-Audio] Failed to start recognition:', error);
      sendStatus('error', 'Failed to start');
      throw error;
    }
  }
  
  /**
   * Handle recognition start
   */
  function handleRecognitionStart() {
    console.log('[ClassNotes-Audio] 🎤 Speech recognition started');
    isRecognitionActive = true;
    consecutiveErrors = 0;
    sendStatus('active', 'Microphone (Live Audio)');
  }
  
  /**
   * Handle recognition result
   */
  function handleRecognitionResult(event) {
    const results = event.results;
    
    // Process each result
    for (let i = event.resultIndex; i < results.length; i++) {
      const result = results[i];
      
      // Only process final results (more accurate)
      if (result.isFinal) {
        const transcript = result[0].transcript.trim();
        
        if (transcript && transcript.length >= CONFIG.capture.chunkMinLength) {
          console.log(`[ClassNotes-Audio] 🎤 Transcribed: "${transcript.substring(0, 60)}..."`);
          
          // Update total word count
          totalTranscribed += transcript.split(/\s+/).length;
          
          // Create chunk
          createSpeechChunk(transcript, 'microphone-audio');
        }
      }
    }
  }
  
  /**
   * Handle recognition error
   */
  function handleRecognitionError(event) {
    console.error('[ClassNotes-Audio] ❌ Recognition error:', event.error);
    
    consecutiveErrors++;
    
    // Handle specific errors
    switch (event.error) {
      case 'no-speech':
        console.log('[ClassNotes-Audio] No speech detected, continuing...');
        // This is normal, don't treat as error
        consecutiveErrors = 0;
        break;
        
      case 'audio-capture':
        console.error('[ClassNotes-Audio] Microphone capture failed');
        sendStatus('error', 'Microphone error');
        break;
        
      case 'not-allowed':
        console.error('[ClassNotes-Audio] Microphone permission denied');
        sendStatus('error', 'Permission denied');
        micPermissionGranted = false;
        // Fallback to captions
        if (CONFIG.fallback.useCaptions) {
          initCaptionFallback();
        }
        break;
        
      case 'network':
        console.error('[ClassNotes-Audio] Network error (recognition service unavailable)');
        sendStatus('error', 'Network error');
        break;
        
      default:
        console.error(`[ClassNotes-Audio] Unknown error: ${event.error}`);
        sendStatus('error', 'Recognition error');
    }
    
    // If too many consecutive errors, stop and fallback
    if (consecutiveErrors >= 3) {
      console.error('[ClassNotes-Audio] Too many errors, stopping recognition');
      isRecognitionActive = false;
      
      if (CONFIG.fallback.useCaptions) {
        console.log('[ClassNotes-Audio] Falling back to caption capture');
        initCaptionFallback();
      }
    }
  }
  
  /**
   * Handle recognition end
   */
  function handleRecognitionEnd() {
    console.log('[ClassNotes-Audio] Speech recognition ended');
    isRecognitionActive = false;
    
    // Auto-restart if still capturing (unless too many errors)
    if (isCapturing && consecutiveErrors < 3) {
      const now = Date.now();
      const timeSinceLastRestart = now - lastRecognitionRestart;
      
      // Prevent restart loop
      if (timeSinceLastRestart > CONFIG.capture.restartDelay) {
        console.log('[ClassNotes-Audio] Auto-restarting recognition...');
        lastRecognitionRestart = now;
        
        setTimeout(() => {
          if (isCapturing) {
            try {
              startSpeechRecognition();
            } catch (error) {
              console.error('[ClassNotes-Audio] Failed to restart:', error);
              // Fallback to captions
              if (CONFIG.fallback.useCaptions) {
                initCaptionFallback();
              }
            }
          }
        }, CONFIG.capture.restartDelay);
      }
    }
  }
  
  /**
   * Update recognition language
   */
  function updateLanguage(language) {
    if (!language) return;
    
    console.log(`[ClassNotes-Audio] Updating language to: ${language}`);
    currentLanguage = language;
    
    // Restart recognition with new language
    if (recognition && isRecognitionActive) {
      recognition.stop();
      // Will auto-restart with new language
    }
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // CAPTION FALLBACK (BACKUP METHOD)
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Initialize caption fallback
   */
  function initCaptionFallback() {
    if (captionFallbackActive) return;
    
    console.log('[ClassNotes-Audio] Activating caption fallback mode');
    captionFallbackActive = true;
    
    // Check for captions periodically
    captionInterval = setInterval(() => {
      captureCaptionsFallback();
    }, 500);
    
    sendStatus('active', 'YouTube Captions');
  }
  
  /**
   * Capture captions as fallback
   */
  function captureCaptionsFallback() {
    const captionElement = document.querySelector(CONFIG.fallback.captionSelector);
    
    if (!captionElement) return;
    
    const text = captionElement.textContent.trim();
    
    if (!text || text.length < CONFIG.capture.chunkMinLength) return;
    
    if (text === lastCaptionText) return;
    
    lastCaptionText = text;
    
    console.log(`[ClassNotes-Audio] 📺 Caption fallback: "${text.substring(0, 50)}..."`);
    
    createSpeechChunk(text, 'youtube-captions-fallback');
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // CHUNK CREATION
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Create a speech chunk
   */
  function createSpeechChunk(text, source) {
    // Calculate elapsed time
    const elapsedSeconds = Math.floor((Date.now() - sessionStartTime) / 1000);
    
    // Create content hash
    const contentHash = hashString(text);
    
    // Check for duplicates
    if (capturedChunks.has(contentHash)) {
      console.log('[ClassNotes-Audio] Duplicate chunk ignored');
      return;
    }
    
    // Generate unique chunk ID
    chunkIdCounter++;
    const chunkId = `audio_chunk_${sessionId}_${chunkIdCounter}_${Date.now()}`;
    
    // Estimate duration
    const wordCount = text.split(/\s+/).length;
    const duration = Math.max(1, Math.round(wordCount / 3)); // ~3 words/second
    
    // Create chunk object
    const chunk = {
      id: chunkId,
      timestamp: elapsedSeconds,
      elapsedSeconds: elapsedSeconds,
      source: source,
      text: text,
      duration: duration,
      wordCount: wordCount,
      createdAt: Date.now(),
      language: detectLanguage(text),
      contentHash: contentHash
    };
    
    // Store in deduplication map
    capturedChunks.set(contentHash, chunk);
    
    // Clean old chunks (keep last 100)
    if (capturedChunks.size > 100) {
      const oldestKeys = Array.from(capturedChunks.keys()).slice(0, 20);
      oldestKeys.forEach(key => capturedChunks.delete(key));
    }
    
    // Send chunk to extension
    sendChunk(chunk);
    
    console.log(`[ClassNotes-Audio] ✅ Chunk #${chunkIdCounter} created: ${wordCount} words, ${duration}s`);
  }
  
  /**
   * Detect language from text
   */
  function detectLanguage(text) {
    const hasDevanagari = /[\u0900-\u097F]/.test(text);
    const hasTelugu = /[\u0C00-\u0C7F]/.test(text);
    const hasTamil = /[\u0B80-\u0BFF]/.test(text);
    
    if (hasTelugu) return 'te';
    if (hasDevanagari) return 'hi';
    if (hasTamil) return 'ta';
    
    return 'en';
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // STATUS & MONITORING
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Check current status
   */
  function checkStatus() {
    if (!isCapturing) return;
    
    // Check if recognition is still active
    if (recognition && !isRecognitionActive) {
      console.warn('[ClassNotes-Audio] Recognition inactive, attempting restart...');
      try {
        startSpeechRecognition();
      } catch (error) {
        console.error('[ClassNotes-Audio] Restart failed:', error);
      }
    }
    
    // Update status message with stats
    if (isRecognitionActive) {
      const uptime = Math.floor((Date.now() - recognitionStartTime) / 1000);
      const message = `Live Audio (${totalTranscribed} words, ${uptime}s)`;
      sendStatus('active', message);
    }
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // COMMUNICATION
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Send speech chunk to extension
   */
  function sendChunk(chunk) {
    window.postMessage({
      action: 'speechChunk',
      chunk: chunk,
      source: 'lecture-speech-capture-v2'
    }, '*');
  }
  
  /**
   * Send status update
   */
  function sendStatus(status, message) {
    currentStatus = status;
    window.postMessage({
      action: 'speechStatus',
      status: status,
      message: message,
      source: 'lecture-speech-capture-v2'
    }, '*');
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // UTILITIES
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Simple string hash
   */
  function hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  }
  
  console.log('[ClassNotes-Audio] ✅ Speech Capture Module v2 loaded successfully');
  console.log('[ClassNotes-Audio] Features: Real-time microphone audio transcription');
  console.log('[ClassNotes-Audio] Speech API support:', isSpeechAPISupported ? 'YES ✅' : 'NO (will use caption fallback)');
  
})();
