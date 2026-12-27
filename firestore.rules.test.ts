/**
 * Phase 0 Security Specification Test Suite (Payload-First Security TDD)
 * Documents and verifies the 12 "Dirty Dozen" adversarial payloads against firestore.rules.
 * Can be executed against the Firebase Emulator Suite with @firebase/rules-unit-testing.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: 'admins' | 'siteConfig' | 'adminQuestions' | 'students' | 'quotaSessions';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actor: {
    uid: string | null;
    email?: string;
    email_verified?: boolean;
    isAdmin?: boolean;
  };
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  enforcedByRule: string;
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Admin Privilege Escalation via /admins create',
    collection: 'admins',
    operation: 'create',
    actor: { uid: 'student_1', email: 'hs1@gmail.com', email_verified: true, isAdmin: false },
    path: '/admins/student_1',
    payload: { uid: 'student_1', email: 'hs1@gmail.com', displayName: 'Hacker' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'admins allow create requires isAdmin()',
  },
  {
    id: 2,
    name: 'Unverified Admin Email Spoofing',
    collection: 'siteConfig',
    operation: 'update',
    actor: { uid: 'spoof_uid', email: 'teamchienbinh.nina@gmail.com', email_verified: false },
    path: '/siteConfig/global',
    payload: { requireStudentLogin: false },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isBootstrapAdmin() mandates request.auth.token.email_verified == true',
  },
  {
    id: 3,
    name: 'Shadow Field Injection on SiteConfig',
    collection: 'siteConfig',
    operation: 'update',
    actor: { uid: 'admin_1', email: 'teamchienbinh.nina@gmail.com', email_verified: true, isAdmin: true },
    path: '/siteConfig/global',
    payload: { requireStudentLogin: true, ghostField: 'injected' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidSiteConfig enforces keys().hasOnly([...])',
  },
  {
    id: 4,
    name: 'Unbounded Array Resource Exhaustion on SiteConfig',
    collection: 'siteConfig',
    operation: 'update',
    actor: { uid: 'admin_1', email: 'teamchienbinh.nina@gmail.com', email_verified: true, isAdmin: true },
    path: '/siteConfig/global',
    payload: { hiddenFeatures: Array.from({ length: 35 }, (_, i) => `feat-${i}`) },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidSiteConfig enforces hiddenFeatures.size() <= 30',
  },
  {
    id: 5,
    name: 'Non-Admin Question Bank Tampering',
    collection: 'adminQuestions',
    operation: 'create',
    actor: { uid: 'student_1', email: 'hs1@gmail.com', email_verified: true, isAdmin: false },
    path: '/adminQuestions/custom_q_1',
    payload: { id: 'custom_q_1', questionText: 'Tampered' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'adminQuestions allow create requires isAdmin()',
  },
  {
    id: 6,
    name: 'Hidden Question Leakage to Non-Admin',
    collection: 'adminQuestions',
    operation: 'get',
    actor: { uid: 'student_1', email: 'hs1@gmail.com', email_verified: true, isAdmin: false },
    path: '/adminQuestions/hidden_q_1',
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'adminQuestions allow get/list enforces isAdmin() || resource.data.isHidden == false',
  },
  {
    id: 7,
    name: 'Path Variable ID Poisoning',
    collection: 'adminQuestions',
    operation: 'create',
    actor: { uid: 'admin_1', email: 'teamchienbinh.nina@gmail.com', email_verified: true, isAdmin: true },
    path: '/adminQuestions/' + 'a'.repeat(140),
    payload: { id: 'a'.repeat(140) },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidId enforces size() <= 128 && matches ^[a-zA-Z0-9_\\-]+$',
  },
  {
    id: 8,
    name: 'Student Self-Approval on Registration',
    collection: 'students',
    operation: 'create',
    actor: { uid: 'student_2', email: 'hs2@gmail.com', email_verified: true, isAdmin: false },
    path: '/students/hs2_at_gmail_dot_com',
    payload: {
      studentKey: 'hs2_at_gmail_dot_com',
      email: 'hs2@gmail.com',
      fullName: 'Student 2',
      className: '4A1',
      status: 'ACTIVE',
      role: 'STUDENT',
      uid: 'student_2',
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'Self-registration strictly forces status == PENDING and role == STUDENT',
  },
  {
    id: 9,
    name: 'Student Self-Role Escalation via Update',
    collection: 'students',
    operation: 'update',
    actor: { uid: 'student_2', email: 'hs2@gmail.com', email_verified: true, isAdmin: false },
    path: '/students/hs2_at_gmail_dot_com',
    payload: { role: 'ADMIN', status: 'ACTIVE' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'Student self-update affectedKeys().hasOnly([uid, lastLoginAt, updatedAt])',
  },
  {
    id: 10,
    name: 'Cross-Student PII Scraping',
    collection: 'students',
    operation: 'get',
    actor: { uid: 'student_a', email: 'a@gmail.com', email_verified: true, isAdmin: false },
    path: '/students/b_at_gmail_dot_com',
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'students allow get/list restricts to isAdmin() or matching verified email',
  },
  {
    id: 11,
    name: 'Suspended Student Self-Update Bypass',
    collection: 'students',
    operation: 'update',
    actor: { uid: 'student_suspended', email: 'locked@gmail.com', email_verified: true, isAdmin: false },
    path: '/students/locked_at_gmail_dot_com',
    payload: { uid: 'student_suspended' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'Terminal lock existing().status != SUSPENDED blocks suspended self-updates',
  },
  {
    id: 12,
    name: 'Forged Backdated Timestamp Attack',
    collection: 'siteConfig',
    operation: 'update',
    actor: { uid: 'admin_1', email: 'teamchienbinh.nina@gmail.com', email_verified: true, isAdmin: true },
    path: '/siteConfig/global',
    payload: { updatedAt: '2020-01-01T00:00:00.000Z' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'Temporal Integrity enforces incoming().updatedAt == request.time',
  },
  {
    id: 13,
    name: 'Cross-Student Session Telemetry Read Attempt',
    collection: 'quotaSessions',
    operation: 'list',
    actor: { uid: 'student_a', email: 'a@gmail.com', email_verified: true, isAdmin: false },
    path: '/quotaStats/2026-12-27/sessions',
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'quotaStats/sessions allow get/list strictly enforces isAdmin()',
  },
  {
    id: 14,
    name: 'Student Session Telemetry Role Spoofing',
    collection: 'quotaSessions',
    operation: 'create',
    actor: { uid: 'student_a', email: 'a@gmail.com', email_verified: true, isAdmin: false },
    path: '/quotaStats/2026-12-27/sessions/student_a_sess1',
    payload: { uid: 'student_a', email: 'a@gmail.com', role: 'ADMIN', readUnits: 1, writeUnits: 1 },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'Non-admin session telemetry create strictly enforces incoming().role == STUDENT',
  },
];
