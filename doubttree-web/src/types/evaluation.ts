/**
 * Content Quality & Alignment Evaluation Types
 * Priority 3: PS-040 Hackathon Implementation
 */

// ============================================================================
// EVALUATION STATUS & RESULTS
// ============================================================================

export type EvaluationStatus = 'pass' | 'needs_review' | 'fail' | 'insufficient_evidence';

export type CheckStatus = 'pass' | 'warning' | 'fail' | 'unable_to_verify';

export interface EvaluationResult {
  id: string;
  timestamp: number;
  overallStatus: EvaluationStatus;
  overallScore: number | null; // 0-100 or null if cannot calculate
  scoreFormula: string; // Explanation of how score was calculated
  checks: EvaluationChecks;
  summary: string;
  recommendations: string[];
  warnings: string[];
  metadata: EvaluationMetadata;
}

// ============================================================================
// INDIVIDUAL CHECKS
// ============================================================================

export interface EvaluationChecks {
  objectiveCoverage: ObjectiveCoverageCheck;
  technicalTerminology: TerminologyCheck;
  codePreservation: CodePreservationCheck;
  formulaPreservation: FormulaPreservationCheck;
  languageConsistency: LanguageConsistencyCheck;
  structureCompleteness: StructureCompletenessCheck;
}

// Learning Objective Coverage
export interface ObjectiveCoverageCheck {
  status: CheckStatus;
  totalObjectives: number;
  coveredObjectives: number;
  partialObjectives: number;
  missingObjectives: number;
  details: ObjectiveCoverageDetail[];
  method: 'lexical' | 'semantic_ai_assisted' | 'manual';
}

export interface ObjectiveCoverageDetail {
  objectiveId: string;
  objectiveText: string;
  objectiveLevel: 'beginner' | 'intermediate' | 'advanced';
  coverage: 'covered' | 'partial' | 'not_found' | 'unable_to_verify';
  evidence: string | null; // Matching text from generated content
  confidence: number; // 0-100, or -1 if unable to determine
  aiAssisted: boolean; // True if AI was used for semantic check
  reasoning: string | null; // Explanation of the determination
}

// Technical Terminology
export interface TerminologyCheck {
  status: CheckStatus;
  totalTerms: number;
  correctTerms: number;
  missingTerms: number;
  modifiedTerms: number;
  details: TerminologyDetail[];
}

export interface TerminologyDetail {
  term: string;
  required: boolean; // From preservation rules
  found: boolean;
  preservationRule: string | null; // e.g., "Technical term - preserve in English"
  occurrences: number;
  issues: string[];
}

// Code Preservation
export interface CodePreservationCheck {
  status: CheckStatus;
  totalCodeBlocks: number;
  preservedCodeBlocks: number;
  missingCodeBlocks: number;
  modifiedCodeBlocks: number;
  details: CodePreservationDetail[];
}

export interface CodePreservationDetail {
  sourceCode: string;
  found: boolean;
  modified: boolean;
  generatedCode: string | null;
  differences: string[];
}

// Formula Preservation
export interface FormulaPreservationCheck {
  status: CheckStatus;
  totalFormulas: number;
  preservedFormulas: number;
  missingFormulas: number;
  modifiedFormulas: number;
  details: FormulaPreservationDetail[];
}

export interface FormulaPreservationDetail {
  sourceFormula: string;
  found: boolean;
  modified: boolean;
  generatedFormula: string | null;
  differences: string[];
}

// Language Consistency
export interface LanguageConsistencyCheck {
  status: CheckStatus;
  targetLanguage: string;
  detectedLanguage: string | null;
  consistencyScore: number; // 0-100, or -1 if unable to detect
  method: 'heuristic' | 'detection_unavailable';
  issues: string[];
}

// Structure Completeness
export interface StructureCompletenessCheck {
  status: CheckStatus;
  requiredSections: string[];
  presentSections: string[];
  missingSections: string[];
  emptySections: string[];
  details: StructureDetail[];
}

export interface StructureDetail {
  section: string;
  required: boolean;
  present: boolean;
  empty: boolean;
  reason: string | null;
}

// ============================================================================
// EVALUATION REQUEST
// ============================================================================

export interface EvaluationRequest {
  sourceContent: string;
  generatedContent: any; // The full generated content object
  targetLanguage: string;
  learnerLevel: 'beginner' | 'intermediate' | 'advanced';
  format: 'simple' | 'detailed' | 'example' | 'algorithm' | 'summary';
  subject?: string;
  topic?: string;
  preserveTerms?: string[];
  learningObjectives?: Array<{
    id: string;
    description: string;
    level: string;
  }>;
  glossaryTerms?: Array<{
    term: string;
    preservationNote?: string;
  }>;
  curriculumContext?: {
    subjectName?: string;
    unitName?: string;
    topicName?: string;
  };
}

// ============================================================================
// METADATA
// ============================================================================

export interface EvaluationMetadata {
  evaluatorVersion: string;
  sourceLength: number;
  generatedLength: number;
  evaluationDuration: number; // milliseconds
  groqApiUsed: boolean;
  groqModel: string | null;
  groqSuccess: boolean;
  groqError: string | null;
  deterministicChecksCompleted: number;
  semanticChecksAttempted: number;
  semanticChecksSucceeded: number;
}

// ============================================================================
// USER INTERACTION
// ============================================================================

export interface UserResolvedIssue {
  checkType: keyof EvaluationChecks;
  issueId: string;
  resolvedBy: 'user';
  resolvedAt: number;
  note: string;
}

export interface EvaluationWithResolutions {
  evaluation: EvaluationResult;
  resolvedIssues: UserResolvedIssue[];
}

// ============================================================================
// SCORING WEIGHTS (for transparency)
// ============================================================================

export interface ScoringWeights {
  objectiveCoverage: number; // e.g., 0.30
  technicalTerminology: number; // e.g., 0.20
  codePreservation: number; // e.g., 0.20
  formulaPreservation: number; // e.g., 0.10
  languageConsistency: number; // e.g., 0.10
  structureCompleteness: number; // e.g., 0.10
}

export const DEFAULT_SCORING_WEIGHTS: ScoringWeights = {
  objectiveCoverage: 0.30,
  technicalTerminology: 0.20,
  codePreservation: 0.20,
  formulaPreservation: 0.10,
  languageConsistency: 0.10,
  structureCompleteness: 0.10,
};
