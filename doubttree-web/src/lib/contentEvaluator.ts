/**
 * Content Quality & Alignment Evaluator
 * Priority 3: PS-040 Hackathon Implementation
 * 
 * Deterministic checks with optional AI-assisted semantic evaluation
 */

import type {
  EvaluationResult,
  EvaluationRequest,
  EvaluationChecks,
  ObjectiveCoverageCheck,
  ObjectiveCoverageDetail,
  TerminologyCheck,
  TerminologyDetail,
  CodePreservationCheck,
  CodePreservationDetail,
  FormulaPreservationCheck,
  FormulaPreservationDetail,
  LanguageConsistencyCheck,
  StructureCompletenessCheck,
  StructureDetail,
  CheckStatus,
  EvaluationStatus,
  ScoringWeights,
  EvaluationMetadata
} from '@/types/evaluation';
import { DEFAULT_SCORING_WEIGHTS } from '@/types/evaluation';

export class ContentEvaluator {
  private startTime: number = 0;
  private metadata: Partial<EvaluationMetadata> = {};

  /**
   * Evaluate generated educational content
   */
  async evaluate(request: EvaluationRequest): Promise<EvaluationResult> {
    this.startTime = Date.now();
    this.metadata = {
      evaluatorVersion: '1.0.0',
      sourceLength: request.sourceContent.length,
      generatedLength: JSON.stringify(request.generatedContent).length,
      groqApiUsed: false,
      groqModel: null,
      groqSuccess: false,
      groqError: null,
      deterministicChecksCompleted: 0,
      semanticChecksAttempted: 0,
      semanticChecksSucceeded: 0,
    };

    // Run all checks
    const checks: EvaluationChecks = {
      objectiveCoverage: await this.checkObjectiveCoverage(request),
      technicalTerminology: this.checkTechnicalTerminology(request),
      codePreservation: this.checkCodePreservation(request),
      formulaPreservation: this.checkFormulaPreservation(request),
      languageConsistency: this.checkLanguageConsistency(request),
      structureCompleteness: this.checkStructureCompleteness(request),
    };

    // Calculate overall score
    const { score, formula } = this.calculateOverallScore(checks);

    // Determine overall status
    const overallStatus = this.determineOverallStatus(checks, score);

    // Generate summary and recommendations
    const summary = this.generateSummary(checks, score);
    const recommendations = this.generateRecommendations(checks);
    const warnings = this.collectWarnings(checks);

    this.metadata.evaluationDuration = Date.now() - this.startTime;

    const result: EvaluationResult = {
      id: `eval_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      overallStatus,
      overallScore: score,
      scoreFormula: formula,
      checks,
      summary,
      recommendations,
      warnings,
      metadata: this.metadata as EvaluationMetadata,
    };

    return result;
  }

  // ============================================================================
  // CHECK: LEARNING OBJECTIVE COVERAGE
  // ============================================================================

  private async checkObjectiveCoverage(request: EvaluationRequest): Promise<ObjectiveCoverageCheck> {
    const objectives = request.learningObjectives || [];
    
    if (objectives.length === 0) {
      this.metadata.deterministicChecksCompleted!++;
      return {
        status: 'unable_to_verify',
        totalObjectives: 0,
        coveredObjectives: 0,
        partialObjectives: 0,
        missingObjectives: 0,
        details: [],
        method: 'lexical',
      };
    }

    const generatedText = this.extractAllText(request.generatedContent);
    const details: ObjectiveCoverageDetail[] = [];

    for (const obj of objectives) {
      const detail = await this.evaluateObjective(obj, generatedText, request.sourceContent);
      details.push(detail);
    }

    const covered = details.filter(d => d.coverage === 'covered').length;
    const partial = details.filter(d => d.coverage === 'partial').length;
    const missing = details.filter(d => d.coverage === 'not_found').length;

    let status: CheckStatus = 'pass';
    if (missing > objectives.length / 2) {
      status = 'fail';
    } else if (missing > 0 || partial > objectives.length / 3) {
      status = 'warning';
    }

    this.metadata.deterministicChecksCompleted!++;

    return {
      status,
      totalObjectives: objectives.length,
      coveredObjectives: covered,
      partialObjectives: partial,
      missingObjectives: missing,
      details,
      method: 'lexical', // Will be 'semantic_ai_assisted' if AI is used
    };
  }

  private async evaluateObjective(
    objective: { id: string; description: string; level: string },
    generatedText: string,
    sourceText: string
  ): Promise<ObjectiveCoverageDetail> {
    // Lexical matching: check for key terms from objective in generated content
    const keywords = this.extractKeywords(objective.description);
    const matchedKeywords: string[] = [];
    const lowerGenerated = generatedText.toLowerCase();

    for (const keyword of keywords) {
      if (lowerGenerated.includes(keyword.toLowerCase())) {
        matchedKeywords.push(keyword);
      }
    }

    const matchRatio = matchedKeywords.length / Math.max(keywords.length, 1);
    
    let coverage: 'covered' | 'partial' | 'not_found' | 'unable_to_verify';
    let confidence: number;
    let evidence: string | null = null;

    if (matchRatio >= 0.7) {
      coverage = 'covered';
      confidence = Math.round(matchRatio * 100);
      evidence = this.findEvidence(matchedKeywords, generatedText);
    } else if (matchRatio >= 0.3) {
      coverage = 'partial';
      confidence = Math.round(matchRatio * 100);
      evidence = this.findEvidence(matchedKeywords, generatedText);
    } else {
      coverage = 'not_found';
      confidence = Math.round(matchRatio * 100);
      evidence = null;
    }

    return {
      objectiveId: objective.id,
      objectiveText: objective.description,
      objectiveLevel: objective.level as any,
      coverage,
      evidence,
      confidence,
      aiAssisted: false,
      reasoning: `Lexical match: ${matchedKeywords.length}/${keywords.length} keywords found. Match ratio: ${Math.round(matchRatio * 100)}%`,
    };
  }

  private extractKeywords(text: string): string[] {
    // Extract meaningful words (exclude common words)
    const stopWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
      'of', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been',
      'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
      'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those'
    ]);

    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3 && !stopWords.has(word));
  }

  private findEvidence(keywords: string[], text: string): string {
    // Find a sentence or phrase containing matched keywords
    const sentences = text.split(/[.!?]+/);
    
    for (const sentence of sentences) {
      const lowerSentence = sentence.toLowerCase();
      const matchCount = keywords.filter(kw => lowerSentence.includes(kw.toLowerCase())).length;
      
      if (matchCount >= Math.min(2, keywords.length)) {
        return sentence.trim().substring(0, 200) + (sentence.length > 200 ? '...' : '');
      }
    }

    return keywords.slice(0, 3).join(', ') + ' found in content';
  }

  // ============================================================================
  // CHECK: TECHNICAL TERMINOLOGY
  // ============================================================================

  private checkTechnicalTerminology(request: EvaluationRequest): TerminologyCheck {
    const terms = [
      ...(request.preserveTerms || []),
      ...(request.glossaryTerms || []).map(t => t.term),
    ];

    if (terms.length === 0) {
      this.metadata.deterministicChecksCompleted!++;
      return {
        status: 'unable_to_verify',
        totalTerms: 0,
        correctTerms: 0,
        missingTerms: 0,
        modifiedTerms: 0,
        details: [],
      };
    }

    const generatedText = this.extractAllText(request.generatedContent);
    const details: TerminologyDetail[] = [];

    for (const term of terms) {
      const glossaryTerm = request.glossaryTerms?.find(g => g.term === term);
      const preservationRule = glossaryTerm?.preservationNote || null;
      
      // Check if term appears in generated content
      const regex = new RegExp(`\\b${this.escapeRegex(term)}\\b`, 'gi');
      const matches = generatedText.match(regex);
      const found = matches !== null && matches.length > 0;
      const occurrences = matches?.length || 0;

      const issues: string[] = [];
      if (!found && preservationRule) {
        issues.push(`Required term "${term}" not found (preservation rule: ${preservationRule})`);
      } else if (!found) {
        issues.push(`Term "${term}" not found in generated content`);
      }

      details.push({
        term,
        required: !!preservationRule,
        found,
        preservationRule,
        occurrences,
        issues,
      });
    }

    const correct = details.filter(d => d.found).length;
    const missing = details.filter(d => !d.found).length;

    let status: CheckStatus = 'pass';
    if (missing > terms.length / 2) {
      status = 'fail';
    } else if (missing > 0) {
      status = 'warning';
    }

    this.metadata.deterministicChecksCompleted!++;

    return {
      status,
      totalTerms: terms.length,
      correctTerms: correct,
      missingTerms: missing,
      modifiedTerms: 0, // Would need more sophisticated detection
      details,
    };
  }

  // ============================================================================
  // CHECK: CODE PRESERVATION
  // ============================================================================

  private checkCodePreservation(request: EvaluationRequest): CodePreservationCheck {
    const sourceCodeBlocks = this.extractCodeBlocks(request.sourceContent);
    
    if (sourceCodeBlocks.length === 0) {
      this.metadata.deterministicChecksCompleted!++;
      return {
        status: 'unable_to_verify',
        totalCodeBlocks: 0,
        preservedCodeBlocks: 0,
        missingCodeBlocks: 0,
        modifiedCodeBlocks: 0,
        details: [],
      };
    }

    const generatedCodeBlocks = request.generatedContent?.codeSnippets || [];
    const generatedText = this.extractAllText(request.generatedContent);
    const details: CodePreservationDetail[] = [];

    for (const sourceCode of sourceCodeBlocks) {
      const normalizedSource = this.normalizeCode(sourceCode);
      
      // Check in codeSnippets array
      let found = generatedCodeBlocks.some((snippet: any) => 
        this.normalizeCode(snippet.code || '').includes(normalizedSource)
      );

      // Check in full text as fallback
      if (!found) {
        found = this.normalizeCode(generatedText).includes(normalizedSource);
      }

      const modified = false; // Simplified - would need diff analysis
      const differences: string[] = found ? [] : ['Code block not found in generated content'];

      details.push({
        sourceCode: sourceCode.substring(0, 100) + (sourceCode.length > 100 ? '...' : ''),
        found,
        modified,
        generatedCode: found ? 'Present' : null,
        differences,
      });
    }

    const preserved = details.filter(d => d.found).length;
    const missing = details.filter(d => !d.found).length;

    let status: CheckStatus = 'pass';
    if (missing > sourceCodeBlocks.length / 2) {
      status = 'fail';
    } else if (missing > 0) {
      status = 'warning';
    }

    this.metadata.deterministicChecksCompleted!++;

    return {
      status,
      totalCodeBlocks: sourceCodeBlocks.length,
      preservedCodeBlocks: preserved,
      missingCodeBlocks: missing,
      modifiedCodeBlocks: 0,
      details,
    };
  }

  private extractCodeBlocks(text: string): string[] {
    const blocks: string[] = [];
    
    // Match code in backticks
    const backtickRegex = /```[\s\S]*?```|`[^`]+`/g;
    let match;
    while ((match = backtickRegex.exec(text)) !== null) {
      blocks.push(match[0].replace(/```\w*\n?/g, '').replace(/```/g, '').trim());
    }

    // Match indented code blocks (4+ spaces)
    const lines = text.split('\n');
    let codeBlock = '';
    for (const line of lines) {
      if (line.match(/^    /) || line.match(/^\t/)) {
        codeBlock += line.trim() + '\n';
      } else if (codeBlock) {
        blocks.push(codeBlock.trim());
        codeBlock = '';
      }
    }
    if (codeBlock) blocks.push(codeBlock.trim());

    return blocks.filter(b => b.length > 10); // Filter out trivial snippets
  }

  private normalizeCode(code: string): string {
    return code
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .replace(/['"]/g, '')
      .trim();
  }

  // ============================================================================
  // CHECK: FORMULA PRESERVATION
  // ============================================================================

  private checkFormulaPreservation(request: EvaluationRequest): FormulaPreservationCheck {
    const sourceFormulas = this.extractFormulas(request.sourceContent);
    
    if (sourceFormulas.length === 0) {
      this.metadata.deterministicChecksCompleted!++;
      return {
        status: 'unable_to_verify',
        totalFormulas: 0,
        preservedFormulas: 0,
        missingFormulas: 0,
        modifiedFormulas: 0,
        details: [],
      };
    }

    const generatedFormulas = request.generatedContent?.formulas || [];
    const generatedText = this.extractAllText(request.generatedContent);
    const details: FormulaPreservationDetail[] = [];

    for (const sourceFormula of sourceFormulas) {
      const normalizedSource = this.normalizeFormula(sourceFormula);
      
      // Check in formulas array
      let found = generatedFormulas.some((f: any) =>
        this.normalizeFormula(f.formula || '').includes(normalizedSource)
      );

      // Check in full text
      if (!found) {
        found = this.normalizeFormula(generatedText).includes(normalizedSource);
      }

      const differences: string[] = found ? [] : ['Formula not found in generated content'];

      details.push({
        sourceFormula,
        found,
        modified: false,
        generatedFormula: found ? 'Present' : null,
        differences,
      });
    }

    const preserved = details.filter(d => d.found).length;
    const missing = details.filter(d => !d.found).length;

    let status: CheckStatus = 'pass';
    if (missing > sourceFormulas.length / 2) {
      status = 'fail';
    } else if (missing > 0) {
      status = 'warning';
    }

    this.metadata.deterministicChecksCompleted!++;

    return {
      status,
      totalFormulas: sourceFormulas.length,
      preservedFormulas: preserved,
      missingFormulas: missing,
      modifiedFormulas: 0,
      details,
    };
  }

  private extractFormulas(text: string): string[] {
    const formulas: string[] = [];
    
    // Match LaTeX-style formulas
    const latexRegex = /\$\$?[\s\S]*?\$\$?/g;
    let match;
    while ((match = latexRegex.exec(text)) !== null) {
      formulas.push(match[0]);
    }

    // Match O() notation
    const bigORegex = /O\([^\)]+\)/g;
    while ((match = bigORegex.exec(text)) !== null) {
      formulas.push(match[0]);
    }

    // Match mathematical expressions with operators
    const mathRegex = /\b\w+\s*[=<>≤≥≠±×÷]\s*[\w\s\+\-\*\/\(\)]+/g;
    while ((match = mathRegex.exec(text)) !== null) {
      if (match[0].length > 3 && match[0].length < 50) {
        formulas.push(match[0]);
      }
    }

    return [...new Set(formulas)]; // Remove duplicates
  }

  private normalizeFormula(formula: string): string {
    return formula
      .toLowerCase()
      .replace(/\s+/g, '')
      .replace(/[\$\{\}]/g, '')
      .trim();
  }

  // ============================================================================
  // CHECK: LANGUAGE CONSISTENCY
  // ============================================================================

  private checkLanguageConsistency(request: EvaluationRequest): LanguageConsistencyCheck {
    const generatedText = this.extractAllText(request.generatedContent);
    
    if (generatedText.length < 50) {
      this.metadata.deterministicChecksCompleted!++;
      return {
        status: 'unable_to_verify',
        targetLanguage: request.targetLanguage,
        detectedLanguage: null,
        consistencyScore: -1,
        method: 'detection_unavailable',
        issues: ['Content too short for reliable language detection'],
      };
    }

    // Heuristic detection based on character sets
    const detectedLanguage = this.detectLanguageHeuristic(generatedText);
    const languageMatch = detectedLanguage === this.getLanguageCode(request.targetLanguage);
    
    const consistencyScore = languageMatch ? 100 : 50; // Simplified scoring
    
    const issues: string[] = [];
    if (!languageMatch) {
      issues.push(`Expected ${request.targetLanguage} but detected ${detectedLanguage || 'unknown'}`);
    }

    this.metadata.deterministicChecksCompleted!++;

    return {
      status: languageMatch ? 'pass' : 'warning',
      targetLanguage: request.targetLanguage,
      detectedLanguage,
      consistencyScore,
      method: 'heuristic',
      issues,
    };
  }

  private detectLanguageHeuristic(text: string): string | null {
    // Count character ranges
    const devanagari = (text.match(/[\u0900-\u097F]/g) || []).length;
    const telugu = (text.match(/[\u0C00-\u0C7F]/g) || []).length;
    const tamil = (text.match(/[\u0B80-\u0BFF]/g) || []).length;
    const kannada = (text.match(/[\u0C80-\u0CFF]/g) || []).length;
    const malayalam = (text.match(/[\u0D00-\u0D7F]/g) || []).length;
    const latin = (text.match(/[a-zA-Z]/g) || []).length;

    const total = text.length;
    const threshold = total * 0.1; // At least 10% of characters

    if (telugu > threshold) return 'te';
    if (tamil > threshold) return 'ta';
    if (kannada > threshold) return 'kn';
    if (malayalam > threshold) return 'ml';
    if (devanagari > threshold) return 'hi';
    if (latin > threshold) return 'en';

    return null;
  }

  private getLanguageCode(lang: string): string {
    if (!lang) return 'en'; // Default to English if undefined
    const mapping: Record<string, string> = {
      'english': 'en',
      'telugu': 'te',
      'hindi': 'hi',
      'tamil': 'ta',
      'kannada': 'kn',
      'malayalam': 'ml',
    };
    return mapping[lang.toLowerCase()] || lang;
  }

  // ============================================================================
  // CHECK: STRUCTURE COMPLETENESS
  // ============================================================================

  private checkStructureCompleteness(request: EvaluationRequest): StructureCompletenessCheck {
    const requiredSections = this.getRequiredSections(request.format);
    const generated = request.generatedContent;
    const details: StructureDetail[] = [];

    // If generated content is a string (not an object), skip structure check
    if (typeof generated === 'string' || !generated || typeof generated !== 'object') {
      this.metadata.deterministicChecksCompleted!++;
      return {
        status: 'unable_to_verify',
        requiredSections,
        presentSections: [],
        missingSections: [],
        emptySections: [],
        details: [],
      };
    }

    for (const section of requiredSections) {
      const sectionKey = this.getSectionKey(section);
      const present = sectionKey in generated && generated[sectionKey] !== undefined;
      const empty = present && this.isSectionEmpty(generated[sectionKey]);

      details.push({
        section,
        required: true,
        present,
        empty,
        reason: !present ? 'Section missing from generated content' : 
                empty ? 'Section present but empty' : null,
      });
    }

    const presentSections = details.filter(d => d.present).map(d => d.section);
    const missingSections = details.filter(d => !d.present).map(d => d.section);
    const emptySections = details.filter(d => d.empty).map(d => d.section);

    let status: CheckStatus = 'pass';
    if (missingSections.length > requiredSections.length / 2) {
      status = 'fail';
    } else if (missingSections.length > 0 || emptySections.length > 0) {
      status = 'warning';
    }

    this.metadata.deterministicChecksCompleted!++;

    return {
      status,
      requiredSections,
      presentSections,
      missingSections,
      emptySections,
      details,
    };
  }

  private getRequiredSections(format: string): string[] {
    const baseSections = ['title', 'simpleExplanation', 'detailedExplanation', 'keyPoints'];
    
    switch (format) {
      case 'simple':
        return ['title', 'simpleExplanation', 'keyPoints'];
      case 'detailed':
        return [...baseSections, 'examples', 'practiceQuestions'];
      case 'example':
        return [...baseSections, 'examples', 'codeSnippets'];
      case 'algorithm':
        return [...baseSections, 'codeSnippets', 'formulas'];
      case 'summary':
        return ['title', 'keyPoints', 'keyTakeaways'];
      default:
        return baseSections;
    }
  }

  private getSectionKey(section: string): string {
    // Map display names to object keys
    const mapping: Record<string, string> = {
      'title': 'title',
      'simpleExplanation': 'simpleExplanation',
      'detailedExplanation': 'detailedExplanation',
      'keyPoints': 'keyPoints',
      'examples': 'examples',
      'codeSnippets': 'codeSnippets',
      'formulas': 'formulas',
      'practiceQuestions': 'practiceQuestions',
      'keyTakeaways': 'keyTakeaways',
    };
    return mapping[section] || section;
  }

  private isSectionEmpty(value: any): boolean {
    if (value === null || value === undefined) return true;
    if (typeof value === 'string') return value.trim().length === 0;
    if (Array.isArray(value)) return value.length === 0;
    if (typeof value === 'object') return Object.keys(value).length === 0;
    return false;
  }

  // ============================================================================
  // SCORING & SUMMARY
  // ============================================================================

  private calculateOverallScore(checks: EvaluationChecks): { score: number | null; formula: string } {
    const weights = DEFAULT_SCORING_WEIGHTS;
    let totalScore = 0;
    let totalWeight = 0;
    const components: string[] = [];

    // Objective Coverage
    if (checks.objectiveCoverage.status !== 'unable_to_verify' && checks.objectiveCoverage.totalObjectives > 0) {
      const objScore = (checks.objectiveCoverage.coveredObjectives + checks.objectiveCoverage.partialObjectives * 0.5) / 
                      checks.objectiveCoverage.totalObjectives * 100;
      totalScore += objScore * weights.objectiveCoverage;
      totalWeight += weights.objectiveCoverage;
      components.push(`Objectives(${objScore.toFixed(1)}) × ${weights.objectiveCoverage}`);
    }

    // Terminology
    if (checks.technicalTerminology.status !== 'unable_to_verify' && checks.technicalTerminology.totalTerms > 0) {
      const termScore = checks.technicalTerminology.correctTerms / checks.technicalTerminology.totalTerms * 100;
      totalScore += termScore * weights.technicalTerminology;
      totalWeight += weights.technicalTerminology;
      components.push(`Terms(${termScore.toFixed(1)}) × ${weights.technicalTerminology}`);
    }

    // Code
    if (checks.codePreservation.status !== 'unable_to_verify' && checks.codePreservation.totalCodeBlocks > 0) {
      const codeScore = checks.codePreservation.preservedCodeBlocks / checks.codePreservation.totalCodeBlocks * 100;
      totalScore += codeScore * weights.codePreservation;
      totalWeight += weights.codePreservation;
      components.push(`Code(${codeScore.toFixed(1)}) × ${weights.codePreservation}`);
    }

    // Formulas
    if (checks.formulaPreservation.status !== 'unable_to_verify' && checks.formulaPreservation.totalFormulas > 0) {
      const formulaScore = checks.formulaPreservation.preservedFormulas / checks.formulaPreservation.totalFormulas * 100;
      totalScore += formulaScore * weights.formulaPreservation;
      totalWeight += weights.formulaPreservation;
      components.push(`Formulas(${formulaScore.toFixed(1)}) × ${weights.formulaPreservation}`);
    }

    // Language
    if (checks.languageConsistency.status !== 'unable_to_verify' && checks.languageConsistency.consistencyScore >= 0) {
      totalScore += checks.languageConsistency.consistencyScore * weights.languageConsistency;
      totalWeight += weights.languageConsistency;
      components.push(`Language(${checks.languageConsistency.consistencyScore.toFixed(1)}) × ${weights.languageConsistency}`);
    }

    // Structure
    const structScore = checks.structureCompleteness.presentSections.length / 
                       Math.max(checks.structureCompleteness.requiredSections.length, 1) * 100;
    totalScore += structScore * weights.structureCompleteness;
    totalWeight += weights.structureCompleteness;
    components.push(`Structure(${structScore.toFixed(1)}) × ${weights.structureCompleteness}`);

    if (totalWeight === 0) {
      return {
        score: null,
        formula: 'Insufficient evidence: No evaluable components found',
      };
    }

    const finalScore = totalScore / totalWeight;
    const formula = `Score = (${components.join(' + ')}) / ${totalWeight.toFixed(2)} = ${finalScore.toFixed(1)}`;

    return {
      score: Math.round(finalScore * 10) / 10,
      formula,
    };
  }

  private determineOverallStatus(checks: EvaluationChecks, score: number | null): EvaluationStatus {
    if (score === null) return 'insufficient_evidence';

    const failedChecks = Object.values(checks).filter(c => c.status === 'fail').length;
    const warningChecks = Object.values(checks).filter(c => c.status === 'warning').length;

    if (failedChecks >= 2 || score < 50) return 'fail';
    if (failedChecks >= 1 || warningChecks >= 2 || score < 70) return 'needs_review';
    return 'pass';
  }

  private generateSummary(checks: EvaluationChecks, score: number | null): string {
    const parts: string[] = [];

    if (score !== null) {
      parts.push(`Overall quality score: ${score.toFixed(1)}/100.`);
    } else {
      parts.push('Overall quality score: Insufficient evidence to calculate.');
    }

    const checkCount = Object.values(checks).filter(c => c.status !== 'unable_to_verify').length;
    parts.push(`Completed ${checkCount} evaluation checks.`);

    const failedChecks = Object.values(checks).filter(c => c.status === 'fail');
    if (failedChecks.length > 0) {
      parts.push(`${failedChecks.length} check(s) failed.`);
    }

    const warningChecks = Object.values(checks).filter(c => c.status === 'warning');
    if (warningChecks.length > 0) {
      parts.push(`${warningChecks.length} check(s) raised warnings.`);
    }

    return parts.join(' ');
  }

  private generateRecommendations(checks: EvaluationChecks): string[] {
    const recommendations: string[] = [];

    // Objective coverage
    if (checks.objectiveCoverage.missingObjectives > 0) {
      recommendations.push(`Add content covering ${checks.objectiveCoverage.missingObjectives} missing learning objective(s)`);
    }

    // Terminology
    if (checks.technicalTerminology.missingTerms > 0) {
      recommendations.push(`Include ${checks.technicalTerminology.missingTerms} missing technical term(s) from glossary`);
    }

    // Code
    if (checks.codePreservation.missingCodeBlocks > 0) {
      recommendations.push(`Preserve ${checks.codePreservation.missingCodeBlocks} missing code block(s) from source`);
    }

    // Formulas
    if (checks.formulaPreservation.missingFormulas > 0) {
      recommendations.push(`Include ${checks.formulaPreservation.missingFormulas} missing formula(s) from source`);
    }

    // Structure
    if (checks.structureCompleteness.missingSections.length > 0) {
      recommendations.push(`Add missing sections: ${checks.structureCompleteness.missingSections.join(', ')}`);
    }

    if (checks.structureCompleteness.emptySections.length > 0) {
      recommendations.push(`Fill empty sections: ${checks.structureCompleteness.emptySections.join(', ')}`);
    }

    return recommendations;
  }

  private collectWarnings(checks: EvaluationChecks): string[] {
    const warnings: string[] = [];

    // Collect warnings from each check
    if (checks.objectiveCoverage.status === 'unable_to_verify') {
      warnings.push('No learning objectives provided for evaluation');
    }

    if (checks.technicalTerminology.status === 'unable_to_verify') {
      warnings.push('No technical terms or glossary provided for evaluation');
    }

    if (checks.languageConsistency.status === 'warning') {
      warnings.push(...checks.languageConsistency.issues);
    }

    return warnings;
  }

  // ============================================================================
  // HELPERS
  // ============================================================================

  private extractAllText(obj: any): string {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    if (Array.isArray(obj)) return obj.map(item => this.extractAllText(item)).join(' ');
    if (typeof obj === 'object' && obj !== null) {
      return Object.values(obj).map(value => this.extractAllText(value)).join(' ');
    }
    return '';
  }

  private escapeRegex(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}

// Export singleton instance
export const contentEvaluator = new ContentEvaluator();
