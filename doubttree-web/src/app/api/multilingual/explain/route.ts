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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      concept,
      language = 'en',
      learnerLevel = 'intermediate', // beginner, intermediate, advanced
      includeExamples = true,
      includeVisualAids = true,
      curriculum = null,
      relatedTopics = []
    } = body;

    if (!concept) {
      return NextResponse.json(
        { error: 'Concept is required' },
        { status: 400 }
      );
    }

    // Build adaptive explanation prompt
    const systemPrompt = buildExplanationPrompt(
      language,
      learnerLevel,
      includeExamples,
      includeVisualAids,
      curriculum
    );

    const userPrompt = buildUserPrompt(concept, relatedTopics, learnerLevel);

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ];

    // Try Groq API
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
            temperature: 0.7,
            max_tokens: 2048,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const explanation = data.choices[0].message.content;
          
          // Parse and structure the explanation
          const structuredExplanation = parseExplanation(explanation);

          return NextResponse.json({
            success: true,
            concept,
            language,
            learnerLevel,
            explanation: structuredExplanation,
            model: modelName,
            generatedAt: Date.now(),
            metadata: {
              includesExamples: includeExamples,
              includesVisualAids: includeVisualAids,
              adaptedToLevel: learnerLevel,
              curriculumAligned: curriculum !== null
            }
          });
        }
      } catch (error) {
        console.warn(`Explanation model ${modelName} failed:`, error);
        continue;
      }
    }

    // Fallback explanation
    const fallbackExplanation = generateFallbackExplanation(concept, learnerLevel, language);
    
    return NextResponse.json({
      success: true,
      concept,
      language,
      learnerLevel,
      explanation: fallbackExplanation,
      model: 'fallback',
      generatedAt: Date.now()
    });

  } catch (error) {
    console.error('Explanation API error:', error);
    return NextResponse.json(
      { error: 'Explanation generation failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

function buildExplanationPrompt(
  language: string,
  learnerLevel: string,
  includeExamples: boolean,
  includeVisualAids: boolean,
  curriculum: any
): string {
  let prompt = `You are an expert educational content generator specializing in adaptive, multilingual explanations.\n\n`;
  
  prompt += `EXPLANATION REQUIREMENTS:\n`;
  prompt += `- Target Language: ${language}\n`;
  prompt += `- Learner Level: ${learnerLevel}\n\n`;

  // Level-specific guidelines
  if (learnerLevel === 'beginner') {
    prompt += `BEGINNER LEVEL GUIDELINES:\n`;
    prompt += `- Use simple, everyday language\n`;
    prompt += `- Avoid jargon; explain technical terms when necessary\n`;
    prompt += `- Break down concepts into small, digestible steps\n`;
    prompt += `- Use many real-world analogies\n`;
    prompt += `- Provide plenty of concrete examples\n\n`;
  } else if (learnerLevel === 'intermediate') {
    prompt += `INTERMEDIATE LEVEL GUIDELINES:\n`;
    prompt += `- Balance technical accuracy with clarity\n`;
    prompt += `- Introduce technical terminology with brief explanations\n`;
    prompt += `- Connect concepts to broader context\n`;
    prompt += `- Include both theory and practical applications\n`;
    prompt += `- Challenge with moderate complexity\n\n`;
  } else if (learnerLevel === 'advanced') {
    prompt += `ADVANCED LEVEL GUIDELINES:\n`;
    prompt += `- Use precise technical terminology\n`;
    prompt += `- Explore nuances and edge cases\n`;
    prompt += `- Connect to advanced topics and research\n`;
    prompt += `- Include complexity analysis and optimization\n`;
    prompt += `- Assume strong foundational knowledge\n\n`;
  }

  if (includeExamples) {
    prompt += `EXAMPLES:\n`;
    prompt += `- Provide at least 2-3 practical examples\n`;
    prompt += `- Include code snippets where appropriate\n`;
    prompt += `- Show both simple and complex use cases\n\n`;
  }

  if (includeVisualAids) {
    prompt += `VISUAL AIDS:\n`;
    prompt += `- Describe visual representations (diagrams, flowcharts)\n`;
    prompt += `- Use ASCII art for simple diagrams\n`;
    prompt += `- Suggest visual analogies\n\n`;
  }

  if (curriculum) {
    prompt += `CURRICULUM ALIGNMENT:\n`;
    prompt += `- Align with: ${curriculum.standard || 'general educational standards'}\n`;
    prompt += `- Grade Level: ${curriculum.gradeLevel || 'Not specified'}\n`;
    prompt += `- Connect to learning objectives\n\n`;
  }

  prompt += `OUTPUT STRUCTURE:\n`;
  prompt += `1. Brief Definition (1-2 sentences)\n`;
  prompt += `2. Detailed Explanation (adapted to learner level)\n`;
  prompt += `3. Key Concepts (bullet points)\n`;
  prompt += `4. Examples (if requested)\n`;
  prompt += `5. Common Misconceptions (if applicable)\n`;
  prompt += `6. Related Topics\n`;
  prompt += `7. Practice Suggestions\n\n`;

  prompt += `Respond in ${language} language.`;

  return prompt;
}

function buildUserPrompt(
  concept: string,
  relatedTopics: string[],
  learnerLevel: string
): string {
  let prompt = `Explain the concept: "${concept}"\n\n`;

  if (relatedTopics.length > 0) {
    prompt += `This concept is related to: ${relatedTopics.join(', ')}\n`;
    prompt += `Please make connections to these related topics where appropriate.\n\n`;
  }

  prompt += `Adapt the explanation to ${learnerLevel} level learners.`;

  return prompt;
}

function parseExplanation(explanation: string): {
  raw: string;
  sections: {
    definition?: string;
    explanation?: string;
    keyPoints?: string[];
    examples?: string[];
    misconceptions?: string[];
    relatedTopics?: string[];
    practice?: string;
  };
} {
  // Basic section parsing
  const sections: any = {};
  
  // Try to extract sections
  const definitionMatch = explanation.match(/(?:^|\n)(?:##?\s*)?(?:Definition|What is)[:\s]+(.+?)(?=\n##|\n\n|$)/is);
  if (definitionMatch) {
    sections.definition = definitionMatch[1].trim();
  }

  // Extract bullet points as key points
  const bulletRegex = /^[\-\*\+]\s+(.+)$/gm;
  const bullets = [];
  let match;
  while ((match = bulletRegex.exec(explanation)) !== null) {
    bullets.push(match[1].trim());
  }
  if (bullets.length > 0) {
    sections.keyPoints = bullets.slice(0, 5); // First 5 bullets
  }

  // Extract code examples
  const codeBlockRegex = /```[\s\S]+?```/g;
  const codeBlocks = explanation.match(codeBlockRegex);
  if (codeBlocks) {
    sections.examples = codeBlocks;
  }

  return {
    raw: explanation,
    sections
  };
}

function generateFallbackExplanation(
  concept: string,
  learnerLevel: string,
  language: string
): any {
  const levelDescriptions: Record<string, string> = {
    'beginner': 'introductory level with simple language and many examples',
    'intermediate': 'balanced technical depth with practical applications',
    'advanced': 'comprehensive technical analysis with advanced topics'
  };

  const fallbackContent = `# ${concept}

## Overview
${concept} is an important concept in computer science and programming. This explanation is adapted for ${levelDescriptions[learnerLevel]}.

## Key Points
- Fundamental concept in software development
- Used in various applications and systems
- Important for understanding more advanced topics

## Learning Resources
To learn more about ${concept}, consider:
- Reading textbooks and online tutorials
- Practicing with code examples
- Working on hands-on projects
- Discussing with peers and mentors

## Note
This is a fallback explanation. For detailed, AI-generated content, please ensure the API connection is working properly.

Language: ${language}
Level: ${learnerLevel}`;

  return {
    raw: fallbackContent,
    sections: {
      definition: `${concept} is a fundamental concept in computer science.`,
      keyPoints: [
        'Fundamental concept in software development',
        'Used in various applications',
        'Important for advanced understanding'
      ]
    }
  };
}
