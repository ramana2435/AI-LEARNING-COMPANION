/**
 * ClassRoom Helper - Lecture Speech Capture Module v2.0.0 (Hybrid)
 * 
 * Hybrid speech capture with automatic fallback:
 * 1. Primary: YouTube captions/transcripts (if available)
 * 2. Fallback: Web Speech Recognition API (if no captions)
 * 
 * Supported Sources:
 * - YouTube captions/transcripts
 * - HTML5 video <track> elements
 * - Web Speech Recognition (fallback)
 * - Platform-specific caption containers
 * 
 * Phase 3 Implementation - September 2026
 */

(function() {
  'use strict';
  
  console.log('ClassRoom Helper: Speech Capture Module v2 (Hybrid) loading...');
  
  // ══════════════════════════════════════════════════════════════════════════
  // CONFIGURATION
  // ══════════════════════════════════════════════════════════════════════════
  
  const CONFIG = {
    youtube: {
      // YouTube caption selectors
      captionSelector: '.ytp-caption-segment, .captions-text',
      transcriptButton: 'button[aria-label*="transcript" i], button[aria-label*="Show transcript" i]',
      transcriptPanel: '#transcript-scrollbox, ytd-transcript-renderer',
      transcriptSegment: 'ytd-transcript-segment-renderer',
      playerContainer: '.html5-video-player',
      captionButton: '.ytp-subtitles-button'
    },
    html5Video: {
      // Standard HTML5 video tracks
      videoSelector: 'video',
      trackSelector: 'track[kind="captions"], track[kind="subtitles"]'
    },
    speechRecognition: {
      // Web Speech API settings
      language: 'en-US',
      continuous: true,
      interimResults: true,
      maxAlternatives: 1
    },
    // Capture settings
    updateInterval: 500,       // Check for new captions every 500ms
    statusCheckInterval: 2000, // Check source status every 2s
    chunkMinLength: 5,         // Minimum characters per chunk
    dedupeTimeWindow: 3,       // Seconds to check for duplicates
    captionWaitTime: 5000      // Wait 5s for captions before falling back to speech recognition
  };
  
  // ══════════════════════════════════════════════════════════════════════════
  // STATE
  // ══════════════════════════════════════════════════════════════════════════
  
  let isCapturing = false;
  let sessionId = null;
  let captureMode = null; // 'captions' or 'speech'
  let recognition = null;
  let captionCheckTimeout = null;
  let sessionStartTime = null;
  let capturedChunks = new Map(); // For deduplication: hash -> chunk
  let lastCaptionText = '';
  let captureInterval = null;
  let statusCheckInterval = null;
  let chunkIdCounter = 0;
  let currentSource = null;
  let detectionStartTime = null;
  let lastStatusMessage = '';
  
  // Source status states
  const SourceStatus = {
    DETECTING: 'detecting',
    ACTIVE: 'active',
    UNAVAILABLE: 'unavailable',
    ERROR: 'error'
  };
  
  // ══════════════════════════════════════════════════════════════════════════
  // INITIALIZATION
  // ══════════════════════════════════════════════════════════════════════════
  
  // Listen for commands from content script
  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    
    const { action, sessionId: sid } = event.data;
    
    if (action === 'initSpeechCapture') {
      initSpeechCapture(sid);
    } else if (action === 'stopSpeechCapture') {
      stopSpeechCapture();
    }
  });
  
  /**
   * Initialize speech capture
   */
  function initSpeechCapture(sid) {
    console.log('[ClassNotes] Initializing speech capture...');
    
    if (isCapturing) {
      console.warn('[ClassNotes] Speech capture already active');
      return;
    }
    
    sessionId = sid;
    sessionStartTime = Date.now();
    detectionStartTime = Date.now();
    isCapturing = true;
    
    // Start detecting sources
    detectSpeechSource();
    
    // Set up periodic capture check
    captureInterval = setInterval(() => {
      if (isCapturing && currentSource) {
        captureCaptions();
      }
    }, CONFIG.updateInterval);
    
    // Set up periodic status check
    statusCheckInterval = setInterval(() => {
      if (isCapturing) {
        detectSpeechSource();
      }
    }, CONFIG.statusCheckInterval);
    
    console.log('[ClassNotes] Speech capture initialized');
  }
  
  /**
   * Stop speech capture
   */
  function stopSpeechCapture() {
    console.log('ClassRoom Helper: Stopping speech capture...');
    
    isCapturing = false;
    
    if (captureInterval) {
      clearInterval(captureInterval);
      captureInterval = null;
    }
    
    if (statusCheckInterval) {
      clearInterval(statusCheckInterval);
      statusCheckInterval = null;
    }
    
    // Stop speech recognition if it's running
    stopSpeechRecognition();
    
    console.log(`ClassRoom Helper: Speech capture stopped (captured ${capturedChunks.size} unique chunks)`);
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // SOURCE DETECTION
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Detect available speech sources
   */
  function detectSpeechSource() {
    // Priority order: YouTube captions > HTML5 video tracks > Speech Recognition
    
    if (detectYouTubeCaptions()) {
      if (currentSource !== 'youtube-captions') {
        currentSource = 'youtube-captions';
        captureMode = 'captions';
        stopSpeechRecognition(); // Stop speech recognition if it was running
        sendStatus(SourceStatus.ACTIVE, 'YouTube Captions');
        console.log('[ClassNotes-Captions] ✅ YouTube captions detected and active');
      }
      return;
    }
    
    if (detectHTML5VideoTracks()) {
      if (currentSource !== 'html5-video-track') {
        currentSource = 'html5-video-track';
        captureMode = 'captions';
        stopSpeechRecognition(); // Stop speech recognition if it was running
        sendStatus(SourceStatus.ACTIVE, 'Video Captions');
        console.log('[ClassNotes-Captions] ✅ HTML5 video track detected');
      }
      return;
    }
    
    // Check for timeout (wait CONFIG.captionWaitTime before falling back to speech recognition)
    const detectingDuration = Date.now() - detectionStartTime;
    
    if (detectingDuration > CONFIG.captionWaitTime && currentSource === null) {
      // Captions not found, fall back to speech recognition
      currentSource = 'speech-recognition';
      captureMode = 'speech';
      initSpeechRecognition();
      return;
    }
    
    // No sources found yet, still detecting
    if (currentSource === null) {
      // Provide context-aware detecting message
      const message = window.location.hostname.includes('youtube.com') 
        ? 'Checking for captions...'
        : 'Looking for captions...';
      
      if (lastStatusMessage !== message) {
        sendStatus(SourceStatus.DETECTING, message);
        lastStatusMessage = message;
      }
    }
  }
  
  /**
   * Detect YouTube captions
   */
  function detectYouTubeCaptions() {
    // Check if we're on YouTube
    if (!window.location.hostname.includes('youtube.com')) {
      return false;
    }
    
    // Check if video player exists
    const player = document.querySelector(CONFIG.youtube.playerContainer);
    if (!player) {
      console.log('[ClassNotes] No YouTube player found');
      return false;
    }
    
    // Check if captions are enabled via caption button
    const captionButton = player.querySelector('.ytp-subtitles-button');
    if (captionButton) {
      const ariaPressed = captionButton.getAttribute('aria-pressed');
      console.log('[ClassNotes] Caption button found, aria-pressed:', ariaPressed);
      
      if (ariaPressed === 'true') {
        // Captions are ENABLED - this is what matters for detection
        // Text might not be showing yet (video paused), but captions are available
        console.log('[ClassNotes] ✅ Captions ENABLED - ready to capture');
        return true;
      } else if (ariaPressed === 'false') {
        // Captions available but disabled - user needs to enable
        console.log('[ClassNotes] ⚠️ Captions available but DISABLED. User must click CC button.');
        return false;
      }
    } else {
      console.log('[ClassNotes] No caption button found - video may not have captions');
    }
    
    return false;
  }
  
  /**
   * Detect HTML5 video tracks
   */
  function detectHTML5VideoTracks() {
    const videos = document.querySelectorAll(CONFIG.html5Video.videoSelector);
    
    for (const video of videos) {
      const tracks = video.querySelectorAll(CONFIG.html5Video.trackSelector);
      if (tracks.length > 0) {
        // Check if any track is active
        for (const track of tracks) {
          if (track.track && track.track.mode === 'showing') {
            return true;
          }
        }
      }
    }
    
    return false;
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // CAPTION CAPTURE
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Capture captions from current source
   */
  function captureCaptions() {
    if (currentSource === 'youtube-captions') {
      captureYouTubeCaptions();
    } else if (currentSource === 'html5-video-track') {
      captureHTML5VideoTrack();
    }
  }
  
  /**
   * Capture YouTube captions
   */
  function captureYouTubeCaptions() {
    // Get caption element
    const captionElement = document.querySelector(CONFIG.youtube.captionSelector);
    if (!captionElement) {
      console.log('[ClassNotes] Caption element not found');
      return;
    }
    
    // Extract text
    const text = captionElement.textContent.trim();
    
    // Ignore empty or too short text
    if (!text || text.length < CONFIG.chunkMinLength) {
      return;
    }
    
    // Ignore duplicates (same text as last capture)
    if (text === lastCaptionText) {
      return;
    }
    
    lastCaptionText = text;
    
    // Get video timestamp
    const video = document.querySelector('video');
    const timestamp = video ? Math.floor(video.currentTime) : 0;
    
    console.log(`[ClassNotes] 📝 Capturing caption at ${timestamp}s: "${text.substring(0, 50)}..."`);
    
    // Create chunk
    createSpeechChunk(text, timestamp, 'youtube-captions');
  }
  
  /**
   * Capture HTML5 video track captions
   */
  function captureHTML5VideoTrack() {
    const videos = document.querySelectorAll(CONFIG.html5Video.videoSelector);
    
    for (const video of videos) {
      const tracks = video.querySelectorAll(CONFIG.html5Video.trackSelector);
      
      for (const trackElement of tracks) {
        const track = trackElement.track;
        if (!track || track.mode !== 'showing') continue;
        
        // Get active cues
        const activeCues = track.activeCues;
        if (!activeCues || activeCues.length === 0) continue;
        
        // Process each active cue
        for (let i = 0; i < activeCues.length; i++) {
          const cue = activeCues[i];
          const text = cue.text.trim();
          
          if (!text || text.length < CONFIG.chunkMinLength) continue;
          
          // Check if already captured
          if (text === lastCaptionText) continue;
          
          lastCaptionText = text;
          
          // Get video timestamp
          const timestamp = Math.floor(video.currentTime);
          
          // Create chunk
          createSpeechChunk(text, timestamp, 'html5-video-track');
        }
      }
    }
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // CHUNK CREATION & DEDUPLICATION
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Create a speech chunk
   */
  function createSpeechChunk(text, videoTimestamp, source) {
    // Calculate elapsed time since session start
    const elapsedSeconds = Math.floor((Date.now() - sessionStartTime) / 1000);
    
    // Create content hash for deduplication
    const contentHash = hashString(text + videoTimestamp);
    
    // Check for duplicates in recent chunks
    if (isDuplicate(contentHash, videoTimestamp)) {
      console.log('ClassRoom Helper: Duplicate chunk ignored');
      return;
    }
    
    // Generate unique chunk ID
    chunkIdCounter++;
    const chunkId = `chunk_${sessionId}_${chunkIdCounter}_${Date.now()}`;
    
    // Create chunk object
    const chunk = {
      id: chunkId,
      timestamp: videoTimestamp,
      elapsedSeconds: elapsedSeconds,
      source: source,
      text: text,
      duration: estimateChunkDuration(text),
      createdAt: Date.now(),
      language: detectLanguage(text),
      contentHash: contentHash
    };
    
    // Store in deduplication map
    capturedChunks.set(contentHash, chunk);
    
    // Clean old chunks from deduplication map (keep last 100)
    if (capturedChunks.size > 100) {
      const oldestKeys = Array.from(capturedChunks.keys()).slice(0, 20);
      oldestKeys.forEach(key => capturedChunks.delete(key));
    }
    
    // Send chunk to extension
    sendChunk(chunk);
    
    console.log(`[ClassNotes] ✅ Speech chunk #${chunkIdCounter} captured: "${truncate(text, 50)}" (${chunk.duration}s)`);
  }
  
  /**
   * Check if chunk is duplicate
   */
  function isDuplicate(contentHash, timestamp) {
    // Check if exact content hash exists
    if (capturedChunks.has(contentHash)) {
      return true;
    }
    
    // Check for similar timestamp + text (fuzzy duplicate detection)
    for (const [hash, chunk] of capturedChunks.entries()) {
      const timeDiff = Math.abs(chunk.timestamp - timestamp);
      if (timeDiff < CONFIG.dedupeTimeWindow && hash === contentHash) {
        return true;
      }
    }
    
    return false;
  }
  
  /**
   * Estimate chunk duration (rough heuristic)
   */
  function estimateChunkDuration(text) {
    // Rough estimate: ~3 words per second for speech
    const wordCount = text.split(/\s+/).length;
    return Math.max(1, Math.round(wordCount / 3));
  }
  
  /**
   * Detect language (basic heuristic)
   */
  function detectLanguage(text) {
    // Very basic detection - check for non-Latin scripts
    const hasDevanagari = /[\u0900-\u097F]/.test(text);
    const hasTelugu = /[\u0C00-\u0C7F]/.test(text);
    const hasTamil = /[\u0B80-\u0BFF]/.test(text);
    const hasKannada = /[\u0C80-\u0CFF]/.test(text);
    const hasMalayalam = /[\u0D00-\u0D7F]/.test(text);
    
    if (hasTelugu) return 'te';
    if (hasDevanagari) return 'hi';
    if (hasTamil) return 'ta';
    if (hasKannada) return 'kn';
    if (hasMalayalam) return 'ml';
    
    // Default to English
    return 'en';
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
      source: 'lecture-speech-capture'
    }, '*');
  }
  
  /**
   * Send status update to extension
   */
  function sendStatus(status, message) {
    window.postMessage({
      action: 'speechStatus',
      status: status,
      message: message,
      source: 'lecture-speech-capture'
    }, '*');
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // UTILITIES
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Simple string hash function
   */
  function hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString(36);
  }
  
  /**
   * Truncate string
   */
  function truncate(str, maxLength) {
    if (str.length <= maxLength) return str;
    return str.substring(0, maxLength) + '...';
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // SPEECH RECOGNITION (FALLBACK)
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Initialize Web Speech Recognition as fallback
   */
  function initSpeechRecognition() {
    console.log('[ClassNotes-Speech] No captions found, initializing Speech Recognition fallback...');
    
    // Check if Speech Recognition is supported
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      console.error('[ClassNotes-Speech] ❌ Speech Recognition API not supported in this browser');
      sendStatus(SourceStatus.UNAVAILABLE, 'Speech Recognition not supported');
      return;
    }
    
    // Stop if already running
    if (recognition) {
      console.log('[ClassNotes-Speech] Speech Recognition already running');
      return;
    }
    
    try {
      recognition = new SpeechRecognition();
      
      // Configure recognition
      recognition.continuous = CONFIG.speechRecognition.continuous;
      recognition.interimResults = CONFIG.speechRecognition.interimResults;
      recognition.maxAlternatives = CONFIG.speechRecognition.maxAlternatives;
      recognition.lang = CONFIG.speechRecognition.language;
      
      // Event handlers
      recognition.onstart = () => {
        console.log('[ClassNotes-Speech] 🎤 Speech Recognition started');
        sendStatus(SourceStatus.ACTIVE, 'Speech Recognition');
      };
      
      recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }
        
        // Only process final results
        if (finalTranscript) {
          const text = finalTranscript.trim();
          if (text.length >= CONFIG.chunkMinLength) {
            console.log(`[ClassNotes-Speech] 📝 Transcribed: "${truncate(text, 50)}"`);
            createSpeechChunk(text);
          }
        }
      };
      
      recognition.onerror = (event) => {
        console.error('[ClassNotes-Speech] ❌ Speech Recognition error:', event.error);
        
        if (event.error === 'no-speech') {
          console.log('[ClassNotes-Speech] No speech detected, restarting...');
          // Auto-restart on no-speech
          setTimeout(() => {
            if (isCapturing && currentSource === 'speech-recognition') {
              recognition.start();
            }
          }, 1000);
        } else if (event.error === 'not-allowed') {
          sendStatus(SourceStatus.ERROR, 'Microphone permission denied');
        } else {
          sendStatus(SourceStatus.ERROR, `Speech error: ${event.error}`);
        }
      };
      
      recognition.onend = () => {
        console.log('[ClassNotes-Speech] Speech Recognition ended');
        
        // Auto-restart if still capturing
        if (isCapturing && currentSource === 'speech-recognition') {
          console.log('[ClassNotes-Speech] Restarting Speech Recognition...');
          setTimeout(() => {
            if (recognition && isCapturing && currentSource === 'speech-recognition') {
              try {
                recognition.start();
              } catch (error) {
                console.error('[ClassNotes-Speech] Failed to restart:', error);
              }
            }
          }, 500);
        }
      };
      
      // Start recognition
      recognition.start();
      
    } catch (error) {
      console.error('[ClassNotes-Speech] ❌ Failed to initialize Speech Recognition:', error);
      sendStatus(SourceStatus.ERROR, 'Speech Recognition failed');
    }
  }
  
  /**
   * Stop Speech Recognition
   */
  function stopSpeechRecognition() {
    if (recognition) {
      console.log('[ClassNotes-Speech] Stopping Speech Recognition...');
      try {
        recognition.stop();
        recognition = null;
      } catch (error) {
        console.error('[ClassNotes-Speech] Error stopping recognition:', error);
      }
    }
  }
  
  /**
   * Send speech chunk to extension
   */
  function sendSpeechChunk(chunk) {
    window.postMessage({
      action: 'speechChunk',
      chunk: chunk,
      source: 'lecture-speech-capture'
    }, '*');
  }
  
  /**
   * Create speech chunk from recognition result
   */
  function createSpeechChunk(text) {
    // Check for duplicates
    const textHash = hashString(text);
    
    // Check if we've seen this text recently (within dedupeTimeWindow)
    const now = Date.now();
    const cutoffTime = now - (CONFIG.dedupeTimeWindow * 1000);
    
    for (const [hash, chunk] of capturedChunks.entries()) {
      if (hash === textHash && chunk.timestamp > cutoffTime) {
        console.log(`[ClassNotes-Speech] ⏭️ Skipping duplicate: "${truncate(text, 50)}"`);
        return;
      }
    }
    
    // Create new chunk
    const chunk = {
      id: `speech_${sessionId}_${++chunkIdCounter}_${now}`,
      sessionId: sessionId,
      timestamp: now,
      text: text,
      source: 'speech-recognition',
      confidence: 0.85 // Web Speech API doesn't provide confidence, use default
    };
    
    // Store chunk (for deduplication)
    capturedChunks.set(textHash, chunk);
    
    // Clean up old chunks
    for (const [hash, oldChunk] of capturedChunks.entries()) {
      if (oldChunk.timestamp < cutoffTime) {
        capturedChunks.delete(hash);
      }
    }
    
    // Send to extension
    sendSpeechChunk(chunk);
  }
  
  console.log('ClassRoom Helper: Speech Capture Module loaded successfully (v2.0 - Hybrid)');
  
})();
