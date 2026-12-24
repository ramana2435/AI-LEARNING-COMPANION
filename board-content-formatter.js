/**
 * ═══════════════════════════════════════════════════════════════════════════
 * BOARD CONTENT AI ENHANCER
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Uses Groq AI to understand board content and generate educational summaries
 * with explanations mixed with the original content.
 */

(function() {
  'use strict';

  console.log('[BoardEnhancer] AI Board Content Enhancer loading...');

  const CONFIG = {
    groqApiUrl: 'https://api.groq.com/openai/v1/chat/completions',
    model: 'llama-3.3-70b-versatile',
    temperature: 0.4,
    maxTokens: 1500
  };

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
   * Enhance board content with AI understanding and explanation
   */
  async function enhanceBoardContent(rawContent) {
    console.log('[BoardEnhancer] 🤖 Enhancing board content with AI...');
    
    try {
      const apiKey = await getGroqApiKey();
      
      if (!apiKey) {
        console.warn('[BoardEnhancer] No API key, returning formatted content');
        return formatBasic(rawContent);
      }

      // Call Groq AI to understand and enhance
      const enhanced = await callGroqAI(apiKey, rawContent);
      
      console.log('[BoardEnhancer] ✅ Content enhanced successfully');
      return enhanced;
      
    } catch (error) {
      console.error('[BoardEnhancer] ❌ Enhancement failed:', error);
      return formatBasic(rawContent);
    }
  }

  /**
   * Call Groq AI to understand and generate enhanced content
   */
  async function callGroqAI(apiKey, rawContent) {
    const prompt = `You are an expert educational content creator. Analyze this lecture board content and create an enhanced, structured summary that:

1. **Understands the Topic**: Identify what programming concept is being taught
2. **Generate Explanation**: Write a clear explanation of the concept
3. **Mix with Board Content**: Integrate the actual board code/text
4. **Structure for Students**: Organize for easy understanding

Board Content (raw OCR):
${rawContent}

Create output with this structure:

# [Topic Title]

## 📖 What This Is About
[Write 2-3 sentences explaining what concept is being taught]

## 🎯 Key Concept
[Explain the main idea in simple terms]

## 💻 From the Board
[Include the actual code/content from board, properly formatted]

## 📝 Understanding
[Explain what the code/content means]
- Point 1
- Point 2
- Point 3

## ✨ In Simple Terms
[One paragraph summary a student can understand]

Keep it concise but educational. Mix your explanation with the actual board content.`;

    const requestBody = {
      model: CONFIG.model,
      messages: [
        {
          role: 'system',
          content: 'You are an expert teacher who creates clear, structured educational content. You understand programming concepts and explain them in student-friendly ways.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: CONFIG.temperature,
      max_tokens: CONFIG.maxTokens
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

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
        throw new Error(`API error: ${response.status}`);
      }

      const result = await response.json();
      
      if (!result.choices || !result.choices[0] || !result.choices[0].message) {
        throw new Error('Invalid response format');
      }

      return result.choices[0].message.content.trim();

    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  /**
   * Basic formatting fallback (if AI fails)
   */
  function formatBasic(rawContent) {
    const lines = rawContent.split('\n').filter(line => line.trim());
    
    let output = '# 📚 Lecture Board Content\n\n';
    output += '## Content\n\n';
    
    lines.forEach(line => {
      if (line.trim().length > 0) {
        output += `- ${line.trim()}\n`;
      }
    });
    
    return output;
  }

  /**
   * Expose function globally
   */
  window.enhanceBoardContent = enhanceBoardContent;

  console.log('[BoardEnhancer] ✅ AI Board Content Enhancer loaded successfully');

})();
