# dateNoLook — Phase 7A: Security & Privacy Architecture Plan

> **Status:** Security Audit & Hardening Plan (Phase 7A).  
> **Critical Honesty Note:** Phases 1–6 currently run strictly client-side with `localStorage` and bundled mock assets (`src/assets/portraits/p1..p8.jpg`). Client-side `localStorage` and client-side filtering provide **zero cryptographic or adversarial security**—any visitor can inspect `localStorage` or bundled files in DevTools. Production security begins only when the backend enforces all rules below server-side.

---

## 1. Server-Authoritative Mutual Identity Reveal Security

### 1.1 Architectural Invariants
1. **Independent Authentication:** Every reveal endpoint resolves `callerUserId` exclusively from the verified `HttpOnly` session cookie—never from request body fields (`userId`, `senderId`, `myConsent`, etc.).
2. **Server-Side Consent Storage:** Consent is stored in `identity_reveal_requests` and `identity_reveal_consents` (`UNIQUE (reveal_request_id, user_id)`).
3. **Preventing Direct API Bypass:**
   - Calling `GET /api/v1/discovery/anonymous`, `GET /api/v1/matches`, `GET /api/v1/conversations/:id`, or `GET /api/v1/conversations/:id/reveal` runs through a dedicated server projection (`AnonymousSerializer`) that checks `identity_reveal_requests.status === 'revealed'` AND `COUNT(consented) = 2`.
   - Even if an attacker calls `GET /api/v1/profile/:id` or guesses a `candidateId`, there is **no public profile-by-ID endpoint**; standard profile data is accessible only when an active `standard` match/discovery projection or a `revealed` anonymous match authorizes it.
   - `original_storage_key` is never converted to a pre-signed S3 URL unless mutual reveal consent is committed in PostgreSQL.
4. **Transactional Concurrency Control (Simultaneous Requests):**
   - Both `POST .../reveal/request` and `POST .../reveal/accept` open a PostgreSQL transaction and execute:
     ```sql
     SELECT * FROM identity_reveal_requests
     WHERE conversation_id = $1
     FOR UPDATE;
     ```
   - If User A and User B send `/reveal/request` milliseconds apart, one transaction locks the row first (`none` -> `requested_by_low`), and the second transaction sees `requested_by_low` -> transitions atomically to `mutual_pending` -> commits `revealed` after inserting both `identity_reveal_consents` rows (`decision = 'consented'`).
5. **Post-Reveal & Revocation Rules:**
   - Once `revealed`, neither user can "un-reveal" via `decline` (since the peer has already seen the identity); instead, either user can execute **Unmatch & Wipe** (`DELETE /api/v1/conversations/:id/unmatch` + optional `POST /api/v1/blocks`), which immediately revokes access to signed portrait URLs on future fetches, terminates the match, and blocks future discovery in both modes.
   - Because pre-signed image URLs have short TTLs (`<= 120 seconds`), revoking access prevents ongoing photo viewing after unmatch/block.

---

## 2. Threat Matrix & Practical Mitigations (14 Risk Areas)

