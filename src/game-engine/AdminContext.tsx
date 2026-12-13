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
import { collection, doc, limit, onSnapshot, query } from 'firebase/firestore';
import type { QuestionItem } from '../types/curriculum';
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
  db,
  getCachedGmailAccessToken,
  gmailAdminProvider,
  googleProvider,
  handleFirestoreError,
  OperationType,
  setCachedGmailAccessToken,
  testFirestoreConnection,
} from '../services/firebase';
import {
  batchDeleteAdminQuestionsFromFirestore,
  batchImportQuestionsToFirestore,
  batchSetAdminQuestionsHiddenInFirestore,
  batchUpsertStudentsByAdmin,
  checkAndRefreshStudentSession,
  checkIsAdminUser,
  deleteAdminQuestionFromFirestore,
  deleteStudentByAdmin,
  extendStudentExpiryByOneYear,
  fetchAllStudentsForAdmin,
  fetchLegacyVisibleAdminQuestionsOnce,
  fetchMyStudentRecord,
  fetchPublishedQuestionBundles,
  fetchSiteConfigOnce,
  getEffectiveStudentExpiresAtMs,
  isStudentAccountExpired,
  markStudentApprovalEmailSent,
  MAX_ADMIN_QUESTIONS_QUERY,
  parseAdminQuestionDoc,
  parseSiteConfigSnapshot,
  publishQuestionBundleToFirestore,
  saveAdminQuestionToFirestore,
  submitStudentAccessRequest,
  updateStudentDevicesByAdmin,
  upsertStudentByAdmin,
  verifyAndBindStudentDevice,
  writeSiteConfig,
} from '../services/adminFirestoreService';
import { trackQuotaUsage } from '../services/quotaTrackerService';
import {
  addOneYearFromMs,
  buildApprovalEmailDraft,
  sendApprovalEmailViaGmail,
} from '../services/gmailApprovalService';
import { getCurrentDeviceId, getCurrentDeviceLabel } from '../services/deviceIdentity';
import {
  clearCachedQuestionBundle,
  clearCachedSiteConfig,
  readCachedQuestionBundle,
  readCachedSiteConfig,
  writeCachedQuestionBundle,
  writeCachedSiteConfig,
} from '../services/studentCacheService';
import { questionOverlayStore } from '../services/questionOverlayStore';

