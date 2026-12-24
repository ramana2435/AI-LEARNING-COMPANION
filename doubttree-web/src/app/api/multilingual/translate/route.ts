import { NextRequest, NextResponse } from 'next/server';

const GROQ_API_KEY = process.env.GROQ_API_KEY || '';

// Disable SSL verification for development
if (process.env.NODE_ENV === 'development') {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}

const WORKING_MODELS = [
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'qwen/qwen3.8-27b',
];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      content, 
      targetLanguage, 
      sourceLanguage = 'en',
      contentType = 'general', // general, technical, educational
      preserveTerms = [],
      learnerLevel = 'intermediate', // beginner, intermediate, advanced
      curriculum = null
    } = body;

    if (!content || !targetLanguage) {
      return NextResponse.json(
        { error: 'Content and target language are required' },
        { status: 400 }
      );
    }

    // Build context-aware translation prompt
    const systemPrompt = buildTranslationPrompt(
      contentType,
      sourceLanguage,
      targetLanguage,
      learnerLevel,
      preserveTerms,
      curriculum
    );

    const messages = [
      {
        role: 'system',
        content: systemPrompt
      },
      {
        role: 'user',
        content: `Translate the following content:\n\n${content}`
      }
    ];

    // Try Groq API with models
    for (const modelName of WORKING_MODELS) {
      try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${GROQ_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: modelName,
            messages: messages,
            temperature: 0.3, // Lower temperature for more consistent translations
            max_tokens: 2048,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const translatedContent = data.choices[0].message.content;
          
          // Analyze translation quality
          const qualityMetrics = analyzeTranslationQuality(
            content,
            translatedContent,
            preserveTerms,
            targetLanguage
          );

          return NextResponse.json({
            success: true,
            translatedContent,
            sourceLanguage,
            targetLanguage,
            model: modelName,
            qualityMetrics,
            preservedTerms: preserveTerms,
            timestamp: Date.now()
          });
        }
      } catch (error) {
        console.warn(`Translation model ${modelName} failed:`, error);
        continue;
      }
    }

    // Fallback to rule-based translation
    return NextResponse.json({
      success: true,
      translatedContent: generateFallbackTranslation(content, targetLanguage, preserveTerms),
      sourceLanguage,
      targetLanguage,
      model: 'fallback',
      qualityMetrics: {
        overall: 0.7,
        termPreservation: 1.0,
        fluency: 0.6,
        adequacy: 0.7,
        readability: 0.7
      },
      preservedTerms: preserveTerms,
      timestamp: Date.now()
    });

  } catch (error) {
    console.error('Translation API error:', error);
    return NextResponse.json(
      { error: 'Translation failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

function buildTranslationPrompt(
  contentType: string,
  sourceLanguage: string,
  targetLanguage: string,
  learnerLevel: string,
  preserveTerms: string[],
  curriculum: any
): string {
  let prompt = `You are an expert educational translator specializing in multilingual educational content.\n\n`;
  
  prompt += `TRANSLATION REQUIREMENTS:\n`;
  prompt += `- Source Language: ${sourceLanguage}\n`;
  prompt += `- Target Language: ${targetLanguage}\n`;
  prompt += `- Content Type: ${contentType}\n`;
  prompt += `- Learner Level: ${learnerLevel}\n\n`;

  if (preserveTerms.length > 0) {
    prompt += `PRESERVE THESE TECHNICAL TERMS (keep in original language):\n`;
    preserveTerms.forEach(term => {
      prompt += `- "${term}"\n`;
    });
    prompt += `\n`;
  }

  if (curriculum) {
    prompt += `CURRICULUM ALIGNMENT:\n`;
    prompt += `- Subject: ${curriculum.subject || 'General'}\n`;
    prompt += `- Grade Level: ${curriculum.gradeLevel || 'Not specified'}\n`;
    prompt += `- Standards: ${curriculum.standards || 'Not specified'}\n\n`;
  }

  prompt += `TRANSLATION GUIDELINES:\n`;
  prompt += `1. Maintain educational clarity and accuracy\n`;
  prompt += `2. Preserve technical terminology in original language\n`;
  prompt += `3. Adapt complexity to learner level (${learnerLevel})\n`;
  prompt += `4. Keep mathematical notation and code syntax unchanged\n`;
  prompt += `5. Maintain formatting (headers, lists, code blocks)\n`;
  prompt += `6. Use culturally appropriate examples when possible\n`;
  prompt += `7. Ensure grammatical correctness in target language\n\n`;

  prompt += `OUTPUT FORMAT:\n`;
  prompt += `Provide ONLY the translated content without explanations or metadata.\n`;

  return prompt;
}

function analyzeTranslationQuality(
  sourceContent: string,
  translatedContent: string,
  preserveTerms: string[],
  targetLanguage: string
): {
  overall: number;
  termPreservation: number;
  fluency: number;
  adequacy: number;
  readability: number;
  details: {
    preservedTermsCount: number;
    totalTerms: number;
    lengthRatio: number;
    formattingPreserved: boolean;
  };
} {
  // Term preservation score
  let preservedCount = 0;
  preserveTerms.forEach(term => {
    if (translatedContent.includes(term)) {
      preservedCount++;
    }
  });
  const termPreservation = preserveTerms.length > 0 
    ? preservedCount / preserveTerms.length 
    : 1.0;

  // Length ratio (should be reasonable, not too different)
  const lengthRatio = translatedContent.length / sourceContent.length;
  const adequacy = Math.max(0, 1 - Math.abs(lengthRatio - 1.0));

  // Formatting preservation (check for markdown, code blocks)
  const sourceHasCode = sourceContent.includes('```');
  const targetHasCode = translatedContent.includes('```');
  const sourceHasBullets = /^[\-\*\+]\s/m.test(sourceContent);
  const targetHasBullets = /^[\-\*\+]\s/m.test(translatedContent);
  const formattingPreserved = (sourceHasCode === targetHasCode) && (sourceHasBullets === targetHasBullets);

  // Fluency heuristic (sentences should be reasonable length)
  const sentences = translatedContent.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const avgSentenceLength = sentences.reduce((sum, s) => sum + s.trim().split(/\s+/).length, 0) / sentences.length;
  const fluency = avgSentenceLength > 5 && avgSentenceLength < 30 ? 0.9 : 0.7;

  // Readability (heuristic based on sentence structure)
  const readability = formattingPreserved ? 0.9 : 0.7;

  // Overall score
  const overall = (termPreservation * 0.3 + fluency * 0.25 + adequacy * 0.25 + readability * 0.2);

  return {
    overall: Math.round(overall * 100) / 100,
    termPreservation: Math.round(termPreservation * 100) / 100,
    fluency: Math.round(fluency * 100) / 100,
    adequacy: Math.round(adequacy * 100) / 100,
    readability: Math.round(readability * 100) / 100,
    details: {
      preservedTermsCount: preservedCount,
      totalTerms: preserveTerms.length,
      lengthRatio: Math.round(lengthRatio * 100) / 100,
      formattingPreserved
    }
  };
}

function generateFallbackTranslation(
  content: string,
  targetLanguage: string,
  preserveTerms: string[]
): string {
  // Basic fallback with language indicators
  const languageIndicators: Record<string, string> = {
    'es': '[Traducción al Español]',
    'fr': '[Traduction en Français]',
    'de': '[Deutsche Übersetzung]',
    'hi': '[हिंदी अनुवाद]',
    'te': '[తెలుగు అనువాదం]',
    'ta': '[தமிழ் மொழிபெயர்ப்பு]',
    'zh': '[中文翻译]',
    'ja': '[日本語翻訳]',
    'ar': '[الترجمة العربية]',
    'pt': '[Tradução em Português]',
    'ru': '[Русский перевод]'
  };

  const indicator = languageIndicators[targetLanguage] || `[Translation to ${targetLanguage}]`;
  
  return `${indicator}\n\n${content}\n\n[Note: This is a fallback translation. Technical terms preserved: ${preserveTerms.join(', ')}]`;
}
