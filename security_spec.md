# Security Specification — English Quest 4 Admin & RBAC

## 1. Data Invariants
1. **Strict RBAC (No Self-Escalation)**: Only the bootstrapped verified owner (`teamchienbinh.nina@gmail.com` with `email_verified == true`) or UIDs present in `/admins/{uid}` are Admins. Regular users can never write to `/admins`, `/siteConfig`, or `/adminQuestions`, and can never set `role: "ADMIN"` or `status: "ACTIVE"` on `/students`.
2. **Global Config Singleton**: Only `/siteConfig/global` is readable (`get` only, no `list`) and writable by Admins with strictly bounded arrays (`hiddenFeatures <= 30`, `hiddenUnitIds <= 20`, `hiddenQuestionIds <= 1000`).
3. **Question Bank Integrity**: `/adminQuestions/{questionId}` enforces strict key allowlists, string length ceilings, enum validation, `updatedByUid == request.auth.uid`, and server-timestamp enforcement (`request.time`). Non-admins can only read questions where `isHidden == false`.
4. **PII Isolation on Students**: `/students/{studentKey}` contains student `email`, `fullName`, `className`, and `note`. Read access (`get` and `list`) is strictly limited to `isAdmin()` OR the verified student whose lowercase email matches `resource.data.email`.
5. **Immutable Audit Fields & Terminal Lock**: `createdAt`, `studentKey`, and `email` (for student self-updates) are immutable after creation. Suspended students (`status == 'SUSPENDED'`) cannot update their own login metadata.
6. **Per-Session Quota Telemetry Isolation**: `/quotaStats/{dateKey}/sessions/{sessionId}` stores student `email`, `displayName`, `className`, `deviceLabel`, and per-session read/write units. Read/list is strictly restricted to `isAdmin()`. Students may only create/update their own session doc (`uid == request.auth.uid`, `email == request.auth.token.email.lower()`, `role == 'STUDENT'`), strictly under an existing `/quotaStats/{dateKey}` parent, with monotonic non-decreasing `readUnits`/`writeUnits`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Admin Privilege Escalation**: Non-admin user attempts `create` on `/admins/{theirUid}`.
2. **Unverified Admin Email Spoofing**: Request claims `email: "teamchienbinh.nina@gmail.com"` with `email_verified: false` and tries to update `/siteConfig/global`.
3. **Shadow Field Injection on SiteConfig**: Admin sends extra ghost field `{ "isSuperMode": true }` to `/siteConfig/global`.
4. **Unbounded Array DoS on SiteConfig**: Admin attempts to store > 30 items in `hiddenFeatures`.
5. **Non-Admin Question Tampering**: Verified student attempts to create/update `/adminQuestions/q_custom_1`.
6. **Hidden Question Leak**: Student attempts `get` or `list` on `/adminQuestions/{id}` where `isHidden == true`.
7. **ID Poisoning**: Admin attempts to create `/adminQuestions/bad..id/../../x` or ID > 128 chars.
8. **Student Self-Approval**: Verified student attempts to `create` `/students/{key}` with `status: "ACTIVE"` instead of `"PENDING"`.
9. **Student Self-Role Escalation**: Verified student attempts to `update` their own `/students/{key}` changing `role` to `"ADMIN"` or `allowedFeatures`.
10. **Cross-Student PII Scraping**: Student A (`a@gmail.com`) attempts `get` or `list` on Student B's doc (`b@gmail.com`).
11. **Suspended Account Update Bypass**: Suspended student attempts to update `lastLoginAt` on their `/students/{key}` record.
12. **Forged Client Timestamp**: Admin or student supplies a backdated client timestamp instead of `serverTimestamp()` (`request.time`).
13. **Cross-Student Session Telemetry Read**: Student A attempts `get` or `list` on `/quotaStats/2026-12-27/sessions`.
14. **Session Telemetry Spoofing / Rollback**: Student A attempts to create a session doc claiming `role: "ADMIN"` or `uid` of Student B, or tries to decrease `readUnits` below `existing().readUnits`.
