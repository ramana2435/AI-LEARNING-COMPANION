import { NextRequest, NextResponse } from 'next/server';
import { contentEvaluator } from '@/lib/contentEvaluator';
import type { EvaluationRequest } from '@/types/evaluation';

export async function POST(request: NextRequest) {
  try {
    const body: EvaluationRequest = await request.json();

    // Validation
    if (!body.sourceContent || !body.generatedContent) {
      return NextResponse.json(
        { error: 'Source content and generated content are required' },
        { status: 400 }
      );
    }

    if (!body.targetLanguage) {
      return NextResponse.json(
        { error: 'Target language is required' },
        { status: 400 }
      );
    }

    // Run evaluation
    const result = await contentEvaluator.evaluate(body);

    return NextResponse.json({
      success: true,
      evaluation: result,
    });

  } catch (error) {
    console.error('Evaluation error:', error);
    return NextResponse.json({
      error: 'Content evaluation failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
