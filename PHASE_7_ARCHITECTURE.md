# dateNoLook — Phase 7A: System & Backend Architecture Blueprint

> **Status:** Audit & Planning Document (Phase 7A).  
> **Scope:** Documents the actual implemented Phases 1–6 frontend in `C:\DateNoLook` and defines the target production backend architecture. No backend code has been implemented yet.

---

## 1. Executive Summary

**dateNoLook** currently runs as a pure client-side React 19 + Vite 6 + TypeScript single-page application using static campus configuration, bundled mock portraits, and `localStorage` persistence. This document audits the existing frontend codebase and specifies a pragmatic, scalable backend architecture built on **Node.js, TypeScript, Express, PostgreSQL, Prisma ORM, Socket.IO, and private S3-compatible object storage**.

---

## 2. Existing Frontend Audit (Phases 1–6 Implemented State)

### 2.1 Build Tooling & Configuration
- **`package.json`**:
  - Runtime dependencies: `react` (`^19.0.0`), `react-dom` (`^19.0.0`), `react-router-dom` (`^7.3.0`), `framer-motion` (`^12.4.7`), `lucide-react` (`^0.479.0`).
  - Dev dependencies: `vite` (`^6.2.0`), `@vitejs/plugin-react` (`^4.3.4`), `tailwindcss` (`^4.0.14`), `@tailwindcss/vite` (`^4.0.14`), `typescript` (`~5.7.2`), `@types/react` (`^19.0.10`), `@types/react-dom` (`^19.0.4`).
  - Scripts: `dev` (`vite`), `build` (`tsc -b && vite build`), `lint` (`tsc --noEmit`), `test` (`node --experimental-strip-types --test tests/*.test.ts`), `preview` (`vite preview`).
