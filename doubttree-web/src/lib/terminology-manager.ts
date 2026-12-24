/**
 * Terminology Management System
 * Manages technical terms, curriculum-specific vocabulary, and translation preservation
 */

export interface TerminologyEntry {
  id: string;
  term: string;
  definition: string;
  category: string;
  subject: string;
  gradeLevel?: string;
  translations?: Record<string, string>; // language code -> translation
  shouldPreserve: boolean; // Keep in original language during translation
  synonyms?: string[];
  relatedTerms?: string[];
  examples?: string[];
  curriculum?: string[]; // Which curriculum standards use this term
  difficulty: 'easy' | 'medium' | 'hard';
  frequency: number; // How often used
  createdAt: number;
  updatedAt: number;
}

export interface CurriculumStandard {
  id: string;
  name: string;
  code: string; // e.g., "NGSS-MS-PS1-1"
  subject: string;
  gradeLevel: string;
  description: string;
  keywords: string[];
  relatedTerms: string[];
}

export interface TerminologyDatabase {
  terms: Record<string, TerminologyEntry>;
  standards: Record<string, CurriculumStandard>;
  categories: string[];
  subjects: string[];
}

export class TerminologyManager {
  private db: TerminologyDatabase;
  private storageKey = 'doubttree-terminology-db';

  constructor() {
    this.db = this.loadDatabase();
    this.initializeDefaultTerms();
  }

  private loadDatabase(): TerminologyDatabase {
    if (typeof window === 'undefined') {
      return this.getEmptyDatabase();
    }

    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load terminology database:', error);
    }

