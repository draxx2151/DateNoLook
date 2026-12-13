# dateNoLook — Phase 7A: Frontend Migration & Implementation Roadmap

> **Status:** Implementation Blueprint (Phase 7A).  
> **Goal:** Transition dateNoLook incrementally from `localStorage` mocks to a live backend while preserving all existing UI components, design tokens, and domain contracts from Phases 1–6.

---

## 1. Frontend Service-to-Backend Migration Matrix (Task 8)

To avoid rewriting React pages (`LandingPage`, `Verify*`, `OnboardingPage`, `DiscoverPage`, `MatchesPage`, `ChatPage`), keep the existing hooks and type definitions stable while swapping internal service implementations behind typed async gateways/adapters.

| Current Frontend File | Current Behavior | Phase 7 Target Migration | UI Preservation Strategy |
| --- | --- | --- | --- |
| `src/config/campus.ts` | Static `campusConfig` object | Seed `campuses` + `campus_email_domains` in PostgreSQL; fetch via `GET /api/v1/campuses/:slug/config` with `campusConfig` as fallback/initial data | `Navbar`, `Footer`, `HeroSection`, `CampusSpotsSection`, and `Onboarding` keep reading the exact `CampusConfig` shape |
| `src/services/verificationService.ts` + `src/hooks/useCampusVerification.ts` | Simulated OTP (`123456`), local ID metadata, `datenolook_campus_verification_v1` | Call `POST /auth/register`, `POST /verification/email/send-otp`, `POST /verification/email/verify-otp`, `POST /verification/id/upload-url` + S3 PUT + `submit` | Keep `useCampusVerification` return shape; add `isLoading` / server error strings; remove `DEMO_OTP_CODE` |
| `src/services/onboardingService.ts` + `src/hooks/useOnboardingProfile.ts` | Client-side validation + `datenolook_onboarding_profile_v1` | Keep client validators (`validatePersonalInfo`, etc.) for instant UX; sync via `GET/PUT /api/v1/profile/me`, `PUT /privacy-settings/:mode`, S3 photo pre-sign, `POST /profile/me/complete` | `OnboardingShell` and Steps 1–8 stay unchanged; step data hydrates from `GET /profile/me` |
| `src/services/privacyEngine.ts` | Pure client-side `canUsersSeeEachOther` & `filterDiscoverableUsers` | Promote pure logic into a shared package/module used by backend SQL + service layer; keep unit tests running on shared rules | Zero UI changes; `PrivacyBlockerStep` continues showing live settings |
| `src/services/compatibilityEngine.ts` | Client-side `calculateCompatibility` | Run on backend during discovery & match creation; frontend displays server-provided `compatibilityScore` and `compatibilityReason` | `CompatibilityMeter` stays unchanged |
| `src/services/discoveryService.ts` + `src/hooks/useDiscoveryDeck.ts` | Builds decks from `mockCampusUsers.ts` + `portraitAssets.ts`, saves to `datenolook_discovery_state_v1` | Fetch `GET /api/v1/discovery/standard` and `GET /api/v1/discovery/anonymous`; `handleLike*` & `handlePass` call `POST /api/v1/swipes` | `StandardProfileCard`, `AnonymousProfileCard`, `ProfileDetailModal`, `MatchCelebrationModal` keep identical props (`StandardDiscoveryProfile` / `AnonymousDiscoveryProfile`) |
| `src/services/chatService.ts` + `src/hooks/useMatchesAndChat.ts` | Seeded threads in `datenolook_chat_state_v1`, `setTimeout` simulated replies | Hydrate from `GET /api/v1/matches` & `GET /api/v1/conversations/:id`; send via Socket.IO `message:send` (or REST fallback); listen for `message:new`, `message:receipt`, `typing:*`, `conversation:wiped`; `unmatchAndWipe` calls `DELETE /conversations/:id/unmatch` | `MatchesPage`, `ChatPage`, `MatchCard`, `ConversationListItem`, `ChatMessageList` keep identical view models (`StandardConversationView`, `AnonymousConversationView`) |
| `src/services/casualExpiryService.ts` | Client `setInterval` pruning & timer reset | Server sets `expires_at` and runs sweeper; frontend keeps `formatRemainingCasualTime` & `computeRemainingCasualMs` purely for live display countdown from server `expiresAt` | Warning banner & countdown badge remain identical |
| `src/services/compatibilityEngagementService.ts` | Client-side bonus calculation | Server computes `engagement_bonus` inside message persistence transaction and emits updated score in `message:new` / `GET /conversations/:id` | Chat header badge displays server-authoritative `compatibilityScore` |
| `src/services/revealRequestService.ts` & `src/services/identityRevealPolicy.ts` | Local 7-state FSM + `IdentityRevealGateway` interface | Implement `ApiIdentityRevealGateway` calling `/conversations/:id/reveal/{request,accept,decline,cancel}` and listening to Socket.IO `reveal:updated`; reuse pure transition validators server-side | `RevealRequestBanner`, `RevealConfirmationModal`, and `MutualRevealModal` require zero structural redesign |

---

## 2. Gradual Cutover Pattern

1. Introduce a thin `src/api/client.ts` wrapper (`fetch` with `credentials: "include"`, CSRF header injection, typed error parsing, automatic `/auth/refresh` retry on `401`).
2. Keep existing mock services behind `VITE_USE_MOCK_BACKEND=true` (or an adapter interface) during Phase 7B–7F so local UI work and unit tests never regress while backend endpoints come online module by module.
3. Remove `mockCampusUsers.ts` and `portraitAssets.ts` from production builds once `VITE_USE_MOCK_BACKEND` defaults to `false`.

---

## 3. Phased Implementation Order & Dependencies

