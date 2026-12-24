import { NextRequest, NextResponse } from 'next/server';

const GROQ_API_KEY = process.env.GROQ_API_KEY || '';

if (process.env.NODE_ENV === 'development') {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}

const WORKING_MODELS = [
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'qwen/qwen3.8-27b',
];

interface GenerateRequest {
  content: string;
  subject?: string;
  topic?: string;
  targetLanguage: string;
  learnerLevel: 'beginner' | 'intermediate' | 'advanced';
  format: 'simple' | 'detailed' | 'example' | 'algorithm' | 'summary';
  preserveTerms?: string[];
  learningObjectives?: string[];
  curriculumContext?: {
    subjectName?: string;
    unitName?: string;
    topicName?: string;
    objectives?: Array<{
      description: string;
      level: string;
    }>;
    relatedTerms?: Array<{
      term: string;
      definition: string;
      translations: Record<string, string>;
    }>;
  };
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateRequest = await request.json();
    
    const {
      content,
      subject = 'General',
      topic = 'General Topic',
      targetLanguage,
      learnerLevel = 'intermediate',
      format = 'detailed',
      preserveTerms = [],
      learningObjectives = [],
      curriculumContext
    } = body;

    // Validation
    if (!content || !targetLanguage) {
      return NextResponse.json(
        { error: 'Content and target language are required' },
        { status: 400 }
      );
    }

    if (!GROQ_API_KEY || GROQ_API_KEY === 'gsk_your_api_key_here') {
      return NextResponse.json(
        { error: 'Groq API key not configured' },
        { status: 500 }
      );
    }

    // Build educational prompt
    const prompt = buildEducationalPrompt({
      content,
      subject,
      topic,
      targetLanguage,
      learnerLevel,
      format,
      preserveTerms,
      learningObjectives,
      curriculumContext
    });

    // Try Groq API with model fallback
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
            messages: [
              {
                role: 'system',
                content: 'You are an expert educational content generator specializing in creating adaptive, multilingual learning materials.'
              },
              {
                role: 'user',
                content: prompt
              }
            ],
            temperature: 0.7,
            max_tokens: 3000,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const rawContent = data.choices[0].message.content;
          
          // Parse JSON response
          let generatedContent;
          try {
            // Remove markdown code fences if present
            const jsonMatch = rawContent.match(/```json\s*([\s\S]*?)\s*```/) ||
                             rawContent.match(/```\s*([\s\S]*?)\s*```/);
            const jsonStr = jsonMatch ? jsonMatch[1] : rawContent;
            generatedContent = JSON.parse(jsonStr);
          } catch (parseError) {
            console.error('Failed to parse AI response as JSON:', parseError);
            // If JSON parsing fails, return as plain text with structure
            generatedContent = {
              title: topic,
              content: rawContent,
              format: 'plain',
              warning: 'Content returned in plain text format'
            };
          }
          
