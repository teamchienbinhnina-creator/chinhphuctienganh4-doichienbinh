import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import type { GradeLevel, QuestionItem } from '../types/curriculum';
import {
  DEFAULT_SITE_CONFIG,
  type AdminQuestionRecord,
  type ParsedImportQuestion,
  type SiteConfigData,
  type SiteFeatureId,
  type StudentAccount,
  type StudentDevice,
  type StudentRole,
  type StudentStatus,
} from '../types/admin';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  clearCachedGmailAccessToken,
  getCachedGmailAccessToken,
  gmailAdminProvider,
  googleProvider,
  sanitizeFirestoreId,
  setCachedGmailAccessToken,
  testFirestoreConnection,
} from '../services/firebase';
import {
  batchDeleteAdminQuestionsFromFirestore,
  batchImportQuestionsToFirestore,
  batchSetAdminQuestionsHiddenInFirestore,
  batchUpsertAdminQuestionsInFirestore,
  batchUpsertStudentsByAdmin,
  type BulkQuestionEditPatch,
  checkAndRefreshStudentSession,
  checkIsAdminUser,
  computeVisibleBundleHash,
  deleteAdminQuestionFromFirestore,
  deleteStudentByAdmin,
  extendStudentExpiryByOneYear,
  fetchAllAdminQuestionsOnce,
  fetchAllStudentsForAdmin,
  fetchLegacyVisibleAdminQuestionsOnce,
  fetchMyStudentRecord,
  fetchPublishedQuestionBundles,
  fetchSiteConfigOnce,
  getEffectiveStudentExpiresAtMs,
  isStudentAccountExpired,
  markStudentApprovalEmailSent,
  publishQuestionBundleToFirestore,
  saveAdminQuestionToFirestore,
  submitStudentAccessRequest,
  updateStudentDevicesByAdmin,
  upsertStudentByAdmin,
  verifyAndBindStudentDevice,
  writeSiteConfig,
} from '../services/adminFirestoreService';
import { flushProgressBeforeSignOut } from '../services/studentProgressService';
import {
  addOneYearFromMs,
  buildApprovalEmailDraft,
  sendApprovalEmailViaGmail,
} from '../services/gmailApprovalService';
import { getCurrentDeviceId, getCurrentDeviceLabel } from '../services/deviceIdentity';
import {
  clearCachedAdminQuestions,
  clearCachedAdminStudents,
  clearCachedQuestionBundle,
  clearCachedSiteConfig,
  readCachedAdminQuestionsAsync,
  readCachedAdminStudents,
  readCachedQuestionBundleAsync,
  readCachedSiteConfig,
  writeCachedAdminQuestions,
  writeCachedAdminStudents,
  writeCachedQuestionBundle,
  writeCachedSiteConfig,
} from '../services/studentCacheService';
import { questionOverlayStore } from '../services/questionOverlayStore';

const BUNDLE_PUBLISH_DEBOUNCE_MS = 20_000;

function getVisibleQuestionsHash(list: AdminQuestionRecord[], cfg: SiteConfigData): string {
  const hiddenSet = new Set(cfg.hiddenQuestionIds);
  const deletedSet = new Set(cfg.deletedQuestionIds);
  const visible = list.filter(
    (q) => !q.isHidden && !hiddenSet.has(q.id) && !deletedSet.has(q.id)
  );
  return computeVisibleBundleHash(visible);
}

export type StudentAccessGateState =
  | 'OPEN'
  | 'GUEST'
  | 'ADMIN'
  | 'APPROVED'
  | 'LOGIN_REQUIRED'
  | 'NETWORK_ERROR'
  | 'PENDING_APPROVAL'
  | 'NOT_ENROLLED'
  | 'SUSPENDED'
  | 'EXPIRED'
  | 'DEVICE_LIMIT_EXCEEDED'
  | 'CONCURRENT_SESSION';