| # | Risk Vector | Current Phase 1–6 Exposure | Production Mitigation |
| --- | --- | --- | --- |
| 1 | **Anonymous Identity Leakage** | `mockCampusUsers.ts` holds all fields in client memory; `localStorage` holds state. | Dedicated `AnonymousSerializer` DTO whitelist on backend; never include `userId`, `firstName`, `department`, `graduationYear`, `bio`, `prompts`, or `original_storage_key` in anonymous APIs or WebSocket events. Separate `anonymous_id` UUID per match/profile. |
| 2 | **Insecure Image URLs** | Bundled Vite assets `p1..p8.jpg` & `v1..v8.jpg`. | Private S3/R2 bucket with public access blocked. Separate `original_storage_key` and server-blurred `blurred_storage_key`. Issue short-lived (`60–120s`) pre-signed GET URLs only after checking mode + consent. Strip EXIF/GPS metadata on upload via `sharp`. |
| 3 | **Unauthorized Conversations** | Client routes `/chat/:conversationId` rely on local state. | Every REST & Socket.IO handler checks `callerUserId IN (match.user_low_id, match.user_high_id)` AND `match.status = 'active'` AND two-way privacy/block check. Return `403` / `404` otherwise. |
| 4 | **Cross-Campus Access** | Single-campus `campusConfig` on client. | Enforce `target.campus_id = caller.campus_id` in every SQL query for discovery, swipes, matches, chat, and blocks. Never trust `campusId` from client headers/query on authenticated routes; read `req.user.campusId` from session. |
| 5 | **Fake Student Accounts** | Demo OTP `123456` + client-side ID preview. | Domain-checked OTP (`HMAC-SHA256` hashed, 10m TTL, 5 attempts) + reject non-student subdomains (`alumni.*`, `guest.*`) + student ID human/SSO verification track + periodic academic-term re-verification + moderation report pipeline. |
| 6 | **Account Enumeration** | Client validation checks local email only. | `POST /auth/password-reset/request` and `POST /auth/register` return generic `202` messages without confirming account existence; constant-time Argon2id dummy verify on unknown login emails. |
| 7 | **XSS (Cross-Site Scripting)** | React auto-escapes JSX; uploaded images read via FileReader. | Strict Content-Security-Policy (`script-src 'self'; object-src 'none'; img-src 'self' https://<s3-bucket>`), never use `dangerouslySetInnerHTML`, store sessions in `HttpOnly` cookies (never `localStorage`), validate image magic bytes & re-encode portraits via `sharp`. |
| 8 | **CSRF (Cross-Site Request Forgery)** | N/A (no backend cookies yet). | `SameSite=Lax` cookies + custom header check / `X-CSRF-Token` synchronizer validation on all state-mutating requests + strict CORS `origin` allowlist (no wildcard `*` with `credentials: true`). |
| 9 | **SQL Injection** | N/A (no SQL yet). | Parameterized queries via Prisma ORM (`prisma.*`) and tagged `$queryRaw` template literals exclusively; never concatenate user input into SQL strings. |
| 10 | **Brute-Force Authentication & OTP** | 30s client resend timer only. | Sliding-window rate limiters per IP + email/account (`5 login attempts / 15m`, `3 OTP sends / 15m`, `5 OTP guesses / code`), progressive backoff, and invalidation of OTP after 5 failed attempts. |
| 11 | **WebSocket Authorization** | No WebSockets yet (simulated `setTimeout`). | Authenticate Socket.IO handshake using session/short-lived socket token; re-verify match membership and `expires_at > NOW()` on every `conversation:join` and `message:send`; force disconnect sockets on logout/suspension/unmatch. |
| 12 | **Message Privacy** | Plaintext in `localStorage`. | TLS 1.3 in transit, PostgreSQL encryption at rest, strict room-scoped broadcast (`conv:{id}`), sanitized notifications (never leak message body or real name on lock-screen/anonymous push payloads). |
| 13 | **Consent Manipulation** | Client hook schedules simulated peer accept. | `myConsent` can only be set for `callerUserId`; `theirConsent` can only be set by the peer's own authenticated session. Database transaction + `FOR UPDATE` row lock + unique `(reveal_request_id, user_id)` prevents replay or self-forged peer consent. |
| 14 | **Insecure `localStorage` Data** | All 4 keys (`datenolook_campus_verification_v1`, `datenolook_onboarding_profile_v1`, `datenolook_discovery_state_v1`, `datenolook_chat_state_v1`) live in `localStorage`. | Migrate auth tokens, verification state, match/chat state, and privacy blockers to PostgreSQL + `HttpOnly` cookies. Retain `localStorage` *only* for non-sensitive UI draft recovery (e.g. unsent onboarding text cleared on submit, or active UI theme/tab preference). |