- **`vite.config.ts`**: Standard React + Tailwind CSS v4 plugin setup (`react()`, `tailwindcss()`). No API proxy configured yet.
- **`tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json`**: Strict TypeScript (`strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `allowImportingTsExtensions: true`, `moduleResolution: "bundler"`).
- **Environment Configuration**: No `.env` or `.env.*` files exist in the repository root. All configuration lives in TypeScript source.

### 2.2 Routing & Page Inventory (`src/App.tsx`, `src/config/navigation.ts`)
| Route | Page Component | Purpose (Current Implemented) |
| --- | --- | --- |
| `/` | `LandingPage` | Brand hero, interactive blind-spark preview, ritual overview, configured campus spots, etiquette, CTA |
| `/verify` | `VerifyEntryPage` | College email entry (`@alderwood.edu`) & link to student ID fallback |
| `/verify/otp` | `VerifyOtpPage` | 6-digit OTP input with simulated demo code `123456` and 30s cooldown |
| `/verify/id` | `VerifyIdPage` | Drag-and-drop JPG/JPEG/PNG/PDF upload (5 MB cap) stored as metadata/preview |
| `/verify/pending` | `VerifyPendingPage` | Simulated pending ID review state |
| `/verify/success` | `VerifySuccessPage` | Verified welcome screen linking to `/onboarding` |
| `/onboarding` | `OnboardingPage` | 8-step wizard (18+ DOB, academics, photo/prompts, interests, Standard & Anonymous privacy blockers, vibe quiz, summary) |
| `/discover` | `DiscoverPage` | Dual-mode Standard Dating & Anonymous Casual decks, filters, compatibility ring, detail & match modals |
| `/matches` | `MatchesPage` | Standard Matches, Anonymous Casual Matches, Active Conversations, search, mode filter tabs, demo reset |
| `/chat/:conversationId` | `ChatPage` | Dual-mode chat, desktop switcher, simulated delivery/typing/replies, 48h casual expiry, Unmatch & Wipe, Mutual Reveal UI |
| `/join` | Redirect | Redirects to `/verify` |
| `*` | Redirect | Redirects to `/` |

### 2.3 Simulated Services, Hardcoded Data & `localStorage` Keys
Every piece of dynamic state is currently simulated in the browser:

| Layer / File | What Is Implemented | Simulation / Hardcoded Limitation |
| --- | --- | --- |
| `src/config/campus.ts` | Single-campus settings (`Alderwood University`, `alderwood.edu`, 10 departments, 5 graduation batches, 4 statuses, 12 interests, 6 vibe questions, 4 campus spots) | Hardcoded single-campus config object instead of database-backed multi-campus records |
| `src/data/mockCampusUsers.ts` & `src/data/portraitAssets.ts` | 8 mock students (`cand-1`..`cand-8`) with independent `anonymousId` (`anon-*`), aliases, `vibeAnswers`, mutual-like flags, and local images (`src/assets/portraits/p1..p8.jpg`, `src/assets/veiled/v1..v8.jpg`) | Static in-bundle mock dataset; all real photos are shipped in the client bundle |
| `src/services/verificationService.ts` | Email domain validation, simulated OTP (`DEMO_OTP_CODE = "123456"`), ID file validation (`5 MB`), `localStorage` persistence | Key: `datenolook_campus_verification_v1`. No real email delivery, no session token, no server review queue |
| `src/services/onboardingService.ts` | 18+ DOB validation (`calculateAgeFromDob`), academic/media/interest/vibe validators, `toPrivacyProfile`, `localStorage` persistence | Key: `datenolook_onboarding_profile_v1`. Base64 `photoDataUrl` stored in browser storage (with fallback drop if quota exceeded) |
| `src/services/privacyEngine.ts` | Pure symmetric two-way visibility check (`doesUserBlockOther`, `canUsersSeeEachOther`, `filterDiscoverableUsers`) separated by `standard` vs `anonymous` | Runs only on client-held candidate array; real production must enforce this in SQL/API before returning candidates |
| `src/services/compatibilityEngine.ts` | Deterministic `0–100` scoring (`calculateCompatibility`) from shared interests, vibe answers, social pairs, and pair hash | Runs on client against mock candidate objects |
| `src/services/discoveryService.ts` | `buildStandardDiscoveryDeck`, `buildAnonymousDiscoveryDeck`, `toStandardDiscoveryProfile`, `toAnonymousDiscoveryProfile`, `isMutualMatchOnLike` | Key: `datenolook_discovery_state_v1`. Sanitization happens client-side after `mockCampusCandidates` is already loaded in JS memory |
| `src/services/chatService.ts` | `createInitialChatState`, `syncDiscoveryMatchesIntoChat`, `buildStandardConversationViews`, `buildAnonymousConversationViews`, `sendUserMessage`, `appendSimulatedPeerReply`, `unmatchAndWipeAnonymous`, `applyRevealTransition` | Key: `datenolook_chat_state_v1`. Seeded mock threads, client-generated simulated peer replies (`setTimeout`), client `Date.now()` timestamps |
| `src/services/compatibilityEngagementService.ts` | Deterministic engagement bonus (`0..20`) added to base compatibility | Computed locally and stored in `chatState` |
| `src/services/casualExpiryService.ts` | 48-hour inactivity expiry (`CASUAL_EXPIRY_MS`), 12h warning, timer reset, `pruneExpiredCasualMatches`, pause once `status === "revealed"` | Enforced only via browser `setInterval(30_000)` and page load checks |
| `src/services/revealRequestService.ts` | 7-state mutual reveal finite state machine (`none`, `requested_by_me`, `requested_by_them`, `mutual_pending`, `revealed`, `declined`, `cancelled`) | Transitions run in client hook (`useMatchesAndChat.ts`) with a `3200ms` `setTimeout` peer response |
| `src/services/identityRevealPolicy.ts` | `canRevealIdentity`, `resolveRevealedIdentityIfConsented`, and `IdentityRevealGateway` interface | Client-side policy gate; real photo/identity must stay off the wire until server verifies consent |

### 2.4 Existing Automated Test Suite (`tests/*.test.ts`)
- `tests/privacyEngine.test.ts` (7 tests)
- `tests/discoveryAndCompatibility.test.ts` (6 tests)
- `tests/chatAndMatches.test.ts` (7 tests)
- `tests/mutualReveal.test.ts` (8 tests)
- **Total:** 28 passing unit tests executed via `node --experimental-strip-types --test tests/*.test.ts`.

### 2.5 Current Frontend Dependency Map

```mermaid
flowchart TD
    Campus["src/config/campus.ts"] --> VerifyPages["Verify Pages (/verify/*)"]
    Campus --> Onboarding["OnboardingPage (/onboarding)"]
    Campus --> Compat["compatibilityEngine.ts"]

    MockUsers["src/data/mockCampusUsers.ts + portraitAssets.ts"] --> DiscoverySvc["discoveryService.ts"]
    MockUsers --> ChatSvc["chatService.ts"]

    VerifySvc["verificationService.ts"] --> VerifyHook["useCampusVerification.ts"] --> VerifyPages
    OnbSvc["onboardingService.ts"] --> OnbHook["useOnboardingProfile.ts"] --> Onboarding

    Privacy["privacyEngine.ts"] --> DiscoverySvc
    Privacy --> ChatSvc
    Compat --> DiscoverySvc
    Compat --> ChatSvc

    DiscoverySvc --> DiscHook["useDiscoveryDeck.ts"] --> DiscoverPage["DiscoverPage (/discover)"]

    EngSvc["compatibilityEngagementService.ts"] --> ChatSvc
    ExpirySvc["casualExpiryService.ts"] --> ChatSvc
    RevealFSM["revealRequestService.ts"] --> ChatSvc
    RevealPolicy["identityRevealPolicy.ts"] --> ChatSvc

    ChatSvc --> ChatHook["useMatchesAndChat.ts"]
    ChatHook --> MatchesPage["MatchesPage (/matches)"]
    ChatHook --> ChatPage["ChatPage (/chat/:id)"]
```

---

## 3. Target Backend Technology Architecture

### 3.1 Recommended Stack
| Layer | Recommended Choice | Rationale for dateNoLook |
| --- | --- | --- |
| **Runtime & Language** | **Node.js 22 LTS + TypeScript** | Shares TypeScript types, pure domain logic (privacy rules, compatibility math, reveal state transitions), and Zod schemas with the React frontend. |
| **HTTP Framework** | **Express 5 (or 4.x) + Zod** | Predictable middleware pipeline (helmet, cors, rate-limit, auth, error handler), huge ecosystem, low operational overhead for a campus-scale monolith. |
| **Database** | **PostgreSQL 16** | Strong ACID transactions (essential for simultaneous mutual reveal consent, swipe-to-match atomicity, and Unmatch & Wipe), partial/composite indexes, JSONB for structured vibe answers. |
| **ORM & Migrations** | **Prisma ORM** | Type-safe schema & query builder, clean migration history (`prisma migrate`), explicit `$transaction` support for row-level `FOR UPDATE` locking via `$queryRaw` where needed. *(Note: Drizzle ORM is a viable lightweight alternative if raw SQL ergonomics are preferred, though Prisma's schema readability and migration tooling fit rapid Phase 7 delivery well.)* |
| **Real-Time Messaging** | **Socket.IO (with JWT/session cookie handshake)** | Built-in rooms (`conv:{id}`, `user:{id}`), automatic reconnection, acknowledgement callbacks for duplicate-free message sending, and clean integration with Express HTTP auth. |
| **Private Media Storage** | **S3-compatible Object Storage (AWS S3 / Cloudflare R2)** | Stores private original portraits, server-generated blurred anonymous variants, and student ID uploads in private buckets (`Block Public Access`). Served exclusively via short-lived pre-signed URLs (`60s–300s`). |
| **API Documentation** | **OpenAPI 3.1 generated from Zod (`@asteasolutions/zod-to-openapi`) + Swagger UI** | Keeps runtime request validation and published API docs in one source of truth. |
| **Background Jobs / Expiry** | **PostgreSQL-backed periodic worker (`node-cron` / DB job runner)** | Sweeps expired 48-hour Anonymous Casual matches and purged ID artifacts every 1–5 minutes without requiring Kafka or separate broker infrastructure at single-campus launch. |
| **Optional Cache / Rate-Limit Store** | **Redis (added when scaling >1 Node instance)** | Single-instance launch can run Express rate limiting and Socket.IO in-memory; introduce Redis (`@socket.io/redis-adapter` + `rate-limit-redis`) before horizontal scaling. |

### 3.2 High-Level Production System Architecture

```mermaid
flowchart LR
    Browser["React SPA (Vite)"] -->|HTTPS REST + Cookies| API["Express API + Zod + Prisma"]
    Browser -->|WSS Authenticated| WS["Socket.IO Gateway"]
    API --> PG[(PostgreSQL 16)]
    WS --> PG
    API -->|Pre-signed Put/Get| S3[(Private S3 / R2 Bucket)]
    API -->|Transactional Email| Mailer["Email Provider (SES / Postmark / Resend)"]
    Worker["Scheduled Expiry & Cleanup Worker"] --> PG
    Worker --> S3
```

---

## 4. Authentication & Campus Membership Architecture

### 4.1 Core Principle
**Email domain possession alone does not prove active enrollment.** Alumni, prospective applicants, or compromised forwarding addresses can sometimes receive mail on `@college.edu` domains. Therefore, dateNoLook separates **account authentication** from **campus enrollment verification**:

1. **Account Authentication**:
   - Student registers with `campus_id`, official campus email, and password (hashed with **Argon2id**, memory-hard, per-user salt).
   - Login issues an **opaque session ID** or **short-lived JWT access token (15 min)** + **rotating refresh token (14 days)** stored strictly in `HttpOnly; Secure; SameSite=Lax` cookies (never `localStorage`).
   - Logout revokes the server-side session / refresh token family in PostgreSQL.
   - Password reset uses single-use cryptographically random tokens (`crypto.randomBytes(32)`), stored SHA-256 hashed with 15-minute TTL.

2. **Campus Enrollment Verification (`student_verifications`)**:
   - **Track A — Campus Email OTP**: Server generates a 6-digit CSPRNG OTP (`crypto.randomInt(100000, 1000000)`), stores `HMAC-SHA256(otp, serverPepper)` with 10-minute expiry and max 5 attempts, and checks against approved `campus_email_domains` (`is_active = true`, excluding alumni/guest subdomains like `alumni.alderwood.edu` unless explicitly allowed).
   - **Track B — Institutional Confirmation / Student ID**: When email OTP is unavailable or flagged for additional review, the student uploads a current student ID to a private S3 key. Moderators (or future university SSO/SAML/OIDC integration) verify current-term enrollment before setting `campus_verified_at` and `verification_status = 'approved'`.
   - **Ongoing Campus Validity**: Accounts carry `verification_expires_at` (e.g., end of academic year / term re-attestation) and `account_status` (`pending_verification`, `active`, `suspended`, `banned`).
   - **Middleware Guard (`requireVerifiedCampusMember`)**: Every onboarding, discovery, swipe, match, chat, and reveal endpoint checks `user.account_status === 'active'` and active campus verification tied to `user.campus_id`.

3. **Rate Limiting & Anti-Abuse**:
   - Registration, login, OTP send, OTP verify, and password reset endpoints enforce IP + identifier sliding-window rate limits and progressive exponential lockouts (`429 Too Many Requests`).

---

## 5. Real-Time Chat & Server-Enforced 48h Expiry Architecture

### 5.1 Socket.IO Lifecycle
1. **Authenticated Handshake**: Socket.IO `io.use(...)` reads the `HttpOnly` session cookie (or short-lived socket auth token from `POST /api/v1/auth/socket-token`), validates user status & campus membership, and attaches `socket.data.userId` + `socket.data.campusId`.
2. **Room Authorization**: Clients emit `conversation:join` with `conversationId`. Server verifies the user is a participant of `matches` for that `conversationId` and that the match is `status = 'active'` (not expired, blocked, or wiped) before calling `socket.join("conv:" + conversationId)`.
3. **Duplicate Prevention & Ordering**:
   - Client sends `clientMessageId` (UUIDv4) with each message.
   - Database enforces `UNIQUE (conversation_id, sender_id, client_message_id)` and assigns a monotonic `sequence_number` (`BIGINT` per conversation or Postgres sequence/row lock) + authoritative `created_at`.
   - Re-sending the same `clientMessageId` returns the existing persisted message idempotently.
4. **Delivery & Read Receipts (`message_receipts`)**:
   - Server emits `message:new` (sanitized per mode!) to the conversation room and `user:{recipientId}` notification room.
   - Recipient client acknowledges `message:delivered` -> updates `delivered_at` and broadcasts `message:receipt` to sender.
   - When recipient focuses/reads the thread (`POST /api/v1/conversations/:id/read` or `conversation:read` socket event), server sets `read_at` up to `lastReadSequence` and resets unread counts.
5. **Typing Indicators & Presence**:
   - Ephemeral socket events (`typing:start`, `typing:stop`) scoped strictly to authorized room members; never persisted to PostgreSQL.
   - Presence (`online` / `last_active_at`) tracks active socket connections per `userId`, **and in Anonymous Casual Mode exposes only coarse boolean `isActiveRecently` (never exact timestamps that could correlate with real-world class schedules or Standard Mode presence)**.
6. **Reconnection & Gap Recovery**:
   - On `connect` / reconnect, client calls `GET /api/v1/conversations/:id/messages?afterSequence=<lastSeenSeq>` to fetch any missed messages cleanly without duplicates.

### 5.2 Server-Authoritative 48-Hour Anonymous Casual Expiry
- Unlike Phase 5's browser `setInterval`, expiry is enforced on the server:
  1. When an Anonymous Casual `match` + `conversation` is created, `conversations.expires_at = NOW() + INTERVAL '48 hours'` and `conversations.last_activity_at = NOW()`.
  2. Standard Dating conversations keep `expires_at = NULL`.
  3. Whenever either participant persists a new message in an unrevealed Anonymous Casual conversation, the same database transaction updates `last_activity_at = NOW()` and `expires_at = NOW() + INTERVAL '48 hours'`.
  4. Once `identity_reveal_requests.status = 'revealed'`, the same commit transaction sets `expires_at = NULL` (locking out casual auto-expiry, matching Phase 6's `casualExpiryService.ts` behavior).
  5. **Hard Enforcement at Read/Write Time**: Every chat/message/reveal endpoint checks `expires_at IS NULL OR expires_at > NOW()`. If expired, the server immediately transitions/wipes the match (`410 Gone`) rather than trusting any client timer.
  6. **Background Sweeper**: Runs every 5 minutes to purge/soft-delete expired `conversations`, `messages`, `message_receipts`, `identity_reveal_requests`, and `matches` where `mode = 'anonymous' AND status = 'active' AND expires_at <= NOW()`, emitting `conversation:expired` to any connected participant sockets.