export type StudentAccessGateState =
  | 'OPEN'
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
  signInWithGoogle: () => Promise<boolean>;
  signInWithGoogleRedirect: () => Promise<void>;
  connectAdminGmail: () => Promise<string | null>;
  signOutUser: () => Promise<void>;
  recheckStudentAccess: () => Promise<void>;
  takeOverStudentSession: () => Promise<void>;
  verifySessionOnActivity: () => Promise<void>;
  isFeatureVisible: (featureId: SiteFeatureId) => boolean;
  isUnitVisible: (unitId: string) => boolean;
  isMiniGameVisible: (gameId: string) => boolean;
  isBossVisible: (bossId: string) => boolean;
  saveSiteConfig: (patch: Partial<SiteConfigData>) => Promise<void>;
  publishQuestionCacheNow: () => Promise<number>;
  toggleFeatureHidden: (featureId: SiteFeatureId) => Promise<void>;
  toggleUnitHidden: (unitId: string) => Promise<void>;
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
  bulkDeleteQuestions: (items: Array<{ id: string; isCustom: boolean }>) => Promise<void>;
  bulkSetQuestionsHidden: (ids: string[], hidden: boolean) => Promise<void>;
  importQuestionsBatch: (items: ParsedImportQuestion[], sourceFileName: string) => Promise<number>;
  refreshStudents: () => Promise<void>;
  saveStudent: (input: {
    email: string;
    fullName: string;
    className: string;
    status: StudentStatus;
    role: StudentRole;
    maxDevices?: 1 | 2;
    devices?: StudentDevice[];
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

  const currentDeviceId = useMemo(() => getCurrentDeviceId(), []);
  const currentDeviceLabel = useMemo(() => getCurrentDeviceLabel(), []);

  const siteConfigRef = useRef(siteConfig);
  siteConfigRef.current = siteConfig;

  const adminQuestionsRef = useRef(adminQuestions);
  adminQuestionsRef.current = adminQuestions;

  const autoBundleMigratedRef = useRef(false);
  const lastSessionCheckAtRef = useRef(0);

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

  // Free-Tier Optimization #2:
  // - Admin uses realtime onSnapshot on siteConfig/global while editing.
  // - Students/guests perform 1 single getDoc (with 3-min sessionStorage cache) — ZERO listeners!
  useEffect(() => {
    if (!authReady) return;

    if (isAdmin) {
      const unsub = onSnapshot(
        doc(db, 'siteConfig', 'global'),
        (snap) => {
          trackQuotaUsage({ realtimeUnits: 1, category: 'adminOps' });
          const parsed = snap.exists()
            ? parseSiteConfigSnapshot(snap.data() as Record<string, unknown>)
            : DEFAULT_SITE_CONFIG;
          setSiteConfig(parsed);
          writeCachedSiteConfig(parsed);
          setConfigLoaded(true);
        },
        (error) => {
          console.warn('siteConfig snapshot error:', error);
          setConfigLoaded(true);
        }
      );
      return unsub;
    }

    let cancelled = false;
    const cached = readCachedSiteConfig();
    if (cached) {
      setSiteConfig(cached);
      setConfigLoaded(true);
      return;
    }

    void (async () => {
      const fresh = await fetchSiteConfigOnce();
      if (!cancelled) {
        setSiteConfig(fresh);
        writeCachedSiteConfig(fresh);
        setConfigLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, isAdmin]);

  const accessGateState = useMemo<StudentAccessGateState>(() => {
    if (isAdmin) return 'ADMIN';
    if (!siteConfig.requireStudentLogin) {
      if (currentStudent?.status === 'SUSPENDED') return 'SUSPENDED';
      if (currentStudent?.status === 'ACTIVE' && isStudentAccountExpired(currentStudent)) {
        return 'EXPIRED';
      }
      if (currentStudent?.status === 'ACTIVE' && deviceBlocked) return 'DEVICE_LIMIT_EXCEEDED';
      if (currentStudent?.status === 'ACTIVE' && sessionBlocked) return 'CONCURRENT_SESSION';
      return 'OPEN';
    }
    if (!user) return 'LOGIN_REQUIRED';
    if (studentLoadError) return 'NETWORK_ERROR';
    if (!currentStudent) return 'NOT_ENROLLED';
    if (currentStudent.status === 'PENDING') return 'PENDING_APPROVAL';
    if (currentStudent.status === 'SUSPENDED') return 'SUSPENDED';
    if (isStudentAccountExpired(currentStudent)) return 'EXPIRED';
    if (deviceBlocked) return 'DEVICE_LIMIT_EXCEEDED';
    if (sessionBlocked) return 'CONCURRENT_SESSION';
    return 'APPROVED';
  }, [
    isAdmin,
    siteConfig.requireStudentLogin,
    user,
    studentLoadError,
    currentStudent,
    deviceBlocked,
    sessionBlocked,
  ]);

  const canLoadQuestions =
    authReady &&
    configLoaded &&
    (accessGateState === 'ADMIN' || accessGateState === 'APPROVED' || accessGateState === 'OPEN');

  // Free-Tier Optimization #1 & #2:
  // - Admin: realtime onSnapshot on /adminQuestions (live editor) + automatic 1-time bundle migration.
  // - Approved Student: 0 reads if localStorage cache matches contentVersion; otherwise 1-doc bundle read!
  // - Unauthenticated / Pending / Suspended / Device-Blocked: 0 reads!
  useEffect(() => {
    if (!canLoadQuestions) {
      if (!isAdmin) {
        setAdminQuestions([]);
      }
      return;
    }

    if (isAdmin) {
      const q = query(collection(db, 'adminQuestions'), limit(MAX_ADMIN_QUESTIONS_QUERY));
      const unsub = onSnapshot(
        q,
        (snap) => {
          const changedCount = Math.max(1, snap.docChanges().length);
          trackQuotaUsage({ realtimeUnits: changedCount, category: 'adminOps' });
          const list: AdminQuestionRecord[] = [];
          snap.forEach((docSnap) => {
            const parsed = parseAdminQuestionDoc(docSnap.data() as Record<string, unknown>);
            if (parsed) list.push(parsed);
          });
          setAdminQuestions(list);

          // Auto-publish bundle once if teacher already had questions prior to cache upgrade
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
            void (async () => {
              try {
                const nextVersion = 1;
                const chunkCount = await publishQuestionBundleToFirestore(visible, nextVersion, 0);
                const nextCfg: SiteConfigData = {
                  ...siteConfigRef.current,
                  contentVersion: nextVersion,
                  bundleChunkCount: chunkCount,
                };
                await writeSiteConfig(nextCfg);
                setSiteConfig(nextCfg);
              } catch (err) {
                console.warn('Auto-publish initial bundle skipped:', err);
              }
            })();
          }
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, 'adminQuestions');
        }
      );
      return unsub;
    }

    // Student / Open mode: Version-checked localStorage cache -> 0 reads on cache hit!
    let cancelled = false;
    const expectedVersion = siteConfig.contentVersion;
    const expectedChunks = siteConfig.bundleChunkCount;

    const cachedBundle = readCachedQuestionBundle(expectedVersion, expectedChunks);
    if (cachedBundle !== null) {
      setAdminQuestions(cachedBundle);
      return;
    }

    void (async () => {
      let result: { ok: boolean; items: AdminQuestionRecord[] } = { ok: true, items: [] };
      if (expectedChunks > 0) {
        result = await fetchPublishedQuestionBundles(expectedChunks);
      } else if (expectedVersion === 0) {
        // Legacy fallback before first bundle publish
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
  }, [canLoadQuestions, isAdmin, siteConfig.contentVersion, siteConfig.bundleChunkCount]);

  // Sync Firestore overrides, hidden IDs, and deleted IDs into QuestionOverlayStore
  useEffect(() => {
    questionOverlayStore.sync(
      adminQuestions,
      siteConfig.hiddenQuestionIds,
      siteConfig.deletedQuestionIds
    );
    setOverlayVersion(questionOverlayStore.getVersion());
  }, [adminQuestions, siteConfig.hiddenQuestionIds, siteConfig.deletedQuestionIds]);

  const refreshStudents = useCallback(async () => {
    if (!isAdmin) return;
    setStudentsLoading(true);
    try {
      const list = await fetchAllStudentsForAdmin();
      setStudents(list);
    } finally {
      setStudentsLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void refreshStudents();
    }
  }, [authReady, isAdmin, refreshStudents]);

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
    clearCachedGmailAccessToken();
    setGmailConnected(false);
    clearCachedSiteConfig();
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
    // Free-Tier throttle: at most 1 lightweight point read per 90 seconds on route/focus activity
    if (now - lastSessionCheckAtRef.current < 90_000) return;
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
  // - Checks once when returning to the tab (throttled >= 90s) and every 5 minutes ONLY while tab is visible.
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
    }, 300_000); // 5 minutes (<= 12 reads/hour/active student -> supports 500+ daily students on Free Tier)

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
      if (currentStudent && currentStudent.status === 'ACTIVE' && currentStudent.useCustomPermissions) {
        return currentStudent.allowedFeatures.includes(featureId);
      }
      return !siteConfig.hiddenFeatures.includes(featureId);
    },
    [isAdmin, currentStudent, siteConfig.hiddenFeatures]
  );

  const isUnitVisible = useCallback(
    (unitId: string): boolean => {
      if (isAdmin) return true;
      if (currentStudent && currentStudent.status === 'ACTIVE' && currentStudent.useCustomPermissions) {
        return currentStudent.allowedUnitIds.includes(unitId);
      }
      return !siteConfig.hiddenUnitIds.includes(unitId);
    },
    [isAdmin, currentStudent, siteConfig.hiddenUnitIds]
  );

  const isMiniGameVisible = useCallback(
    (gameId: string): boolean => {
      if (isAdmin) return true;
      return !siteConfig.hiddenMiniGameIds.includes(gameId);
    },
    [isAdmin, siteConfig.hiddenMiniGameIds]
  );

  const isBossVisible = useCallback(
    (bossId: string): boolean => {
      if (isAdmin) return true;
      return !siteConfig.hiddenBossIds.includes(bossId);
    },
    [isAdmin, siteConfig.hiddenBossIds]
  );

  const saveSiteConfig = useCallback(async (patch: Partial<SiteConfigData>) => {
    const next: SiteConfigData = { ...siteConfigRef.current, ...patch };
    await writeSiteConfig(next);
    setSiteConfig(next);
    writeCachedSiteConfig(next);
  }, []);

  const republishBundleWithList = useCallback(
    async (nextQuestions: AdminQuestionRecord[], extraConfigPatch?: Partial<SiteConfigData>) => {
      const nextCfgBase: SiteConfigData = {
        ...siteConfigRef.current,
        ...(extraConfigPatch || {}),
      };
      const hiddenSet = new Set(nextCfgBase.hiddenQuestionIds);
      const deletedSet = new Set(nextCfgBase.deletedQuestionIds);
      const visible = nextQuestions.filter(
        (q) => !q.isHidden && !hiddenSet.has(q.id) && !deletedSet.has(q.id)
      );
      const nextVersion = Math.max(1, (nextCfgBase.contentVersion || 0) + 1);
      const chunkCount = await publishQuestionBundleToFirestore(
        visible,
        nextVersion,
        nextCfgBase.bundleChunkCount || 0
      );
      clearCachedQuestionBundle();
      await saveSiteConfig({
        ...(extraConfigPatch || {}),
        contentVersion: nextVersion,
        bundleChunkCount: chunkCount,
      });
      return visible.length;
    },
    [saveSiteConfig]
  );

  const publishQuestionCacheNow = useCallback(async (): Promise<number> => {
    return republishBundleWithList(adminQuestionsRef.current);
  }, [republishBundleWithList]);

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

  const toggleMiniGameHidden = useCallback(
    async (gameId: string) => {
      const current = siteConfigRef.current.hiddenMiniGameIds;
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
      const savedId = await saveAdminQuestionToFirestore(item, origin, isHidden);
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
      await republishBundleWithList(nextList, patch);
      return savedId;
    },
    [republishBundleWithList]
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
        await saveAdminQuestionToFirestore(existingAdminDoc, existingAdminDoc.origin, nextHidden);
        nextList = adminQuestionsRef.current.map((q) =>
          q.id === questionId ? { ...q, isHidden: nextHidden } : q
        );
      } else if (baseItem && nextHidden) {
        // Built-in hiding is managed cleanly via siteConfig.hiddenQuestionIds
      }

      await republishBundleWithList(nextList, { hiddenQuestionIds: nextHiddenList });
    },
    [republishBundleWithList]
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
      await republishBundleWithList(nextList, patch);
    },
    [republishBundleWithList]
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
      await republishBundleWithList(nextList, patch);
    },
    [republishBundleWithList]
  );

  const restoreDeletedQuestion = useCallback(
    async (questionId: string) => {
      const curDeleted = siteConfigRef.current.deletedQuestionIds;
      if (!curDeleted.includes(questionId)) return;
      await republishBundleWithList(adminQuestionsRef.current, {
        deletedQuestionIds: curDeleted.filter((id) => id !== questionId),
      });
    },
    [republishBundleWithList]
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
      await republishBundleWithList(nextList, {
        hiddenQuestionIds: nextHidden,
        deletedQuestionIds: nextDeleted,
      });
    },
    [republishBundleWithList]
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
      await republishBundleWithList(nextList, { hiddenQuestionIds: nextHidden });
    },
    [republishBundleWithList]
  );

  const importQuestionsBatch = useCallback(
    async (items: ParsedImportQuestion[], sourceFileName: string) => {
      const created = await batchImportQuestionsToFirestore(items, sourceFileName);
      if (created.length > 0) {
        const nextList = [...adminQuestionsRef.current, ...created];
        await republishBundleWithList(nextList);
      }
      return created.length;
    },
    [republishBundleWithList]
  );

  // Free-Tier Admin Optimization: update React roster state in-place after mutations (0 full-collection re-reads!)
  const upsertLocalStudentList = useCallback((updatedItems: StudentAccount[]) => {
    setStudents((prev) => {
      const map = new Map(prev.map((s) => [s.studentKey, s]));
      updatedItems.forEach((item) => map.set(item.studentKey, item));
      return Array.from(map.values()).sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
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
      setStudents((prev) => prev.filter((s) => s.studentKey !== studentKey));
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
      signInWithGoogle,
      signInWithGoogleRedirect,
      connectAdminGmail,
      signOutUser,
      recheckStudentAccess,
      takeOverStudentSession,
      verifySessionOnActivity,
      isFeatureVisible,
      isUnitVisible,
      isMiniGameVisible,
      isBossVisible,
      saveSiteConfig,
      publishQuestionCacheNow,
      toggleFeatureHidden,
      toggleUnitHidden,
      toggleMiniGameHidden,
      toggleBossHidden,
      saveQuestion,
      toggleQuestionHidden,
      deleteOrResetQuestion,
      deleteQuestion,
      restoreDeletedQuestion,
      bulkDeleteQuestions,
      bulkSetQuestionsHidden,
      importQuestionsBatch,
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
      signInWithGoogle,
      signInWithGoogleRedirect,
      connectAdminGmail,
      signOutUser,
      recheckStudentAccess,
      takeOverStudentSession,
      verifySessionOnActivity,
      isFeatureVisible,
      isUnitVisible,
      isMiniGameVisible,
      isBossVisible,
      saveSiteConfig,
      publishQuestionCacheNow,
      toggleFeatureHidden,
      toggleUnitHidden,
      toggleMiniGameHidden,
      toggleBossHidden,
      saveQuestion,
      toggleQuestionHidden,
      deleteOrResetQuestion,
      deleteQuestion,
      restoreDeletedQuestion,
      bulkDeleteQuestions,
      bulkSetQuestionsHidden,
      importQuestionsBatch,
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