interface AdminContextValue {
  user: User | null;
  authReady: boolean;
  configLoaded: boolean;
  isAdmin: boolean;
  isGuestMode: boolean;
  gmailConnected: boolean;
  siteConfig: SiteConfigData;
  adminQuestions: AdminQuestionRecord[];
  overlayVersion: number;
  currentStudent: StudentAccount | null;
  currentDeviceId: string;
  currentDeviceLabel: string;
  students: StudentAccount[];
  studentsLoading: boolean;
  accessGateState: StudentAccessGateState;
  studentLoadError: string | null;
  authError: string | null;
  clearAuthError: () => void;
  enterGuestMode: () => void;
  exitGuestMode: () => void;
  signInWithGoogle: () => Promise<boolean>;
  signInWithGoogleRedirect: () => Promise<void>;
  connectAdminGmail: () => Promise<string | null>;
  signOutUser: () => Promise<void>;
  recheckStudentAccess: () => Promise<void>;
  takeOverStudentSession: () => Promise<void>;
  verifySessionOnActivity: () => Promise<void>;
  isFeatureVisible: (featureId: SiteFeatureId) => boolean;
  isUnitVisible: (unitId: string) => boolean;
  isVocabUnitVisible: (vocabUnitId: string) => boolean;
  isMiniGameVisible: (gameId: string) => boolean;
  isBossVisible: (bossId: string) => boolean;
  saveSiteConfig: (patch: Partial<SiteConfigData>) => Promise<void>;
  pendingBundleCount: number;
  flushPendingBundlePublish: () => Promise<number>;
  publishQuestionCacheNow: () => Promise<number>;
  refreshAdminDataFromCloud: () => Promise<void>;
  toggleFeatureHidden: (featureId: SiteFeatureId) => Promise<void>;
  toggleUnitHidden: (unitId: string) => Promise<void>;
  toggleVocabUnitHidden: (vocabUnitId: string) => Promise<void>;
  toggleGuestFeatureAllowed: (featureId: SiteFeatureId) => Promise<void>;
  toggleGuestUnitAllowed: (unitId: string) => Promise<void>;
  toggleGuestVocabUnitAllowed: (vocabUnitId: string) => Promise<void>;
  toggleGuestMiniGameAllowed: (gameId: string) => Promise<void>;
  toggleMiniGameHidden: (gameId: string) => Promise<void>;
  toggleBossHidden: (bossId: string) => Promise<void>;
  saveQuestion: (
    item: QuestionItem,
    origin: 'CUSTOM' | 'BUILTIN_OVERRIDE',
    isHidden?: boolean
  ) => Promise<string>;
  toggleQuestionHidden: (questionId: string, baseItem?: QuestionItem) => Promise<void>;
  deleteOrResetQuestion: (questionId: string, isCustom: boolean) => Promise<void>;
  deleteQuestion: (questionId: string, isCustom: boolean) => Promise<void>;
  restoreDeletedQuestion: (questionId: string) => Promise<void>;
  bulkRestoreDeletedQuestions: (ids: string[]) => Promise<number>;
  bulkDeleteQuestions: (items: Array<{ id: string; isCustom: boolean }>) => Promise<void>;
  bulkSetQuestionsHidden: (ids: string[], hidden: boolean) => Promise<void>;
  bulkEditQuestions: (
    entries: Array<{
      question: QuestionItem;
      origin: 'CUSTOM' | 'BUILTIN_OVERRIDE';
      isHidden: boolean;
    }>,
    patch: BulkQuestionEditPatch
  ) => Promise<number>;
  importQuestionsBatch: (items: ParsedImportQuestion[], sourceFileName: string) => Promise<number>;
  ensureAdminQuestionsLoaded: () => Promise<void>;
  ensureStudentsLoaded: () => Promise<void>;
  refreshStudents: () => Promise<void>;
  saveStudent: (input: {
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
  }) => Promise<StudentAccount>;
  batchImportStudents: (
    rows: Array<{ email: string; fullName: string; className: string }>
  ) => Promise<StudentAccount[]>;
  sendStudentApprovalEmail: (student: StudentAccount, appUrl?: string) => Promise<void>;
  extendStudentOneYear: (student: StudentAccount) => Promise<StudentAccount>;
  removeStudentDevice: (student: StudentAccount, deviceId: string) => Promise<void>;
  resetStudentDevices: (student: StudentAccount) => Promise<void>;
  setStudentMaxDevices: (student: StudentAccount, maxDevices: 1 | 2) => Promise<void>;
  removeStudent: (studentKey: string, studentUid?: string) => Promise<void>;
  requestAccess: (fullName: string, className: string) => Promise<void>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [configLoaded, setConfigLoaded] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [gmailConnected, setGmailConnected] = useState(() => Boolean(getCachedGmailAccessToken()));
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(DEFAULT_SITE_CONFIG);
  const [adminQuestions, setAdminQuestions] = useState<AdminQuestionRecord[]>([]);
  const [overlayVersion, setOverlayVersion] = useState(0);
  const [currentStudent, setCurrentStudent] = useState<StudentAccount | null>(null);
  const [deviceBlocked, setDeviceBlocked] = useState(false);
  const [sessionBlocked, setSessionBlocked] = useState(false);
  const [studentLoadError, setStudentLoadError] = useState<string | null>(null);
  const [students, setStudents] = useState<StudentAccount[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [pendingBundleCount, setPendingBundleCount] = useState(0);
  const [guestBrowseBypass, setGuestBrowseBypass] = useState(false);

  const currentDeviceId = useMemo(() => getCurrentDeviceId(), []);
  const currentDeviceLabel = useMemo(() => getCurrentDeviceLabel(), []);

  const siteConfigRef = useRef(siteConfig);
  siteConfigRef.current = siteConfig;

  const adminQuestionsRef = useRef(adminQuestions);
  adminQuestionsRef.current = adminQuestions;

  const autoBundleMigratedRef = useRef(false);
  const lastSessionCheckAtRef = useRef(0);
  const adminFullQuestionsLoadedRef = useRef(false);
  const studentsLoadedRef = useRef(false);
  const pendingBundleCountRef = useRef(0);
  const pendingBundleTimerRef = useRef<number | null>(null);
  const lastPublishedVisibleHashRef = useRef<string | null>(null);
  const bundlePublishingRef = useRef(false);
  const bundlePublishQueuedRef = useRef(false);
  const flushBundleRef = useRef<(() => Promise<number>) | null>(null);

  const loadStudentAndVerifyDevice = useCallback(
    async (emailLower: string, options?: { forceTakeover?: boolean }) => {
      setStudentLoadError(null);

      let loadedDiag = '';
      const attemptLoad = async () => {
        const myRec = await fetchMyStudentRecord(emailLower);
        if (!myRec) {
          setCurrentStudent(null);
          setDeviceBlocked(false);
          setSessionBlocked(false);
          return;
        }

        const expStr = myRec.expiresAtMs
          ? new Date(myRec.expiresAtMs).toISOString().slice(0, 10)
          : 'none';
        const nowStr = new Date().toISOString().slice(0, 10);
        loadedDiag = `st:${myRec.status} d:${myRec.devices.length}/${myRec.maxDevices} exp:${expStr} now:${nowStr}`;

        if (myRec.status === 'ACTIVE' && !isStudentAccountExpired(myRec)) {
          const result = await verifyAndBindStudentDevice(myRec, options);
          setCurrentStudent(result.updatedStudent);
          setDeviceBlocked(!result.allowed && result.reason === 'DEVICE_LIMIT');
          setSessionBlocked(!result.allowed && result.reason === 'CONCURRENT_SESSION');
          lastSessionCheckAtRef.current = Date.now();
        } else {
          setCurrentStudent(myRec);
          setDeviceBlocked(false);
          setSessionBlocked(false);
        }
      };

      try {
        // Ensure Firebase Auth ID token is ready before first Firestore security-rule evaluation
        if (auth.currentUser) {
          await auth.currentUser.getIdToken().catch(() => {});
        }
        await attemptLoad();
      } catch (firstErr) {
        // Automatic 1-time recovery for transient network hiccups or post-popup token propagation races
        try {
          if (auth.currentUser) {
            await auth.currentUser.getIdToken(true).catch(() => {});
          }
          await new Promise((resolve) => window.setTimeout(resolve, 650));
          await attemptLoad();
          return;
        } catch (err) {
          console.warn('Could not load/verify student record after retry:', firstErr, err);

          let rawMsg = err instanceof Error ? err.message : String(err || '');
          let opLabel = '';
          let pathLabel = '';
          try {
            const parsed = JSON.parse(rawMsg) as {
              error?: string;
              operationType?: string;
              path?: string;
            };
            if (parsed && typeof parsed.error === 'string') {
              rawMsg = parsed.error;
              opLabel = parsed.operationType ? String(parsed.operationType).toUpperCase() : '';
              pathLabel = parsed.path ? String(parsed.path) : '';
            }
          } catch {
            // Keep rawMsg as-is
          }

          const lower = rawMsg.toLowerCase();
          const diagSuffix = [opLabel, pathLabel, loadedDiag].filter(Boolean).join(' · ');

          if (lower.includes('resource-exhausted') || lower.includes('quota exceeded')) {
            setStudentLoadError(
              'Hệ thống tạm chạm hạn mức truy cập miễn phí trong ngày của máy chủ Cloud. Hạn mức sẽ tự động mở lại vào ngày hôm sau hoặc sau khi Admin nâng cấp gói Firebase. [Mã: QUOTA_EXCEEDED]'
            );
          } else if (
            lower.includes('permission-denied') ||
            lower.includes('missing or insufficient permissions')
          ) {
            setStudentLoadError(
              `Máy chủ từ chối quyền xác thực hồ sơ học sinh. Vui lòng bấm "Thử kết nối lại" hoặc gửi ảnh này cho Admin Đội Chiến binh kiểm tra tài khoản. [Mã: PERMISSION_DENIED${diagSuffix ? ` · ${diagSuffix}` : ''}]`
            );
          } else if (lower.includes('offline') || lower.includes('unavailable')) {
            setStudentLoadError(
              `Không thể kết nối máy chủ để xác thực tài khoản lớp học. Vui lòng kiểm tra Wi-Fi / 4G (hoặc tắt VPN / trình chặn quảng cáo) rồi bấm "Thử kết nối lại". [Mã: OFFLINE_UNAVAILABLE${diagSuffix ? ` · ${diagSuffix}` : ''}]`
            );
          } else {
            const shortCode = rawMsg.slice(0, 90).replace(/\s+/g, ' ').trim() || 'UNKNOWN';
            setStudentLoadError(
              `Chưa thể xác thực tài khoản lớp học lúc này. Vui lòng bấm "Thử kết nối lại" hoặc báo Admin Đội Chiến binh. [Mã: ${shortCode}${diagSuffix ? ` · ${diagSuffix}` : ''}]`
            );
          }
        }
      }
    },
    []
  );

  // Resolve any pending Google redirect login result on mount
  useEffect(() => {
    void getRedirectResult(auth).catch((err) => {
      const msg = err instanceof Error ? err.message : '';
      if (msg && !msg.includes('popup-closed-by-user')) {
        setAuthError(
          'Đăng nhập chuyển hướng chưa hoàn tất. Vui lòng thử bấm nút "Đăng nhập bằng Google để vào học".'
        );
      }
    });
  }, []);

  // Auth listener & role/device resolution
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser || !nextUser.emailVerified || !nextUser.email) {
        clearCachedGmailAccessToken();
        setGmailConnected(false);
        setIsAdmin(false);
        setCurrentStudent(null);
        setDeviceBlocked(false);
        setSessionBlocked(false);
        setStudentLoadError(null);
        setStudents([]);
        setAuthReady(true);
        return;
      }

      const emailLower = nextUser.email.toLowerCase();
      const bootstrapMatch = emailLower === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();
      const dbAdminMatch = bootstrapMatch ? true : await checkIsAdminUser(nextUser.uid);
      setIsAdmin(dbAdminMatch);

      if (dbAdminMatch) {
        setCurrentStudent(null);
        setDeviceBlocked(false);
        setSessionBlocked(false);
        setStudentLoadError(null);
        void testFirestoreConnection();
      } else {
        await loadStudentAndVerifyDevice(emailLower);
      }

