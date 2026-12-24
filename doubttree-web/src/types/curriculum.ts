/**
 * Curriculum & Terminology Management Types
 * Priority 2: PS-040 Hackathon Implementation
 */

// ============================================================================
// CURRICULUM HIERARCHY: Subject → Course/Unit → Topic → Learning Objectives
// ============================================================================

export interface LearningObjective {
  id: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  order: number;
}

export interface CurriculumTopic {
  id: string;
  name: string;
  description: string;
  unitId: string;
  subjectId: string;
  objectives: LearningObjective[];
  estimatedHours: number;
  prerequisites: string[]; // Array of topic IDs
  tags: string[];
  createdAt: number;
  updatedAt: number;
  isDemo?: boolean; // Flag for demo data vs. official curriculum
}

export interface CurriculumUnit {
  id: string;
  name: string;
  description: string;
  subjectId: string;
  order: number;
  createdAt: number;
  updatedAt: number;
  isDemo?: boolean;
}

export interface Subject {
  id: string;
  name: string;
  description: string;
  code: string; // e.g., "CS", "MATH", "PHY"
  createdAt: number;
  updatedAt: number;
  isDemo?: boolean;
}

// ============================================================================
// GLOSSARY & TERMINOLOGY
// ============================================================================

export interface GlossaryTerm {
  id: string;
  term: string; // Term in English
  definition: string; // Definition in English
  subjectId: string;
  topicIds: string[]; // Related curriculum topics
  translations: {
    telugu?: string;
    hindi?: string;
    tamil?: string;
    kannada?: string;
    malayalam?: string;
  };
  definitionTranslations: {
    telugu?: string;
    hindi?: string;
    tamil?: string;
    kannada?: string;
    malayalam?: string;
  };
  preservationNote?: string; // Note on why this term should be preserved
  examples: string[]; // Example usage
  relatedTerms: string[]; // IDs of related glossary terms
  createdAt: number;
  updatedAt: number;
  isDemo?: boolean;
}

// ============================================================================
// CURRICULUM CONTEXT FOR GENERATOR
// ============================================================================

export interface CurriculumContext {
  subjectId: string;
  subjectName: string;
  unitId?: string;
  unitName?: string;
  topicId?: string;
  topicName?: string;
  objectives: LearningObjective[];
  relatedTerms: GlossaryTerm[];
}

// ============================================================================
// SEARCH & FILTER
// ============================================================================

export interface CurriculumSearchParams {
  query?: string;
  subjectId?: string;
  level?: 'beginner' | 'intermediate' | 'advanced';
  tags?: string[];
}

export interface GlossarySearchParams {
  query?: string;
  subjectId?: string;
  topicId?: string;
  language?: 'telugu' | 'hindi' | 'tamil' | 'kannada' | 'malayalam';
}

// ============================================================================
// CRUD OPERATION RESULTS
// ============================================================================

export interface CurriculumOperationResult {
  success: boolean;
  message: string;
  data?: Subject | CurriculumUnit | CurriculumTopic | GlossaryTerm;
}

export interface CurriculumBulkOperationResult {
  success: boolean;
  message: string;
  successCount: number;
  failureCount: number;
  errors: string[];
}
