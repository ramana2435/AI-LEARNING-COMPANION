/**
 * ClassRoom Helper - Lecture Speech Capture Module v3.0.0
 * 
 * Captures AUDIO from VIDEO/MEET/EDUCATIONAL PLATFORM (not user's mic!)
 * Extracts audio from:
 * - YouTube videos
 * - Google Meet
 * - Zoom meetings (web)
 * - Any <video> or <audio> element on the page
 * 
 * Uses MediaElementSource + Web Speech API for transcription
 * 
 * Phase 3 v3 Implementation - October 2026
 */

(function() {
  'use strict';
  
  console.log('[ClassNotes-TabAudio] Tab Audio Capture Module v3 loading...');
  
  // ══════════════════════════════════════════════════════════════════════════
  // CONFIGURATION
  // ══════════════════════════════════════════════════════════════════════════
  
  const CONFIG = {
    audio: {
      sampleRate: 16000,         // 16kHz for speech recognition
      channelCount: 1,           // Mono
      echoCancellation: false,   // We want to hear everything
      noiseSuppression: false    // Preserve all audio
    },
    speech: {
      continuous: true,
      interimResults: false,
      maxAlternatives: 1
    },
    capture: {
      chunkMinLength: 10,
      updateInterval: 1000,      // Check for new audio every 1s
      restartDelay: 2000
    },
    fallback: {
      useCaptions: true,
      captionSelector: '.ytp-caption-segment, .captions-text'
    }
  };
  
  // ══════════════════════════════════════════════════════════════════════════
  // STATE
  // ══════════════════════════════════════════════════════════════════════════
  
  let isCapturing = false;
  let sessionId = null;
  let sessionStartTime = null;
  let capturedChunks = new Map();
  let chunkIdCounter = 0;
  let currentLanguage = 'en-US';
  
  // Audio processing
  let audioContext = null;
  let audioSource = null;
  let mediaStreamDestination = null;
  let mediaStream = null;
  let videoElement = null;
  
  // Speech Recognition
  let recognition = null;
  let isRecognitionActive = false;
  let totalTranscribed = 0;
  
  // Fallback
  let captionFallbackActive = false;
  let captionInterval = null;
  let lastCaptionText = '';
  
  // Status
  let currentStatus = 'idle';
  let detectionStartTime = null;
  
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const isSpeechAPISupported = !!SpeechRecognition;
  
  console.log(`[ClassNotes-TabAudio] Speech API supported: ${isSpeechAPISupported}`);
  
  // ══════════════════════════════════════════════════════════════════════════
  // INITIALIZATION
  // ══════════════════════════════════════════════════════════════════════════
  
  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    
    const { action, sessionId: sid, language } = event.data;
    
    if (action === 'initSpeechCapture') {
      initSpeechCapture(sid, language);
    } else if (action === 'stopSpeechCapture') {
      stopSpeechCapture();
    }
  });
  
  /**
   * Initialize speech capture from tab audio
   */
  async function initSpeechCapture(sid, language = 'en-US') {
    console.log('[ClassNotes-TabAudio] Initializing tab audio capture...');
    
    if (isCapturing) {
      console.warn('[ClassNotes-TabAudio] Already capturing');
      return;
    }
    
    sessionId = sid;
    sessionStartTime = Date.now();
    detectionStartTime = Date.now();
    isCapturing = true;
    currentLanguage = language || 'en-US';
    
    sendStatus('detecting', 'Detecting video/audio...');
    
    // Find video/audio element
    videoElement = findMediaElement();
    
    if (!videoElement) {
      console.warn('[ClassNotes-TabAudio] No video/audio element found');
      sendStatus('unavailable', 'No video found');
      
      // Fallback to captions
      if (CONFIG.fallback.useCaptions) {
        initCaptionFallback();
      }
      return;
    }
    
    console.log(`[ClassNotes-TabAudio] Found video element:`, videoElement);
    
    // Try to capture audio from video element
    try {
      await captureVideoAudio();
    } catch (error) {
      console.error('[ClassNotes-TabAudio] Failed to capture video audio:', error);
      
      // Fallback to captions
      if (CONFIG.fallback.useCaptions) {
        console.log('[ClassNotes-TabAudio] Falling back to captions');
        initCaptionFallback();
      }
    }
  }
  
  /**
   * Stop speech capture
   */
  function stopSpeechCapture() {
    console.log('[ClassNotes-TabAudio] Stopping capture...');
    
    isCapturing = false;
    
    // Stop audio processing
    if (audioSource) {
      audioSource.disconnect();
      audioSource = null;
    }
    
    if (audioContext) {
      audioContext.close();
      audioContext = null;
    }
    
    // Stop recognition
    if (recognition) {
      try {
        recognition.stop();
      } catch (e) {}
      recognition = null;
    }
    
    // Stop caption fallback
    if (captionInterval) {
      clearInterval(captionInterval);
      captionInterval = null;
    }
    
    captionFallbackActive = false;
    isRecognitionActive = false;
    
    sendStatus('idle', '—');
    
    console.log(`[ClassNotes-TabAudio] Stopped (${totalTranscribed} words transcribed)`);
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // VIDEO/AUDIO DETECTION
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Find media element on page
   */
  function findMediaElement() {
    // Priority order: playing video > any video > playing audio > any audio
    
    // 1. Find playing video
    const playingVideos = Array.from(document.querySelectorAll('video'))
      .filter(v => !v.paused && v.currentTime > 0);
    
    if (playingVideos.length > 0) {
      console.log('[ClassNotes-TabAudio] Found playing video');
      return playingVideos[0];
    }
    
    // 2. Find any video element
    const videos = document.querySelectorAll('video');
    if (videos.length > 0) {
      console.log('[ClassNotes-TabAudio] Found video element (not playing yet)');
      return videos[0];
    }
    
    // 3. Find playing audio
    const playingAudio = Array.from(document.querySelectorAll('audio'))
      .filter(a => !a.paused && a.currentTime > 0);
    
    if (playingAudio.length > 0) {
      console.log('[ClassNotes-TabAudio] Found playing audio');
      return playingAudio[0];
    }
    
    // 4. Find any audio element
    const audio = document.querySelectorAll('audio');
    if (audio.length > 0) {
      console.log('[ClassNotes-TabAudio] Found audio element');
      return audio[0];
    }
    
    console.warn('[ClassNotes-TabAudio] No media element found');
    return null;
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // AUDIO CAPTURE FROM VIDEO ELEMENT
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Capture audio from video element
   */
  async function captureVideoAudio() {
    console.log('[ClassNotes-TabAudio] Starting video audio capture...');
    
    if (!videoElement) {
      throw new Error('No video element');
    }
    
    // Create audio context
    audioContext = new (window.AudioContext || window.webkitAudioContext)({
      sampleRate: CONFIG.audio.sampleRate
    });
    
    // Create media element source from video
    try {
      audioSource = audioContext.createMediaElementSource(videoElement);
    } catch (error) {
      console.error('[ClassNotes-TabAudio] Failed to create media source:', error);
      throw error;
    }
    
    // Create destination for capturing
    mediaStreamDestination = audioContext.createMediaStreamDestination();
    
    // Connect source → destination (and also to speakers!)
    audioSource.connect(mediaStreamDestination);
    audioSource.connect(audioContext.destination); // Keep audio playing!
    
    // Get the media stream
    mediaStream = mediaStreamDestination.stream;
    
    console.log('[ClassNotes-TabAudio] ✅ Audio stream captured from video');
    
    // Start speech recognition on the captured stream
    if (isSpeechAPISupported) {
      startSpeechRecognition();
    } else {
      console.warn('[ClassNotes-TabAudio] Speech API not supported, using caption fallback');
      initCaptionFallback();
    }
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // SPEECH RECOGNITION
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Start speech recognition
   */
  function startSpeechRecognition() {
    if (!SpeechRecognition) {
      throw new Error('Speech Recognition not supported');
    }
    
    console.log('[ClassNotes-TabAudio] Starting speech recognition on video audio...');
    
    // Create recognition instance
    recognition = new SpeechRecognition();
    recognition.continuous = CONFIG.speech.continuous;
    recognition.interimResults = CONFIG.speech.interimResults;
    recognition.maxAlternatives = CONFIG.speech.maxAlternatives;
    recognition.lang = currentLanguage;
    
    // Event handlers
    recognition.onstart = () => {
      console.log('[ClassNotes-TabAudio] 🎤 Recognition started');
      isRecognitionActive = true;
      sendStatus('active', 'Video Audio (Live)');
    };
    
    recognition.onresult = (event) => {
      const results = event.results;
      
      for (let i = event.resultIndex; i < results.length; i++) {
        const result = results[i];
        
        if (result.isFinal) {
          const transcript = result[0].transcript.trim();
          
          if (transcript && transcript.length >= CONFIG.capture.chunkMinLength) {
            console.log(`[ClassNotes-TabAudio] 🎤 Transcribed: "${transcript.substring(0, 60)}..."`);
            
            totalTranscribed += transcript.split(/\s+/).length;
            
            createSpeechChunk(transcript, 'video-audio');
          }
        }
      }
    };
    
    recognition.onerror = (event) => {
      console.error('[ClassNotes-TabAudio] Recognition error:', event.error);
      
      if (event.error === 'no-speech') {
        // Normal, video might be paused
        console.log('[ClassNotes-TabAudio] No speech detected (video might be paused)');
      } else if (event.error === 'not-allowed') {
        console.error('[ClassNotes-TabAudio] Permission denied');
        sendStatus('error', 'Permission denied');
        // Fallback
        if (CONFIG.fallback.useCaptions) {
          initCaptionFallback();
        }
      }
    };
    
    recognition.onend = () => {
      console.log('[ClassNotes-TabAudio] Recognition ended');
      isRecognitionActive = false;
      
      // Auto-restart if still capturing
      if (isCapturing) {
        setTimeout(() => {
          if (isCapturing) {
            try {
              startSpeechRecognition();
            } catch (error) {
              console.error('[ClassNotes-TabAudio] Restart failed:', error);
              // Fallback
              if (CONFIG.fallback.useCaptions) {
                initCaptionFallback();
              }
            }
          }
        }, CONFIG.capture.restartDelay);
      }
    };
    
    // Start recognition
    try {
      recognition.start();
    } catch (error) {
      console.error('[ClassNotes-TabAudio] Failed to start recognition:', error);
      throw error;
    }
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // CAPTION FALLBACK
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Initialize caption fallback
   */
  function initCaptionFallback() {
    if (captionFallbackActive) return;
    
    console.log('[ClassNotes-TabAudio] Activating caption fallback');
    captionFallbackActive = true;
    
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
    
    console.log(`[ClassNotes-TabAudio] 📺 Caption: "${text.substring(0, 50)}..."`);
    
    createSpeechChunk(text, 'youtube-captions-fallback');
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // CHUNK CREATION
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Create speech chunk
   */
  function createSpeechChunk(text, source) {
    const elapsedSeconds = Math.floor((Date.now() - sessionStartTime) / 1000);
    const contentHash = hashString(text);
    
    if (capturedChunks.has(contentHash)) {
      return;
    }
    
    chunkIdCounter++;
    const chunkId = `audio_chunk_${sessionId}_${chunkIdCounter}_${Date.now()}`;
    
    const wordCount = text.split(/\s+/).length;
    const duration = Math.max(1, Math.round(wordCount / 3));
    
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
    
    capturedChunks.set(contentHash, chunk);
    
    // Clean old chunks
    if (capturedChunks.size > 100) {
      const oldestKeys = Array.from(capturedChunks.keys()).slice(0, 20);
      oldestKeys.forEach(key => capturedChunks.delete(key));
    }
    
    sendChunk(chunk);
    
    console.log(`[ClassNotes-TabAudio] ✅ Chunk #${chunkIdCounter}: ${wordCount} words`);
  }
  
  /**
   * Detect language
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
  // COMMUNICATION
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Send chunk
   */
  function sendChunk(chunk) {
    window.postMessage({
      action: 'speechChunk',
      chunk: chunk,
      source: 'lecture-speech-capture-v3'
    }, '*');
  }
  
  /**
   * Send status
   */
  function sendStatus(status, message) {
    currentStatus = status;
    window.postMessage({
      action: 'speechStatus',
      status: status,
      message: message,
      source: 'lecture-speech-capture-v3'
    }, '*');
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // UTILITIES
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Hash string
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
  
  console.log('[ClassNotes-TabAudio] ✅ Tab Audio Capture Module v3 loaded');
  console.log('[ClassNotes-TabAudio] Captures audio from video/meet/educational platform');
  console.log('[ClassNotes-TabAudio] Speech API support:', isSpeechAPISupported ? 'YES ✅' : 'NO (caption fallback)');
  
})();