      setAuthReady(true);
    });
    return unsub;
  }, [loadStudentAndVerifyDevice]);

  // Free-Tier Optimization #2 (Zero-Listener for BOTH Admin & Students):
  // - Single one-shot getDoc cached 15 minutes in sessionStorage (0 realtime units, 0 reads on reload).
  // - Admin edits update local state & sessionStorage directly via saveSiteConfig().
  useEffect(() => {
    if (!authReady) return;

    let cancelled = false;
    const cached = readCachedSiteConfig();
    if (cached) {
      siteConfigRef.current = cached;
      setSiteConfig(cached);
      setConfigLoaded(true);
      return;
    }

    void (async () => {
      const fresh = await fetchSiteConfigOnce();
      if (!cancelled) {
        siteConfigRef.current = fresh;
        setSiteConfig(fresh);
        writeCachedSiteConfig(fresh);
        setConfigLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady]);

  // Reset signed-in guest bypass whenever auth identity or guestAccessEnabled changes
  useEffect(() => {
    setGuestBrowseBypass(false);
  }, [user?.uid, siteConfig.guestAccessEnabled]);

  const accessGateState = useMemo<StudentAccessGateState>(() => {
    if (isAdmin) return 'ADMIN';

    const isActiveMember = Boolean(
      currentStudent &&
        currentStudent.status === 'ACTIVE' &&
        !isStudentAccountExpired(currentStudent)
    );
    if (isActiveMember) {
      if (deviceBlocked) return 'DEVICE_LIMIT_EXCEEDED';
      if (sessionBlocked) return 'CONCURRENT_SESSION';
      return 'APPROVED';
    }

    if (currentStudent?.status === 'SUSPENDED') return 'SUSPENDED';
    if (currentStudent?.status === 'ACTIVE' && isStudentAccountExpired(currentStudent)) {
      return 'EXPIRED';
    }

    if (!siteConfig.requireStudentLogin) {
      return siteConfig.guestAccessEnabled ? 'GUEST' : 'OPEN';
    }

    if (!user) {
      return siteConfig.guestAccessEnabled ? 'GUEST' : 'LOGIN_REQUIRED';
    }
    if (studentLoadError) return 'NETWORK_ERROR';
    if (!currentStudent) {
      return siteConfig.guestAccessEnabled && guestBrowseBypass ? 'GUEST' : 'NOT_ENROLLED';
    }
    if (currentStudent.status === 'PENDING') {
      return siteConfig.guestAccessEnabled && guestBrowseBypass ? 'GUEST' : 'PENDING_APPROVAL';
    }
    return 'APPROVED';
  }, [
    isAdmin,
    siteConfig.requireStudentLogin,
    siteConfig.guestAccessEnabled,
    guestBrowseBypass,
    user,
    studentLoadError,
    currentStudent,
    deviceBlocked,
    sessionBlocked,
  ]);

  const isGuestMode = accessGateState === 'GUEST';

  const canLoadQuestions =
    authReady &&
    configLoaded &&
    (accessGateState === 'ADMIN' ||
      accessGateState === 'APPROVED' ||
      accessGateState === 'OPEN' ||
      accessGateState === 'GUEST');

  // Free-Tier Optimization #1A (Lazy Full Admin Questions — Zero Eager Collection Scans on Student Pages!):
  // - Previously, opening ANY page as Admin ran fetchAllAdminQuestionsOnce() (up to 3,000 docs on reload!).
  // - Now, full adminQuestions (including hidden drafts) are ONLY loaded when Admin actually opens /admin,
  //   and are persisted in IndexedDB for 2 hours (0 Firestore reads across reloads & new tabs!).
  const ensureAdminQuestionsLoaded = useCallback(async () => {
    if (!authReady || !configLoaded || !isAdmin || adminFullQuestionsLoadedRef.current) return;

    const applyAdminList = (list: AdminQuestionRecord[]) => {
      adminQuestionsRef.current = list;
      setAdminQuestions(list);
      adminFullQuestionsLoadedRef.current = true;
      if (siteConfigRef.current.contentVersion > 0) {
        lastPublishedVisibleHashRef.current = getVisibleQuestionsHash(list, siteConfigRef.current);
      }
    };

    const cachedAdmin = await readCachedAdminQuestionsAsync();
    if (cachedAdmin !== null) {
      applyAdminList(cachedAdmin);
      return;
    }

    try {
      const list = await fetchAllAdminQuestionsOnce();
      writeCachedAdminQuestions(list);
      applyAdminList(list);

      // Auto-publish bundle once if Admin already had questions prior to cache upgrade
      if (
        !autoBundleMigratedRef.current &&
        siteConfigRef.current.contentVersion === 0 &&
        list.length > 0
      ) {
        autoBundleMigratedRef.current = true;
        const deletedSet = new Set(siteConfigRef.current.deletedQuestionIds);
        const hiddenSet = new Set(siteConfigRef.current.hiddenQuestionIds);
        const visible = list.filter(
          (item) => !item.isHidden && !deletedSet.has(item.id) && !hiddenSet.has(item.id)
        );
        try {
          const nextVersion = 1;
          const { chunkCount } = await publishQuestionBundleToFirestore(visible, nextVersion, 0);
          const nextCfg: SiteConfigData = {
            ...siteConfigRef.current,
            contentVersion: nextVersion,
            bundleChunkCount: chunkCount,
          };
          await writeSiteConfig(nextCfg);
          siteConfigRef.current = nextCfg;
          setSiteConfig(nextCfg);
          writeCachedSiteConfig(nextCfg);
          writeCachedQuestionBundle(nextVersion, chunkCount, visible);
          lastPublishedVisibleHashRef.current = computeVisibleBundleHash(visible);
        } catch (err) {
          console.warn('Auto-publish initial bundle skipped:', err);
        }
      }
    } catch (err) {
      console.warn('Could not load adminQuestions once:', err);
    }
  }, [authReady, configLoaded, isAdmin]);

  // Free-Tier Optimization #1B (Unified Version-Checked IndexedDB Bundle Cache -> 0 Reads on Hit!):
  // - Serves Students, Guests, AND Admin browsing normal learning pages using IndexedDB (100+ MB capacity,
  //   zero 5MB localStorage eviction). If Admin already loaded full adminQuestions, skips bundle overwrite.
  useEffect(() => {
    if (!canLoadQuestions) {
      setAdminQuestions([]);
      return;
    }
    if (isAdmin && adminFullQuestionsLoadedRef.current) {
      return;
    }

    let cancelled = false;
    const expectedVersion = siteConfig.contentVersion;
    const expectedChunks = siteConfig.bundleChunkCount;

    void (async () => {
      // For Admin, prefer warm IndexedDB full adminQuestions cache first (0 Firestore reads!)
      if (isAdmin) {
        const cachedFull = await readCachedAdminQuestionsAsync();
        if (!cancelled && cachedFull !== null) {
          adminQuestionsRef.current = cachedFull;
          setAdminQuestions(cachedFull);
          adminFullQuestionsLoadedRef.current = true;
          if (expectedVersion > 0) {
            lastPublishedVisibleHashRef.current = getVisibleQuestionsHash(
              cachedFull,
              siteConfigRef.current
            );
          }
          return;
        }
      }

      const cachedBundle = await readCachedQuestionBundleAsync(expectedVersion, expectedChunks);
      if (!cancelled && cachedBundle !== null) {
        setAdminQuestions(cachedBundle);
        return;
      }

      let result: { ok: boolean; items: AdminQuestionRecord[] } = { ok: true, items: [] };
      if (expectedChunks > 0) {
        result = await fetchPublishedQuestionBundles(expectedChunks);
      } else if (expectedVersion === 0 && !isGuestMode) {
        // Legacy fallback before first bundle publish (authenticated members only; Guests only read publishedBundles)
        result = await fetchLegacyVisibleAdminQuestionsOnce();
      }
      if (!cancelled) {
        // CRITICAL: Never cache empty results if the network request failed!
        if (result.ok) {
          writeCachedQuestionBundle(expectedVersion, expectedChunks, result.items);
          setAdminQuestions(result.items);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [canLoadQuestions, isAdmin, isGuestMode, siteConfig.contentVersion, siteConfig.bundleChunkCount]);

  // Sync Firestore overrides, hidden IDs, and deleted IDs into QuestionOverlayStore
  useEffect(() => {
    questionOverlayStore.sync(
      adminQuestions,
      siteConfig.hiddenQuestionIds,
      siteConfig.deletedQuestionIds
    );
    setOverlayVersion(questionOverlayStore.getVersion());
  }, [adminQuestions, siteConfig.hiddenQuestionIds, siteConfig.deletedQuestionIds]);

  // Lazy-load students ONLY when Admin opens /admin (never on student homepage), with 10-min session cache
  const refreshStudents = useCallback(async () => {
    if (!isAdmin) return;
    setStudentsLoading(true);
    try {
      const list = await fetchAllStudentsForAdmin();
      setStudents(list);
      writeCachedAdminStudents(list);
      studentsLoadedRef.current = true;
    } finally {
      setStudentsLoading(false);
    }
  }, [isAdmin]);

  const ensureStudentsLoaded = useCallback(async () => {
    if (!isAdmin || studentsLoadedRef.current) return;
    const cached = readCachedAdminStudents();
    if (cached !== null) {
      setStudents(cached);
      studentsLoadedRef.current = true;
      return;
    }
    await refreshStudents();
  }, [isAdmin, refreshStudents]);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể đăng nhập Google.';
      const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';
      if (!msg.includes('popup-closed-by-user')) {
        if (msg.includes('unauthorized-domain')) {
          setAuthError(
            `Tên miền "${currentHost}" chưa được cấp phép trong Firebase Authentication. Admin vui lòng vào Firebase Console → Authentication → Settings → Authorized domains và thêm "${currentHost}".`
          );
        } else if (msg.includes('popup-blocked')) {
          setAuthError(
            'Trình duyệt đang chặn cửa sổ đăng nhập Google. Vui lòng cho phép mở popup hoặc bấm nút đăng nhập dự phòng bên dưới.'
          );
        } else if (msg.includes('disallowed_useragent') || msg.includes('web-storage-unsupported')) {
          setAuthError(
            'Trình duyệt bên trong ứng dụng (Zalo / Facebook) không hỗ trợ đăng nhập Google. Vui lòng bấm dấu 3 chấm (⋯) góc trên và chọn "Mở bằng Safari / Chrome".'
          );
        } else {
          setAuthError(
            'Đăng nhập Google không thành công. Vui lòng thử lại hoặc mở đường dẫn lớp học bằng trình duyệt Chrome / Safari.'
          );
        }
      }
      return false;
    }
  }, []);

  const signInWithGoogleRedirect = useCallback(async (): Promise<void> => {
    setAuthError(null);
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';
      if (msg.includes('unauthorized-domain')) {
        setAuthError(
          `Tên miền "${currentHost}" chưa được cấp phép trong Firebase Authentication. Admin vui lòng thêm "${currentHost}" vào Authorized domains trong Firebase Console.`
        );
      } else {
        setAuthError(
          'Trình duyệt hiện tại không hỗ trợ đăng nhập chuyển hướng trong khung xem. Vui lòng bấm nút "Đăng nhập bằng Google để vào học" hoặc mở trang bằng trình duyệt Chrome/Safari.'
        );
      }
    }
  }, []);

  const connectAdminGmail = useCallback(async (): Promise<string | null> => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, gmailAdminProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken ?? null;
      if (!token) {
        throw new Error('Không nhận được quyền gửi email từ Google.');
      }
      setCachedGmailAccessToken(token);
      setGmailConnected(true);
      return token;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể kết nối Gmail.';
      const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';
      if (!msg.includes('popup-closed-by-user')) {
        if (msg.includes('unauthorized-domain')) {
          setAuthError(
            `Tên miền "${currentHost}" chưa được thêm vào Authorized domains của Firebase Authentication. Admin hãy thêm tên miền này trong Firebase Console rồi kết nối lại Gmail.`
          );
        } else {
          setAuthError(
            'Kết nối Gmail chưa thành công. Vui lòng cho phép cửa sổ popup và cấp quyền gửi email.'
          );
        }
      }
      return null;
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await flushProgressBeforeSignOut(2500);
    if (pendingBundleCountRef.current > 0 && flushBundleRef.current) {
      await flushBundleRef.current().catch(() => {});
    }
    if (pendingBundleTimerRef.current !== null) {
      window.clearTimeout(pendingBundleTimerRef.current);
      pendingBundleTimerRef.current = null;
    }
    clearCachedGmailAccessToken();
    setGmailConnected(false);
    clearCachedSiteConfig();
    clearCachedAdminQuestions();
    clearCachedAdminStudents();
    adminFullQuestionsLoadedRef.current = false;
    studentsLoadedRef.current = false;
    pendingBundleCountRef.current = 0;
    setPendingBundleCount(0);
    lastPublishedVisibleHashRef.current = null;
    await signOut(auth);
  }, []);

  const recheckStudentAccess = useCallback(async () => {
    clearCachedSiteConfig();
    const freshCfg = await fetchSiteConfigOnce();
    setSiteConfig(freshCfg);
    writeCachedSiteConfig(freshCfg);
    setConfigLoaded(true);

    const activeUser = auth.currentUser;
    if (activeUser && activeUser.email && activeUser.emailVerified && !isAdmin) {
      await loadStudentAndVerifyDevice(activeUser.email.toLowerCase());
    }
  }, [isAdmin, loadStudentAndVerifyDevice]);

  const takeOverStudentSession = useCallback(async () => {
    const activeUser = auth.currentUser;
    if (activeUser && activeUser.email && activeUser.emailVerified && !isAdmin) {
      await loadStudentAndVerifyDevice(activeUser.email.toLowerCase(), { forceTakeover: true });
    }
  }, [isAdmin, loadStudentAndVerifyDevice]);

  const verifySessionOnActivity = useCallback(async () => {
    const activeUser = auth.currentUser;
    if (isAdmin || !activeUser?.email || !activeUser.emailVerified) return;
    if (accessGateState !== 'APPROVED' && !(accessGateState === 'OPEN' && currentStudent)) return;

    const now = Date.now();
    // Free-Tier throttle: at most 1 lightweight point read per 5 minutes on route/focus activity
    if (now - lastSessionCheckAtRef.current < 300_000) return;
    lastSessionCheckAtRef.current = now;

    try {
      const check = await checkAndRefreshStudentSession(activeUser.email.toLowerCase());
      if (check.student) {
        setCurrentStudent(check.student);
      }
      setDeviceBlocked(check.deviceBlocked);
      setSessionBlocked(check.sessionBlocked);
    } catch (err) {
      console.warn('Background session verification skipped:', err);
    }
  }, [isAdmin, accessGateState, currentStudent]);

  // Free-Tier Single-Session Guard:
  // - Zero onSnapshot listeners!
  // - Checks when returning to the tab (throttled >= 5m) and every 15 minutes ONLY while tab is visible.
  useEffect(() => {
    if (isAdmin || !user?.email || !user.emailVerified) return;
    if (accessGateState !== 'APPROVED' && !(accessGateState === 'OPEN' && currentStudent)) return;

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void verifySessionOnActivity();
      }
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void verifySessionOnActivity();
      }
    }, 900_000); // 15 minutes (<= 4 reads/hour/active student -> supports 1,000+ daily students on Free Tier)

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [isAdmin, user, accessGateState, currentStudent, verifySessionOnActivity]);

  const isFeatureVisible = useCallback(
    (featureId: SiteFeatureId): boolean => {
      if (isAdmin) return true;
      if (isGuestMode) {
        const guestFeatures = Array.isArray(siteConfig.guestAllowedFeatures)
          ? siteConfig.guestAllowedFeatures
          : DEFAULT_SITE_CONFIG.guestAllowedFeatures;
        return guestFeatures.includes(featureId);
      }
      if (currentStudent && currentStudent.status === 'ACTIVE' && currentStudent.useCustomPermissions) {
        return Array.isArray(currentStudent.allowedFeatures)
          ? currentStudent.allowedFeatures.includes(featureId)
          : true;
      }
      const hidden = Array.isArray(siteConfig.hiddenFeatures) ? siteConfig.hiddenFeatures : [];
      return !hidden.includes(featureId);
    },
    [
      isAdmin,
      isGuestMode,
      siteConfig.guestAllowedFeatures,
      currentStudent,
      siteConfig.hiddenFeatures,
    ]
  );

  const isUnitVisible = useCallback(
    (unitId: string): boolean => {
      if (isAdmin) return true;
      if (isGuestMode) {
        const guestUnits = Array.isArray(siteConfig.guestAllowedUnitIds)
          ? siteConfig.guestAllowedUnitIds
          : DEFAULT_SITE_CONFIG.guestAllowedUnitIds;
        return guestUnits.includes(unitId);
      }
      if (currentStudent && currentStudent.status === 'ACTIVE' && currentStudent.useCustomPermissions) {
        return Array.isArray(currentStudent.allowedUnitIds)
          ? currentStudent.allowedUnitIds.includes(unitId)
          : true;
      }
      const hiddenUnits = Array.isArray(siteConfig.hiddenUnitIds) ? siteConfig.hiddenUnitIds : [];
      return !hiddenUnits.includes(unitId);
    },
    [
      isAdmin,
      isGuestMode,
      siteConfig.guestAllowedUnitIds,
      currentStudent,
      siteConfig.hiddenUnitIds,
    ]
  );

  const isVocabUnitVisible = useCallback(
    (vocabUnitId: string): boolean => {
      if (isAdmin) return true;
      if (isGuestMode) {
        const guestVocabUnits = Array.isArray(siteConfig.guestAllowedVocabUnitIds)
          ? siteConfig.guestAllowedVocabUnitIds
          : DEFAULT_SITE_CONFIG.guestAllowedVocabUnitIds;
        return guestVocabUnits.includes(vocabUnitId);
      }
      const hiddenVocabUnits = Array.isArray(siteConfig.hiddenVocabUnitIds)
        ? siteConfig.hiddenVocabUnitIds
        : [];
      if (hiddenVocabUnits.includes(vocabUnitId)) return false;
      if (currentStudent && currentStudent.status === 'ACTIVE' && currentStudent.useCustomPermissions) {
        if (!Array.isArray(currentStudent.allowedUnitIds)) return true;
        return vocabUnitId === 'starter'
          ? currentStudent.allowedUnitIds.includes('unit-1')
          : currentStudent.allowedUnitIds.includes(vocabUnitId);
      }
      return true;
    },
    [
      isAdmin,
      isGuestMode,
      siteConfig.guestAllowedVocabUnitIds,
      siteConfig.hiddenVocabUnitIds,
      currentStudent,
    ]
  );

  const isMiniGameVisible = useCallback(
    (gameId: string): boolean => {
      if (isAdmin) return true;
      if (isGuestMode) {
        const guestGames = Array.isArray(siteConfig.guestAllowedMiniGameIds)
          ? siteConfig.guestAllowedMiniGameIds
          : DEFAULT_SITE_CONFIG.guestAllowedMiniGameIds;
        return guestGames.includes(gameId);
      }
      const hiddenGames = Array.isArray(siteConfig.hiddenMiniGameIds)
        ? siteConfig.hiddenMiniGameIds
        : [];
      return !hiddenGames.includes(gameId);
    },
    [isAdmin, isGuestMode, siteConfig.guestAllowedMiniGameIds, siteConfig.hiddenMiniGameIds]
  );

  const isBossVisible = useCallback(
    (bossId: string): boolean => {
      if (isAdmin) return true;
      return !siteConfig.hiddenBossIds.includes(bossId);
    },
    [isAdmin, siteConfig.hiddenBossIds]
  );

  const enterGuestMode = useCallback(() => {
    if (siteConfigRef.current.guestAccessEnabled) {
      setGuestBrowseBypass(true);
    }
  }, []);

  const exitGuestMode = useCallback(() => {
    setGuestBrowseBypass(false);
  }, []);

  const saveSiteConfig = useCallback(async (patch: Partial<SiteConfigData>) => {
    const next: SiteConfigData = { ...siteConfigRef.current, ...patch };
    await writeSiteConfig(next);
    siteConfigRef.current = next;
    setSiteConfig(next);
    writeCachedSiteConfig(next);
  }, []);

  const flushPendingBundlePublishInternal = useCallback(
    async (forceAll: boolean): Promise<number> => {
      if (pendingBundleTimerRef.current !== null) {
        window.clearTimeout(pendingBundleTimerRef.current);
        pendingBundleTimerRef.current = null;
      }

      if (bundlePublishingRef.current) {
        bundlePublishQueuedRef.current = true;
        return adminQuestionsRef.current.length;
      }

      const cfg = siteConfigRef.current;
      const hiddenSet = new Set(cfg.hiddenQuestionIds);
      const deletedSet = new Set(cfg.deletedQuestionIds);
      const visible = adminQuestionsRef.current.filter(
        (q) => !q.isHidden && !hiddenSet.has(q.id) && !deletedSet.has(q.id)
      );
      const nextHash = computeVisibleBundleHash(visible);

      if (!forceAll && nextHash === lastPublishedVisibleHashRef.current) {
        pendingBundleCountRef.current = 0;
        setPendingBundleCount(0);
        return visible.length;
      }

      bundlePublishingRef.current = true;
      try {
        const nextVersion = Math.max(1, (cfg.contentVersion || 0) + 1);
        const { chunkCount } = await publishQuestionBundleToFirestore(
          visible,
          nextVersion,
          cfg.bundleChunkCount || 0,
          { forceAll }
        );
        lastPublishedVisibleHashRef.current = nextHash;
        clearCachedQuestionBundle();
        await saveSiteConfig({
          contentVersion: nextVersion,
          bundleChunkCount: chunkCount,
        });
        pendingBundleCountRef.current = 0;
        setPendingBundleCount(0);
        return visible.length;
      } finally {
        bundlePublishingRef.current = false;
        if (bundlePublishQueuedRef.current) {
          bundlePublishQueuedRef.current = false;
          void flushPendingBundlePublishInternal(false);
        }
      }
    },
    [saveSiteConfig]
  );

  const flushPendingBundlePublish = useCallback(async (): Promise<number> => {
    return flushPendingBundlePublishInternal(false);
  }, [flushPendingBundlePublishInternal]);
  flushBundleRef.current = flushPendingBundlePublish;

  const publishQuestionCacheNow = useCallback(async (): Promise<number> => {
    return flushPendingBundlePublishInternal(true);
  }, [flushPendingBundlePublishInternal]);

  // Auto-flush coalesced question bundle edits before tab closes/hides so students never miss updates
  useEffect(() => {
    if (!isAdmin) return;
    const flushIfPending = () => {
      if (pendingBundleCountRef.current > 0) {
        void flushPendingBundlePublishInternal(false);
      }
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushIfPending();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', flushIfPending);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', flushIfPending);
    };
  }, [isAdmin, flushPendingBundlePublishInternal]);

  const commitQuestionStateAndSchedulePublish = useCallback(
    async (
      nextQuestions: AdminQuestionRecord[],
      extraConfigPatch?: Partial<SiteConfigData>,
      options?: { immediate?: boolean }
    ) => {
      adminQuestionsRef.current = nextQuestions;
      setAdminQuestions(nextQuestions);
      writeCachedAdminQuestions(nextQuestions);

      if (extraConfigPatch && Object.keys(extraConfigPatch).length > 0) {
        await saveSiteConfig(extraConfigPatch);
      }

      const nextHash = getVisibleQuestionsHash(nextQuestions, siteConfigRef.current);
      if (nextHash === lastPublishedVisibleHashRef.current) {
        // Nothing inside /publishedBundles changed (e.g., hiding/deleting built-in questions) -> 0 bundle writes!
        if (pendingBundleTimerRef.current !== null) {
          window.clearTimeout(pendingBundleTimerRef.current);
          pendingBundleTimerRef.current = null;
        }
        if (pendingBundleCountRef.current > 0) {
          pendingBundleCountRef.current = 0;
          setPendingBundleCount(0);
        }
        return;
      }

      if (options?.immediate) {
        await flushPendingBundlePublishInternal(false);
        return;
      }

      // Coalesce rapid single edits into 1 diffed bundle write after 20s idle
      pendingBundleCountRef.current += 1;
      setPendingBundleCount(pendingBundleCountRef.current);
      if (pendingBundleTimerRef.current !== null) {
        window.clearTimeout(pendingBundleTimerRef.current);
      }
      pendingBundleTimerRef.current = window.setTimeout(() => {
        pendingBundleTimerRef.current = null;
        void flushPendingBundlePublishInternal(false).catch((err) => {
          console.warn('Coalesced bundle publish failed:', err);
        });
      }, BUNDLE_PUBLISH_DEBOUNCE_MS);
    },
    [saveSiteConfig, flushPendingBundlePublishInternal]
  );

  const refreshAdminDataFromCloud = useCallback(async () => {
    if (!isAdmin) return;
    if (pendingBundleCountRef.current > 0) {
      await flushPendingBundlePublishInternal(false);
    }
    clearCachedSiteConfig();
    clearCachedAdminQuestions();
    clearCachedAdminStudents();
    setStudentsLoading(true);
    try {
      const [freshConfig, freshQuestions, freshStudents] = await Promise.all([
        fetchSiteConfigOnce(),
        fetchAllAdminQuestionsOnce(),
        fetchAllStudentsForAdmin(),
      ]);
      siteConfigRef.current = freshConfig;
      setSiteConfig(freshConfig);
      writeCachedSiteConfig(freshConfig);
      setConfigLoaded(true);

      adminQuestionsRef.current = freshQuestions;
      setAdminQuestions(freshQuestions);
      writeCachedAdminQuestions(freshQuestions);
      adminFullQuestionsLoadedRef.current = true;
      if (freshConfig.contentVersion > 0) {
        lastPublishedVisibleHashRef.current = getVisibleQuestionsHash(freshQuestions, freshConfig);
      }

      setStudents(freshStudents);
      writeCachedAdminStudents(freshStudents);
      studentsLoadedRef.current = true;
    } finally {
      setStudentsLoading(false);
    }
  }, [isAdmin, flushPendingBundlePublishInternal]);

  const toggleFeatureHidden = useCallback(
    async (featureId: SiteFeatureId) => {
      const current = siteConfigRef.current.hiddenFeatures;
      const nextHidden = current.includes(featureId)
        ? current.filter((id) => id !== featureId)
        : [...current, featureId];
      await saveSiteConfig({ hiddenFeatures: nextHidden });
    },
    [saveSiteConfig]
  );

  const toggleUnitHidden = useCallback(
    async (unitId: string) => {
      const current = siteConfigRef.current.hiddenUnitIds;
      const nextHidden = current.includes(unitId)
        ? current.filter((id) => id !== unitId)
        : [...current, unitId];
      await saveSiteConfig({ hiddenUnitIds: nextHidden });
    },
    [saveSiteConfig]
  );

  const toggleGuestFeatureAllowed = useCallback(
    async (featureId: SiteFeatureId) => {
      const current = Array.isArray(siteConfigRef.current.guestAllowedFeatures)
        ? siteConfigRef.current.guestAllowedFeatures
        : DEFAULT_SITE_CONFIG.guestAllowedFeatures;
      const nextAllowed = current.includes(featureId)
        ? current.filter((id) => id !== featureId)
        : [...current, featureId];
      await saveSiteConfig({ guestAllowedFeatures: nextAllowed });
    },
    [saveSiteConfig]
  );

  const toggleGuestUnitAllowed = useCallback(
    async (unitId: string) => {
      const current = Array.isArray(siteConfigRef.current.guestAllowedUnitIds)
        ? siteConfigRef.current.guestAllowedUnitIds
        : DEFAULT_SITE_CONFIG.guestAllowedUnitIds;
      const nextAllowed = current.includes(unitId)
        ? current.filter((id) => id !== unitId)
        : [...current, unitId];
      await saveSiteConfig({ guestAllowedUnitIds: nextAllowed });
    },
    [saveSiteConfig]
  );

  const toggleVocabUnitHidden = useCallback(
    async (vocabUnitId: string) => {
      const current = Array.isArray(siteConfigRef.current.hiddenVocabUnitIds)
        ? siteConfigRef.current.hiddenVocabUnitIds
        : [];
      const nextHidden = current.includes(vocabUnitId)
        ? current.filter((id) => id !== vocabUnitId)
        : [...current, vocabUnitId];
      await saveSiteConfig({ hiddenVocabUnitIds: nextHidden });
    },
    [saveSiteConfig]
  );

  const toggleGuestVocabUnitAllowed = useCallback(
    async (vocabUnitId: string) => {
      const current = Array.isArray(siteConfigRef.current.guestAllowedVocabUnitIds)
        ? siteConfigRef.current.guestAllowedVocabUnitIds
        : DEFAULT_SITE_CONFIG.guestAllowedVocabUnitIds;
      const nextAllowed = current.includes(vocabUnitId)
        ? current.filter((id) => id !== vocabUnitId)
        : [...current, vocabUnitId];
      await saveSiteConfig({ guestAllowedVocabUnitIds: nextAllowed });
    },
    [saveSiteConfig]
  );

  const toggleGuestMiniGameAllowed = useCallback(
    async (gameId: string) => {
      const current = Array.isArray(siteConfigRef.current.guestAllowedMiniGameIds)
        ? siteConfigRef.current.guestAllowedMiniGameIds
        : DEFAULT_SITE_CONFIG.guestAllowedMiniGameIds;
      const nextAllowed = current.includes(gameId)
        ? current.filter((id) => id !== gameId)
        : [...current, gameId];
      await saveSiteConfig({ guestAllowedMiniGameIds: nextAllowed });
    },
    [saveSiteConfig]
  );

  const toggleMiniGameHidden = useCallback(
    async (gameId: string) => {
      const current = Array.isArray(siteConfigRef.current.hiddenMiniGameIds)
        ? siteConfigRef.current.hiddenMiniGameIds
        : [];
      const nextHidden = current.includes(gameId)
        ? current.filter((id) => id !== gameId)
        : [...current, gameId];
      await saveSiteConfig({ hiddenMiniGameIds: nextHidden });
    },
    [saveSiteConfig]
  );

  const toggleBossHidden = useCallback(
    async (bossId: string) => {
      const current = siteConfigRef.current.hiddenBossIds;
      const nextHidden = current.includes(bossId)
        ? current.filter((id) => id !== bossId)
        : [...current, bossId];
      await saveSiteConfig({ hiddenBossIds: nextHidden });
    },
    [saveSiteConfig]
  );

  const saveQuestion = useCallback(
    async (item: QuestionItem, origin: 'CUSTOM' | 'BUILTIN_OVERRIDE', isHidden = false) => {
      const targetId = sanitizeFirestoreId(item.id, 'custom_q');
      const knownExists = adminQuestionsRef.current.some((q) => q.id === targetId);
      const savedId = await saveAdminQuestionToFirestore(item, origin, isHidden, knownExists);
      const curHidden = siteConfigRef.current.hiddenQuestionIds;
      const curDeleted = siteConfigRef.current.deletedQuestionIds;
      const isCurrentlyHidden = curHidden.includes(savedId);
      const isCurrentlyDeleted = curDeleted.includes(savedId);
      const patch: Partial<SiteConfigData> = {};
      if (isHidden && !isCurrentlyHidden) {
        patch.hiddenQuestionIds = [...curHidden, savedId];
      } else if (!isHidden && isCurrentlyHidden) {
        patch.hiddenQuestionIds = curHidden.filter((id) => id !== savedId);
      }
      if (isCurrentlyDeleted) {
        patch.deletedQuestionIds = curDeleted.filter((id) => id !== savedId);
      }

      const nextRecord: AdminQuestionRecord = {
        ...item,
        id: savedId,
        origin,
        isHidden,
      };
      const nextList = [
        ...adminQuestionsRef.current.filter((q) => q.id !== savedId),
        nextRecord,
      ];
      await commitQuestionStateAndSchedulePublish(nextList, patch);
      return savedId;
    },
    [commitQuestionStateAndSchedulePublish]
  );

  const toggleQuestionHidden = useCallback(
    async (questionId: string, baseItem?: QuestionItem) => {
      const curHidden = siteConfigRef.current.hiddenQuestionIds;
      const existingAdminDoc = adminQuestionsRef.current.find((q) => q.id === questionId);
      const currentlyHidden = curHidden.includes(questionId) || Boolean(existingAdminDoc?.isHidden);
      const nextHidden = !currentlyHidden;

      const nextHiddenList = nextHidden
        ? Array.from(new Set([...curHidden, questionId]))
        : curHidden.filter((id) => id !== questionId);

      let nextList = adminQuestionsRef.current;
      if (existingAdminDoc) {
        await saveAdminQuestionToFirestore(
          existingAdminDoc,
          existingAdminDoc.origin,
          nextHidden,
          true
        );
        nextList = adminQuestionsRef.current.map((q) =>
          q.id === questionId ? { ...q, isHidden: nextHidden } : q
        );
      } else if (baseItem && nextHidden) {
        // Built-in hiding is managed cleanly via siteConfig.hiddenQuestionIds (0 bundle writes!)
      }

      await commitQuestionStateAndSchedulePublish(nextList, { hiddenQuestionIds: nextHiddenList });
    },
    [commitQuestionStateAndSchedulePublish]
  );

  const deleteOrResetQuestion = useCallback(
    async (questionId: string, isCustom: boolean) => {
      const existingAdminDoc = adminQuestionsRef.current.find((q) => q.id === questionId);
      if (existingAdminDoc) {
        await deleteAdminQuestionFromFirestore(questionId);
      }
      const nextList = adminQuestionsRef.current.filter((q) => q.id !== questionId);
      const curHidden = siteConfigRef.current.hiddenQuestionIds;
      const curDeleted = siteConfigRef.current.deletedQuestionIds;
      const patch: Partial<SiteConfigData> = {};
      if (isCustom && (curHidden.includes(questionId) || curDeleted.includes(questionId))) {
        patch.hiddenQuestionIds = curHidden.filter((id) => id !== questionId);
        patch.deletedQuestionIds = curDeleted.filter((id) => id !== questionId);
      }
      await commitQuestionStateAndSchedulePublish(nextList, patch);
    },
    [commitQuestionStateAndSchedulePublish]
  );

  const deleteQuestion = useCallback(
    async (questionId: string, isCustom: boolean) => {
      const existingAdminDoc = adminQuestionsRef.current.find((q) => q.id === questionId);
      if (existingAdminDoc) {
        await deleteAdminQuestionFromFirestore(questionId);
      }
      const nextList = adminQuestionsRef.current.filter((q) => q.id !== questionId);
      const curHidden = siteConfigRef.current.hiddenQuestionIds;
      const curDeleted = siteConfigRef.current.deletedQuestionIds;
      const patch: Partial<SiteConfigData> = isCustom
        ? {
            hiddenQuestionIds: curHidden.filter((id) => id !== questionId),
            deletedQuestionIds: curDeleted.filter((id) => id !== questionId),
          }
        : {
            hiddenQuestionIds: curHidden.filter((id) => id !== questionId),
            deletedQuestionIds: Array.from(new Set([...curDeleted, questionId])),
          };
      await commitQuestionStateAndSchedulePublish(nextList, patch);
    },
    [commitQuestionStateAndSchedulePublish]
  );

  const restoreDeletedQuestion = useCallback(
    async (questionId: string) => {
      const curDeleted = siteConfigRef.current.deletedQuestionIds;
      if (!curDeleted.includes(questionId)) return;
      await commitQuestionStateAndSchedulePublish(adminQuestionsRef.current, {
        deletedQuestionIds: curDeleted.filter((id) => id !== questionId),
      });
    },
    [commitQuestionStateAndSchedulePublish]
  );

  const bulkRestoreDeletedQuestions = useCallback(
    async (ids: string[]): Promise<number> => {
      if (ids.length === 0) return 0;
      const idSet = new Set(ids);
      const curDeleted = siteConfigRef.current.deletedQuestionIds;
      const nextDeleted = curDeleted.filter((id) => !idSet.has(id));
      const restoredCount = curDeleted.length - nextDeleted.length;
      if (restoredCount === 0) return 0;
      await commitQuestionStateAndSchedulePublish(adminQuestionsRef.current, {
        deletedQuestionIds: nextDeleted,
      });
      return restoredCount;
    },
    [commitQuestionStateAndSchedulePublish]
  );

  const bulkDeleteQuestions = useCallback(
    async (items: Array<{ id: string; isCustom: boolean }>) => {
      if (items.length === 0) return;
      const adminDocIds = new Set(adminQuestionsRef.current.map((q) => q.id));
      const docsToDelete = items.map((it) => it.id).filter((id) => adminDocIds.has(id));

      if (docsToDelete.length > 0) {
        await batchDeleteAdminQuestionsFromFirestore(docsToDelete);
      }

      const idSet = new Set(items.map((it) => it.id));
      const builtinIdsToMarkDeleted = items.filter((it) => !it.isCustom).map((it) => it.id);
      const customIdsToRemove = new Set(items.filter((it) => it.isCustom).map((it) => it.id));

      const nextHidden = siteConfigRef.current.hiddenQuestionIds.filter((id) => !idSet.has(id));
      const nextDeleted = Array.from(
        new Set([
          ...siteConfigRef.current.deletedQuestionIds.filter((id) => !customIdsToRemove.has(id)),
          ...builtinIdsToMarkDeleted,
        ])
      );
      const nextList = adminQuestionsRef.current.filter((q) => !idSet.has(q.id));
      await commitQuestionStateAndSchedulePublish(nextList, {
        hiddenQuestionIds: nextHidden,
        deletedQuestionIds: nextDeleted,
      });
    },
    [commitQuestionStateAndSchedulePublish]
  );

  const bulkSetQuestionsHidden = useCallback(
    async (ids: string[], hidden: boolean) => {
      if (ids.length === 0) return;
      const idSet = new Set(ids);
      const curHidden = siteConfigRef.current.hiddenQuestionIds;
      const nextHidden = hidden
        ? Array.from(new Set([...curHidden, ...ids]))
        : curHidden.filter((id) => !idSet.has(id));

      const matchingDocs = adminQuestionsRef.current.filter(
        (q) => idSet.has(q.id) && q.isHidden !== hidden
      );
      if (matchingDocs.length > 0) {
        await batchSetAdminQuestionsHiddenInFirestore(
          matchingDocs.map((d) => d.id),
          hidden
        );
      }
      const nextList = adminQuestionsRef.current.map((q) =>
        idSet.has(q.id) ? { ...q, isHidden: hidden } : q
      );
      await commitQuestionStateAndSchedulePublish(nextList, { hiddenQuestionIds: nextHidden });
    },
    [commitQuestionStateAndSchedulePublish]
  );

  const bulkEditQuestions = useCallback(
    async (
      entries: Array<{
        question: QuestionItem;
        origin: 'CUSTOM' | 'BUILTIN_OVERRIDE';
        isHidden: boolean;
      }>,
      patch: BulkQuestionEditPatch
    ): Promise<number> => {
      if (entries.length === 0) return 0;

      const existingMap = new Map(adminQuestionsRef.current.map((q) => [q.id, q]));
      const prepared = entries.map((entry) => {
        const existingDoc = existingMap.get(entry.question.id);
        return {
          item: entry.question,
          origin: existingDoc ? existingDoc.origin : entry.origin,
          isHidden: entry.isHidden,
          existsInFirestore: Boolean(existingDoc),
        };
      });

      const updatedRecords = await batchUpsertAdminQuestionsInFirestore(prepared, patch);
      if (updatedRecords.length === 0) return 0;

      const updatedById = new Map(updatedRecords.map((r) => [r.id, r]));
      const nextList = [
        ...adminQuestionsRef.current.filter((q) => !updatedById.has(q.id)),
        ...updatedRecords,
      ];

      const configPatch: Partial<SiteConfigData> = {};
      if (patch.isHidden !== undefined) {
        const editedIds = updatedRecords.map((r) => r.id);
        const editedSet = new Set(editedIds);
        const curHidden = siteConfigRef.current.hiddenQuestionIds;
        configPatch.hiddenQuestionIds = patch.isHidden
          ? Array.from(new Set([...curHidden, ...editedIds]))
          : curHidden.filter((id) => !editedSet.has(id));
      }

      await commitQuestionStateAndSchedulePublish(nextList, configPatch);
      return updatedRecords.length;
    },
    [commitQuestionStateAndSchedulePublish]
  );

  const importQuestionsBatch = useCallback(
    async (items: ParsedImportQuestion[], sourceFileName: string) => {
      const created = await batchImportQuestionsToFirestore(items, sourceFileName);
      if (created.length > 0) {
        const nextList = [...adminQuestionsRef.current, ...created];
        await commitQuestionStateAndSchedulePublish(nextList, undefined, { immediate: true });
      }
      return created.length;
    },
    [commitQuestionStateAndSchedulePublish]
  );

  // Free-Tier Admin Optimization: update React roster state + sessionStorage in-place (0 full-collection re-reads!)
  const upsertLocalStudentList = useCallback((updatedItems: StudentAccount[]) => {
    setStudents((prev) => {
      const map = new Map(prev.map((s) => [s.studentKey, s]));
      updatedItems.forEach((item) => map.set(item.studentKey, item));
      const next = Array.from(map.values()).sort(
        (a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0)
      );
      writeCachedAdminStudents(next);
      return next;
    });
  }, []);

  const saveStudent = useCallback(
    async (input: {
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
    }) => {
      const saved = await upsertStudentByAdmin({
        ...input,
        maxDevices: input.maxDevices ?? siteConfigRef.current.defaultMaxDevices,
      });
      upsertLocalStudentList([saved]);
      return saved;
    },
    [upsertLocalStudentList]
  );

  const batchImportStudents = useCallback(
    async (rows: Array<{ email: string; fullName: string; className: string }>) => {
      const byKey = new Map(students.map((s) => [s.studentKey, s]));
      const savedAccounts = await batchUpsertStudentsByAdmin(
        rows,
        siteConfigRef.current.defaultMaxDevices,
        byKey
      );
      if (savedAccounts.length > 0) {
        upsertLocalStudentList(savedAccounts);
      }
      return savedAccounts;
    },
    [students, upsertLocalStudentList]
  );

  const sendStudentApprovalEmail = useCallback(
    async (student: StudentAccount, appUrl?: string) => {
      let token = getCachedGmailAccessToken();
      if (!token) {
        token = await connectAdminGmail();
      }
      if (!token) {
        throw new Error('Admin cần kết nối Gmail để gửi email thông báo cho học sinh.');
      }

      const registeredAtMs = student.createdAtMs ?? Date.now();
      const expiresAtMs =
        getEffectiveStudentExpiresAtMs(student) ?? addOneYearFromMs(registeredAtMs);

      const draft = buildApprovalEmailDraft({
        fullName: student.fullName,
        className: student.className,
        email: student.email,
        registeredAtMs,
        expiresAtMs,
        maxDevices: student.maxDevices,
        appUrl,
        supportContactUrl: siteConfigRef.current.supportContactUrl,
        supportContactLabel: siteConfigRef.current.supportContactLabel,
      });

      try {
        await sendApprovalEmailViaGmail(draft, token);
      } catch (err) {
        if (!getCachedGmailAccessToken()) {
          setGmailConnected(false);
        }
        throw err;
      }

      await markStudentApprovalEmailSent(student.studentKey);
      const now = Date.now();
      upsertLocalStudentList([
        { ...student, approvalEmailSentAtMs: now, updatedAtMs: now },
      ]);
    },
    [connectAdminGmail, upsertLocalStudentList]
  );

  const extendStudentOneYear = useCallback(
    async (student: StudentAccount) => {
      const updated = await extendStudentExpiryByOneYear(student);
      upsertLocalStudentList([updated]);
      return updated;
    },
    [upsertLocalStudentList]
  );

  const removeStudentDevice = useCallback(
    async (student: StudentAccount, deviceId: string) => {
      const nextDevices = student.devices.filter((d) => d.deviceId !== deviceId);
      await updateStudentDevicesByAdmin(student.studentKey, nextDevices);
      upsertLocalStudentList([
        {
          ...student,
          devices: nextDevices,
          activeDeviceId: '',
          activeSessionId: '',
          activeDeviceLabel: '',
          updatedAtMs: Date.now(),
        },
      ]);
    },
    [upsertLocalStudentList]
  );

  const resetStudentDevices = useCallback(
    async (student: StudentAccount) => {
      await updateStudentDevicesByAdmin(student.studentKey, []);
      upsertLocalStudentList([
        {
          ...student,
          devices: [],
          activeDeviceId: '',
          activeSessionId: '',
          activeDeviceLabel: '',
          updatedAtMs: Date.now(),
        },
      ]);
    },
    [upsertLocalStudentList]
  );

  const setStudentMaxDevices = useCallback(
    async (student: StudentAccount, maxDevices: 1 | 2) => {
      const trimmedDevices = student.devices.slice(0, maxDevices);
      await updateStudentDevicesByAdmin(student.studentKey, trimmedDevices, maxDevices);
      upsertLocalStudentList([
        {
          ...student,
          maxDevices,
          devices: trimmedDevices,
          activeDeviceId: '',
          activeSessionId: '',
          activeDeviceLabel: '',
          updatedAtMs: Date.now(),
        },
      ]);
    },
    [upsertLocalStudentList]
  );

  const removeStudent = useCallback(
    async (studentKey: string, studentUid?: string) => {
      await deleteStudentByAdmin(studentKey, studentUid);
      setStudents((prev) => {
        const next = prev.filter((s) => s.studentKey !== studentKey);
        writeCachedAdminStudents(next);
        return next;
      });
    },
    []
  );

  const requestAccess = useCallback(async (fullName: string, className: string) => {
    const created = await submitStudentAccessRequest(fullName, className);
    setCurrentStudent(created);
    setDeviceBlocked(false);
  }, []);

  const value = useMemo<AdminContextValue>(
    () => ({
      user,
      authReady,
      configLoaded,
      isAdmin,
      isGuestMode,
      gmailConnected,
      siteConfig,
      adminQuestions,
      overlayVersion,
      currentStudent,
      currentDeviceId,
      currentDeviceLabel,
      students,
      studentsLoading,
      accessGateState,
      studentLoadError,
      authError,
      clearAuthError: () => setAuthError(null),
      enterGuestMode,
      exitGuestMode,
      signInWithGoogle,
      signInWithGoogleRedirect,
      connectAdminGmail,
      signOutUser,
      recheckStudentAccess,
      takeOverStudentSession,
      verifySessionOnActivity,
      isFeatureVisible,
      isUnitVisible,
      isVocabUnitVisible,
      isMiniGameVisible,
      isBossVisible,
      saveSiteConfig,
      pendingBundleCount,
      flushPendingBundlePublish,
      publishQuestionCacheNow,
      refreshAdminDataFromCloud,
      toggleFeatureHidden,
      toggleUnitHidden,
      toggleVocabUnitHidden,
      toggleGuestFeatureAllowed,
      toggleGuestUnitAllowed,
      toggleGuestVocabUnitAllowed,
      toggleGuestMiniGameAllowed,
      toggleMiniGameHidden,
      toggleBossHidden,
      saveQuestion,
      toggleQuestionHidden,
      deleteOrResetQuestion,
      deleteQuestion,
      restoreDeletedQuestion,
      bulkRestoreDeletedQuestions,
      bulkDeleteQuestions,
      bulkSetQuestionsHidden,
      bulkEditQuestions,
      importQuestionsBatch,
      ensureAdminQuestionsLoaded,
      ensureStudentsLoaded,
      refreshStudents,
      saveStudent,
      batchImportStudents,
      sendStudentApprovalEmail,
      extendStudentOneYear,
      removeStudentDevice,
      resetStudentDevices,
      setStudentMaxDevices,
      removeStudent,
      requestAccess,
    }),
    [
      user,
      authReady,
      configLoaded,
      isAdmin,
      isGuestMode,
      gmailConnected,
      siteConfig,
      adminQuestions,
      overlayVersion,
      currentStudent,
      currentDeviceId,
      currentDeviceLabel,
      students,
      studentsLoading,
      accessGateState,
      studentLoadError,
      authError,
      enterGuestMode,
      exitGuestMode,
      signInWithGoogle,
      signInWithGoogleRedirect,
      connectAdminGmail,
      signOutUser,
      recheckStudentAccess,
      takeOverStudentSession,
      verifySessionOnActivity,
      isFeatureVisible,
      isUnitVisible,
      isVocabUnitVisible,
      isMiniGameVisible,
      isBossVisible,
      saveSiteConfig,
      pendingBundleCount,
      flushPendingBundlePublish,
      publishQuestionCacheNow,
      refreshAdminDataFromCloud,
      toggleFeatureHidden,
      toggleUnitHidden,
      toggleVocabUnitHidden,
      toggleGuestFeatureAllowed,
      toggleGuestUnitAllowed,
      toggleGuestVocabUnitAllowed,
      toggleGuestMiniGameAllowed,
      toggleMiniGameHidden,
      toggleBossHidden,
      saveQuestion,
      toggleQuestionHidden,
      deleteOrResetQuestion,
      deleteQuestion,
      restoreDeletedQuestion,
      bulkRestoreDeletedQuestions,
      bulkDeleteQuestions,
      bulkSetQuestionsHidden,
      bulkEditQuestions,
      importQuestionsBatch,
      ensureAdminQuestionsLoaded,
      ensureStudentsLoaded,
      refreshStudents,
      saveStudent,
      batchImportStudents,
      sendStudentApprovalEmail,
      extendStudentOneYear,
      removeStudentDevice,
      resetStudentDevices,
      setStudentMaxDevices,
      removeStudent,
      requestAccess,
    ]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
};

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error('useAdmin must be used inside AdminProvider');
  }
  return ctx;
}
