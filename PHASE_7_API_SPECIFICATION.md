# dateNoLook — Phase 7A: REST & WebSocket API Specification

> **Status:** API Contract Blueprint (Phase 7A).  
> **Base Path:** `/api/v1`  
> **Documentation Format:** OpenAPI 3.1 generated from Zod schemas (`@asteasolutions/zod-to-openapi`) served at `/api/docs` in non-production environments.

---

## 1. Conventions & Error Format

- **Authentication:** `HttpOnly; Secure; SameSite=Lax` session cookies (`dnl_session`, `dnl_refresh`).
- **CSRF Protection:** `X-CSRF-Token` double-submit or synchronizer token required on all state-changing `POST`/`PUT`/`PATCH`/`DELETE` requests.
- **Standard Error Envelope:**
  ```json
  {
    "error": {
      "code": "FORBIDDEN_CONSENT_REQUIRED",
      "message": "Mutual consent from both participants is required before identity reveal.",
      "requestId": "req_01J..."
    }
  }
  ```

---

## 2. Authentication Endpoints

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public (Rate-limited) | Register student account (`campusId`, `email`, `password`, `dateOfBirth`) |
| `POST` | `/api/v1/auth/login` | Public (Rate-limited) | Authenticate email + password, set `HttpOnly` cookies |
| `POST` | `/api/v1/auth/logout` | Session | Revoke current session & clear cookies |
| `POST` | `/api/v1/auth/refresh` | Refresh cookie | Rotate refresh token and issue new access session |
| `GET` | `/api/v1/auth/me` | Session | Return current account status, campus membership, verification status, onboarding status |
| `POST` | `/api/v1/auth/password-reset/request` | Public (Rate-limited) | Uniform response (`202`) preventing email enumeration |
| `POST` | `/api/v1/auth/password-reset/confirm` | Public | Validate single-use token and set new Argon2id password |
| `POST` | `/api/v1/auth/socket-token` | Verified Session | Issue short-lived (30s) single-use WS handshake token if cookie WS disabled |

### Key Request / Response Example: `POST /api/v1/auth/register`
- **Request:** `{ "campusId": "uuid", "email": "alex@alderwood.edu", "password": "...", "dateOfBirth": "2004-05-01" }`
- **Validation:** Rejects age `< 18` (`400 UNDERAGE_NOT_ELIGIBLE`), invalid email/domain (`400 INVALID_CAMPUS_DOMAIN`), weak password (`400 WEAK_PASSWORD`), existing email (`409` or generic confirmation to mitigate enumeration).
- **Response (`201`):** `{ "userId": "uuid", "accountStatus": "pending_verification", "campusSlug": "alderwood-university" }`

---

## 3. Campus & Verification Endpoints

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/v1/campuses` | Public | List active campuses and allowed email domain hints |
| `GET` | `/api/v1/campuses/:slug/config` | Public | Return `CampusConfig` (departments, batches, spots, vibe questions, interests) |
| `POST` | `/api/v1/verification/email/send-otp` | Session | Send 6-digit OTP to verified domain address (30s cooldown) |
| `POST` | `/api/v1/verification/email/verify-otp` | Session | Verify OTP (max 5 attempts, 10m TTL) -> marks campus verified if domain allows auto-OTP |
| `POST` | `/api/v1/verification/id/upload-url` | Session | Request pre-signed S3 PUT URL for JPG/PNG/PDF (`<= 5 MB`) |
| `POST` | `/api/v1/verification/id/submit` | Session | Commit uploaded `storageKey` into `pending_review` moderation queue |
| `GET` | `/api/v1/verification/status` | Session | Poll current verification status (`idle`, `otp_sent`, `pending_review`, `approved`, `rejected`) |

- **Security Rule:** `POST /api/v1/verification/email/verify-otp` never returns the expected OTP in any environment except optional local-only test logs.

---

## 4. Student Profiles & Photos Endpoints

All routes below require **Active + Campus-Verified Session** (`requireVerifiedCampusMember`).

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/profile/me` | Fetch own onboarding/profile state |
| `PUT` | `/api/v1/profile/me` | Upsert personal, academic, bio, prompts, interests (`>= 3`), and `vibeAnswers` |
| `POST` | `/api/v1/profile/me/complete` | Validate all required sections and set `onboarding_completed = true` |
| `POST` | `/api/v1/profile/me/photos/upload-url` | Issue pre-signed S3 PUT URL (JPG/PNG `<= 5 MB`) |
| `POST` | `/api/v1/profile/me/photos/confirm` | Server validates magic bytes, strips EXIF metadata, generates `blurred_storage_key`, saves `profile_photos` |
| `DELETE` | `/api/v1/profile/me/photos/:photoId` | Soft-delete photo and schedule S3 object removal |

