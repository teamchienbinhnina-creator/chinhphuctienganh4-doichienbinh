import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  getUnitGrade,
  inferGradesFromClassName,
  type GradeLevel,
  type QuestionItem,
} from '../types/curriculum';
import {
  ALL_FEATURE_IDS,
  ALL_MINI_GAME_IDS,
  ALL_UNIT_IDS,
  ALL_VOCAB_UNIT_IDS,
  DEFAULT_ENABLED_GRADES,
  DEFAULT_GUEST_ALLOWED_FEATURES,
  DEFAULT_GUEST_ALLOWED_GRADES,
  DEFAULT_GUEST_ALLOWED_MINI_GAME_IDS,
  DEFAULT_GUEST_ALLOWED_UNIT_IDS,
  DEFAULT_GUEST_ALLOWED_VOCAB_UNIT_IDS,
  DEFAULT_SITE_CONFIG,
  sanitizeSupportContactUrl,
  sanitizeUnitHeyzineLinks,
  type AdminQuestionRecord,
  type ParsedImportQuestion,
  type QuestionReportReason,
  type QuestionReportRecord,
  type QuestionReportStatus,
  type SiteConfigData,
  type SiteFeatureId,
  type StudentAccount,
  type StudentDevice,
  type StudentRole,
  type StudentStatus,
} from '../types/admin';
import {
  auth,
  db,
  emailToStudentKey,
  getDocCacheFirst,
  handleFirestoreError,
  OperationType,
  sanitizeFirestoreId,
} from './firebase';
import {
  getCurrentDeviceId,
  getCurrentDeviceLabel,
  getCurrentSessionId,
  rotateCurrentSessionId,
} from './deviceIdentity';
import {
  markLoginHeartbeatWritten,
  readPublishedBundleHashes,
  writePublishedBundleHashes,
  type CachedQuestionBundle,
} from './studentCacheService';
import { addOneYearFromMs } from './gmailApprovalService';
import {
  calcEnterpriseReadUnits,
  calcEnterpriseWriteUnits,
  estimatePayloadBytes,
  isQuotaCircuitBreakerActive,
  isQuotaExhaustedError,
  trackCacheHit,
  trackQuotaUsage,
  tripQuotaCircuitBreaker,
} from './quotaTrackerService';

export const PUBLISHED_BUNDLE_CHUNK_SIZE = 120;
export const MAX_ADMIN_STUDENTS_QUERY = 1000;
export const MAX_ADMIN_QUESTIONS_QUERY = 1000;
export const SINGLE_SESSION_LEASE_MS = 25 * 60 * 1000; // 25 min active lease window
export const SESSION_RENEW_INTERVAL_MS = 18 * 60 * 1000; // Renew lease at most once every 18 min (slashes session writes ~45%)

function trunc(val: string | undefined | null, maxLen: number): string {
  return String(val ?? '').trim().slice(0, maxLen);
}