          return NextResponse.json({
            success: true,
            content: generatedContent,
            metadata: {
              model: modelName,
              subject,
              topic,
              targetLanguage,
              learnerLevel,
              format,
              preservedTerms: preserveTerms,
              generatedAt: Date.now()
            }
          });
        } else {
          const errorText = await response.text();
          console.warn(`Model ${modelName} failed:`, errorText);
          continue;
        }
      } catch (error) {
        console.warn(`Model ${modelName} error:`, error);
        continue;
      }
    }

    // All models failed
    return NextResponse.json({
      error: 'Content generation failed - all models unavailable',
      details: 'Please check Groq API status and try again'
    }, { status: 503 });

  } catch (error) {
    console.error('Educational generation error:', error);
    return NextResponse.json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

function buildEducationalPrompt(params: {
  content: string;
  subject: string;
  topic: string;
  targetLanguage: string;
  learnerLevel: string;
  format: string;
  preserveTerms: string[];
  learningObjectives: string[];
  curriculumContext?: {
    subjectName?: string;
    unitName?: string;
    topicName?: string;
    objectives?: Array<{
      description: string;
      level: string;
    }>;
    relatedTerms?: Array<{
      term: string;
      definition: string;
      translations: Record<string, string>;
    }>;
  };
}): string {
  const langNames: Record<string, string> = {
    'en': 'English',
    'te': 'Telugu',
    'hi': 'Hindi',
    'ta': 'Tamil',
    'kn': 'Kannada',
    'ml': 'Malayalam'
  };

  const targetLangName = langNames[params.targetLanguage] || params.targetLanguage;

  let prompt = `You are generating educational content for a ${params.learnerLevel} level student.

CONTEXT:
- Subject: ${params.subject}
- Topic: ${params.topic}
- Target Language: ${targetLangName}
- Format: ${params.format}
- Learner Level: ${params.learnerLevel}
`;

  // Add curriculum context if provided
  if (params.curriculumContext) {
    prompt += `\nCURRICULUM CONTEXT:`;
    if (params.curriculumContext.subjectName) {
      prompt += `\n- Subject: ${params.curriculumContext.subjectName}`;
    }
    if (params.curriculumContext.unitName) {
      prompt += `\n- Unit: ${params.curriculumContext.unitName}`;
    }
    if (params.curriculumContext.topicName) {
      prompt += `\n- Topic: ${params.curriculumContext.topicName}`;
    }
    if (params.curriculumContext.objectives && params.curriculumContext.objectives.length > 0) {
      prompt += `\n- Learning Objectives:`;
      params.curriculumContext.objectives.forEach((obj, i) => {
        prompt += `\n  ${i + 1}. [${obj.level}] ${obj.description}`;
      });
    }
    if (params.curriculumContext.relatedTerms && params.curriculumContext.relatedTerms.length > 0) {
      prompt += `\n- Related Glossary Terms:`;
      params.curriculumContext.relatedTerms.forEach(term => {
        const translation = term.translations[params.targetLanguage] || term.term;
        prompt += `\n  • ${term.term} (${translation}): ${term.definition}`;
      });
    }
  }

  prompt += `

SOURCE CONTENT:
${params.content}

CRITICAL RULES:
1. Generate educational explanatory content in ${targetLangName}
2. The explanation text MUST be in ${targetLangName}, not English
3. Preserve these technical terms in original language: ${params.preserveTerms.join(', ') || 'None specified'}
4. Preserve ALL code snippets exactly as written
5. Preserve ALL mathematical formulas and notation exactly
6. Preserve ALL algorithms and pseudocode exactly
7. Stay grounded in the source content - do not invent facts
8. If information is uncertain, mark it clearly
9. Use culturally appropriate examples for ${targetLangName} speakers
10. Adapt complexity to ${params.learnerLevel} level

`;

  // Add level-specific guidelines
  prompt += getLevelGuidelines(params.learnerLevel);
  prompt += '\n\n';

  // Add format-specific guidelines
  prompt += getFormatGuidelines(params.format);
  prompt += '\n\n';

  // Add learning objectives if provided
  if (params.learningObjectives.length > 0) {
    prompt += `LEARNING OBJECTIVES TO COVER:\n`;
    params.learningObjectives.forEach((obj, i) => {
      prompt += `${i + 1}. ${obj}\n`;
    });
    prompt += '\n';
  }

  prompt += `OUTPUT FORMAT:
Return a JSON object with this exact structure:
{
  "title": "Topic title in ${targetLangName}",
  "simpleExplanation": "2-3 sentences in ${targetLangName}",
  "detailedExplanation": "Comprehensive explanation in ${targetLangName}",
  "keyPoints": ["Point 1 in ${targetLangName}", "Point 2 in ${targetLangName}"],
  "technicalTerms": [{"term": "original term", "explanation": "explanation in ${targetLangName}"}],
  "examples": ["Example 1 in ${targetLangName}", "Example 2 in ${targetLangName}"],
  "codeSnippets": [{"language": "python", "code": "exact code", "explanation": "in ${targetLangName}"}],
  "formulas": [{"formula": "exact formula", "explanation": "in ${targetLangName}"}],
  "practiceQuestions": ["Question 1 in ${targetLangName}", "Question 2 in ${targetLangName}"],
  "keyTakeaways": ["Takeaway 1 in ${targetLangName}", "Takeaway 2 in ${targetLangName}"]
}

Generate ONLY valid JSON. Do not include markdown code fences in the JSON content.
All explanatory text must be in ${targetLangName}.`;

  return prompt;
}

function getLevelGuidelines(level: string): string {
  switch (level) {
    case 'beginner':
      return `BEGINNER LEVEL GUIDELINES:
- Use very simple language and short sentences
- Avoid technical jargon unless explaining it
- Break concepts into tiny, digestible steps
- Use many real-world analogies and examples
- Focus on "what" and "how", less on "why"
- Provide abundant practice examples`;
    
    case 'intermediate':
      return `INTERMEDIATE LEVEL GUIDELINES:
- Balance technical accuracy with clarity
- Introduce technical terminology with brief explanations
- Connect concepts to broader context
- Include both theory and practical applications
- Explain "what", "how", and "why"
- Challenge with moderate complexity`;
    
    case 'advanced':
      return `ADVANCED LEVEL GUIDELINES:
- Use precise technical language
- Explore nuances, edge cases, and optimizations
- Connect to research and advanced topics
- Include complexity analysis where relevant
- Assume strong foundational knowledge
- Focus on deeper implications and advanced techniques`;
    
    default:
      return '';
  }
}

function getFormatGuidelines(format: string): string {
  switch (format) {
    case 'simple':
      return `SIMPLE EXPLANATION FORMAT:
- Keep it very brief (2-4 paragraphs maximum)
- Use everyday analogies
- Focus only on the core concept
- Minimal technical details
- One clear example`;
    
    case 'detailed':
      return `DETAILED EXPLANATION FORMAT:
- Comprehensive coverage of the topic
- Multiple examples at different difficulty levels
- Theoretical foundation and practical applications
- Related concepts and connections
- Common mistakes and how to avoid them`;
    
    case 'example':
      return `WORKED EXAMPLE FORMAT:
- Start with a clear problem statement
- Show complete step-by-step solution
- Explain the reasoning behind each step
- Highlight key decisions and techniques
- Conclude with verification and alternative approaches`;
    
    case 'algorithm':
      return `ALGORITHM FORMAT:
- Clear input/output specification
- Pseudocode or actual code with comments
- Step-by-step walkthrough with examples
- Time and space complexity analysis
- Edge cases and limitations`;
    
    case 'summary':
      return `SUMMARY FORMAT:
- Brief overview (2-3 sentences)
- Key points as bullet list
- Essential formulas or code only
- Critical takeaways only
- No examples or detailed explanations`;
    
    default:
      return '';
  }
}