---

## 5. Privacy Settings Endpoints (`user_privacy_settings`)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/privacy-settings` | Return independent `standard` and `anonymous` `blockedDepartments` & `blockedGraduationYears` |
| `PUT` | `/api/v1/privacy-settings/:mode` | Replace `blockedDepartments` and `blockedGraduationYears` strictly for `mode` (`standard` or `anonymous`) |

- **Authorization & Validation:** Validates department names and graduation batches against the user's `campus.config_json`. Updating `standard` never modifies `anonymous` and vice versa.

---

## 6. Discovery & Swipes Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/discovery/standard` | Return mutually visible Standard profiles (`StandardDiscoveryProfile[]`) matching filters |
| `GET` | `/api/v1/discovery/anonymous` | Return mutually visible, strictly sanitized Anonymous profiles (`AnonymousDiscoveryProfile[]`) |
| `POST` | `/api/v1/swipes` | Record `like` or `pass` in `standard` or `anonymous` mode; atomically create `match` + `conversation` on mutual like |

### Strict Discovery Rules
1. **Campus Isolation:** Always filters `candidate.campus_id = currentUser.campus_id`.
2. **Symmetric Two-Way Privacy Engine (SQL + Service):** Excludes any candidate where `currentUser` blocks candidate's `department` or `graduation_year` in `mode`, OR candidate blocks `currentUser`'s `department` or `graduation_year` in `mode`, OR either user is in `blocks`.
3. **Anonymous Query Filters (`GET /api/v1/discovery/anonymous`):** Accepts `minCompatibility`, `ageBracket`, `interests`, `cursor`, `limit`. Rejects `department` or `graduationYear` query parameters (`400 INVALID_FILTER_FOR_MODE`).
4. **Anonymous Response Shape:** Returns ONLY `{ anonymousId, alias, ageRangeLabel, vibeTags, interests, sharedInterests, compatibilityScore, compatibilityReason, blurredPreviewUrl }` (short-lived signed URL for `blurred_storage_key` only!). **Never returns `userId`, `firstName`, `department`, `graduationYear`, `bio`, `prompts`, or `original_storage_key`.**

---

## 7. Matches & Conversations Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/matches` | List active Standard & Anonymous matches with mode badge, unread count, compatibility, and `expiresAt` (for unrevealed Casual) |
| `GET` | `/api/v1/conversations/:conversationId` | Fetch conversation metadata + recent messages (enforces participant auth + privacy + 48h expiry check) |
| `GET` | `/api/v1/conversations/:conversationId/messages` | Cursor/sequence-paginated message history (`?afterSequence=42&limit=50`) |
| `POST` | `/api/v1/conversations/:conversationId/messages` | HTTP fallback/idempotent send (`{ clientMessageId, body }`) |
| `POST` | `/api/v1/conversations/:conversationId/read` | Mark messages up to `lastReadSequence` as read |
| `DELETE` | `/api/v1/conversations/:conversationId/unmatch` | Unmatch & Wipe for Anonymous Casual (hard-wipes messages, resets discovery eligibility/block, leaves Standard intact) |