### Phase 7B — Backend Foundation, Database & Auth (Start Here)
- **Deliverables:** `server/` (or `apps/api/`) workspace with Node 22 + TypeScript + Express + Prisma + PostgreSQL 16 + Zod + OpenAPI scaffold; migrations for `campuses`, `campus_email_domains`, `users`, `student_verifications`; Argon2id registration/login/logout/refresh/password-reset; email OTP + S3 ID upload pre-sign; rate limiting.
- **Dependencies:** PostgreSQL 16 instance, S3/R2 dev bucket (or LocalStack/MinIO), transactional email sandbox (Mailpit / Resend test mode).
- **Testing:** Supertest integration tests for 18+ DOB enforcement, domain checks, OTP expiry/attempt lockout, cookie flags, CSRF, and rate limits.

### Phase 7C — Profiles, Media Processing & Two-Way Privacy Engine
- **Deliverables:** `profiles`, `profile_photos`, `profile_interests`, `user_privacy_settings` tables & endpoints; `sharp` image EXIF-strip + server-side blurred variant generator (`blurred_storage_key`); server-side symmetric privacy filter shared with `src/services/privacyEngine.ts`.
- **Dependencies:** Phase 7B auth & S3 storage.
- **Testing:** Unit + integration tests verifying independent `standard` vs `anonymous` privacy blockers, EXIF stripping, and pre-signed URL expiry.

### Phase 7D — Dual-Mode Discovery, Swipes & Matching
- **Deliverables:** `swipes`, `matches`, `conversations`, `blocks`, `reports` tables & endpoints; `GET /discovery/standard`, `GET /discovery/anonymous`, `POST /swipes`; server-side `compatibilityEngine`; strict `AnonymousSerializer` DTO projection.
- **Dependencies:** Phase 7C profiles & privacy settings.
- **Testing:** Integration tests asserting zero real identity keys in `/discovery/anonymous` responses, mutual-visibility SQL symmetry, filter non-bypass of privacy blocks, and atomic match creation under concurrent likes.

### Phase 7E — Real-Time Chat, Engagement Scoring & 48h Casual Expiry
- **Deliverables:** `messages`, `message_receipts`, `notifications`; Socket.IO authenticated gateway (`conversation:join`, `message:send`, `message:delivered`, `conversation:read`, `typing:*`); server-side `engagement_bonus` update; `DELETE /conversations/:id/unmatch`; 48h expiry background sweeper + `410 Gone` guard.
- **Dependencies:** Phase 7D matches & conversations.
- **Testing:** Socket.IO multi-client integration tests for room authorization (non-participant rejected), `clientMessageId` idempotency, delivery/seen receipts, 48h expiry pruning, and Unmatch & Wipe isolation.

### Phase 7F — Server-Authoritative Mutual Identity Reveal
- **Deliverables:** `identity_reveal_requests`, `identity_reveal_consents`; `/reveal/{request,accept,decline,cancel}` endpoints with `SELECT ... FOR UPDATE` transaction locking; `reveal:updated` Socket.IO event; pre-signed original portrait release strictly after mutual consent.
- **Dependencies:** Phase 7E conversations + Phase 7C private photos.
- **Testing:** Concurrency race tests (simultaneous requests), one-sided bypass tests, decline/cancel anonymity tests, and post-reveal persistence tests.

### Phase 7G — Frontend Integration & Mock Removal
- **Deliverables:** Connect React hooks (`useCampusVerification`, `useOnboardingProfile`, `useDiscoveryDeck`, `useMatchesAndChat`) to `src/api/*`, add Socket.IO client hook, remove `localStorage` state authority and bundled mock portraits from production builds, add `React.lazy` route code-splitting to resolve Vite's `>500 kB` chunk warning.
- **Dependencies:** Phases 7B–7F complete.
- **Testing:** Full Playwright E2E multi-user browser tests (two real authenticated browser contexts chatting & mutually revealing!).

---

## 4. Unresolved Architectural Decisions to Confirm Before Phase 7B

1. **Repository Layout:** Monorepo (`apps/web` + `apps/api` + `packages/shared` with npm workspaces) vs. `server/` directory inside `C:\DateNoLook` (recommended: npm workspaces or `server/` + `shared/` so pure TypeScript domain logic like `privacyEngine` and `revealRequestService` is imported directly by both frontend and backend).
2. **Campus Enrollment Strength:** Whether launch starts with `.edu` Email OTP + manual Student ID moderation queue, or requires university SSO (SAML/OIDC) integration per college.
3. **Email & Object Storage Vendors:** AWS SES / Resend / Postmark for OTP & reset emails; AWS S3 vs. Cloudflare R2 for private portraits & ID documents.
4. **Student ID Moderation Tooling:** Whether Phase 7B includes a minimal internal `/admin/verifications` queue UI for reviewing uploaded Student IDs.
5. **Single-Campus vs. Multi-Campus Launch:** Schema supports multi-campus (`campuses` table) cleanly from day one, while deployment env vars can pin a single campus slug if launching at one college first.

---

## 5. Recommended First Implementation Task for Phase 7B

**Task 7B.1 — Initialize Backend Workspace, PostgreSQL Schema & Auth/Campus Foundation:**
1. Add `server/` (TypeScript + Express + Zod + Prisma) and `docker-compose.yml` for local PostgreSQL 16 + Mailpit/MinIO.
2. Create initial Prisma migrations for `campuses`, `campus_email_domains`, `users`, and `student_verifications`, seeding `Alderwood University` (`alderwood.edu`).
3. Implement `POST /api/v1/auth/register` (18+ validation + Argon2id), `POST /api/v1/auth/login` (`HttpOnly` cookies), `POST /api/v1/verification/email/send-otp`, and `POST /api/v1/verification/email/verify-otp` with full Supertest integration coverage.
