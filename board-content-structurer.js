/**
 * ═══════════════════════════════════════════════════════════════════════════
 * BOARD CONTENT STRUCTURER MODULE
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * This module takes raw OCR board content and structures it using AI
 * to make it more understandable and meaningful.
 * 
 * Features:
 * - AI-powered content structuring using Groq API
 * - Maintains code formatting
 * - Organizes topics hierarchically
 * - Adds context and explanations
 * - Preserves all original information
 */

(function() {
  'use strict';

  console.log('[BoardStructurer] Board Content Structurer Module loading...');

  // ══════════════════════════════════════════════════════════════════════════
  // CONFIGURATION
  // ══════════════════════════════════════════════════════════════════════════

  const CONFIG = {
    groqApiUrl: 'https://api.groq.com/openai/v1/chat/completions',
    model: 'llama-3.3-70b-versatile', // Fast and good for text processing
    temperature: 0.3, // Lower temperature for consistent formatting
    maxTokens: 1500, // Reduced for faster processing
    timeout: 8000, // 8 second timeout
    retryAttempts: 1, // Reduced retries
    retryDelay: 500 // Faster retry
  };

  // ══════════════════════════════════════════════════════════════════════════
  // STATE
  // ══════════════════════════════════════════════════════════════════════════

  let processingQueue = [];
  let isProcessing = false;

  // ══════════════════════════════════════════════════════════════════════════
  // MESSAGE LISTENER
  // ══════════════════════════════════════════════════════════════════════════

  window.addEventListener('message', async (event) => {
    if (event.source !== window) return;

    const { action, data } = event.data;

    if (action === 'structureBoardContent') {
      console.log('[BoardStructurer] 📥 Received board content to structure');
      await structureContent(data);
    }
  });

  // ══════════════════════════════════════════════════════════════════════════
  // CORE FUNCTIONS
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Structure raw board content using AI
   */
  async function structureContent(data) {
    const { rawContent, contentId, timestamp } = data;

    console.log(`[BoardStructurer] 🤖 Structuring content (${rawContent.length} chars)`);

    try {
      // Get API key from chrome storage
      const apiKey = await getGroqApiKey();
      
      if (!apiKey) {
        console.error('[BoardStructurer] ❌ No Groq API key found');
        sendStructuredContent({
          contentId,
          structuredContent: rawContent, // Fallback to raw content
          success: false,
          error: 'No API key configured'
        });
        return;
      }

      // Structure the content using AI
      const structured = await callGroqAPI(apiKey, rawContent);

      console.log('[BoardStructurer] ✅ Content structured successfully');

      // Send structured content back
      sendStructuredContent({
        contentId,
        originalContent: rawContent,
        structuredContent: structured,
        timestamp,
        success: true
      });

    } catch (error) {
      console.error('[BoardStructurer] ❌ Error structuring content:', error);
      
      // Fallback to raw content if structuring fails
      sendStructuredContent({
        contentId,
        structuredContent: rawContent,
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Call Groq API to structure the content
   */
  async function callGroqAPI(apiKey, rawContent) {
    const prompt = `You are an AI assistant that structures lecture board content to make it clear and understandable.

Input: Raw OCR text from a programming lecture board/screen
Output: Well-structured, formatted content that is easy to understand

Guidelines:
1. Identify the main topic/concept being taught
2. Organize code snippets with proper formatting
3. Add clear headings and sections
4. Preserve ALL original information
5. Add brief explanatory context where helpful
6. Use markdown formatting (headers, code blocks, lists)
7. Keep it concise but complete
8. IMPORTANT: Be fast - complete within 5 seconds

Raw board content:
${rawContent}

Please structure this content to make it clear, organized, and easy to understand:`;

    const requestBody = {
      model: CONFIG.model,
      messages: [
        {
          role: 'system',
          content: 'You are an expert at structuring educational content. You organize raw lecture board text into clear, well-formatted markdown that is easy to understand. Be fast and concise.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: CONFIG.temperature,
      max_tokens: CONFIG.maxTokens
    };

    console.log('[BoardStructurer] 📤 Calling Groq API...');

    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), CONFIG.timeout);

    try {
      const response = await fetch(CONFIG.groqApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Groq API error (${response.status}): ${errorText}`);
      }

      const result = await response.json();
      
      if (!result.choices || !result.choices[0] || !result.choices[0].message) {
        throw new Error('Invalid response format from Groq API');
      }

      const structuredContent = result.choices[0].message.content.trim();
      
      console.log('[BoardStructurer] ✅ Groq API response received');
      
      return structuredContent;

    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        throw new Error('Request timeout - taking too long');
      }
      
      throw error;
    }
  }

  /**
   * Get Groq API key from chrome storage
   */
  async function getGroqApiKey() {
    return new Promise((resolve) => {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.local.get(['groqApiKey'], (result) => {
          resolve(result.groqApiKey || null);
        });
      } else {
        resolve(null);
      }
    });
  }

  /**
   * Send structured content back to the sidebar
   */
  function sendStructuredContent(data) {
    window.postMessage({
      action: 'structuredBoardContent',
      data: data,
      source: 'board-content-structurer'
    }, '*');

    console.log('[BoardStructurer] 📤 Structured content sent to sidebar');
  }

  // ══════════════════════════════════════════════════════════════════════════
  // INITIALIZATION
  // ══════════════════════════════════════════════════════════════════════════

  console.log('[BoardStructurer] ✅ Board Content Structurer Module loaded successfully');

})();