- **Errors:**
  - `403 FORBIDDEN_CONVERSATION_ACCESS`: Caller is not a participant, or a privacy/safety block now applies.
  - `410 CONVERSATION_EXPIRED`: Anonymous Casual match passed 48h `expires_at` without reveal.

---

## 8. Mutual Identity Reveal Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/conversations/:conversationId/reveal` | Get current `RevealRequestRecord` + `revealedIdentity` (strictly `null` unless `status === 'revealed'`) |
| `POST` | `/api/v1/conversations/:conversationId/reveal/request` | Initiate reveal (`none`/`cancelled` -> `requested_by_*`, or simultaneous -> `mutual_pending` -> `revealed`) |
| `POST` | `/api/v1/conversations/:conversationId/reveal/accept` | Explicitly accept incoming request (idempotent on `mutual_pending`/`revealed`; commits `revealed` if both consented) |
| `POST` | `/api/v1/conversations/:conversationId/reveal/decline` | Decline incoming request -> `declined` (no identity returned) |
| `POST` | `/api/v1/conversations/:conversationId/reveal/cancel` | Cancel caller's own pending request -> `cancelled` |

- **Authorization & Concurrency:**
  - Only valid on `mode = 'anonymous'` active conversations.
  - Wrapped in `SERIALIZABLE` or `READ COMMITTED` transaction with `SELECT ... FOR UPDATE` on `identity_reveal_requests`.
  - Rejects duplicate requests (`409 DUPLICATE_REVEAL_REQUEST`), accepting own request (`400 INVALID_TRANSITION`), or cancelling peer's request (`403 NOT_REQUEST_INITIATOR`).

---

## 9. Notifications, Blocking & Reporting Endpoints

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/v1/notifications` | Verified | Paginated notifications (`new_match`, `reveal_requested`, `reveal_accepted`, `casual_expiring`) |
| `POST` | `/api/v1/notifications/:id/read` | Verified | Mark notification read |
| `POST` | `/api/v1/blocks` | Verified | Block a user (`targetUserId` or `conversationId` so Anonymous users never need peer's real `userId`!) |
| `POST` | `/api/v1/reports` | Verified | Submit safety report (`conversationId` / `targetKey`, `category`, `details`) |

> **Important Privacy Detail:** `POST /api/v1/blocks` and `POST /api/v1/reports` accept `conversationId` or `anonymousId` when invoked from Anonymous Casual Mode so the frontend never needs the peer's real `userId`.

---

## 10. Socket.IO Real-Time Event Contract

| Direction | Event | Payload | Authorization / Behavior |
| --- | --- | --- | --- |
| Client → Server | `conversation:join` | `{ conversationId }` | Verifies participant & active status before joining `conv:{conversationId}` |
| Client → Server | `message:send` | `{ conversationId, clientMessageId, body }` | Persists via same transactional service as REST; updates `expires_at = NOW() + 48h` if unrevealed Casual |
| Client → Server | `message:delivered` | `{ conversationId, messageId }` | Updates `message_receipts.delivered_at` |
| Client → Server | `conversation:read` | `{ conversationId, lastReadSequence }` | Updates `message_receipts.read_at` |
| Client → Server | `typing:start` / `typing:stop` | `{ conversationId }` | Broadcasts to room partner (ephemeral) |
| Server → Client | `message:new` | `{ conversationId, message, engagementBonus, expiresAt }` | Never includes real sender `userId` in Anonymous room |
| Server → Client | `message:receipt` | `{ conversationId, messageId, status, timestamp }` | Updates `delivered` / `seen` ticks |
| Server → Client | `reveal:updated` | `{ conversationId, revealRequest, revealedIdentity }` | `revealedIdentity` included **only** when `status === 'revealed'` |
| Server → Client | `conversation:wiped` | `{ conversationId, reason }` | Sent on Unmatch & Wipe or 48h expiry |
