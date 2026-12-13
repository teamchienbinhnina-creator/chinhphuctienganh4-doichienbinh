import type { QuestionItem } from '../types/curriculum';
import type { AdminQuestionRecord } from '../types/admin';

type OverlayListener = () => void;

class QuestionOverlayStore {
  private customQuestions = new Map<string, AdminQuestionRecord>();
  private overrideQuestions = new Map<string, AdminQuestionRecord>();
  private hiddenIds = new Set<string>();
  private deletedIds = new Set<string>();
  private listeners = new Set<OverlayListener>();
  private version = 0;

  public subscribe(listener: OverlayListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getVersion(): number {
    return this.version;
  }

  public sync(
    records: AdminQuestionRecord[],
    hiddenQuestionIdsFromConfig: string[],
    deletedQuestionIdsFromConfig: string[] = []
  ): void {
    const nextCustom = new Map<string, AdminQuestionRecord>();
    const nextOverride = new Map<string, AdminQuestionRecord>();
    const nextHidden = new Set<string>(hiddenQuestionIdsFromConfig);
    const nextDeleted = new Set<string>(deletedQuestionIdsFromConfig);

    for (const rec of records) {
      if (rec.isHidden) {
        nextHidden.add(rec.id);
      }
      if (rec.origin === 'CUSTOM') {
        nextCustom.set(rec.id, rec);
      } else {
        nextOverride.set(rec.id, rec);
      }
    }

    this.customQuestions = nextCustom;
    this.overrideQuestions = nextOverride;
    this.hiddenIds = nextHidden;
    this.deletedIds = nextDeleted;
    this.version += 1;
    this.listeners.forEach((fn) => fn());
  }

  public isHidden(id: string): boolean {
    return this.hiddenIds.has(id);
  }

  public isDeleted(id: string): boolean {
    return this.deletedIds.has(id);
  }

  public getHiddenIds(): Set<string> {
    return new Set(this.hiddenIds);
  }

  public getDeletedIds(): Set<string> {
    return new Set(this.deletedIds);
  }

  public getOverride(id: string): AdminQuestionRecord | undefined {
    return this.overrideQuestions.get(id);
  }

  public getCustomById(id: string): AdminQuestionRecord | undefined {
    return this.customQuestions.get(id);
  }

  public getAllAdminRecords(): AdminQuestionRecord[] {
    return [
      ...Array.from(this.customQuestions.values()),
      ...Array.from(this.overrideQuestions.values()),
    ];
  }

  public getActiveCustomQuestions(sourceType?: 'OFFICIAL_OUTLINE' | 'EXTENDED_PRACTICE'): QuestionItem[] {
    const list: QuestionItem[] = [];
    for (const rec of this.customQuestions.values()) {
      if (this.deletedIds.has(rec.id)) continue;
      if (rec.isHidden || this.hiddenIds.has(rec.id)) continue;
      if (rec.reviewStatus !== 'APPROVED') continue;
      if (sourceType && rec.sourceType !== sourceType) continue;
      list.push(rec);
    }
    return list;
  }

  /**
   * Applies live Admin edits, removes deleted & hidden questions, and appends matching active custom questions.
   */
  public applyOverlayToList(
    baseList: QuestionItem[],
    options?: {
      appendCustomSource?: 'OFFICIAL_OUTLINE' | 'EXTENDED_PRACTICE';
      unitFilter?: string;
      partFilter?: number;
      includeHidden?: boolean;
      includeDeleted?: boolean;
    }
  ): QuestionItem[] {
    const includeHidden = Boolean(options?.includeHidden);
    const includeDeleted = Boolean(options?.includeDeleted);
    const result: QuestionItem[] = [];
    const seen = new Set<string>();

    for (const base of baseList) {
      if (!includeDeleted && this.deletedIds.has(base.id)) continue;
      if (!includeHidden && this.hiddenIds.has(base.id)) continue;
      const override = this.overrideQuestions.get(base.id);
      const effective: QuestionItem = override ? { ...base, ...override } : base;
      if (!includeHidden && override?.isHidden) continue;
      result.push(effective);
      seen.add(effective.id);
    }

    if (options?.appendCustomSource) {
      for (const rec of this.customQuestions.values()) {
        if (seen.has(rec.id)) continue;
        if (!includeDeleted && this.deletedIds.has(rec.id)) continue;
        if (!includeHidden && (rec.isHidden || this.hiddenIds.has(rec.id))) continue;
        if (rec.reviewStatus !== 'APPROVED') continue;
        if (rec.sourceType !== options.appendCustomSource) continue;
        if (options.unitFilter && rec.unitId !== options.unitFilter) continue;
        if (typeof options.partFilter === 'number' && rec.originalPart !== options.partFilter) continue;
        result.push(rec);
        seen.add(rec.id);
      }
    }

    return result;
  }

  public resolveQuestion(base: QuestionItem | undefined, id: string): QuestionItem | undefined {
    if (this.deletedIds.has(id)) return undefined;
    const custom = this.customQuestions.get(id);
    if (custom) {
      if (custom.isHidden || this.hiddenIds.has(id)) return undefined;
      return custom;
    }
    if (!base) return undefined;
    if (this.hiddenIds.has(id)) return undefined;
    const override = this.overrideQuestions.get(id);
    if (override?.isHidden) return undefined;
    return override ? { ...base, ...override } : base;
  }
}

export const questionOverlayStore = new QuestionOverlayStore();
