/**
 * ClassRoom Helper - Lecture Visual Capture Module v1.0.0
 * 
 * Captures meaningful visual frames from educational videos during Class Notes sessions.
 * Extracts text via OCR and stores in ocrChunks[].
 * 
 * Phase 4 Implementation - September 2026
 */

(function() {
  'use strict';
  
  console.log('[ClassNotes-Visual] Visual Capture Module loading...');
  
  // ══════════════════════════════════════════════════════════════════════════
  // CONFIGURATION
  // ══════════════════════════════════════════════════════════════════════════
  
  const CONFIG = {
    captureInterval: 8000,       // Capture frame every 8 seconds
    minChangeThreshold: 0.15,    // 15% change to consider new frame
    maxFrameWidth: 1280,         // Max width for captured frames
    maxFrameHeight: 720,         // Max height for captured frames
    jpegQuality: 0.85,           // JPEG quality (0-1)
    minOcrTextLength: 10,        // Minimum text length to store OCR result
    duplicateThreshold: 0.85     // Similarity threshold for duplicate detection
  };
  
  // ══════════════════════════════════════════════════════════════════════════
  // STATE
  // ══════════════════════════════════════════════════════════════════════════
  
  let isCapturing = false;
  let sessionId = null;
  let sessionStartTime = null;
  let captureInterval = null;
  let frameIdCounter = 0;
  let lastFrameData = null;
  let lastOcrText = '';
  let capturedFrames = new Map(); // frameId -> frameData
  let visualStatus = 'idle';
  let ocrStatus = 'idle';
  
  // Status states
  const VisualStatus = {
    IDLE: 'idle',
    INITIALIZING: 'initializing',
    CAPTURING: 'capturing',
    READY: 'ready',
    ERROR: 'error'
  };
  
  const OcrStatus = {
    IDLE: 'idle',
    READY: 'ready',
    PROCESSING: 'processing',
    CAPTURED: 'captured',
    ERROR: 'error'
  };
  
  // ══════════════════════════════════════════════════════════════════════════
  // INITIALIZATION
  // ══════════════════════════════════════════════════════════════════════════
  
  // Listen for commands from content script
  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    
    const { action, sessionId: sid } = event.data;
    
    if (action === 'initVisualCapture') {
      initVisualCapture(sid);
    } else if (action === 'stopVisualCapture') {
      stopVisualCapture();
    }
  });
  
  /**
   * Initialize visual capture
   */
  function initVisualCapture(sid) {
    console.log('[ClassNotes-Visual] Initializing visual capture...');
    
    if (isCapturing) {
      console.warn('[ClassNotes-Visual] Visual capture already active');
      return;
    }
    
    sessionId = sid;
    sessionStartTime = Date.now();
    isCapturing = true;
    
    // Update status
    visualStatus = VisualStatus.INITIALIZING;
    ocrStatus = OcrStatus.READY;
    sendVisualStatus(visualStatus);
    sendOcrStatus(ocrStatus);
    
    // Find video element
    const video = findVideoElement();
    if (!video) {
      console.error('[ClassNotes-Visual] No video element found');
      visualStatus = VisualStatus.ERROR;
      sendVisualStatus(visualStatus, 'No video found');
      return;
    }
    
    console.log('[ClassNotes-Visual] Video element found:', video.src || 'embedded');
    visualStatus = VisualStatus.READY;
    sendVisualStatus(visualStatus);
    
    // Start periodic capture
    captureInterval = setInterval(() => {
      if (isCapturing) {
        captureVideoFrame();
      }
    }, CONFIG.captureInterval);
    
    // Capture first frame immediately
    setTimeout(() => captureVideoFrame(), 1000);
    
    console.log('[ClassNotes-Visual] Visual capture initialized');
  }
  
  /**
   * Stop visual capture
   */
  function stopVisualCapture() {
    console.log('[ClassNotes-Visual] Stopping visual capture...');
    
    isCapturing = false;
    
    if (captureInterval) {
      clearInterval(captureInterval);
      captureInterval = null;
    }
    
    // Reset state
    visualStatus = VisualStatus.IDLE;
    ocrStatus = OcrStatus.IDLE;
    sendVisualStatus(visualStatus);
    sendOcrStatus(ocrStatus);
    
    console.log(`[ClassNotes-Visual] Visual capture stopped (captured ${capturedFrames.size} frames)`);
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // VIDEO ELEMENT DETECTION
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Find the main video element on the page
   */
  function findVideoElement() {
    // Try to find YouTube video
    const youtubeVideo = document.querySelector('video.html5-main-video');
    if (youtubeVideo) {
      console.log('[ClassNotes-Visual] Found YouTube video element');
      return youtubeVideo;
    }
    
    // Fallback to any video element
    const videos = document.querySelectorAll('video');
    if (videos.length > 0) {
      console.log('[ClassNotes-Visual] Found generic video element');
      return videos[0];
    }
    
    return null;
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // FRAME CAPTURE
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Capture current video frame
   */
  function captureVideoFrame() {
    const video = findVideoElement();
    if (!video) {
      console.warn('[ClassNotes-Visual] Video element not found for capture');
      return;
    }
    
    // Skip if video is paused or not ready
    if (video.paused || video.readyState < 2) {
      console.log('[ClassNotes-Visual] Video paused or not ready, skipping capture');
      return;
    }
    
    // Get video timestamp
    const timestamp = Math.floor(video.currentTime);
    
    console.log(`[ClassNotes-Visual] Attempting frame capture at ${timestamp}s...`);
    
    visualStatus = VisualStatus.CAPTURING;
    sendVisualStatus(visualStatus);
    
    try {
      // Create canvas with video dimensions
      const canvas = document.createElement('canvas');
      const scale = Math.min(
        CONFIG.maxFrameWidth / video.videoWidth,
        CONFIG.maxFrameHeight / video.videoHeight,
        1
      );
      
      canvas.width = video.videoWidth * scale;
      canvas.height = video.videoHeight * scale;
      
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Get frame data as data URL
      const frameDataUrl = canvas.toDataURL('image/jpeg', CONFIG.jpegQuality);
      
      // Check if frame has meaningful change
      if (lastFrameData && !hasSignificantChange(frameDataUrl, lastFrameData)) {
        console.log('[ClassNotes-Visual] Frame similar to previous, skipping');
        visualStatus = VisualStatus.READY;
        sendVisualStatus(visualStatus);
        return;
      }
      
      lastFrameData = frameDataUrl;
      frameIdCounter++;
      const frameId = `frame_${sessionId}_${frameIdCounter}_${Date.now()}`;
      
      // Store frame data
      capturedFrames.set(frameId, {
        id: frameId,
        timestamp: timestamp,
        dataUrl: frameDataUrl,
        capturedAt: Date.now()
      });
      
      // Clean up old frames (keep last 20)
      if (capturedFrames.size > 20) {
        const oldestKeys = Array.from(capturedFrames.keys()).slice(0, 10);
        oldestKeys.forEach(key => capturedFrames.delete(key));
      }
      
      console.log(`[ClassNotes-Visual] ✅ Frame #${frameIdCounter} captured at ${timestamp}s`);
      
      // Update status
      visualStatus = VisualStatus.READY;
      sendVisualStatus(visualStatus);
      
      // Send visual capture notification
      sendVisualCaptured(frameIdCounter);
      
      // Process OCR on this frame
      processOCR(frameId, frameDataUrl, timestamp);
      
    } catch (error) {
      console.error('[ClassNotes-Visual] Frame capture error:', error);
      visualStatus = VisualStatus.ERROR;
      sendVisualStatus(visualStatus, error.message);
    }
  }
  
  /**
   * Check if frame has significant change from previous
   */
  function hasSignificantChange(newDataUrl, oldDataUrl) {
    // Simple hash-based comparison
    const newHash = simpleHash(newDataUrl.substring(0, 1000));
    const oldHash = simpleHash(oldDataUrl.substring(0, 1000));
    
    // If hashes are very similar, skip
    return Math.abs(newHash - oldHash) > (newHash * CONFIG.minChangeThreshold);
  }
  
  /**
   * Simple hash function for frame comparison
   */
  function simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // OCR PROCESSING
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Process OCR on captured frame
   */
  function processOCR(frameId, frameDataUrl, timestamp) {
    console.log(`[ClassNotes-OCR] FRAME_RECEIVED - Frame ID: ${frameId}, Timestamp: ${timestamp}s`);
    console.log(`[ClassNotes-OCR] FRAME_READY - Size: ${(frameDataUrl.length / 1024).toFixed(2)} KB`);
    console.log(`[ClassNotes-OCR] OCR_REQUEST_STARTED - Sending to content script...`);
    
    ocrStatus = OcrStatus.PROCESSING;
    sendOcrStatus(ocrStatus);
    
    // Request OCR via content script
    window.postMessage({
      action: 'requestOCR',
      frameId: frameId,
      dataUrl: frameDataUrl,
      timestamp: timestamp,
      source: 'lecture-visual-capture'
    }, '*');
    
    console.log(`[ClassNotes-OCR] OCR_MESSAGE_SENT - Waiting for response...`);
  }
  
  /**
   * Handle OCR result from content script
   */
  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    
    const { action, frameId, text, confidence, timestamp } = event.data;
    
    if (action === 'ocrResult' && event.data.source === 'content-script') {
      handleOcrResult(frameId, text, confidence, timestamp);
    }
  });
  
  /**
   * Handle OCR result
   */
  function handleOcrResult(frameId, text, confidence, timestamp) {
    console.log(`[ClassNotes-OCR] OCR_RESULT_RECEIVED - Frame ID: ${frameId}`);
    console.log(`[ClassNotes-OCR] Raw text length: ${text ? text.length : 0}, Confidence: ${confidence}`);
    
    if (!text || text.trim().length < CONFIG.minOcrTextLength) {
      console.log(`[ClassNotes-OCR] OCR_TEXT_EMPTY - Text too short (min: ${CONFIG.minOcrTextLength} chars)`);
      ocrStatus = OcrStatus.READY;
      sendOcrStatus(ocrStatus);
      return;
    }
    
    console.log(`[ClassNotes-OCR] OCR_TEXT_EXTRACTED - "${truncate(text, 80)}"`);
    
    // Normalize text for comparison
    const normalizedText = normalizeText(text);
    
    // Check for duplicate
    if (isSimilarToLast(normalizedText, lastOcrText)) {
      console.log('[ClassNotes-OCR] Duplicate detected - similarity > 85%, skipping');
      ocrStatus = OcrStatus.READY;
      sendOcrStatus(ocrStatus);
      return;
    }
    
    lastOcrText = normalizedText;
    
    // Create OCR chunk
    const ocrChunk = {
      id: `ocr_${sessionId}_${frameIdCounter}_${Date.now()}`,
      text: text,
      timestamp: timestamp,
      source: 'video-frame-ocr',
      confidence: confidence || 0.0,
      frameId: frameId,
      createdAt: Date.now()
    };
    
    console.log(`[ClassNotes-OCR] OCR_CHUNK_CREATED - ID: ${ocrChunk.id}`);
    console.log(`[ClassNotes-OCR] OCR_CHUNK_STORED - Sending to extension...`);
    
    // Send OCR chunk to extension
    sendOcrChunk(ocrChunk);
    console.log(`[ClassNotes-OCR] OCR_MESSAGE_SENT - ocrChunk action posted`);
    
    ocrStatus = OcrStatus.CAPTURED;
    sendOcrStatus(ocrStatus);
    
    // Reset to ready after brief delay
    setTimeout(() => {
      ocrStatus = OcrStatus.READY;
      sendOcrStatus(ocrStatus);
    }, 1000);
  }
  
  /**
   * Normalize text for comparison
   */
  function normalizeText(text) {
    return text
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .replace(/[^\w\s]/g, '')
      .trim();
  }
  
  /**
   * Check if text is similar to last OCR result
   */
  function isSimilarToLast(newText, lastText) {
    if (!lastText) return false;
    
    // Calculate simple similarity
    const shorter = newText.length < lastText.length ? newText : lastText;
    const longer = newText.length >= lastText.length ? newText : lastText;
    
    let matchCount = 0;
    const chunkSize = 10;
    
    for (let i = 0; i < shorter.length - chunkSize; i += chunkSize) {
      const chunk = shorter.substring(i, i + chunkSize);
      if (longer.includes(chunk)) {
        matchCount++;
      }
    }
    
    const similarity = matchCount / (shorter.length / chunkSize);
    return similarity > CONFIG.duplicateThreshold;
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // COMMUNICATION
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Send visual status update
   */
  function sendVisualStatus(status, message) {
    window.postMessage({
      action: 'visualStatus',
      status: status,
      message: message || '',
      source: 'lecture-visual-capture'
    }, '*');
  }
  
  /**
   * Send OCR status update
   */
  function sendOcrStatus(status, message) {
    window.postMessage({
      action: 'ocrStatus',
      status: status,
      message: message || '',
      source: 'lecture-visual-capture'
    }, '*');
  }
  
  /**
   * Send visual captured notification
   */
  function sendVisualCaptured(count) {
    window.postMessage({
      action: 'visualCaptured',
      count: count,
      source: 'lecture-visual-capture'
    }, '*');
  }
  
  /**
   * Send OCR chunk to extension
   */
  function sendOcrChunk(chunk) {
    window.postMessage({
      action: 'ocrChunk',
      chunk: chunk,
      source: 'lecture-visual-capture'
    }, '*');
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // UTILITIES
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Truncate string
   */
  function truncate(str, maxLength) {
    if (str.length <= maxLength) return str;
    return str.substring(0, maxLength) + '...';
  }
  
  console.log('[ClassNotes-Visual] Visual Capture Module loaded successfully');
  
})();
