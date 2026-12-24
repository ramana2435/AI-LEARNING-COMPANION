/**
 * ClassRoom Helper - Class Notes Context Integration Module v1.0.0
 * 
 * Combines speech, OCR, and selected text into chronological lecture context.
 * Performs deterministic deduplication and normalization.
 * 
 * Phase 5 Implementation - September 2026
 */

(function(window) {
  'use strict';
  
  console.log('[ClassNotes-Context] Context Integration Module loading...');
  
  // ══════════════════════════════════════════════════════════════════════════
  // CONFIGURATION
  // ══════════════════════════════════════════════════════════════════════════
  
  const CONFIG = {
    // Speech deduplication
    speechSimilarityThreshold: 0.90,      // 90% similarity = duplicate
    speechTimeWindow: 5,                   // 5 seconds window for duplicates
    
    // OCR deduplication
    ocrSimilarityThreshold: 0.85,         // 85% similarity = duplicate
    ocrTimeWindow: 15,                     // 15 seconds window for duplicates
    
    // Text normalization
    minTextLength: 3,                      // Minimum text length
    maxConsecutiveSpaces: 2,               // Max spaces before normalizing
    
    // Technical content patterns
    codePatterns: [
      /```[\s\S]*?```/g,                  // Code blocks
      /`[^`]+`/g,                          // Inline code
      /\b[A-Z_]{2,}\b/g,                   // CONSTANTS
      /\b\w+\(\)/g,                        // function()
      /\b[a-z]+\.[a-z]+/gi,                // object.property
      /\b\w+\[\d+\]/g                      // array[0]
    ],
    formulaPatterns: [
      /[A-Za-z]\s*=\s*[^,;\n]+/g,         // x = y + z
      /O\([n\^log\s\d+]+\)/gi,            // O(n log n)
      /\b[A-Z][a-z]*\d+\b/g,              // H2O, CO2
      /[∑∏∫√π±≈≠≤≥]/g                     // Math symbols
    ],
    urlPatterns: [
      /https?:\/\/[^\s]+/gi                // URLs
    ],
    technicalTerms: [
      'API', 'REST', 'JSON', 'XML', 'HTML', 'CSS', 'SQL', 'NoSQL',
      'Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'React', 'Node.js',
      'MongoDB', 'PostgreSQL', 'Redis', 'Docker', 'Kubernetes', 'AWS', 'Azure',
      'AI', 'ML', 'NLP', 'CNN', 'RNN', 'LSTM', 'GAN', 'GPU', 'CPU', 'RAM',
      'HTTP', 'HTTPS', 'TCP', 'UDP', 'IP', 'DNS', 'SSL', 'TLS', 'OAuth',
      'GitHub', 'GitLab', 'npm', 'pip', 'conda', 'webpack', 'babel'
    ]
  };
  
  // ══════════════════════════════════════════════════════════════════════════
  // CORE CONTEXT BUILDER
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Build complete lecture context from raw chunks
   * @param {Object} sessionState - classSessionState from sidebar
   * @returns {Object} Cleaned, structured lecture context
   */
  function buildClassNotesContext(sessionState) {
    console.log('[ClassNotes-Context] Building lecture context...');
    
    if (!sessionState || sessionState.status !== 'active') {
      console.warn('[ClassNotes-Context] No active session');
      return null;
    }
    
    const startTime = Date.now();
    
    // Extract raw chunks
    const rawSpeech = sessionState.speechChunks || [];
    const rawOcr = sessionState.ocrChunks || [];
    const rawSelected = sessionState.selectedTextChunks || [];
    
    console.log(`[ClassNotes-Context] Raw input: ${rawSpeech.length} speech, ${rawOcr.length} OCR, ${rawSelected.length} selected`);
    
    // Deduplicate and clean
    const cleanedSpeech = deduplicateSpeechChunks(rawSpeech);
    const cleanedOcr = deduplicateOcrChunks(rawOcr);
    const cleanedSelected = cleanSelectedTextChunks(rawSelected);
    
    console.log(`[ClassNotes-Context] Cleaned: ${cleanedSpeech.length} speech, ${cleanedOcr.length} OCR, ${cleanedSelected.length} selected`);
    
    // Build chronological timeline
    const timeline = buildTimeline(cleanedSpeech, cleanedOcr, cleanedSelected);
    
    console.log(`[ClassNotes-Context] Timeline: ${timeline.length} items`);
    
    // Get video metadata
    const videoElement = document.querySelector('video.html5-main-video, video');
    const sourceUrl = videoElement ? window.location.href : '';
    const videoTitle = document.title || 'Untitled';
    
    // Build context object
    const context = {
      sessionId: sessionState.localSessionId,
      sourceUrl: sourceUrl,
      videoTitle: videoTitle,
      selectedLanguage: sessionState.selectedLanguage,
      languageName: sessionState.languageName,
      startedAt: sessionState.startedAt,
      endedAt: Date.now(),
      duration: sessionState.duration || 0,
      
      // Cleaned arrays
      speech: cleanedSpeech,
      visual: cleanedOcr,
      selectedText: cleanedSelected,
      
      // Chronological timeline
      timeline: timeline,
      
      // Statistics
      statistics: {
        rawSpeechChunks: rawSpeech.length,
        cleanedSpeechChunks: cleanedSpeech.length,
        speechDuplicatesRemoved: rawSpeech.length - cleanedSpeech.length,
        
        rawOcrChunks: rawOcr.length,
        cleanedOcrChunks: cleanedOcr.length,
        ocrDuplicatesRemoved: rawOcr.length - cleanedOcr.length,
        
        selectedTextCount: cleanedSelected.length,
        
        timelineItems: timeline.length,
        estimatedCharacters: estimateCharacterCount(timeline),
        
        processingTimeMs: Date.now() - startTime
      },
      
      generatedAt: Date.now()
    };
    
    console.log(`[ClassNotes-Context] ✅ Context built in ${context.statistics.processingTimeMs}ms`);
    console.log(`[ClassNotes-Context] Estimated ${context.statistics.estimatedCharacters} characters`);
    
    return context;
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // SPEECH DEDUPLICATION
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Deduplicate speech chunks
   * Handles repeated captions from YouTube polling
   */
  function deduplicateSpeechChunks(chunks) {
    if (!chunks || chunks.length === 0) return [];
    
    console.log(`[ClassNotes-Context] Deduplicating ${chunks.length} speech chunks...`);
    
    // Sort by timestamp
    const sorted = [...chunks].sort((a, b) => a.timestamp - b.timestamp);
    
    const cleaned = [];
    let lastChunk = null;
    let consecutiveDuplicates = 0;
    
    for (const chunk of sorted) {
      // Normalize text for comparison
      const normalizedText = normalizeText(chunk.text);
      
      // Skip empty/too short
      if (normalizedText.length < CONFIG.minTextLength) {
        console.log(`[ClassNotes-Context] Skipping short speech: "${chunk.text}"`);
        continue;
      }
      
      // Check if duplicate of last chunk
      if (lastChunk) {
        const timeDiff = chunk.timestamp - lastChunk.timestamp;
        const similarity = calculateTextSimilarity(normalizedText, normalizeText(lastChunk.text));
        
        if (timeDiff <= CONFIG.speechTimeWindow && similarity >= CONFIG.speechSimilarityThreshold) {
          consecutiveDuplicates++;
          console.log(`[ClassNotes-Context] Speech duplicate detected (similarity: ${(similarity * 100).toFixed(1)}%), merging...`);
          
          // Merge into last chunk by extending duration
          lastChunk.duration = (lastChunk.duration || 0) + (chunk.duration || 0);
          lastChunk.endTimestamp = chunk.timestamp;
          continue;
        }
      }
      
      // Create cleaned chunk
      const cleanedChunk = {
        id: chunk.id,
        type: 'speech',
        timestamp: chunk.timestamp,
        endTimestamp: chunk.endTimestamp || chunk.timestamp,
        source: chunk.source,
        text: normalizedText,
        duration: chunk.duration || 0,
        language: chunk.language,
        createdAt: chunk.createdAt
      };
      
      cleaned.push(cleanedChunk);
      lastChunk = cleanedChunk;
    }
    
    console.log(`[ClassNotes-Context] Speech deduplicated: ${chunks.length} → ${cleaned.length} (removed ${consecutiveDuplicates} duplicates)`);
    
    return cleaned;
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // OCR DEDUPLICATION
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Deduplicate OCR chunks
   * Handles repeated slides from frame capture
   */
  function deduplicateOcrChunks(chunks) {
    if (!chunks || chunks.length === 0) return [];
    
    console.log(`[ClassNotes-Context] Deduplicating ${chunks.length} OCR chunks...`);
    
    // Sort by timestamp
    const sorted = [...chunks].sort((a, b) => a.timestamp - b.timestamp);
    
    const cleaned = [];
    const seenTexts = new Map(); // normalized text → chunk
    
    for (const chunk of sorted) {
      // Normalize text for comparison
      const normalizedText = normalizeText(chunk.text);
      
      // Skip empty/too short
      if (normalizedText.length < CONFIG.minTextLength) {
        console.log(`[ClassNotes-Context] Skipping short OCR: "${chunk.text}"`);
        continue;
      }
      
      // Check for duplicates
      let isDuplicate = false;
      
      for (const [seenText, seenChunk] of seenTexts.entries()) {
        const timeDiff = Math.abs(chunk.timestamp - seenChunk.timestamp);
        const similarity = calculateTextSimilarity(normalizedText, seenText);
        
        if (timeDiff <= CONFIG.ocrTimeWindow && similarity >= CONFIG.ocrSimilarityThreshold) {
          isDuplicate = true;
          console.log(`[ClassNotes-Context] OCR duplicate detected (similarity: ${(similarity * 100).toFixed(1)}%), skipping...`);
          break;
        }
      }
      
      if (isDuplicate) continue;
      
      // Create cleaned chunk
      const cleanedChunk = {
        id: chunk.id,
        type: 'visual',
        timestamp: chunk.timestamp,
        source: chunk.source,
        text: normalizedText,
        confidence: chunk.confidence || 0.0,
        frameId: chunk.frameId,
        createdAt: chunk.createdAt
      };
      
      cleaned.push(cleanedChunk);
      seenTexts.set(normalizedText, cleanedChunk);
      
      // Keep only recent texts in memory (sliding window)
      if (seenTexts.size > 20) {
        const oldestKey = Array.from(seenTexts.keys())[0];
        seenTexts.delete(oldestKey);
      }
    }
    
    console.log(`[ClassNotes-Context] OCR deduplicated: ${chunks.length} → ${cleaned.length}`);
    
    return cleaned;
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // SELECTED TEXT PROCESSING
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Clean selected text chunks
   */
  function cleanSelectedTextChunks(chunks) {
    if (!chunks || chunks.length === 0) return [];
    
    console.log(`[ClassNotes-Context] Cleaning ${chunks.length} selected text chunks...`);
    
    const cleaned = chunks.map(chunk => ({
      id: chunk.id,
      type: 'selected-text',
      timestamp: chunk.timestamp || Date.now(),
      text: normalizeText(chunk.text),
      source: chunk.source || 'user-selection',
      createdAt: chunk.createdAt || Date.now()
    })).filter(chunk => chunk.text.length >= CONFIG.minTextLength);
    
    console.log(`[ClassNotes-Context] Selected text cleaned: ${chunks.length} → ${cleaned.length}`);
    
    return cleaned;
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // TIMELINE BUILDER
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Build chronological timeline from all chunks
   */
  function buildTimeline(speech, ocr, selected) {
    console.log(`[ClassNotes-Context] Building timeline from ${speech.length} speech + ${ocr.length} OCR + ${selected.length} selected...`);
    
    // Combine all items
    const allItems = [
      ...speech,
      ...ocr,
      ...selected
    ];
    
    // Sort chronologically
    const sorted = allItems.sort((a, b) => a.timestamp - b.timestamp);
    
    console.log(`[ClassNotes-Context] Timeline built: ${sorted.length} items`);
    
    return sorted;
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // TEXT NORMALIZATION
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Normalize text deterministically
   * Preserves technical content, numbers, formulas, code
   */
  function normalizeText(text) {
    if (!text) return '';
    
    let normalized = text;
    
    // Preserve code blocks (mark them for restoration)
    const codeBlocks = [];
    const codeMarker = '__CODE_BLOCK_';
    let codeIndex = 0;
    
    // Extract and mark code blocks
    for (const pattern of CONFIG.codePatterns) {
      normalized = normalized.replace(pattern, (match) => {
        const marker = `${codeMarker}${codeIndex}__`;
        codeBlocks.push({ marker, content: match });
        codeIndex++;
        return marker;
      });
    }
    
    // Preserve formulas (mark them for restoration)
    const formulas = [];
    const formulaMarker = '__FORMULA_';
    let formulaIndex = 0;
    
    for (const pattern of CONFIG.formulaPatterns) {
      normalized = normalized.replace(pattern, (match) => {
        const marker = `${formulaMarker}${formulaIndex}__`;
        formulas.push({ marker, content: match });
        formulaIndex++;
        return marker;
      });
    }
    
    // Preserve URLs
    const urls = [];
    const urlMarker = '__URL_';
    let urlIndex = 0;
    
    for (const pattern of CONFIG.urlPatterns) {
      normalized = normalized.replace(pattern, (match) => {
        const marker = `${urlMarker}${urlIndex}__`;
        urls.push({ marker, content: match });
        urlIndex++;
        return marker;
      });
    }
    
    // Normalize whitespace
    normalized = normalized
      .replace(/\r\n/g, '\n')                    // Normalize line endings
      .replace(/\t/g, ' ')                       // Tabs to spaces
      .replace(/[ ]{3,}/g, '  ')                // Excessive spaces
      .replace(/\n{3,}/g, '\n\n')               // Excessive newlines
      .trim();                                   // Trim edges
    
    // Restore preserved content
    [...codeBlocks, ...formulas, ...urls].forEach(({ marker, content }) => {
      normalized = normalized.replace(marker, content);
    });
    
    return normalized;
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // SIMILARITY CALCULATION
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Calculate text similarity using simple character-based comparison
   */
  function calculateTextSimilarity(text1, text2) {
    if (text1 === text2) return 1.0;
    if (!text1 || !text2) return 0.0;
    
    // Normalize for comparison
    const t1 = text1.toLowerCase().replace(/\s+/g, ' ').trim();
    const t2 = text2.toLowerCase().replace(/\s+/g, ' ').trim();
    
    if (t1 === t2) return 1.0;
    
    // Calculate using Longest Common Subsequence (simple approach)
    const longer = t1.length > t2.length ? t1 : t2;
    const shorter = t1.length > t2.length ? t2 : t1;
    
    if (longer.length === 0) return 1.0;
    
    // Count matching characters
    let matches = 0;
    const chunkSize = 3;
    
    for (let i = 0; i < shorter.length - chunkSize; i += chunkSize) {
      const chunk = shorter.substring(i, i + chunkSize);
      if (longer.includes(chunk)) {
        matches += chunkSize;
      }
    }
    
    const similarity = matches / longer.length;
    return Math.min(1.0, similarity);
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // UTILITIES
  // ══════════════════════════════════════════════════════════════════════════
  
  /**
   * Estimate total character count in timeline
   */
  function estimateCharacterCount(timeline) {
    return timeline.reduce((sum, item) => sum + (item.text || '').length, 0);
  }
  
  /**
   * Get context statistics without building full context
   */
  function getClassNotesContextStats(sessionState) {
    if (!sessionState || sessionState.status !== 'active') {
      return {
        speech: 0,
        visual: 0,
        selectedText: 0,
        total: 0,
        estimatedCharacters: 0,
        hasContext: false
      };
    }
    
    const speechCount = (sessionState.speechChunks || []).length;
    const ocrCount = (sessionState.ocrChunks || []).length;
    const selectedCount = (sessionState.selectedTextChunks || []).length;
    const total = speechCount + ocrCount + selectedCount;
    
    const estimatedChars = estimateCharacterCount([
      ...(sessionState.speechChunks || []),
      ...(sessionState.ocrChunks || []),
      ...(sessionState.selectedTextChunks || [])
    ]);
    
    return {
      speech: speechCount,
      visual: ocrCount,
      selectedText: selectedCount,
      total: total,
      estimatedCharacters: estimatedChars,
      hasContext: total > 0
    };
  }
  
  /**
   * Validate context has meaningful content
   */
  function validateContext(context) {
    if (!context) return false;
    
    const hasContent = 
      (context.speech && context.speech.length > 0) ||
      (context.visual && context.visual.length > 0) ||
      (context.selectedText && context.selectedText.length > 0);
    
    return hasContent && context.statistics.estimatedCharacters > 0;
  }
  
  // ══════════════════════════════════════════════════════════════════════════
  // EXPORTS
  // ══════════════════════════════════════════════════════════════════════════
  
  window.ClassNotesContext = {
    buildClassNotesContext: buildClassNotesContext,
    getClassNotesContextStats: getClassNotesContextStats,
    validateContext: validateContext,
    
    // For testing/debugging
    _internal: {
      deduplicateSpeechChunks: deduplicateSpeechChunks,
      deduplicateOcrChunks: deduplicateOcrChunks,
      normalizeText: normalizeText,
      calculateTextSimilarity: calculateTextSimilarity
    }
  };
  
  console.log('[ClassNotes-Context] ✅ Context Integration Module loaded successfully');
  
})(window);