    return this.getEmptyDatabase();
  }

  private getEmptyDatabase(): TerminologyDatabase {
    return {
      terms: {},
      standards: {},
      categories: ['Programming', 'Mathematics', 'Science', 'Engineering', 'General'],
      subjects: ['Computer Science', 'Physics', 'Chemistry', 'Biology', 'Mathematics']
    };
  }

  private saveDatabase(): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.db));
    } catch (error) {
      console.error('Failed to save terminology database:', error);
    }
  }

  private initializeDefaultTerms(): void {
    // Only initialize if database is empty
    if (Object.keys(this.db.terms).length > 0) return;

    const defaultTerms: Omit<TerminologyEntry, 'id' | 'createdAt' | 'updatedAt'>[] = [
      // Programming Terms
      {
        term: 'Algorithm',
        definition: 'A step-by-step procedure for solving a problem or accomplishing a task',
        category: 'Programming',
        subject: 'Computer Science',
        gradeLevel: 'High School',
        shouldPreserve: true,
        difficulty: 'medium',
        frequency: 100,
        synonyms: ['Procedure', 'Method'],
        examples: ['Sorting algorithm', 'Search algorithm'],
        translations: {
          'es': 'Algoritmo',
          'fr': 'Algorithme',
          'de': 'Algorithmus',
          'hi': 'कलन विधि',
          'te': 'అల్గోరిథం'
        }
      },
      {
        term: 'Variable',
        definition: 'A named storage location in computer memory that holds a value',
        category: 'Programming',
        subject: 'Computer Science',
        gradeLevel: 'Middle School',
        shouldPreserve: false,
        difficulty: 'easy',
        frequency: 150,
        examples: ['int x = 5', 'String name = "John"']
      },
      {
        term: 'Function',
        definition: 'A reusable block of code that performs a specific task',
        category: 'Programming',
        subject: 'Computer Science',
        gradeLevel: 'High School',
        shouldPreserve: false,
        difficulty: 'easy',
        frequency: 120,
        synonyms: ['Method', 'Procedure', 'Subroutine']
      },
      {
        term: 'Array',
        definition: 'A data structure that stores a collection of elements in contiguous memory',
        category: 'Programming',
        subject: 'Computer Science',
        gradeLevel: 'High School',
        shouldPreserve: true,
        difficulty: 'medium',
        frequency: 90
      },
      {
        term: 'Loop',
        definition: 'A programming construct that repeats a block of code multiple times',
        category: 'Programming',
        subject: 'Computer Science',
        gradeLevel: 'Middle School',
        shouldPreserve: false,
        difficulty: 'easy',
        frequency: 110,
        examples: ['for loop', 'while loop', 'do-while loop']
      },
      {
        term: 'Object-Oriented Programming',
        definition: 'A programming paradigm based on objects containing data and methods',
        category: 'Programming',
        subject: 'Computer Science',
        gradeLevel: 'High School',
        shouldPreserve: true,
        difficulty: 'hard',
        frequency: 70,
        synonyms: ['OOP']
      },
      {
        term: 'Recursion',
        definition: 'A technique where a function calls itself to solve smaller instances of a problem',
        category: 'Programming',
        subject: 'Computer Science',
        gradeLevel: 'High School',
        shouldPreserve: true,
        difficulty: 'hard',
        frequency: 60
      },
      {
        term: 'Data Structure',
        definition: 'A specialized format for organizing, storing, and manipulating data',
        category: 'Programming',
        subject: 'Computer Science',
        gradeLevel: 'High School',
        shouldPreserve: true,
        difficulty: 'medium',
        frequency: 80,
        relatedTerms: ['Array', 'Linked List', 'Tree', 'Graph']
      },
      // Mathematics Terms
      {
        term: 'Polynomial',
        definition: 'An algebraic expression consisting of variables and coefficients',
        category: 'Mathematics',
        subject: 'Mathematics',
        gradeLevel: 'High School',
        shouldPreserve: true,
        difficulty: 'medium',
        frequency: 50
      },
      {
        term: 'Derivative',
        definition: 'The rate of change of a function with respect to a variable',
        category: 'Mathematics',
        subject: 'Mathematics',
        gradeLevel: 'High School',
        shouldPreserve: true,
        difficulty: 'hard',
        frequency: 45
      },
      // Science Terms
      {
        term: 'Photosynthesis',
        definition: 'The process by which plants convert light energy into chemical energy',
        category: 'Science',
        subject: 'Biology',
        gradeLevel: 'Middle School',
        shouldPreserve: true,
        difficulty: 'medium',
        frequency: 40
      },
      {
        term: 'Newton\'s Laws',
        definition: 'Three fundamental laws of motion describing the relationship between forces and motion',
        category: 'Science',
        subject: 'Physics',
        gradeLevel: 'High School',
        shouldPreserve: true,
        difficulty: 'medium',
        frequency: 35
      }
    ];

    defaultTerms.forEach(termData => {
      this.addTerm(termData);
    });

    console.log(`✅ Initialized ${defaultTerms.length} default terminology entries`);
  }

  // CRUD Operations
  addTerm(termData: Omit<TerminologyEntry, 'id' | 'createdAt' | 'updatedAt'>): string {
    const id = `term-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const now = Date.now();

    this.db.terms[id] = {
      ...termData,
      id,
      createdAt: now,
      updatedAt: now
    };

    this.saveDatabase();
    return id;
  }

  getTerm(id: string): TerminologyEntry | undefined {
    return this.db.terms[id];
  }

  getTermByName(termName: string): TerminologyEntry | undefined {
    return Object.values(this.db.terms).find(
      term => term.term.toLowerCase() === termName.toLowerCase()
    );
  }

  updateTerm(id: string, updates: Partial<TerminologyEntry>): boolean {
    if (!this.db.terms[id]) return false;

    this.db.terms[id] = {
      ...this.db.terms[id],
      ...updates,
      updatedAt: Date.now()
    };

    this.saveDatabase();
    return true;
  }

  deleteTerm(id: string): boolean {
    if (!this.db.terms[id]) return false;
    delete this.db.terms[id];
    this.saveDatabase();
    return true;
  }

  // Search and Filter
  searchTerms(query: string): TerminologyEntry[] {
    const lowerQuery = query.toLowerCase();
    return Object.values(this.db.terms).filter(term =>
      term.term.toLowerCase().includes(lowerQuery) ||
      term.definition.toLowerCase().includes(lowerQuery) ||
      term.category.toLowerCase().includes(lowerQuery) ||
      term.subject.toLowerCase().includes(lowerQuery)
    );
  }

  getTermsByCategory(category: string): TerminologyEntry[] {
    return Object.values(this.db.terms).filter(
      term => term.category === category
    );
  }

  getTermsBySubject(subject: string): TerminologyEntry[] {
    return Object.values(this.db.terms).filter(
      term => term.subject === subject
    );
  }

  getTermsByGradeLevel(gradeLevel: string): TerminologyEntry[] {
    return Object.values(this.db.terms).filter(
      term => term.gradeLevel === gradeLevel
    );
  }

  getPreservableTerms(): TerminologyEntry[] {
    return Object.values(this.db.terms).filter(
      term => term.shouldPreserve
    );
  }

  // Extract terms from content
  extractTermsFromContent(content: string): TerminologyEntry[] {
    const foundTerms: TerminologyEntry[] = [];
    const allTerms = Object.values(this.db.terms);

    allTerms.forEach(term => {
      const regex = new RegExp(`\\b${term.term}\\b`, 'gi');
      if (regex.test(content)) {
        foundTerms.push(term);
      }

      // Check synonyms
      term.synonyms?.forEach(synonym => {
        const synRegex = new RegExp(`\\b${synonym}\\b`, 'gi');
        if (synRegex.test(content)) {
          foundTerms.push(term);
        }
      });
    });

    // Remove duplicates
    return Array.from(new Set(foundTerms.map(t => t.id))).map(
      id => this.db.terms[id]
    );
  }

  // Get preservation list for translation
  getPreservationListForContent(content: string): string[] {
    const terms = this.extractTermsFromContent(content);
    return terms
      .filter(term => term.shouldPreserve)
      .map(term => term.term);
  }

  // Curriculum Standards
  addStandard(standard: Omit<CurriculumStandard, 'id'>): string {
    const id = `std-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    this.db.standards[id] = { ...standard, id };
    this.saveDatabase();
    return id;
  }

  getStandard(id: string): CurriculumStandard | undefined {
    return this.db.standards[id];
  }

  searchStandards(query: string): CurriculumStandard[] {
    const lowerQuery = query.toLowerCase();
    return Object.values(this.db.standards).filter(std =>
      std.name.toLowerCase().includes(lowerQuery) ||
      std.code.toLowerCase().includes(lowerQuery) ||
      std.description.toLowerCase().includes(lowerQuery)
    );
  }

  // Statistics
  getStatistics(): {
    totalTerms: number;
    termsByCategory: Record<string, number>;
    termsBySubject: Record<string, number>;
    termsByDifficulty: Record<string, number>;
    preservableTerms: number;
    totalStandards: number;
  } {
    const terms = Object.values(this.db.terms);
    
    const termsByCategory: Record<string, number> = {};
    const termsBySubject: Record<string, number> = {};
    const termsByDifficulty: Record<string, number> = {};

    terms.forEach(term => {
      termsByCategory[term.category] = (termsByCategory[term.category] || 0) + 1;
      termsBySubject[term.subject] = (termsBySubject[term.subject] || 0) + 1;
      termsByDifficulty[term.difficulty] = (termsByDifficulty[term.difficulty] || 0) + 1;
    });

    return {
      totalTerms: terms.length,
      termsByCategory,
      termsBySubject,
      termsByDifficulty,
      preservableTerms: terms.filter(t => t.shouldPreserve).length,
      totalStandards: Object.keys(this.db.standards).length
    };
  }

  // Export/Import
  exportDatabase(): Blob {
    const data = JSON.stringify(this.db, null, 2);
    return new Blob([data], { type: 'application/json' });
  }

  async importDatabase(file: File): Promise<boolean> {
    try {
      const text = await file.text();
      const imported = JSON.parse(text) as TerminologyDatabase;
      
      // Validate structure
      if (!imported.terms || !imported.standards) {
        throw new Error('Invalid database format');
      }

      this.db = imported;
      this.saveDatabase();
      return true;
    } catch (error) {
      console.error('Failed to import database:', error);
      return false;
    }
  }

  // Get all categories and subjects
  getCategories(): string[] {
    return this.db.categories;
  }

  getSubjects(): string[] {
    return this.db.subjects;
  }

  getAllTerms(): TerminologyEntry[] {
    return Object.values(this.db.terms);
  }

  getAllStandards(): CurriculumStandard[] {
    return Object.values(this.db.standards);
  }
}

// Singleton instance
export const terminologyManager = new TerminologyManager();
