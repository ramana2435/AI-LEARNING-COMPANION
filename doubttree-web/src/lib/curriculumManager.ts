/**
 * Curriculum & Terminology Manager
 * Priority 2: PS-040 Hackathon Implementation
 */

import { dbManager } from './indexeddb';
import type {
  Subject,
  CurriculumUnit,
  CurriculumTopic,
  GlossaryTerm,
  LearningObjective,
  CurriculumContext,
  CurriculumSearchParams,
  GlossarySearchParams,
  CurriculumOperationResult,
  CurriculumBulkOperationResult
} from '@/types/curriculum';

class CurriculumManager {
  // ============================================================================
  // SUBJECT OPERATIONS
  // ============================================================================

  async createSubject(data: Omit<Subject, 'id' | 'createdAt' | 'updatedAt'>): Promise<CurriculumOperationResult> {
    try {
      const subject: Subject = {
        id: `subject_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ...data,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      await dbManager.create('subjects', subject);

      return {
        success: true,
        message: 'Subject created successfully',
        data: subject
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to create subject: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  async getSubject(id: string): Promise<Subject | undefined> {
    return await dbManager.read('subjects', id);
  }

  async getAllSubjects(): Promise<Subject[]> {
    return await dbManager.getAll('subjects');
  }

  async updateSubject(id: string, updates: Partial<Subject>): Promise<CurriculumOperationResult> {
    try {
      const existing = await this.getSubject(id);
      if (!existing) {
        return { success: false, message: 'Subject not found' };
      }

      const updated: Subject = {
        ...existing,
        ...updates,
        id: existing.id, // Preserve ID
        createdAt: existing.createdAt, // Preserve creation time
        updatedAt: Date.now()
      };

      await dbManager.update('subjects', updated);

      return {
        success: true,
        message: 'Subject updated successfully',
        data: updated
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to update subject: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  async deleteSubject(id: string): Promise<CurriculumOperationResult> {
    try {
      // Check for dependent units
      const units = await dbManager.getAll('curriculum_units', 'subjectId', id);
      if (units.length > 0) {
        return {
          success: false,
          message: `Cannot delete subject: ${units.length} unit(s) depend on it`
        };
      }

      await dbManager.delete('subjects', id);

      return {
        success: true,
        message: 'Subject deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to delete subject: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  // ============================================================================
  // CURRICULUM UNIT OPERATIONS
  // ============================================================================

  async createUnit(data: Omit<CurriculumUnit, 'id' | 'createdAt' | 'updatedAt'>): Promise<CurriculumOperationResult> {
    try {
      const unit: CurriculumUnit = {
        id: `unit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ...data,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      await dbManager.create('curriculum_units', unit);

      return {
        success: true,
        message: 'Unit created successfully',
        data: unit
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to create unit: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  async getUnit(id: string): Promise<CurriculumUnit | undefined> {
    return await dbManager.read('curriculum_units', id);
  }

  async getUnitsBySubject(subjectId: string): Promise<CurriculumUnit[]> {
    const units = await dbManager.getAll('curriculum_units', 'subjectId', subjectId);
    return units.sort((a, b) => a.order - b.order);
  }

  async updateUnit(id: string, updates: Partial<CurriculumUnit>): Promise<CurriculumOperationResult> {
    try {
      const existing = await this.getUnit(id);
      if (!existing) {
        return { success: false, message: 'Unit not found' };
      }

      const updated: CurriculumUnit = {
        ...existing,
        ...updates,
        id: existing.id,
        createdAt: existing.createdAt,
        updatedAt: Date.now()
      };

      await dbManager.update('curriculum_units', updated);

      return {
        success: true,
        message: 'Unit updated successfully',
        data: updated
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to update unit: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  async deleteUnit(id: string): Promise<CurriculumOperationResult> {
    try {
      // Check for dependent topics
      const topics = await dbManager.getAll('curriculum_topics', 'unitId', id);
      if (topics.length > 0) {
        return {
          success: false,
          message: `Cannot delete unit: ${topics.length} topic(s) depend on it`
        };
      }

      await dbManager.delete('curriculum_units', id);

      return {
        success: true,
        message: 'Unit deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to delete unit: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  // ============================================================================
  // CURRICULUM TOPIC OPERATIONS
  // ============================================================================

  async createTopic(data: Omit<CurriculumTopic, 'id' | 'createdAt' | 'updatedAt'>): Promise<CurriculumOperationResult> {
    try {
      const topic: CurriculumTopic = {
        id: `topic_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ...data,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      await dbManager.create('curriculum_topics', topic);

      return {
        success: true,
        message: 'Topic created successfully',
        data: topic
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to create topic: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  async getTopic(id: string): Promise<CurriculumTopic | undefined> {
    return await dbManager.read('curriculum_topics', id);
  }

  async getTopicsByUnit(unitId: string): Promise<CurriculumTopic[]> {
    return await dbManager.getAll('curriculum_topics', 'unitId', unitId);
  }

  async getTopicsBySubject(subjectId: string): Promise<CurriculumTopic[]> {
    return await dbManager.getAll('curriculum_topics', 'subjectId', subjectId);
  }

  async updateTopic(id: string, updates: Partial<CurriculumTopic>): Promise<CurriculumOperationResult> {
    try {
      const existing = await this.getTopic(id);
      if (!existing) {
        return { success: false, message: 'Topic not found' };
      }

      const updated: CurriculumTopic = {
        ...existing,
        ...updates,
        id: existing.id,
        createdAt: existing.createdAt,
        updatedAt: Date.now()
      };

      await dbManager.update('curriculum_topics', updated);

      return {
        success: true,
        message: 'Topic updated successfully',
        data: updated
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to update topic: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  async deleteTopic(id: string): Promise<CurriculumOperationResult> {
    try {
      await dbManager.delete('curriculum_topics', id);

      return {
        success: true,
        message: 'Topic deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to delete topic: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  async searchTopics(params: CurriculumSearchParams): Promise<CurriculumTopic[]> {
    let topics = await dbManager.getAll('curriculum_topics');

    if (params.subjectId) {
      topics = topics.filter(t => t.subjectId === params.subjectId);
    }

    if (params.level) {
      topics = topics.filter(t => 
        t.objectives.some(obj => obj.level === params.level)
      );
    }

    if (params.tags && params.tags.length > 0) {
      topics = topics.filter(t => 
        params.tags!.some(tag => t.tags.includes(tag))
      );
    }

    if (params.query) {
      const query = params.query.toLowerCase();
      topics = topics.filter(t =>
        t.name.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    return topics;
  }

  // ============================================================================
  // GLOSSARY OPERATIONS
  // ============================================================================

  async createGlossaryTerm(data: Omit<GlossaryTerm, 'id' | 'createdAt' | 'updatedAt'>): Promise<CurriculumOperationResult> {
    try {
      const term: GlossaryTerm = {
        id: `term_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ...data,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      await dbManager.create('glossary_terms', term);

      return {
        success: true,
        message: 'Glossary term created successfully',
        data: term
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to create glossary term: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  async getGlossaryTerm(id: string): Promise<GlossaryTerm | undefined> {
    return await dbManager.read('glossary_terms', id);
  }

  async getAllGlossaryTerms(): Promise<GlossaryTerm[]> {
    return await dbManager.getAll('glossary_terms');
  }

  async getGlossaryTermsBySubject(subjectId: string): Promise<GlossaryTerm[]> {
    return await dbManager.getAll('glossary_terms', 'subjectId', subjectId);
  }

  async getGlossaryTermsByTopic(topicId: string): Promise<GlossaryTerm[]> {
    return await dbManager.getAll('glossary_terms', 'topicIds', topicId);
  }

  async updateGlossaryTerm(id: string, updates: Partial<GlossaryTerm>): Promise<CurriculumOperationResult> {
    try {
      const existing = await this.getGlossaryTerm(id);
      if (!existing) {
        return { success: false, message: 'Glossary term not found' };
      }

      const updated: GlossaryTerm = {
        ...existing,
        ...updates,
        id: existing.id,
        createdAt: existing.createdAt,
        updatedAt: Date.now()
      };

      await dbManager.update('glossary_terms', updated);

      return {
        success: true,
        message: 'Glossary term updated successfully',
        data: updated
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to update glossary term: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  async deleteGlossaryTerm(id: string): Promise<CurriculumOperationResult> {
    try {
      await dbManager.delete('glossary_terms', id);

      return {
        success: true,
        message: 'Glossary term deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to delete glossary term: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  async searchGlossaryTerms(params: GlossarySearchParams): Promise<GlossaryTerm[]> {
    let terms = await dbManager.getAll('glossary_terms');

    if (params.subjectId) {
      terms = terms.filter(t => t.subjectId === params.subjectId);
    }

    if (params.topicId) {
      terms = terms.filter(t => t.topicIds.includes(params.topicId!));
    }

    if (params.query) {
      const query = params.query.toLowerCase();
      terms = terms.filter(t => {
        // Search in term and definition
        if (t.term.toLowerCase().includes(query) || t.definition.toLowerCase().includes(query)) {
          return true;
        }

        // Search in translations if language specified
        if (params.language && t.translations[params.language]) {
          return t.translations[params.language]!.toLowerCase().includes(query);
        }

        // Search in all translations if no language specified
        if (!params.language) {
          return Object.values(t.translations).some(trans =>
            trans && trans.toLowerCase().includes(query)
          );
        }

        return false;
      });
    }

    return terms;
  }

  // ============================================================================
  // CURRICULUM CONTEXT FOR GENERATOR INTEGRATION
  // ============================================================================

  async getCurriculumContext(topicId: string): Promise<CurriculumContext | null> {
    try {
      const topic = await this.getTopic(topicId);
      if (!topic) return null;

      const [subject, unit, relatedTerms] = await Promise.all([
        this.getSubject(topic.subjectId),
        this.getUnit(topic.unitId),
        this.getGlossaryTermsByTopic(topicId)
      ]);

      if (!subject) return null;

      return {
        subjectId: subject.id,
        subjectName: subject.name,
        unitId: unit?.id,
        unitName: unit?.name,
        topicId: topic.id,
        topicName: topic.name,
        objectives: topic.objectives,
        relatedTerms
      };
    } catch (error) {
      console.error('Failed to get curriculum context:', error);
      return null;
    }
  }

  // ============================================================================
  // BULK OPERATIONS
  // ============================================================================

  async bulkCreateSubjects(subjects: Omit<Subject, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<CurriculumBulkOperationResult> {
    const result: CurriculumBulkOperationResult = {
      success: true,
      message: '',
      successCount: 0,
      failureCount: 0,
      errors: []
    };

    for (const subjectData of subjects) {
      const opResult = await this.createSubject(subjectData);
      if (opResult.success) {
        result.successCount++;
      } else {
        result.failureCount++;
        result.errors.push(opResult.message);
      }
    }

    result.success = result.failureCount === 0;
    result.message = `Created ${result.successCount} subject(s)${result.failureCount > 0 ? `, ${result.failureCount} failed` : ''}`;

    return result;
  }

  async bulkCreateUnits(units: Omit<CurriculumUnit, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<CurriculumBulkOperationResult> {
    const result: CurriculumBulkOperationResult = {
      success: true,
      message: '',
      successCount: 0,
      failureCount: 0,
      errors: []
    };

    for (const unitData of units) {
      const opResult = await this.createUnit(unitData);
      if (opResult.success) {
        result.successCount++;
      } else {
        result.failureCount++;
        result.errors.push(opResult.message);
      }
    }

    result.success = result.failureCount === 0;
    result.message = `Created ${result.successCount} unit(s)${result.failureCount > 0 ? `, ${result.failureCount} failed` : ''}`;

    return result;
  }

  async bulkCreateTopics(topics: Omit<CurriculumTopic, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<CurriculumBulkOperationResult> {
    const result: CurriculumBulkOperationResult = {
      success: true,
      message: '',
      successCount: 0,
      failureCount: 0,
      errors: []
    };

    for (const topicData of topics) {
      const opResult = await this.createTopic(topicData);
      if (opResult.success) {
        result.successCount++;
      } else {
        result.failureCount++;
        result.errors.push(opResult.message);
      }
    }

    result.success = result.failureCount === 0;
    result.message = `Created ${result.successCount} topic(s)${result.failureCount > 0 ? `, ${result.failureCount} failed` : ''}`;

    return result;
  }

  async bulkCreateGlossaryTerms(terms: Omit<GlossaryTerm, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<CurriculumBulkOperationResult> {
    const result: CurriculumBulkOperationResult = {
      success: true,
      message: '',
      successCount: 0,
      failureCount: 0,
      errors: []
    };

    for (const termData of terms) {
      const opResult = await this.createGlossaryTerm(termData);
      if (opResult.success) {
        result.successCount++;
      } else {
        result.failureCount++;
        result.errors.push(opResult.message);
      }
    }

    result.success = result.failureCount === 0;
    result.message = `Created ${result.successCount} glossary term(s)${result.failureCount > 0 ? `, ${result.failureCount} failed` : ''}`;

    return result;
  }

  // ============================================================================
  // HIERARCHY HELPERS
  // ============================================================================

  async getCurriculumHierarchy(subjectId: string): Promise<{
    subject: Subject;
    units: Array<{
      unit: CurriculumUnit;
      topics: CurriculumTopic[];
    }>;
  } | null> {
    try {
      const subject = await this.getSubject(subjectId);
      if (!subject) return null;

      const units = await this.getUnitsBySubject(subjectId);
      const unitsWithTopics = await Promise.all(
        units.map(async (unit) => ({
          unit,
          topics: await this.getTopicsByUnit(unit.id)
        }))
      );

      return {
        subject,
        units: unitsWithTopics
      };
    } catch (error) {
      console.error('Failed to get curriculum hierarchy:', error);
      return null;
    }
  }
}

// Singleton instance
export const curriculumManager = new CurriculumManager();