function cleanStringArray(arr: unknown, maxItems: number, maxItemLen = 128): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((v) => String(v ?? '').trim().slice(0, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function cleanGradeArray(arr: unknown, fallback: GradeLevel[]): GradeLevel[] {
  if (!Array.isArray(arr)) return [...fallback];
  const out: GradeLevel[] = [];
  for (const v of arr) {
    const num = Number(v);
    if ((num === 4 || num === 5) && !out.includes(num)) {
      out.push(num);
    }
  }
  return out.length > 0 ? out : [...fallback];
}

const IMAGE_ASSET_SAFE_RE =
  /^(?:[a-zA-Z0-9_\-./]+|https:\/\/[^\s]+|data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+)$/;

function cleanImageAssets(arr: unknown): string[] {
  if (!Array.isArray(arr)) return [];
  const out: string[] = [];
  for (const raw of arr) {
    const val = String(raw ?? '').trim();
    if (!val || val.length > 65_000) continue;
    if (!IMAGE_ASSET_SAFE_RE.test(val)) continue;
    out.push(val);
    if (out.length >= 2) break;
  }
  return out;
}

function toMillis(ts: unknown): number | undefined {
  if (!ts) return undefined;
  if (typeof ts === 'number') return ts;
  if (
    typeof ts === 'object' &&
    ts !== null &&
    'toMillis' in ts &&
    typeof (ts as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return undefined;
}

function cleanDeviceList(raw: unknown, maxItems = 2): StudentDevice[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: StudentDevice[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const deviceId = sanitizeFirestoreId(String(rec.deviceId ?? ''), '').slice(0, 64);
    if (!deviceId || seen.has(deviceId)) continue;
    seen.add(deviceId);
    const label = trunc(String(rec.label ?? 'Thiết bị học tập'), 80) || 'Thiết bị học tập';
    const firstSeenAtMs =
      typeof rec.firstSeenAtMs === 'number' && rec.firstSeenAtMs > 0
        ? Math.floor(rec.firstSeenAtMs)
        : Date.now();
    const lastSeenAtMs =
      typeof rec.lastSeenAtMs === 'number' && rec.lastSeenAtMs >= firstSeenAtMs
        ? Math.floor(rec.lastSeenAtMs)
        : firstSeenAtMs;
    result.push({ deviceId, label, firstSeenAtMs, lastSeenAtMs });
    if (result.length >= maxItems) break;
  }
  return result;
}

// ==================== SITE CONFIG ====================

export function parseSiteConfigSnapshot(raw: Record<string, unknown> | undefined): SiteConfigData {
  if (!raw) return DEFAULT_SITE_CONFIG;
  const enabledGrades = cleanGradeArray(raw.enabledGrades, DEFAULT_ENABLED_GRADES);
  const guestAllowedGrades = cleanGradeArray(raw.guestAllowedGrades, DEFAULT_GUEST_ALLOWED_GRADES);
  const hiddenFeatures = cleanStringArray(raw.hiddenFeatures, 30).filter((id): id is SiteFeatureId =>
    (ALL_FEATURE_IDS as string[]).includes(id)
  );
  const hiddenUnitIds = cleanStringArray(raw.hiddenUnitIds, 80).filter((id) =>
    ALL_UNIT_IDS.includes(id)
  );
  const hiddenQuestionIds = cleanStringArray(raw.hiddenQuestionIds, 1000);
  const deletedQuestionIds = cleanStringArray(raw.deletedQuestionIds, 1000);
  const hiddenMiniGameIds = cleanStringArray(raw.hiddenMiniGameIds, 20);
  const hiddenBossIds = cleanStringArray(raw.hiddenBossIds, 20);
  const defaultMaxDevices: 1 | 2 = raw.defaultMaxDevices === 1 ? 1 : 2;
  const contentVersion =
    typeof raw.contentVersion === 'number' && Number.isFinite(raw.contentVersion)
      ? Math.max(0, Math.min(1_000_000_000, Math.floor(raw.contentVersion)))
      : 0;
  const bundleChunkCount =
    typeof raw.bundleChunkCount === 'number' && Number.isFinite(raw.bundleChunkCount)
      ? Math.max(0, Math.min(20, Math.floor(raw.bundleChunkCount)))
      : 0;
  const bundleChunkHashes = Array.isArray(raw.bundleChunkHashes)
    ? cleanStringArray(raw.bundleChunkHashes, 20, 40)
    : undefined;
  const guestAllowedFeatures = Array.isArray(raw.guestAllowedFeatures)
    ? cleanStringArray(raw.guestAllowedFeatures, 30).filter((id): id is SiteFeatureId =>
        (ALL_FEATURE_IDS as string[]).includes(id)
      )
    : [...DEFAULT_GUEST_ALLOWED_FEATURES];
  const guestAllowedUnitIds = Array.isArray(raw.guestAllowedUnitIds)
    ? cleanStringArray(raw.guestAllowedUnitIds, 80).filter((id) => ALL_UNIT_IDS.includes(id))
    : [...DEFAULT_GUEST_ALLOWED_UNIT_IDS];
  const guestAllowedMiniGameIds = Array.isArray(raw.guestAllowedMiniGameIds)
    ? cleanStringArray(raw.guestAllowedMiniGameIds, 20).filter((id) =>
        ALL_MINI_GAME_IDS.includes(id)
      )
    : [...DEFAULT_GUEST_ALLOWED_MINI_GAME_IDS];
  const hiddenVocabUnitIds = cleanStringArray(raw.hiddenVocabUnitIds, 50).filter((id) =>
    ALL_VOCAB_UNIT_IDS.includes(id)
  );
  const guestAllowedVocabUnitIds = Array.isArray(raw.guestAllowedVocabUnitIds)
    ? cleanStringArray(raw.guestAllowedVocabUnitIds, 50).filter((id) =>
        ALL_VOCAB_UNIT_IDS.includes(id)
      )
    : [...DEFAULT_GUEST_ALLOWED_VOCAB_UNIT_IDS];
  return {
    enabledGrades,
    guestAllowedGrades,
    hiddenFeatures,
    hiddenUnitIds,
    hiddenQuestionIds,
    deletedQuestionIds,
    hiddenMiniGameIds,
    hiddenBossIds,
    hiddenVocabUnitIds,
    requireStudentLogin:
      typeof raw.requireStudentLogin === 'boolean' ? raw.requireStudentLogin : true,
    guestAccessEnabled: Boolean(raw.guestAccessEnabled),
    guestAllowedFeatures,
    guestAllowedUnitIds,
    guestAllowedMiniGameIds,
    guestAllowedVocabUnitIds,
    allowSelfRequestAccess:
      typeof raw.allowSelfRequestAccess === 'boolean' ? raw.allowSelfRequestAccess : false,
    defaultMaxDevices,
    contentVersion,
    bundleChunkCount,
    bundleChunkHashes:
      bundleChunkHashes && bundleChunkHashes.length > 0 ? bundleChunkHashes : undefined,
    announcementEnabled: Boolean(raw.announcementEnabled),
    announcementText: trunc(typeof raw.announcementText === 'string' ? raw.announcementText : '', 400),
    supportContactLabel:
      trunc(typeof raw.supportContactLabel === 'string' ? raw.supportContactLabel : '', 80) ||
      DEFAULT_SITE_CONFIG.supportContactLabel,
    supportContactUrl: sanitizeSupportContactUrl(raw.supportContactUrl),
    unitHeyzineLinks: sanitizeUnitHeyzineLinks(raw.unitHeyzineLinks),
  };
}

export async function fetchSiteConfigOnce(options?: {
  forceServer?: boolean;
}): Promise<SiteConfigData> {
  const path = 'siteConfig/global';
  try {
    const { snap, fromCache } = await getDocCacheFirst(doc(db, 'siteConfig', 'global'), {
      preferCache: !options?.forceServer && isQuotaCircuitBreakerActive(),
      fallbackToStaleCacheOnError: true,
    });
    const cfgBytes = snap.exists() ? estimatePayloadBytes(snap.data(), 1024) : 256;
    if (fromCache) {
      trackCacheHit('siteConfig', 'siteConfig/global', 'Firestore-IDB');
    } else {
      trackQuotaUsage({
        readUnits: snap.exists() ? calcEnterpriseReadUnits(cfgBytes) : 1,
        category: 'studentAuth',
        group: 'siteConfig',
        op: 'getDoc',
        target: 'siteConfig/global',
        bytes: cfgBytes,
      });
    }
    if (!snap.exists()) return DEFAULT_SITE_CONFIG;
    return parseSiteConfigSnapshot(snap.data() as Record<string, unknown>);
  } catch (error) {
    if (isQuotaExhaustedError(error)) {
      tripQuotaCircuitBreaker();
    }
    console.warn('Could not load siteConfig once:', path, error);
    return DEFAULT_SITE_CONFIG;
  }
}

export async function writeSiteConfig(nextConfig: SiteConfigData): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Cần đăng nhập tài khoản Quản trị để lưu cấu hình.');

  const path = 'siteConfig/global';
  const payload = {
    enabledGrades: cleanGradeArray(nextConfig.enabledGrades, DEFAULT_ENABLED_GRADES),
    guestAllowedGrades: cleanGradeArray(
      nextConfig.guestAllowedGrades,
      DEFAULT_GUEST_ALLOWED_GRADES
    ),
    hiddenFeatures: cleanStringArray(Array.from(new Set(nextConfig.hiddenFeatures || [])), 30),
    hiddenUnitIds: cleanStringArray(Array.from(new Set(nextConfig.hiddenUnitIds || [])), 80),
    hiddenQuestionIds: cleanStringArray(Array.from(new Set(nextConfig.hiddenQuestionIds || [])), 1000),
    deletedQuestionIds: cleanStringArray(Array.from(new Set(nextConfig.deletedQuestionIds || [])), 1000),
    hiddenMiniGameIds: cleanStringArray(Array.from(new Set(nextConfig.hiddenMiniGameIds || [])), 20),
    hiddenBossIds: cleanStringArray(Array.from(new Set(nextConfig.hiddenBossIds || [])), 20),
    hiddenVocabUnitIds: cleanStringArray(Array.from(new Set(nextConfig.hiddenVocabUnitIds || [])), 50),
    requireStudentLogin: Boolean(nextConfig.requireStudentLogin),
    guestAccessEnabled: Boolean(nextConfig.guestAccessEnabled),
    guestAllowedFeatures: cleanStringArray(Array.from(new Set(nextConfig.guestAllowedFeatures || [])), 30),
    guestAllowedUnitIds: cleanStringArray(Array.from(new Set(nextConfig.guestAllowedUnitIds || [])), 80),
    guestAllowedMiniGameIds: cleanStringArray(Array.from(new Set(nextConfig.guestAllowedMiniGameIds || [])), 20),
    guestAllowedVocabUnitIds: cleanStringArray(Array.from(new Set(nextConfig.guestAllowedVocabUnitIds || [])), 50),
    allowSelfRequestAccess: Boolean(nextConfig.allowSelfRequestAccess),
    defaultMaxDevices: nextConfig.defaultMaxDevices === 1 ? 1 : 2,
    contentVersion: Math.max(0, Math.min(1_000_000_000, Math.floor(nextConfig.contentVersion || 0))),
    bundleChunkCount: Math.max(0, Math.min(20, Math.floor(nextConfig.bundleChunkCount || 0))),
    ...(Array.isArray(nextConfig.bundleChunkHashes) && nextConfig.bundleChunkHashes.length > 0
      ? { bundleChunkHashes: cleanStringArray(nextConfig.bundleChunkHashes, 20, 40) }
      : {}),
    announcementEnabled: Boolean(nextConfig.announcementEnabled),
    announcementText: trunc(nextConfig.announcementText, 400),
    supportContactLabel:
      trunc(nextConfig.supportContactLabel, 80) || DEFAULT_SITE_CONFIG.supportContactLabel,
    supportContactUrl: sanitizeSupportContactUrl(nextConfig.supportContactUrl),
    unitHeyzineLinks: sanitizeUnitHeyzineLinks(nextConfig.unitHeyzineLinks),
    updatedAt: serverTimestamp(),
    updatedByUid: sanitizeFirestoreId(uid, 'admin'),
  };

  try {
    await setDoc(doc(db, 'siteConfig', 'global'), payload);
    const cfgWriteBytes = estimatePayloadBytes(payload, 1024);
    trackQuotaUsage({
      writeUnits: calcEnterpriseWriteUnits(cfgWriteBytes),
      category: 'adminOps',
      group: 'siteConfig',
      op: 'setDoc',
      target: 'siteConfig/global',
      bytes: cfgWriteBytes,
    });
  } catch (error) {
    console.error('writeSiteConfig diagnostics:', {
      enabledGrades: payload.enabledGrades,
      guestAllowedGrades: payload.guestAllowedGrades,
      counts: {
        hiddenFeatures: payload.hiddenFeatures.length,
        hiddenUnitIds: payload.hiddenUnitIds.length,
        hiddenQuestionIds: payload.hiddenQuestionIds.length,
        deletedQuestionIds: payload.deletedQuestionIds.length,
        guestAllowedUnitIds: payload.guestAllowedUnitIds.length,
        guestAllowedVocabUnitIds: payload.guestAllowedVocabUnitIds.length,
        heyzineKeys: Object.keys(payload.unitHeyzineLinks).length,
      },
      supportContactUrlLen: payload.supportContactUrl.length,
      updatedByUidMatchesAuth: payload.updatedByUid === uid,
    });
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ==================== ADMIN QUESTIONS (CUSTOM + OVERRIDES) ====================

export function parseAdminQuestionDoc(raw: Record<string, unknown>): AdminQuestionRecord | null {
  if (!raw || typeof raw.id !== 'string' || typeof raw.questionText !== 'string') return null;
  const unitId = typeof raw.unitId === 'string' ? raw.unitId : 'unit-1';
  const grade: GradeLevel = raw.grade === 5 ? 5 : raw.grade === 4 ? 4 : getUnitGrade(unitId);
  const rec: AdminQuestionRecord = {
    id: raw.id,
    grade,
    origin: raw.origin === 'BUILTIN_OVERRIDE' ? 'BUILTIN_OVERRIDE' : 'CUSTOM',
    isHidden: Boolean(raw.isHidden),
    sourceType: raw.sourceType === 'OFFICIAL_OUTLINE' ? 'OFFICIAL_OUTLINE' : 'EXTENDED_PRACTICE',
    sourceDocument: typeof raw.sourceDocument === 'string' ? raw.sourceDocument : 'Admin Bank',
    sourcePage: typeof raw.sourcePage === 'number' ? raw.sourcePage : 1,
    originalPart: typeof raw.originalPart === 'number' ? raw.originalPart : 0,
    originalQuestionNumber: typeof raw.originalQuestionNumber === 'number' ? raw.originalQuestionNumber : 1,
    rawSource: typeof raw.rawSource === 'string' ? raw.rawSource : '',
    unitId,
    skillId: typeof raw.skillId === 'string' ? raw.skillId : 'admin-custom',
    questionType: (typeof raw.questionType === 'string'
      ? raw.questionType
      : 'MultipleChoice') as QuestionItem['questionType'],
    difficulty: (raw.difficulty === 2 || raw.difficulty === 3 ? raw.difficulty : 1) as 1 | 2 | 3,
    instruction: typeof raw.instruction === 'string' ? raw.instruction : '',
    questionText: raw.questionText,
    explanationVi: typeof raw.explanationVi === 'string' ? raw.explanationVi : '',
    grammarPoint: typeof raw.grammarPoint === 'string' ? raw.grammarPoint : '',
    vocabularyTags: Array.isArray(raw.vocabularyTags) ? (raw.vocabularyTags as string[]) : [],
    gradingPolicy: (typeof raw.gradingPolicy === 'string'
      ? raw.gradingPolicy
      : 'EXACT') as QuestionItem['gradingPolicy'],
    reviewStatus: (typeof raw.reviewStatus === 'string'
      ? raw.reviewStatus
      : 'APPROVED') as QuestionItem['reviewStatus'],
    isExample: Boolean(raw.isExample),
    version: typeof raw.version === 'string' ? raw.version : '1.0',
    updatedByUid: typeof raw.updatedByUid === 'string' ? raw.updatedByUid : undefined,
  };

  if (Array.isArray(raw.options)) rec.options = raw.options as QuestionItem['options'];
  if (Array.isArray(raw.correctOptionIds)) rec.correctOptionIds = raw.correctOptionIds as string[];
  if (Array.isArray(raw.acceptedAnswers)) rec.acceptedAnswers = raw.acceptedAnswers as string[];
  if (Array.isArray(raw.wordTokens)) rec.wordTokens = raw.wordTokens as string[];
  if (Array.isArray(raw.letterTiles)) rec.letterTiles = raw.letterTiles as string[];
  if (Array.isArray(raw.wordBank)) rec.wordBank = raw.wordBank as string[];
  if (Array.isArray(raw.sentenceSegments)) rec.sentenceSegments = raw.sentenceSegments as string[];
  if (typeof raw.missingLetterTemplate === 'string') rec.missingLetterTemplate = raw.missingLetterTemplate;
  if (typeof raw.passageId === 'string') rec.passageId = raw.passageId;
  if (typeof raw.audioScript === 'string') rec.audioScript = raw.audioScript;
  if (typeof raw.wordFormBase === 'string') rec.wordFormBase = raw.wordFormBase;
  if (Array.isArray(raw.imageAssets)) {
    const cleaned = cleanImageAssets(raw.imageAssets);
    if (cleaned.length > 0) rec.imageAssets = cleaned;
  }

  return rec;
}

export const PUBLISHED_BUNDLE_SCHEMA_VERSION = 'v2-compact-buckets';

/**
 * Compact bundle serializer: strips dead/redundant fields (`rawSource` duplicates `questionText`
 * and is never rendered to students) and omits default values that `parseAdminQuestionDoc` restores
 * automatically. Cuts publishedBundles payload size by ~45-60% for both Admin writes & Student reads.
 */
function serializeQuestionForBundle(q: AdminQuestionRecord): Record<string, unknown> {
  const inferredGrade = getUnitGrade(q.unitId);
  const actualGrade = q.grade === 5 ? 5 : inferredGrade;
  const out: Record<string, unknown> = {
    id: q.id,
    unitId: q.unitId,
    questionText: trunc(q.questionText, 1500),
  };

  if (actualGrade !== inferredGrade) out.grade = actualGrade;
  if (q.origin === 'BUILTIN_OVERRIDE') out.origin = q.origin;
  if (q.sourceType === 'OFFICIAL_OUTLINE') out.sourceType = q.sourceType;

  const srcDoc = trunc(q.sourceDocument, 200);
  if (srcDoc && srcDoc !== 'Admin Bank') out.sourceDocument = srcDoc;
  if (q.sourcePage && q.sourcePage !== 1) out.sourcePage = q.sourcePage;
  if (q.originalPart && q.originalPart !== 0) out.originalPart = q.originalPart;
  if (q.originalQuestionNumber && q.originalQuestionNumber !== 1) {
    out.originalQuestionNumber = q.originalQuestionNumber;
  }

  const skillId = trunc(q.skillId, 64);
  if (skillId && skillId !== 'admin-custom') out.skillId = skillId;
  if (q.questionType && q.questionType !== 'MultipleChoice') out.questionType = q.questionType;
  if (q.difficulty && q.difficulty !== 1) out.difficulty = q.difficulty;

  const instruction = trunc(q.instruction, 300);
  if (instruction) out.instruction = instruction;
  const explanationVi = trunc(q.explanationVi, 1500);
  if (explanationVi) out.explanationVi = explanationVi;
  const grammarPoint = trunc(q.grammarPoint, 200);
  if (grammarPoint) out.grammarPoint = grammarPoint;

  const vocabTags = cleanStringArray(q.vocabularyTags, 20, 48);
  if (vocabTags.length > 0) out.vocabularyTags = vocabTags;
  if (q.gradingPolicy && q.gradingPolicy !== 'EXACT') out.gradingPolicy = q.gradingPolicy;
  if (q.reviewStatus && q.reviewStatus !== 'APPROVED') out.reviewStatus = q.reviewStatus;
  if (q.isExample) out.isExample = true;
  const version = trunc(q.version, 32);
  if (version && version !== '1.0') out.version = version;

  if (Array.isArray(q.options) && q.options.length > 0) out.options = q.options.slice(0, 8);
  if (Array.isArray(q.correctOptionIds) && q.correctOptionIds.length > 0)
    out.correctOptionIds = q.correctOptionIds.slice(0, 8);
  if (Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length > 0)
    out.acceptedAnswers = q.acceptedAnswers.slice(0, 20);
  if (Array.isArray(q.wordTokens) && q.wordTokens.length > 0) out.wordTokens = q.wordTokens.slice(0, 40);
  if (Array.isArray(q.letterTiles) && q.letterTiles.length > 0)
    out.letterTiles = q.letterTiles.slice(0, 40);
  if (Array.isArray(q.wordBank) && q.wordBank.length > 0) out.wordBank = q.wordBank.slice(0, 20);
  if (Array.isArray(q.sentenceSegments) && q.sentenceSegments.length > 0)
    out.sentenceSegments = q.sentenceSegments.slice(0, 20);
  if (q.missingLetterTemplate) out.missingLetterTemplate = trunc(q.missingLetterTemplate, 120);
  if (q.passageId) out.passageId = trunc(q.passageId, 128);
  if (q.audioScript) out.audioScript = trunc(q.audioScript, 1000);
  if (q.wordFormBase) out.wordFormBase = trunc(q.wordFormBase, 80);
  if (Array.isArray(q.imageAssets) && q.imageAssets.length > 0) {
    const cleaned = cleanImageAssets(q.imageAssets);
    if (cleaned.length > 0) out.imageAssets = cleaned;
  }
  return out;
}

/**
 * Deterministic Grade + Unit-Group bucket index (0..7) so editing/inserting a question in
 * one Unit NEVER shifts chunk boundaries of other Units — preserving 85-95% unchanged chunks!
 */
function getStableBundleBucketIndex(q: AdminQuestionRecord): number {
  const grade = q.grade === 5 ? 5 : getUnitGrade(q.unitId);
  const baseOffset = grade === 5 ? 4 : 0;
  const match = String(q.unitId || '').match(/unit-(\d+)/i);
  if (!match) return baseOffset + 3; // Reviews, exams, or misc grouped with U16-20
  const unitNum = Number(match[1]);
  if (!Number.isFinite(unitNum) || unitNum <= 5) return baseOffset + 0;
  if (unitNum <= 10) return baseOffset + 1;
  if (unitNum <= 15) return baseOffset + 2;
  return baseOffset + 3;
}

function packQuestionsIntoStableChunks(
  visibleQuestions: AdminQuestionRecord[]
): Record<string, unknown>[][] {
  const maxChunks = 20;
  const buckets: AdminQuestionRecord[][] = Array.from({ length: 8 }, () => []);
  for (const q of visibleQuestions) {
    buckets[getStableBundleBucketIndex(q)].push(q);
  }

  const buildWithLimits = (maxItemsPerChunk: number, maxBytesPerChunk: number): Record<string, unknown>[][] => {
    const out: Record<string, unknown>[][] = [];
    for (const bucket of buckets) {
      if (bucket.length === 0) continue;
      bucket.sort((a, b) => a.id.localeCompare(b.id));
      let current: Record<string, unknown>[] = [];
      let currentBytes = 0;
      for (const q of bucket) {
        const serialized = serializeQuestionForBundle(q);
        const estBytes = estimatePayloadBytes(serialized, 512);
        if (
          current.length > 0 &&
          (current.length >= maxItemsPerChunk || currentBytes + estBytes > maxBytesPerChunk)
        ) {
          out.push(current);
          current = [];
          currentBytes = 0;
        }
        current.push(serialized);
        currentBytes += estBytes;
      }
      if (current.length > 0) {
        out.push(current);
      }
    }
    return out;
  };

  // Prefer compact ~380 KiB chunks for granular diffing; fall back to denser packing if > 20 chunks
  let packed = buildWithLimits(PUBLISHED_BUNDLE_CHUNK_SIZE, 380_000);
  if (packed.length > maxChunks) {
    packed = buildWithLimits(145, 620_000).slice(0, maxChunks);
  }
  return packed;
}

/**
 * Fast deterministic FNV-1a 32-bit hex hash for comparing serialized chunks
 * so unchanged /publishedBundles/chunk_{i} documents are NEVER rewritten.
 */
function fnv1aHash(str: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `${(h >>> 0).toString(16)}_${str.length}`;
}

export function computeVisibleBundleHash(visibleQuestions: AdminQuestionRecord[]): string {
  const chunks = packQuestionsIntoStableChunks(visibleQuestions);
  const chunkHashes = chunks.map((chunk) => fnv1aHash(JSON.stringify(chunk)));
  return fnv1aHash(`${PUBLISHED_BUNDLE_SCHEMA_VERSION}|${JSON.stringify(chunkHashes)}`);
}

export async function fetchAllAdminQuestionsOnce(): Promise<AdminQuestionRecord[]> {
  const path = 'adminQuestions';
  try {
    const q = query(collection(db, path), limit(MAX_ADMIN_QUESTIONS_QUERY));
    const snap = await getDocs(q);
    const list: AdminQuestionRecord[] = [];
    let readUnits = 0;
    let totalBytes = 0;
    snap.forEach((docSnap) => {
      const raw = docSnap.data() as Record<string, unknown>;
      const docBytes = estimatePayloadBytes(raw, 1024);
      totalBytes += docBytes;
      readUnits += calcEnterpriseReadUnits(docBytes);
      const parsed = parseAdminQuestionDoc(raw);
      if (parsed) list.push(parsed);
    });
    trackQuotaUsage({
      readUnits: Math.max(1, readUnits),
      category: 'adminOps',
      group: 'adminQuestions',
      op: 'getDocs',
      target: `adminQuestions (${list.length} câu)`,
      bytes: totalBytes,
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Ultra-light Admin Drafts Query (Free-Tier Optimization):
 * When `publishedBundles` already supplies 100% of visible custom/override questions,
 * Admin only needs to fetch hidden drafts (`isHidden == true`), typically 0-20 docs
 * (~1-15 Read Units instead of scanning 800+ individual docs in `adminQuestions`!).
 */
export async function fetchHiddenAdminQuestionsOnce(): Promise<AdminQuestionRecord[]> {
  const path = 'adminQuestions';
  try {
    const q = query(collection(db, path), where('isHidden', '==', true), limit(300));
    const snap = await getDocs(q);
    const list: AdminQuestionRecord[] = [];
    let readUnits = 0;
    let totalBytes = 0;
    snap.forEach((docSnap) => {
      const raw = docSnap.data() as Record<string, unknown>;
      const docBytes = estimatePayloadBytes(raw, 1024);
      totalBytes += docBytes;
      readUnits += calcEnterpriseReadUnits(docBytes);
      const parsed = parseAdminQuestionDoc(raw);
      if (parsed) list.push(parsed);
    });
    trackQuotaUsage({
      readUnits: Math.max(1, readUnits),
      category: 'adminOps',
      group: 'adminQuestions',
      op: 'getDocs(hidden)',
      target: `adminQuestions [chỉ câu ẩn: ${list.length} câu]`,
      bytes: totalBytes,
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface BundlePublishResult {
  chunkCount: number;
  chunkHashes: string[];
  chunkItems: Record<number, AdminQuestionRecord[]>;
  writtenChunks: number;
  skippedChunks: number;
  deletedChunks: number;
  writeUnits: number;
  totalBytes: number;
}

/**
 * Free-Tier Optimization #1 (Upgraded with Compact v2 Serialization + Stable Grade/Unit Bucketing):
 * Packs visible admin questions into deterministic Grade/Unit-group chunks (/publishedBundles/chunk_{i}).
 * Compares per-chunk hashes so ONLY chunks that actually changed are written to Firestore —
 * cutting bundle write units by 85–100% and shrinking Student/Admin bundle downloads by ~45–60%!
 */
export async function publishQuestionBundleToFirestore(
  visibleQuestions: AdminQuestionRecord[],
  nextContentVersion: number,
  previousChunkCount: number,
  options?: { forceAll?: boolean }
): Promise<BundlePublishResult> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Cần đăng nhập tài khoản Quản trị để xuất bản gói dữ liệu.');

  const safeUid = sanitizeFirestoreId(uid, 'admin');
  const maxChunks = 20;
  const chunks = packQuestionsIntoStableChunks(visibleQuestions);

  const rawPrevHashes = options?.forceAll ? null : readPublishedBundleHashes();
  const prevHashState =
    rawPrevHashes && rawPrevHashes.schemaVersion === PUBLISHED_BUNDLE_SCHEMA_VERSION
      ? rawPrevHashes
      : null;

  const nextChunkHashes: Record<number, string> = {};
  const batch = writeBatch(db);
  let writtenChunks = 0;
  let skippedChunks = 0;
  let totalWriteUnits = 0;
  let totalBytes = 0;

  chunks.forEach((chunkQuestions, idx) => {
    const chunkJson = JSON.stringify(chunkQuestions);
    const chunkHash = fnv1aHash(chunkJson);
    nextChunkHashes[idx] = chunkHash;

    const isUnchanged =
      !options?.forceAll &&
      prevHashState !== null &&
      idx < previousChunkCount &&
      prevHashState.chunkHashes[idx] === chunkHash;

    if (isUnchanged) {
      skippedChunks += 1;
      return;
    }

    const bundleRef = doc(db, 'publishedBundles', `chunk_${idx}`);
    batch.set(bundleRef, {
      chunkIndex: idx,
      contentVersion: nextContentVersion,
      questions: chunkQuestions,
      updatedAt: serverTimestamp(),
      updatedByUid: safeUid,
    });
    const estChunkBytes = Math.max(1024, Math.round(chunkJson.length * 1.1) + 384);
    writtenChunks += 1;
    totalBytes += estChunkBytes;
    totalWriteUnits += calcEnterpriseWriteUnits(estChunkBytes);
  });

  // Delete obsolete trailing chunks if total chunk count decreased
  const prevCount = Math.min(maxChunks, Math.max(0, previousChunkCount));
  let deletedChunks = 0;
  for (let oldIdx = chunks.length; oldIdx < prevCount; oldIdx += 1) {
    batch.delete(doc(db, 'publishedBundles', `chunk_${oldIdx}`));
    deletedChunks += 1;
  }
  totalWriteUnits += deletedChunks;

  const visibleHash = fnv1aHash(
    `${PUBLISHED_BUNDLE_SCHEMA_VERSION}|${JSON.stringify(
      chunks.map((_, idx) => nextChunkHashes[idx])
    )}`
  );

  try {
    if (writtenChunks > 0 || deletedChunks > 0) {
      await batch.commit();
      trackQuotaUsage({
        writeUnits: totalWriteUnits,
        category: 'adminOps',
        group: 'bundleSync',
        op: 'writeBatch',
        target: `publishedBundles (${writtenChunks} ghi, ${skippedChunks} giữ nguyên${deletedChunks > 0 ? `, ${deletedChunks} xóa` : ''})`,
        bytes: totalBytes,
      });
    }
    writePublishedBundleHashes({
      schemaVersion: PUBLISHED_BUNDLE_SCHEMA_VERSION,
      contentVersion: nextContentVersion,
      visibleHash,
      chunkHashes: nextChunkHashes,
    });
    const orderedChunkHashes = chunks.map((_, idx) => nextChunkHashes[idx] || '');
    const chunkItemsMap: Record<number, AdminQuestionRecord[]> = {};
    chunks.forEach((chunkRawList, idx) => {
      const parsedChunk: AdminQuestionRecord[] = [];
      for (const item of chunkRawList) {
        const parsed = parseAdminQuestionDoc(item);
        if (parsed) parsedChunk.push(parsed);
      }
      chunkItemsMap[idx] = parsedChunk;
    });
    return {
      chunkCount: chunks.length,
      chunkHashes: orderedChunkHashes,
      chunkItems: chunkItemsMap,
      writtenChunks,
      skippedChunks,
      deletedChunks,
      writeUnits: totalWriteUnits,
      totalBytes,
    };
  } catch (error) {
    if (isQuotaExhaustedError(error)) {
      tripQuotaCircuitBreaker();
    }
    handleFirestoreError(error, OperationType.WRITE, 'publishedBundles');
  }
}

export interface BundleFetchResult {
  ok: boolean;
  items: AdminQuestionRecord[];
  chunkItems: Record<number, AdminQuestionRecord[]>;
  chunkHashes?: string[];
  fetchedChunksCount: number;
  reusedChunksCount: number;
}

/**
 * Incremental Per-Chunk Bundle Downloader (Slashes Student Read Units by 85–95% on content updates!):
 * When `expectedChunkHashes` is available in siteConfig/global and the student already has a cached
 * per-chunk bundle in IndexedDB, ONLY downloads the specific `chunk_{i}` docs whose hash changed,
 * reusing all unchanged chunks straight from IndexedDB at 0 Read Units!
 */
export async function fetchPublishedQuestionBundles(
  chunkCount: number,
  options?: {
    expectedVersion?: number;
    expectedChunkHashes?: string[];
    cachedBundle?: CachedQuestionBundle | null;
  }
): Promise<BundleFetchResult> {
  const safeCount = Math.max(0, Math.min(20, Math.floor(chunkCount || 0)));
  if (safeCount === 0) {
    return {
      ok: true,
      items: [],
      chunkItems: {},
      chunkHashes: [],
      fetchedChunksCount: 0,
      reusedChunksCount: 0,
    };
  }

  const expectedVersion =
    typeof options?.expectedVersion === 'number' && options.expectedVersion > 0
      ? options.expectedVersion
      : undefined;
  const expectedHashes =
    Array.isArray(options?.expectedChunkHashes) && options.expectedChunkHashes.length === safeCount
      ? options.expectedChunkHashes
      : undefined;
  const prevHashes = options?.cachedBundle?.chunkHashes;
  const prevChunkItems = options?.cachedBundle?.chunkItems;

  const chunkItemsOut: Record<number, AdminQuestionRecord[]> = {};
  const indicesToFetch: number[] = [];
  let reusedChunksCount = 0;

  for (let idx = 0; idx < safeCount; idx += 1) {
    const canReuse =
      Boolean(expectedHashes) &&
      Array.isArray(prevHashes) &&
      prevChunkItems !== undefined &&
      Array.isArray(prevChunkItems[idx]) &&
      prevHashes[idx] === expectedHashes![idx];

    if (canReuse) {
      chunkItemsOut[idx] = prevChunkItems![idx];
      reusedChunksCount += 1;
    } else {
      indicesToFetch.push(idx);
    }
  }

  if (indicesToFetch.length === 0) {
    const mergedAll: AdminQuestionRecord[] = [];
    for (let idx = 0; idx < safeCount; idx += 1) {
      mergedAll.push(...(chunkItemsOut[idx] || []));
    }
    return {
      ok: true,
      items: mergedAll,
      chunkItems: chunkItemsOut,
      chunkHashes: expectedHashes,
      fetchedChunksCount: 0,
      reusedChunksCount,
    };
  }

  try {
    const results = await Promise.all(
      indicesToFetch.map((idx) => {
        const expectedChunkHash = expectedHashes?.[idx];
        return getDocCacheFirst(doc(db, 'publishedBundles', `chunk_${idx}`), {
          preferCache: Boolean(expectedVersion || expectedChunkHash || isQuotaCircuitBreakerActive()),
          fallbackToStaleCacheOnError: true,
          isValidCached: (snap) => {
            if (!snap.exists()) return false;
            const rawData = snap.data() as Record<string, unknown>;
            if (expectedVersion && Number(rawData.contentVersion) === expectedVersion) {
              return true;
            }
            if (expectedChunkHash && Array.isArray(rawData.questions)) {
              try {
                return fnv1aHash(JSON.stringify(rawData.questions)) === expectedChunkHash;
              } catch {
                return false;
              }
            }
            return isQuotaCircuitBreakerActive();
          },
        });
      })
    );
    let readUnits = 0;
    let totalBundleBytes = 0;
    let serverFetchedCount = 0;
    let sdkCacheHitCount = 0;

    results.forEach(({ snap, fromCache }, snapPos) => {
      const idx = indicesToFetch[snapPos];
      const parsedChunk: AdminQuestionRecord[] = [];
      if (fromCache) {
        sdkCacheHitCount += 1;
      } else {
        serverFetchedCount += 1;
        // +1 read unit per server-fetched chunk for Firestore rules access check (approved student / guest)
        readUnits += 1;
      }
      if (!snap.exists()) {
        if (!fromCache) readUnits += 1;
        chunkItemsOut[idx] = [];
        return;
      }
      const data = snap.data() as Record<string, unknown>;
      const chunkBytes = estimatePayloadBytes(data, 4096);
      if (!fromCache) {
        totalBundleBytes += chunkBytes;
        readUnits += calcEnterpriseReadUnits(chunkBytes);
      }
      const rawList = Array.isArray(data.questions) ? data.questions : [];
      for (const item of rawList) {
        if (item && typeof item === 'object') {
          const parsed = parseAdminQuestionDoc(item as Record<string, unknown>);
          if (parsed) parsedChunk.push(parsed);
        }
      }
      chunkItemsOut[idx] = parsedChunk;
    });

    const merged: AdminQuestionRecord[] = [];
    for (let idx = 0; idx < safeCount; idx += 1) {
      merged.push(...(chunkItemsOut[idx] || []));
    }

    if (sdkCacheHitCount > 0) {
      trackCacheHit(
        'bundleSync',
        `publishedBundles (${sdkCacheHitCount}/${safeCount} gói từ Firestore SDK IDB)`,
        'Firestore-IDB'
      );
    }

    if (serverFetchedCount > 0) {
      trackQuotaUsage({
        readUnits: Math.max(1, readUnits),
        category: 'bundleSync',
        group: 'bundleSync',
        op: `getDoc×${serverFetchedCount}`,
        target:
          reusedChunksCount + sdkCacheHitCount > 0
            ? `publishedBundles (tải ${serverFetchedCount}/${safeCount} gói đổi, giữ ${reusedChunksCount + sdkCacheHitCount} gói cache)`
            : `publishedBundles (${safeCount} gói, ${merged.length} câu)`,
        bytes: totalBundleBytes,
      });
    }
    return {
      ok: true,
      items: merged,
      chunkItems: chunkItemsOut,
      chunkHashes: expectedHashes,
      fetchedChunksCount: serverFetchedCount,
      reusedChunksCount: reusedChunksCount + sdkCacheHitCount,
    };
  } catch (error) {
    if (isQuotaExhaustedError(error)) {
      tripQuotaCircuitBreaker();
    }
    console.warn('Could not load published question bundles:', error);
    return {
      ok: false,
      items: [],
      chunkItems: {},
      fetchedChunksCount: 0,
      reusedChunksCount: 0,
    };
  }
}

export async function fetchLegacyVisibleAdminQuestionsOnce(): Promise<{
  ok: boolean;
  items: AdminQuestionRecord[];
}> {
  try {
    const q = query(collection(db, 'adminQuestions'), where('isHidden', '==', false), limit(300));
    const snap = await getDocs(q);
    const list: AdminQuestionRecord[] = [];
    snap.forEach((docSnap) => {
      const parsed = parseAdminQuestionDoc(docSnap.data() as Record<string, unknown>);
      if (parsed) list.push(parsed);
    });
    trackQuotaUsage({
      readUnits: Math.max(1, snap.size),
      category: 'bundleSync',
      group: 'bundleSync',
      op: 'getDocs',
      target: `adminQuestions legacy (${snap.size} câu)`,
      bytes: Math.max(1, snap.size) * 1500,
    });
    return { ok: true, items: list };
  } catch (error) {
    console.warn('Could not load legacy visible adminQuestions:', error);
    return { ok: false, items: [] };
  }
}

function buildQuestionFirestorePayload(
  item: QuestionItem,
  origin: 'CUSTOM' | 'BUILTIN_OVERRIDE',
  isHidden: boolean,
  uid: string,
  includeCreatedAt: boolean
): Record<string, unknown> {
  const safeId = sanitizeFirestoreId(item.id, 'custom_q');
  const safeUnitId = sanitizeFirestoreId(item.unitId || 'unit-1', 'unit-1').slice(0, 32);
  const resolvedGrade: GradeLevel = item.grade === 5 ? 5 : item.grade === 4 ? 4 : getUnitGrade(safeUnitId);

  const payload: Record<string, unknown> = {
    id: safeId,
    grade: resolvedGrade,
    origin,
    isHidden: Boolean(isHidden),
    sourceType: item.sourceType === 'OFFICIAL_OUTLINE' ? 'OFFICIAL_OUTLINE' : 'EXTENDED_PRACTICE',
    sourceDocument: trunc(item.sourceDocument || 'Ngân hàng Quản trị', 200),
    sourcePage: Math.max(0, Math.min(9999, Math.round(Number(item.sourcePage) || 1))),
    originalPart: Math.max(0, Math.min(999, Math.round(Number(item.originalPart) || 0))),
    originalQuestionNumber: Math.max(
      0,
      Math.min(9999, Math.round(Number(item.originalQuestionNumber) || 1))
    ),
    rawSource: trunc(item.rawSource || item.questionText, 1500),
    unitId: safeUnitId,
    skillId: trunc(item.skillId || 'custom-practice', 64),
    questionType: trunc(item.questionType || 'MultipleChoice', 40),
    difficulty: item.difficulty === 2 || item.difficulty === 3 ? item.difficulty : 1,
    instruction: trunc(item.instruction || 'Chọn đáp án đúng nhất.', 300),
    questionText: trunc(item.questionText || 'Câu hỏi mới', 1500),
    explanationVi: trunc(item.explanationVi || '', 1500),
    grammarPoint: trunc(item.grammarPoint || '', 200),
    vocabularyTags: cleanStringArray(item.vocabularyTags, 20, 48),
    gradingPolicy: trunc(item.gradingPolicy || 'EXACT', 40),
    reviewStatus: ['DRAFT', 'NEEDS_REVIEW', 'APPROVED', 'ARCHIVED'].includes(item.reviewStatus)
      ? item.reviewStatus
      : 'APPROVED',
    isExample: Boolean(item.isExample),
    version: trunc(item.version || '1.0', 32),
    updatedAt: serverTimestamp(),
    updatedByUid: sanitizeFirestoreId(uid, 'admin'),
  };

  if (includeCreatedAt) {
    payload.createdAt = serverTimestamp();
  }

  if (Array.isArray(item.options) && item.options.length > 0) {
    payload.options = item.options.slice(0, 8).map((o, idx) => ({
      id: trunc(o.id || String.fromCharCode(97 + idx), 24),
      label: trunc(o.label || String.fromCharCode(65 + idx), 12),
      text: trunc(o.text || '', 400),
    }));
  }
  if (Array.isArray(item.correctOptionIds) && item.correctOptionIds.length > 0) {
    payload.correctOptionIds = cleanStringArray(item.correctOptionIds, 8, 32);
  }
  if (Array.isArray(item.acceptedAnswers) && item.acceptedAnswers.length > 0) {
    payload.acceptedAnswers = cleanStringArray(item.acceptedAnswers, 20, 240);
  }
  if (Array.isArray(item.wordTokens) && item.wordTokens.length > 0) {
    payload.wordTokens = cleanStringArray(item.wordTokens, 40, 64);
  }
  if (Array.isArray(item.letterTiles) && item.letterTiles.length > 0) {
    payload.letterTiles = cleanStringArray(item.letterTiles, 40, 12);
  }
  if (Array.isArray(item.wordBank) && item.wordBank.length > 0) {
    payload.wordBank = cleanStringArray(item.wordBank, 20, 64);
  }
  if (Array.isArray(item.sentenceSegments) && item.sentenceSegments.length > 0) {
    payload.sentenceSegments = cleanStringArray(item.sentenceSegments, 20, 300);
  }
  if (item.missingLetterTemplate) {
    payload.missingLetterTemplate = trunc(item.missingLetterTemplate, 120);
  }
  if (item.passageId) {
    payload.passageId = trunc(item.passageId, 128);
  }
  if (item.audioScript) {
    payload.audioScript = trunc(item.audioScript, 1000);
  }
  if (item.wordFormBase) {
    payload.wordFormBase = trunc(item.wordFormBase, 80);
  }
  if (Array.isArray(item.imageAssets) && item.imageAssets.length > 0) {
    const cleaned = cleanImageAssets(item.imageAssets);
    if (cleaned.length > 0) {
      payload.imageAssets = cleaned;
    }
  }

  return payload;
}

export async function saveAdminQuestionToFirestore(
  item: QuestionItem,
  origin: 'CUSTOM' | 'BUILTIN_OVERRIDE',
  isHidden: boolean,
  knownExists?: boolean
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Cần đăng nhập tài khoản Quản trị để lưu câu hỏi.');

  const safeId = sanitizeFirestoreId(item.id, 'custom_q');
  const docRef = doc(db, 'adminQuestions', safeId);
  const path = `adminQuestions/${safeId}`;

  const doUpdate = async () => {
    const updatePayload = buildQuestionFirestorePayload(
      { ...item, id: safeId },
      origin,
      isHidden,
      uid,
      false
    );
    delete updatePayload.id;
    delete updatePayload.origin;
    await updateDoc(docRef, updatePayload);
    trackQuotaUsage({
      readUnits: knownExists === undefined ? 1 : 0,
      writeUnits: calcEnterpriseWriteUnits(estimatePayloadBytes(updatePayload, 1024)),
      category: 'adminOps',
    });
  };

  const doCreate = async () => {
    const createPayload = buildQuestionFirestorePayload(
      { ...item, id: safeId },
      origin,
      isHidden,
      uid,
      true
    );
    await setDoc(docRef, createPayload);
    trackQuotaUsage({
      readUnits: knownExists === undefined ? 1 : 0,
      writeUnits: calcEnterpriseWriteUnits(estimatePayloadBytes(createPayload, 1024)),
      category: 'adminOps',
    });
  };

  try {
    if (knownExists === true) {
      try {
        await doUpdate();
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as { code?: unknown }).code)
            : '';
        if (code === 'not-found' || msg.includes('No document to update')) {
          await doCreate();
        } else {
          throw err;
        }
      }
      return safeId;
    }

    if (knownExists === false) {
      await doCreate();
      return safeId;
    }

    const snap = await getDoc(docRef);
    if (snap.exists()) {
      await doUpdate();
    } else {
      await doCreate();
    }
    return safeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function batchSetAdminQuestionsHiddenInFirestore(
  questionIds: string[],
  isHidden: boolean
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Cần đăng nhập tài khoản Quản trị.');
  const uniqueIds = Array.from(
    new Set(questionIds.map((id) => sanitizeFirestoreId(id)).filter(Boolean))
  );
  if (uniqueIds.length === 0) return;

  const safeUid = sanitizeFirestoreId(uid, 'admin');
  const chunkSize = 40;
  for (let start = 0; start < uniqueIds.length; start += chunkSize) {
    const chunk = uniqueIds.slice(start, start + chunkSize);
    const batch = writeBatch(db);
    chunk.forEach((safeId) => {
      batch.update(doc(db, 'adminQuestions', safeId), {
        isHidden: Boolean(isHidden),
        updatedAt: serverTimestamp(),
        updatedByUid: safeUid,
      });
    });
    try {
      await batch.commit();
      trackQuotaUsage({ writeUnits: chunk.length * 2, category: 'adminOps' });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'adminQuestions');
    }
  }
}

export interface BulkQuestionEditPatch {
  unitId?: string;
  sourceType?: QuestionItem['sourceType'];
  originalPart?: number;
  difficulty?: QuestionItem['difficulty'];
  grammarPoint?: string;
  instruction?: string;
  isHidden?: boolean;
}

export async function batchUpsertAdminQuestionsInFirestore(
  entries: Array<{
    item: QuestionItem;
    origin: 'CUSTOM' | 'BUILTIN_OVERRIDE';
    isHidden: boolean;
    existsInFirestore: boolean;
  }>,
  patch: BulkQuestionEditPatch
): Promise<AdminQuestionRecord[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Cần đăng nhập tài khoản Quản trị để sửa hàng loạt.');
  if (entries.length === 0) return [];

  const safeUid = sanitizeFirestoreId(uid, 'admin');

  // Build sanitized partial patch for existing Firestore documents
  const partialPatch: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
    updatedByUid: safeUid,
  };
  if (patch.unitId !== undefined) {
    partialPatch.unitId = sanitizeFirestoreId(patch.unitId, 'unit-1').slice(0, 32);
  }
  if (patch.sourceType !== undefined) {
    partialPatch.sourceType =
      patch.sourceType === 'OFFICIAL_OUTLINE' ? 'OFFICIAL_OUTLINE' : 'EXTENDED_PRACTICE';
  }
  if (patch.originalPart !== undefined) {
    partialPatch.originalPart = Math.max(0, Math.min(999, Math.floor(Number(patch.originalPart) || 0)));
  }
  if (patch.difficulty !== undefined) {
    partialPatch.difficulty =
      patch.difficulty === 1 || patch.difficulty === 2 || patch.difficulty === 3
        ? patch.difficulty
        : 1;
  }
  if (patch.grammarPoint !== undefined) {
    partialPatch.grammarPoint = trunc(patch.grammarPoint, 200);
  }
  if (patch.instruction !== undefined) {
    partialPatch.instruction = trunc(patch.instruction, 300);
  }
  if (patch.isHidden !== undefined) {
    partialPatch.isHidden = Boolean(patch.isHidden);
  }

  const maxItemsPerBatch = 35;
  const maxBytesPerBatch = 1_200_000;
  const batchesToCommit: Array<typeof entries> = [];
  let acc: typeof entries = [];
  let accBytes = 0;

  entries.forEach((entry) => {
    const estBytes = entry.existsInFirestore
      ? 600
      : 1800 +
        (Array.isArray(entry.item.imageAssets)
          ? entry.item.imageAssets.reduce((sum, img) => sum + String(img || '').length, 0)
          : 0);
    if (
      acc.length > 0 &&
      (acc.length >= maxItemsPerBatch || accBytes + estBytes > maxBytesPerBatch)
    ) {
      batchesToCommit.push(acc);
      acc = [];
      accBytes = 0;
    }
    acc.push(entry);
    accBytes += estBytes;
  });
  if (acc.length > 0) {
    batchesToCommit.push(acc);
  }

  const updatedRecords: AdminQuestionRecord[] = [];

  for (const chunk of batchesToCommit) {
    const batch = writeBatch(db);
    const chunkRecords: AdminQuestionRecord[] = [];
    let chunkWriteUnits = 0;

    chunk.forEach((entry) => {
      const safeId = sanitizeFirestoreId(entry.item.id, 'custom_q');
      const docRef = doc(db, 'adminQuestions', safeId);
      const nextIsHidden =
        patch.isHidden !== undefined ? Boolean(patch.isHidden) : Boolean(entry.isHidden);

      const updatedItem: QuestionItem = {
        ...entry.item,
        id: safeId,
        unitId:
          patch.unitId !== undefined
            ? sanitizeFirestoreId(patch.unitId, 'unit-1').slice(0, 32)
            : entry.item.unitId,
        sourceType:
          patch.sourceType !== undefined
            ? patch.sourceType === 'OFFICIAL_OUTLINE'
              ? 'OFFICIAL_OUTLINE'
              : 'EXTENDED_PRACTICE'
            : entry.item.sourceType,
        originalPart:
          patch.originalPart !== undefined
            ? Math.max(0, Math.min(999, Math.floor(Number(patch.originalPart) || 0)))
            : entry.item.originalPart,
        difficulty:
          patch.difficulty !== undefined
            ? patch.difficulty === 1 || patch.difficulty === 2 || patch.difficulty === 3
              ? patch.difficulty
              : 1
            : entry.item.difficulty,
        grammarPoint:
          patch.grammarPoint !== undefined ? trunc(patch.grammarPoint, 200) : entry.item.grammarPoint,
        instruction:
          patch.instruction !== undefined ? trunc(patch.instruction, 300) : entry.item.instruction,
      };

      if (entry.existsInFirestore) {
        batch.update(docRef, partialPatch);
        chunkWriteUnits += 2;
      } else {
        const createPayload = buildQuestionFirestorePayload(
          updatedItem,
          entry.origin,
          nextIsHidden,
          uid,
          true
        );
        batch.set(docRef, createPayload);
        chunkWriteUnits += calcEnterpriseWriteUnits(estimatePayloadBytes(createPayload, 1500));
      }

      chunkRecords.push({
        ...updatedItem,
        origin: entry.origin,
        isHidden: nextIsHidden,
        updatedByUid: safeUid,
      });
    });

    try {
      await batch.commit();
      trackQuotaUsage({ writeUnits: chunkWriteUnits, category: 'adminOps' });
      updatedRecords.push(...chunkRecords);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'adminQuestions');
    }
  }

  return updatedRecords;
}

export async function batchImportQuestionsToFirestore(
  items: ParsedImportQuestion[],
  sourceFileName: string
): Promise<AdminQuestionRecord[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Cần đăng nhập tài khoản Quản trị để nhập câu hỏi.');

  const selected = items.filter((it) => it.selected && it.questionText.trim().length > 0);
  if (selected.length === 0) return [];

  const maxItemsPerBatch = 40;
  const maxBytesPerBatch = 1_200_000;
  const createdRecords: AdminQuestionRecord[] = [];

  // Partition into safe Firestore write batches by both count and payload byte size
  const batchesToCommit: Array<{ startIdx: number; items: ParsedImportQuestion[] }> = [];
  let acc: ParsedImportQuestion[] = [];
  let accBytes = 0;
  let accStart = 0;

  selected.forEach((p, idx) => {
    const estBytes =
      1800 +
      (Array.isArray(p.imageAssets)
        ? p.imageAssets.reduce((sum, img) => sum + String(img || '').length, 0)
        : 0);
    if (
      acc.length > 0 &&
      (acc.length >= maxItemsPerBatch || accBytes + estBytes > maxBytesPerBatch)
    ) {
      batchesToCommit.push({ startIdx: accStart, items: acc });
      acc = [];
      accBytes = 0;
      accStart = idx;
    }
    acc.push(p);
    accBytes += estBytes;
  });
  if (acc.length > 0) {
    batchesToCommit.push({ startIdx: accStart, items: acc });
  }

  for (const batchGroup of batchesToCommit) {
    const batch = writeBatch(db);
    const chunkRecords: AdminQuestionRecord[] = [];
    let chunkWriteUnits = 0;

    batchGroup.items.forEach((p, idx) => {
      const qNum = batchGroup.startIdx + idx + 1;
      const newId = sanitizeFirestoreId(
        `custom_${p.unitId}_${Date.now()}_${qNum}_${Math.random().toString(36).slice(2, 5)}`
      );
      const cleanedImages = cleanImageAssets(p.imageAssets);
      const questionItem: QuestionItem = {
        id: newId,
        sourceType: p.sourceType,
        sourceDocument: trunc(sourceFileName || 'Nhập từ Word/PDF', 200),
        sourcePage: 1,
        originalPart: 0,
        originalQuestionNumber: qNum,
        rawSource: trunc(p.questionText, 1500),
        unitId: p.unitId,
        skillId: `admin-import-${p.questionType.toLowerCase()}`,
        questionType: p.questionType,
        difficulty: p.difficulty,
        instruction: p.instruction,
        questionText: p.questionText,
        imageAssets: cleanedImages.length > 0 ? cleanedImages : undefined,
        options: p.options,
        correctOptionIds: p.correctOptionIds,
        acceptedAnswers: p.acceptedAnswers,
        wordTokens: p.wordTokens,
        letterTiles: p.letterTiles,
        explanationVi: p.explanationVi,
        grammarPoint: p.grammarPoint,
        vocabularyTags: p.vocabularyTags,
        isExample: false,
        gradingPolicy: p.gradingPolicy,
        reviewStatus: p.reviewStatus,
        version: '1.0',
      };
      const payload = buildQuestionFirestorePayload(questionItem, 'CUSTOM', false, uid, true);
      batch.set(doc(db, 'adminQuestions', newId), payload);
      chunkWriteUnits += calcEnterpriseWriteUnits(estimatePayloadBytes(payload, 1500));
      chunkRecords.push({
        ...questionItem,
        origin: 'CUSTOM',
        isHidden: false,
        updatedByUid: sanitizeFirestoreId(uid, 'admin'),
      });
    });

    try {
      await batch.commit();
      trackQuotaUsage({ writeUnits: chunkWriteUnits, category: 'adminOps' });
      createdRecords.push(...chunkRecords);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'adminQuestions');
    }
  }

  return createdRecords;
}

export async function deleteAdminQuestionFromFirestore(questionId: string): Promise<void> {
  const safeId = sanitizeFirestoreId(questionId);
  const path = `adminQuestions/${safeId}`;
  try {
    await deleteDoc(doc(db, 'adminQuestions', safeId));
    trackQuotaUsage({ writeUnits: 1, category: 'adminOps' });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function batchDeleteAdminQuestionsFromFirestore(questionIds: string[]): Promise<void> {
  const uniqueIds = Array.from(
    new Set(questionIds.map((id) => sanitizeFirestoreId(id)).filter(Boolean))
  );
  if (uniqueIds.length === 0) return;

  const chunkSize = 40;
  for (let start = 0; start < uniqueIds.length; start += chunkSize) {
    const chunk = uniqueIds.slice(start, start + chunkSize);
    const batch = writeBatch(db);
    chunk.forEach((safeId) => {
      batch.delete(doc(db, 'adminQuestions', safeId));
    });
    try {
      await batch.commit();
      trackQuotaUsage({ writeUnits: chunk.length, category: 'adminOps' });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'adminQuestions');
    }
  }
}

// ==================== STUDENT MANAGEMENT, PERMISSIONS & B1 DEVICE LOCK ====================

export function parseStudentDoc(raw: Record<string, unknown>): StudentAccount | null {
  if (!raw || typeof raw.studentKey !== 'string' || typeof raw.email !== 'string') return null;
  const maxDevices: 1 | 2 = raw.maxDevices === 1 ? 1 : 2;
  const className = typeof raw.className === 'string' ? raw.className : '';
  const allowedGrades = Array.isArray(raw.allowedGrades)
    ? cleanGradeArray(raw.allowedGrades, inferGradesFromClassName(className))
    : undefined;
  return {
    studentKey: raw.studentKey,
    email: raw.email.toLowerCase(),
    fullName: typeof raw.fullName === 'string' ? raw.fullName : raw.email,
    className,
    status: (['ACTIVE', 'PENDING', 'SUSPENDED'].includes(String(raw.status))
      ? raw.status
      : 'PENDING') as StudentStatus,
    role: raw.role === 'ADMIN' ? 'ADMIN' : 'STUDENT',
    uid: typeof raw.uid === 'string' ? raw.uid : '',
    maxDevices,
    devices: cleanDeviceList(raw.devices, 2),
    allowedGrades,
    useCustomPermissions: Boolean(raw.useCustomPermissions),
    allowedFeatures: cleanStringArray(raw.allowedFeatures, 30).filter((id): id is SiteFeatureId =>
      (ALL_FEATURE_IDS as string[]).includes(id)
    ),
    allowedUnitIds: cleanStringArray(raw.allowedUnitIds, 80).filter((id) =>
      ALL_UNIT_IDS.includes(id)
    ),
    note: typeof raw.note === 'string' ? raw.note : '',
    createdAtMs: toMillis(raw.createdAt),
    updatedAtMs: toMillis(raw.updatedAt),
    lastLoginAtMs: toMillis(raw.lastLoginAt),
    expiresAtMs: toMillis(raw.expiresAt),
    approvalEmailSentAtMs: toMillis(raw.approvalEmailSentAt),
    activeSessionId: typeof raw.activeSessionId === 'string' ? raw.activeSessionId : undefined,
    activeDeviceId: typeof raw.activeDeviceId === 'string' ? raw.activeDeviceId : undefined,
    activeDeviceLabel: typeof raw.activeDeviceLabel === 'string' ? raw.activeDeviceLabel : undefined,
    activeSessionAtMs: toMillis(raw.activeSessionAt),
  };
}

export function getEffectiveStudentExpiresAtMs(student: StudentAccount): number | undefined {
  if (typeof student.expiresAtMs === 'number' && student.expiresAtMs > 0) {
    return student.expiresAtMs;
  }
  if (typeof student.createdAtMs === 'number' && student.createdAtMs > 0) {
    return addOneYearFromMs(student.createdAtMs);
  }
  return undefined;
}

export function isStudentAccountExpired(student: StudentAccount): boolean {
  const exp = getEffectiveStudentExpiresAtMs(student);
  return typeof exp === 'number' && Date.now() > exp;
}

export async function fetchAllStudentsForAdmin(): Promise<StudentAccount[]> {
  const path = 'students';
  try {
    const snap = await getDocs(query(collection(db, path), limit(MAX_ADMIN_STUDENTS_QUERY)));
    const list: StudentAccount[] = [];
    let readUnits = 1; // +1 for rule admin check
    let totalStudentBytes = 0;
    snap.forEach((docSnap) => {
      const raw = docSnap.data() as Record<string, unknown>;
      const docBytes = estimatePayloadBytes(raw, 1024);
      totalStudentBytes += docBytes;
      readUnits += calcEnterpriseReadUnits(docBytes);
      const parsed = parseStudentDoc(raw);
      if (parsed) list.push(parsed);
    });
    trackQuotaUsage({
      readUnits: Math.max(1, readUnits),
      category: 'adminOps',
      group: 'adminStudents',
      op: 'getDocs',
      target: `students (${list.length} tài khoản)`,
      bytes: totalStudentBytes,
    });
    return list.sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Free-Tier Optimization #3:
 * Direct single-doc point read by deterministic studentKey (1 read, 0 index scans).
 */
export async function fetchMyStudentRecord(
  email: string,
  options?: { preferCache?: boolean }
): Promise<StudentAccount | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  const studentKey = emailToStudentKey(normalized);
  const path = `students/${studentKey}`;
  try {
    const { snap, fromCache } = await getDocCacheFirst(doc(db, 'students', studentKey), {
      preferCache: options?.preferCache ?? isQuotaCircuitBreakerActive(),
      fallbackToStaleCacheOnError: true,
    });
    if (fromCache) {
      trackCacheHit('studentSession', `students/${studentKey}`, 'Firestore-IDB');
    } else {
      trackQuotaUsage({
        readUnits: 1,
        category: 'studentSession',
        group: 'studentSession',
        op: 'getDoc',
        target: `students/${studentKey}`,
        bytes: snap.exists() ? estimatePayloadBytes(snap.data(), 1024) : 256,
      });
    }
    if (!snap.exists()) return null;
    return parseStudentDoc(snap.data() as Record<string, unknown>);
  } catch (error) {
    if (isQuotaExhaustedError(error)) {
      tripQuotaCircuitBreaker();
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function isOtherDeviceHoldingActiveSession(
  student: StudentAccount,
  currentDeviceId: string
): boolean {
  if (!student.activeDeviceId || student.activeDeviceId === currentDeviceId) {
    return false;
  }
  const activeAt = student.activeSessionAtMs ?? student.lastLoginAtMs ?? 0;
  if (activeAt <= 0) return false;
  return Date.now() - activeAt < SINGLE_SESSION_LEASE_MS;
}

export type StudentDeviceVerifyResult = {
  allowed: boolean;
  reason?: 'DEVICE_LIMIT' | 'CONCURRENT_SESSION' | 'INACTIVE';
  updatedStudent: StudentAccount;
  currentDeviceId: string;
};

/**
 * B1 Hard Device Lock (1-2 devices) + Free-Tier Single Active Session (1 device at a time):
 * - Enforces max 1-2 bound devices (0 writes if 3rd device blocked).
 * - Enforces 1 active device at a time via a 10-minute server-timestamp lease (0 writes when blocked).
 * - Supports explicit 1-click session takeover (`forceTakeover: true`) in 1 atomic write.
 * - Throttles lease renewal writes to at most once every 4 minutes.
 */
export async function verifyAndBindStudentDevice(
  student: StudentAccount,
  options?: { forceTakeover?: boolean }
): Promise<StudentDeviceVerifyResult> {
  const currentDeviceId = getCurrentDeviceId();
  const currentLabel = getCurrentDeviceLabel();
  const user = auth.currentUser;

  if (!user || !user.emailVerified || student.status !== 'ACTIVE' || isStudentAccountExpired(student)) {
    return { allowed: false, reason: 'INACTIVE', updatedStudent: student, currentDeviceId };
  }

  const maxAllowed = student.maxDevices === 1 ? 1 : 2;
  const existingIdx = student.devices.findIndex((d) => d.deviceId === currentDeviceId);
  const now = Date.now();

  // Hard B1 Device Limit Check (0 writes when blocked)
  if (existingIdx !== -1 && existingIdx >= maxAllowed) {
    return { allowed: false, reason: 'DEVICE_LIMIT', updatedStudent: student, currentDeviceId };
  }
  if (existingIdx === -1 && student.devices.length >= maxAllowed) {
    return { allowed: false, reason: 'DEVICE_LIMIT', updatedStudent: student, currentDeviceId };
  }

  // Single Active Session Check (1 device at a time; 0 writes when blocked)
  if (!options?.forceTakeover && isOtherDeviceHoldingActiveSession(student, currentDeviceId)) {
    return {
      allowed: false,
      reason: 'CONCURRENT_SESSION',
      updatedStudent: student,
      currentDeviceId,
    };
  }

  const sessionId = options?.forceTakeover ? rotateCurrentSessionId() : getCurrentSessionId();

  // Case 1: Device already bound -> skip write if this device already owns a fresh lease (< 4 min)
  if (existingIdx !== -1) {
    const uidAlreadySynced = student.uid === user.uid;
    const ownsFreshLease =
      !options?.forceTakeover &&
      student.activeDeviceId === currentDeviceId &&
      Boolean(student.activeSessionId) &&
      typeof student.activeSessionAtMs === 'number' &&
      now - student.activeSessionAtMs < SESSION_RENEW_INTERVAL_MS;

    if (uidAlreadySynced && ownsFreshLease) {
      return { allowed: true, updatedStudent: student, currentDeviceId };
    }

    const nextDevices: StudentDevice[] = student.devices.map((d, idx) =>
      idx === existingIdx
        ? {
            deviceId: d.deviceId,
            label: currentLabel || d.label,
            firstSeenAtMs: d.firstSeenAtMs,
            lastSeenAtMs: Math.max(now, d.firstSeenAtMs),
          }
        : d
    );

    try {
      await updateDoc(doc(db, 'students', student.studentKey), {
        uid: user.uid,
        devices: nextDevices,
        activeSessionId: sessionId,
        activeDeviceId: currentDeviceId,
        activeDeviceLabel: currentLabel,
        activeSessionAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      trackQuotaUsage({
        writeUnits: 2,
        category: 'studentSession',
        group: 'studentSession',
        op: 'updateDoc',
        target: `students/${student.studentKey} (gia hạn phiên)`,
        bytes: 1600,
      });
      markLoginHeartbeatWritten(student.email, currentDeviceId);
      return {
        allowed: true,
        updatedStudent: {
          ...student,
          uid: user.uid,
          devices: nextDevices,
          activeSessionId: sessionId,
          activeDeviceId: currentDeviceId,
          activeDeviceLabel: currentLabel,
          activeSessionAtMs: now,
          lastLoginAtMs: now,
          updatedAtMs: now,
        },
        currentDeviceId,
      };
    } catch (error) {
      console.warn('Could not claim/refresh student session:', error);
      return { allowed: true, updatedStudent: student, currentDeviceId };
    }
  }

  // Case 2: New device within limit -> bind device + claim active session in 1 atomic write
  const safeLabel = trunc(currentLabel || 'Thiết bị học tập', 80) || 'Thiết bị học tập';
  const safeNow = Math.floor(now);
  const newDevice: StudentDevice = {
    deviceId: currentDeviceId,
    label: safeLabel,
    firstSeenAtMs: safeNow,
    lastSeenAtMs: safeNow,
  };
  const nextDevices = [...student.devices, newDevice];
  const path = `students/${student.studentKey}`;
  try {
    await updateDoc(doc(db, 'students', student.studentKey), {
      uid: user.uid,
      devices: nextDevices,
      activeSessionId: sessionId,
      activeDeviceId: currentDeviceId,
      activeDeviceLabel: safeLabel,
      activeSessionAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    trackQuotaUsage({
      writeUnits: 2,
      category: 'studentSession',
      group: 'studentSession',
      op: 'updateDoc',
      target: `students/${student.studentKey} (gắn thiết bị)`,
      bytes: 1600,
    });
    markLoginHeartbeatWritten(student.email, currentDeviceId);
    return {
      allowed: true,
      updatedStudent: {
        ...student,
        uid: user.uid,
        devices: nextDevices,
        activeSessionId: sessionId,
        activeDeviceId: currentDeviceId,
        activeDeviceLabel: safeLabel,
        activeSessionAtMs: safeNow,
        lastLoginAtMs: safeNow,
        updatedAtMs: safeNow,
      },
      currentDeviceId,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Lightweight Free-Tier Session Guard (1 point read, 0 writes unless lease >= 18 min old):
 * Detects if another device took over the session OR if Admin removed this device / suspended account.
 */
export async function checkAndRefreshStudentSession(
  email: string
): Promise<{
  student: StudentAccount | null;
  deviceBlocked: boolean;
  sessionBlocked: boolean;
}> {
  if (isQuotaCircuitBreakerActive()) {
    return { student: null, deviceBlocked: false, sessionBlocked: false };
  }
  const currentDeviceId = getCurrentDeviceId();
  const currentLabel = getCurrentDeviceLabel();
  const user = auth.currentUser;
  const fresh = await fetchMyStudentRecord(email);

  if (!fresh || !user || !user.emailVerified) {
    return { student: fresh, deviceBlocked: false, sessionBlocked: false };
  }
  if (fresh.status !== 'ACTIVE' || isStudentAccountExpired(fresh)) {
    return { student: fresh, deviceBlocked: false, sessionBlocked: false };
  }

  const maxAllowed = fresh.maxDevices === 1 ? 1 : 2;
  const existingIdx = fresh.devices.findIndex((d) => d.deviceId === currentDeviceId);
  if (existingIdx === -1 || existingIdx >= maxAllowed) {
    return { student: fresh, deviceBlocked: true, sessionBlocked: false };
  }

  // If another device now owns activeDeviceId, immediately lock this device out
  if (fresh.activeDeviceId && fresh.activeDeviceId !== currentDeviceId) {
    return { student: fresh, deviceBlocked: false, sessionBlocked: true };
  }

  // Still the active device -> renew lease only if >= 18 minutes since last write
  const now = Date.now();
  const needsLeaseRenew =
    fresh.activeDeviceId !== currentDeviceId ||
    !fresh.activeSessionAtMs ||
    now - fresh.activeSessionAtMs >= SESSION_RENEW_INTERVAL_MS;

  if (!needsLeaseRenew) {
    return { student: fresh, deviceBlocked: false, sessionBlocked: false };
  }

  const sessionId = fresh.activeSessionId || getCurrentSessionId();
  try {
    await updateDoc(doc(db, 'students', fresh.studentKey), {
      uid: user.uid,
      activeSessionId: sessionId,
      activeDeviceId: currentDeviceId,
      activeDeviceLabel: currentLabel,
      activeSessionAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    trackQuotaUsage({
      writeUnits: 2,
      category: 'studentSession',
      group: 'studentSession',
      op: 'updateDoc',
      target: `students/${fresh.studentKey} (kiểm tra phiên)`,
      bytes: 1600,
    });
    return {
      student: {
        ...fresh,
        activeSessionId: sessionId,
        activeDeviceId: currentDeviceId,
        activeDeviceLabel: currentLabel,
        activeSessionAtMs: now,
        lastLoginAtMs: now,
        updatedAtMs: now,
      },
      deviceBlocked: false,
      sessionBlocked: false,
    };
  } catch (err) {
    if (isQuotaExhaustedError(err)) {
      tripQuotaCircuitBreaker();
    }
    console.warn('Could not renew session lease:', err);
    return { student: fresh, deviceBlocked: false, sessionBlocked: false };
  }
}

export async function upsertStudentByAdmin(input: {
  email: string;
  fullName: string;
  className: string;
  status: StudentStatus;
  role: StudentRole;
  maxDevices?: 1 | 2;
  devices?: StudentDevice[];
  allowedGrades?: GradeLevel[];
  expiresAtMs?: number;
  useCustomPermissions: boolean;
  allowedFeatures: SiteFeatureId[];
  allowedUnitIds: string[];
  note: string;
  existingUid?: string;
}): Promise<StudentAccount> {
  const adminUid = auth.currentUser?.uid;
  if (!adminUid) throw new Error('Cần đăng nhập Quản trị viên.');

  const normalizedEmail = input.email.trim().toLowerCase().slice(0, 160);
  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    throw new Error('Email học sinh không hợp lệ.');
  }

  const studentKey = emailToStudentKey(normalizedEmail);
  const docRef = doc(db, 'students', studentKey);
  const path = `students/${studentKey}`;

  const cleanAllowedFeatures = Array.from(new Set(input.allowedFeatures)).slice(0, 30);
  const cleanAllowedUnits = Array.from(new Set(input.allowedUnitIds)).slice(0, 80);
  const cleanAllowedGrades = cleanGradeArray(
    input.allowedGrades,
    inferGradesFromClassName(input.className)
  );

  try {
    const snap = await getDoc(docRef);
    const existingRaw = snap.exists() ? (snap.data() as Record<string, unknown>) : undefined;
    const prevUid = existingRaw ? String(existingRaw.uid || '') : '';
    const finalUid = (input.existingUid ?? prevUid).slice(0, 128);
    const prevMaxDevices: 1 | 2 = existingRaw?.maxDevices === 1 ? 1 : 2;
    const finalMaxDevices: 1 | 2 =
      input.maxDevices === 1 ? 1 : input.maxDevices === 2 ? 2 : prevMaxDevices;
    const prevDevices = existingRaw ? cleanDeviceList(existingRaw.devices, 2) : [];
    const finalDevices =
      input.devices !== undefined
        ? cleanDeviceList(input.devices, finalMaxDevices)
        : prevDevices.slice(0, finalMaxDevices);

    const prevCreatedAtMs = existingRaw ? toMillis(existingRaw.createdAt) : undefined;
    const prevExpiresAtMs = existingRaw ? toMillis(existingRaw.expiresAt) : undefined;
    const prevApprovalEmailSentAtMs = existingRaw
      ? toMillis(existingRaw.approvalEmailSentAt)
      : undefined;

    const now = Date.now();
    const effectiveRegisteredMs = prevCreatedAtMs ?? now;
    // Every account gets 1 full year from its registration date unless custom expiresAtMs is provided
    const finalExpiresAtMs =
      typeof input.expiresAtMs === 'number' && input.expiresAtMs > 0
        ? input.expiresAtMs
        : prevExpiresAtMs ?? addOneYearFromMs(effectiveRegisteredMs);

    if (snap.exists()) {
      await updateDoc(docRef, {
        email: normalizedEmail,
        fullName: trunc(input.fullName || normalizedEmail, 120),
        className: trunc(input.className, 40),
        status: input.status,
        role: input.role,
        uid: finalUid,
        maxDevices: finalMaxDevices,
        devices: finalDevices,
        allowedGrades: cleanAllowedGrades,
        expiresAt: Timestamp.fromMillis(finalExpiresAtMs),
        useCustomPermissions: Boolean(input.useCustomPermissions),
        allowedFeatures: cleanAllowedFeatures,
        allowedUnitIds: cleanAllowedUnits,
        note: trunc(input.note, 400),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        studentKey,
        email: normalizedEmail,
        fullName: trunc(input.fullName || normalizedEmail, 120),
        className: trunc(input.className, 40),
        status: input.status,
        role: input.role,
        uid: finalUid,
        maxDevices: finalMaxDevices,
        devices: finalDevices,
        allowedGrades: cleanAllowedGrades,
        expiresAt: Timestamp.fromMillis(finalExpiresAtMs),
        useCustomPermissions: Boolean(input.useCustomPermissions),
        allowedFeatures: cleanAllowedFeatures,
        allowedUnitIds: cleanAllowedUnits,
        note: trunc(input.note, 400),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // Sync /admins/{uid} when promoting/demoting an account that already has a Firebase UID
    if (finalUid && /^[a-zA-Z0-9_\-]+$/.test(finalUid) && finalUid !== adminUid) {
      const adminDocRef = doc(db, 'admins', finalUid);
      if (input.role === 'ADMIN' && input.status === 'ACTIVE') {
        const adminSnap = await getDoc(adminDocRef);
        if (!adminSnap.exists()) {
          await setDoc(adminDocRef, {
            uid: finalUid,
            email: normalizedEmail,
            displayName: trunc(input.fullName || normalizedEmail, 120),
            createdAt: serverTimestamp(),
            createdByUid: sanitizeFirestoreId(adminUid, 'admin'),
          });
        }
      } else {
        const adminSnap = await getDoc(adminDocRef);
        if (adminSnap.exists()) {
          await deleteDoc(adminDocRef);
        }
      }
    }

    trackQuotaUsage({
      readUnits: 1,
      writeUnits: 2,
      category: 'adminOps',
      group: 'adminStudents',
      op: snap.exists() ? 'updateDoc' : 'setDoc',
      target: `students/${studentKey}`,
      bytes: 1600,
    });
    return {
      studentKey,
      email: normalizedEmail,
      fullName: trunc(input.fullName || normalizedEmail, 120),
      className: trunc(input.className, 40),
      status: input.status,
      role: input.role,
      uid: finalUid,
      maxDevices: finalMaxDevices,
      devices: finalDevices,
      allowedGrades: cleanAllowedGrades,
      useCustomPermissions: Boolean(input.useCustomPermissions),
      allowedFeatures: cleanAllowedFeatures,
      allowedUnitIds: cleanAllowedUnits,
      note: trunc(input.note, 400),
      createdAtMs: effectiveRegisteredMs,
      updatedAtMs: now,
      expiresAtMs: finalExpiresAtMs,
      approvalEmailSentAtMs: prevApprovalEmailSentAtMs,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function markStudentApprovalEmailSent(studentKey: string): Promise<void> {
  const safeKey = sanitizeFirestoreId(studentKey);
  const path = `students/${safeKey}`;
  try {
    await updateDoc(doc(db, 'students', safeKey), {
      approvalEmailSentAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    trackQuotaUsage({
      writeUnits: 2,
      category: 'adminOps',
      group: 'adminStudents',
      op: 'updateDoc',
      target: `students/${safeKey} (đánh dấu email)`,
      bytes: 1024,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function extendStudentExpiryByOneYear(
  student: StudentAccount
): Promise<StudentAccount> {
  const safeKey = sanitizeFirestoreId(student.studentKey);
  const path = `students/${safeKey}`;
  const currentExp = getEffectiveStudentExpiresAtMs(student) ?? Date.now();
  const baseMs = Math.max(Date.now(), currentExp);
  const nextExpiresAtMs = addOneYearFromMs(baseMs);
  try {
    await updateDoc(doc(db, 'students', safeKey), {
      status: 'ACTIVE',
      expiresAt: Timestamp.fromMillis(nextExpiresAtMs),
      updatedAt: serverTimestamp(),
    });
    trackQuotaUsage({
      writeUnits: 2,
      category: 'adminOps',
      group: 'adminStudents',
      op: 'updateDoc',
      target: `students/${safeKey} (gia hạn 1 năm)`,
      bytes: 1024,
    });
    return {
      ...student,
      status: 'ACTIVE',
      expiresAtMs: nextExpiresAtMs,
      updatedAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateStudentDevicesByAdmin(
  studentKey: string,
  nextDevices: StudentDevice[],
  nextMaxDevices?: 1 | 2
): Promise<void> {
  const safeKey = sanitizeFirestoreId(studentKey);
  const path = `students/${safeKey}`;
  const cleanDevs = cleanDeviceList(nextDevices, nextMaxDevices ?? 2);
  const patch: Record<string, unknown> = {
    devices: cleanDevs,
    activeDeviceId: '',
    activeSessionId: '',
    activeDeviceLabel: '',
    updatedAt: serverTimestamp(),
  };
  if (nextMaxDevices === 1 || nextMaxDevices === 2) {
    patch.maxDevices = nextMaxDevices;
  }
  try {
    await updateDoc(doc(db, 'students', safeKey), patch);
    trackQuotaUsage({
      writeUnits: 2,
      category: 'adminOps',
      group: 'adminStudents',
      op: 'updateDoc',
      target: `students/${safeKey} (cập nhật thiết bị)`,
      bytes: 1200,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function batchUpsertStudentsByAdmin(
  rows: Array<{ email: string; fullName: string; className: string }>,
  defaultMaxDevices: 1 | 2,
  existingByKey: Map<string, StudentAccount>
): Promise<StudentAccount[]> {
  const adminUid = auth.currentUser?.uid;
  if (!adminUid) throw new Error('Cần đăng nhập Quản trị viên.');

  const cleaned = rows
    .map((r) => ({
      email: r.email.trim().toLowerCase().slice(0, 160),
      fullName: trunc(r.fullName || r.email, 120),
      className: trunc(r.className || 'Lớp 4', 40),
    }))
    .filter((r) => r.email.includes('@'));

  if (cleaned.length === 0) return [];

  const uniqueByKey = new Map<string, { email: string; fullName: string; className: string }>();
  cleaned.forEach((r) => {
    uniqueByKey.set(emailToStudentKey(r.email), r);
  });

  const entries = Array.from(uniqueByKey.entries());
  const chunkSize = 40;
  const savedAccounts: StudentAccount[] = [];
  const now = Date.now();
  const defaultExpiresMs = addOneYearFromMs(now);

  for (let start = 0; start < entries.length; start += chunkSize) {
    const chunk = entries.slice(start, start + chunkSize);
    const batch = writeBatch(db);
    const chunkAccounts: StudentAccount[] = [];

    chunk.forEach(([studentKey, row]) => {
      const ref = doc(db, 'students', studentKey);
      const prev = existingByKey.get(studentKey);
      if (prev) {
        const expMs = prev.expiresAtMs ?? addOneYearFromMs(prev.createdAtMs ?? now);
        batch.update(ref, {
          fullName: row.fullName,
          className: row.className,
          status: 'ACTIVE',
          expiresAt: Timestamp.fromMillis(expMs),
          updatedAt: serverTimestamp(),
        });
        chunkAccounts.push({
          ...prev,
          fullName: row.fullName,
          className: row.className,
          status: 'ACTIVE',
          expiresAtMs: expMs,
          updatedAtMs: now,
        });
      } else {
        const maxDev: 1 | 2 = defaultMaxDevices === 1 ? 1 : 2;
        const inferredGrades = inferGradesFromClassName(row.className);
        batch.set(ref, {
          studentKey,
          email: row.email,
          fullName: row.fullName,
          className: row.className,
          status: 'ACTIVE',
          role: 'STUDENT',
          uid: '',
          maxDevices: maxDev,
          devices: [],
          allowedGrades: inferredGrades,
          expiresAt: Timestamp.fromMillis(defaultExpiresMs),
          useCustomPermissions: false,
          allowedFeatures: [...ALL_FEATURE_IDS],
          allowedUnitIds: [...ALL_UNIT_IDS],
          note: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        chunkAccounts.push({
          studentKey,
          email: row.email,
          fullName: row.fullName,
          className: row.className,
          status: 'ACTIVE',
          role: 'STUDENT',
          uid: '',
          maxDevices: maxDev,
          devices: [],
          allowedGrades: inferredGrades,
          useCustomPermissions: false,
          allowedFeatures: [...ALL_FEATURE_IDS],
          allowedUnitIds: [...ALL_UNIT_IDS],
          note: '',
          createdAtMs: now,
          updatedAtMs: now,
          expiresAtMs: defaultExpiresMs,
        });
      }
    });
    try {
      await batch.commit();
      trackQuotaUsage({
        writeUnits: chunk.length * 2,
        category: 'adminOps',
        group: 'adminStudents',
        op: 'writeBatch',
        target: `students (nhập hàng loạt ${chunk.length} HS)`,
        bytes: chunk.length * 1600,
      });
      savedAccounts.push(...chunkAccounts);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'students');
    }
  }

  return savedAccounts;
}

export async function deleteStudentByAdmin(studentKey: string, studentUid?: string): Promise<void> {
  const adminUid = auth.currentUser?.uid;
  const safeKey = sanitizeFirestoreId(studentKey);
  const path = `students/${safeKey}`;
  try {
    await deleteDoc(doc(db, 'students', safeKey));
    trackQuotaUsage({
      writeUnits: 1,
      category: 'adminOps',
      group: 'adminStudents',
      op: 'deleteDoc',
      target: `students/${safeKey}`,
      bytes: 512,
    });
    if (studentUid && /^[a-zA-Z0-9_\-]+$/.test(studentUid) && studentUid !== adminUid) {
      const adminRef = doc(db, 'admins', studentUid);
      const adminSnap = await getDoc(adminRef);
      trackQuotaUsage({
        readUnits: 1,
        category: 'adminOps',
        group: 'authRole',
        op: 'getDoc',
        target: `admins/${studentUid}`,
        bytes: 512,
      });
      if (adminSnap.exists()) {
        await deleteDoc(adminRef);
        trackQuotaUsage({
          writeUnits: 1,
          category: 'adminOps',
          group: 'authRole',
          op: 'deleteDoc',
          target: `admins/${studentUid}`,
          bytes: 512,
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitStudentAccessRequest(
  fullName: string,
  className: string
): Promise<StudentAccount> {
  const user = auth.currentUser;
  if (!user || !user.email || !user.emailVerified) {
    throw new Error('Vui lòng đăng nhập bằng tài khoản Google đã xác minh.');
  }
  const normalizedEmail = user.email.trim().toLowerCase().slice(0, 160);
  const studentKey = emailToStudentKey(normalizedEmail);
  const path = `students/${studentKey}`;

  try {
    await setDoc(doc(db, 'students', studentKey), {
      studentKey,
      email: normalizedEmail,
      fullName: trunc(fullName || user.displayName || normalizedEmail, 120),
      className: trunc(className, 40),
      status: 'PENDING',
      role: 'STUDENT',
      uid: user.uid,
      maxDevices: 2,
      devices: [],
      useCustomPermissions: false,
      allowedFeatures: [],
      allowedUnitIds: [],
      note: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    trackQuotaUsage({
      writeUnits: 2,
      category: 'studentAuth',
      group: 'studentSession',
      op: 'setDoc',
      target: `students/${studentKey} (gửi yêu cầu học)`,
      bytes: 1500,
    });
    return {
      studentKey,
      email: normalizedEmail,
      fullName: trunc(fullName || user.displayName || normalizedEmail, 120),
      className: trunc(className, 40),
      status: 'PENDING',
      role: 'STUDENT',
      uid: user.uid,
      maxDevices: 2,
      devices: [],
      useCustomPermissions: false,
      allowedFeatures: [],
      allowedUnitIds: [],
      note: '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function checkIsAdminUser(uid: string): Promise<boolean> {
  try {
    const { snap, fromCache } = await getDocCacheFirst(doc(db, 'admins', uid), {
      preferCache: isQuotaCircuitBreakerActive(),
      fallbackToStaleCacheOnError: true,
    });
    if (fromCache) {
      trackCacheHit('authRole', `admins/${uid}`, 'Firestore-IDB');
    } else {
      trackQuotaUsage({
        readUnits: 1,
        category: 'studentAuth',
        group: 'authRole',
        op: 'getDoc',
        target: `admins/${uid}`,
        bytes: 512,
      });
    }
    return snap.exists();
  } catch {
    return false;
  }
}

export const MAX_ADMIN_REPORTS_QUERY = 250;

export interface SubmitQuestionReportInput {
  questionId: string;
  grade: GradeLevel;
  unitId: string;
  questionType: string;
  questionPreview: string;
  sessionTitle: string;
  reason: QuestionReportReason;
  note?: string;
  reporterName?: string;
}

export async function submitQuestionReport(
  input: SubmitQuestionReportInput
): Promise<QuestionReportRecord> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Vui lòng đăng nhập tài khoản đã xác thực để gửi báo lỗi cho Admin.');
  }

  const rand = Math.random().toString(36).slice(2, 8);
  const rawId = `rpt_${Date.now().toString(36)}_${rand}`;
  const reportId = sanitizeFirestoreId(rawId, 'rpt_item').slice(0, 120);
  const path = `questionReports/${reportId}`;
  const reporterEmail = trunc(user.email || '', 254).toLowerCase();
  const reporterName = trunc(input.reporterName || user.displayName || reporterEmail || 'Thành viên', 120);
  const safeGrade: GradeLevel = input.grade === 5 ? 5 : 4;

  const payload = {
    reportId,
    questionId: trunc(input.questionId, 120) || 'unknown',
    grade: safeGrade,
    unitId: trunc(input.unitId, 40) || 'unit-1',
    questionType: trunc(input.questionType, 50) || 'MultipleChoice',
    questionPreview: trunc(input.questionPreview, 240),
    sessionTitle: trunc(input.sessionTitle, 160),
    reason: input.reason,
    note: trunc(input.note || '', 400),
    reporterUid: user.uid,
    reporterEmail,
    reporterName,
    status: 'OPEN' as QuestionReportStatus,
    resolvedByUid: '',
    resolutionNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'questionReports', reportId), payload);
    const approxBytes = estimatePayloadBytes(payload);
    trackQuotaUsage({
      writeUnits: calcEnterpriseWriteUnits(approxBytes),
      category: 'adminOps',
      group: 'adminQuestions',
      op: 'setDoc',
      target: path,
      bytes: approxBytes,
    });
    const now = Date.now();
    return {
      reportId: payload.reportId,
      questionId: payload.questionId,
      grade: payload.grade,
      unitId: payload.unitId,
      questionType: payload.questionType,
      questionPreview: payload.questionPreview,
      sessionTitle: payload.sessionTitle,
      reason: payload.reason,
      note: payload.note,
      reporterUid: payload.reporterUid,
      reporterEmail: payload.reporterEmail,
      reporterName: payload.reporterName,
      status: 'OPEN',
      resolvedByUid: '',
      resolutionNote: '',
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchQuestionReports(
  maxLimit = MAX_ADMIN_REPORTS_QUERY
): Promise<QuestionReportRecord[]> {
  const path = 'questionReports';
  try {
    const q = query(collection(db, path), limit(Math.min(Math.max(1, maxLimit), MAX_ADMIN_REPORTS_QUERY)));
    const snap = await getDocs(q);
    let totalBytes = 0;
    const items: QuestionReportRecord[] = [];

    snap.forEach((docSnap) => {
      const d = docSnap.data();
      totalBytes += estimatePayloadBytes(d);
      const createdTs = d.createdAt instanceof Timestamp ? d.createdAt.toMillis() : 0;
      const updatedTs = d.updatedAt instanceof Timestamp ? d.updatedAt.toMillis() : createdTs;
      const statusRaw = String(d.status || 'OPEN');
      const status: QuestionReportStatus =
        statusRaw === 'RESOLVED' || statusRaw === 'DISMISSED' ? statusRaw : 'OPEN';
      const reasonRaw = String(d.reason || 'OTHER');
      const reason: QuestionReportReason =
        reasonRaw === 'WRONG_ANSWER' ||
        reasonRaw === 'TYPO_OR_UNCLEAR' ||
        reasonRaw === 'MISSING_IMAGE_OR_AUDIO'
          ? reasonRaw
          : 'OTHER';

      items.push({
        reportId: String(d.reportId || docSnap.id),
        questionId: String(d.questionId || ''),
        grade: d.grade === 5 ? 5 : 4,
        unitId: String(d.unitId || 'unit-1'),
        questionType: String(d.questionType || 'MultipleChoice'),
        questionPreview: String(d.questionPreview || ''),
        sessionTitle: String(d.sessionTitle || ''),
        reason,
        note: String(d.note || ''),
        reporterUid: String(d.reporterUid || ''),
        reporterEmail: String(d.reporterEmail || ''),
        reporterName: String(d.reporterName || ''),
        status,
        resolvedByUid: String(d.resolvedByUid || ''),
        resolutionNote: String(d.resolutionNote || ''),
        createdAtMs: createdTs,
        updatedAtMs: updatedTs,
      });
    });

    trackQuotaUsage({
      readUnits: Math.max(1, calcEnterpriseReadUnits(totalBytes)),
      category: 'adminOps',
      group: 'adminQuestions',
      op: 'getDocs',
      target: `questionReports (${items.length} báo lỗi)`,
      bytes: totalBytes,
    });

    return items.sort((a, b) => {
      if (a.status === 'OPEN' && b.status !== 'OPEN') return -1;
      if (a.status !== 'OPEN' && b.status === 'OPEN') return 1;
      return b.createdAtMs - a.createdAtMs;
    });
  } catch (error) {
    if (isQuotaExhaustedError(error)) {
      tripQuotaCircuitBreaker();
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateQuestionReportStatus(
  reportId: string,
  status: QuestionReportStatus,
  resolutionNote = ''
): Promise<void> {
  const safeId = sanitizeFirestoreId(reportId, 'rpt_item');
  const path = `questionReports/${safeId}`;
  const adminUid = auth.currentUser?.uid || '';
  const patch = {
    status,
    resolvedByUid: trunc(adminUid, 128),
    resolutionNote: trunc(resolutionNote, 400),
    updatedAt: serverTimestamp(),
  };
  try {
    await updateDoc(doc(db, 'questionReports', safeId), patch);
    trackQuotaUsage({
      writeUnits: 1,
      category: 'adminOps',
      group: 'adminQuestions',
      op: 'updateDoc',
      target: path,
      bytes: estimatePayloadBytes(patch),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteQuestionReport(reportId: string): Promise<void> {
  const safeId = sanitizeFirestoreId(reportId, 'rpt_item');
  const path = `questionReports/${safeId}`;
  try {
    await deleteDoc(doc(db, 'questionReports', safeId));
    trackQuotaUsage({
      writeUnits: 1,
      category: 'adminOps',
      group: 'adminQuestions',
      op: 'deleteDoc',
      target: path,
      bytes: 256,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
