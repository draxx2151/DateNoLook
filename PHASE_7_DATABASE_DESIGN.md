# dateNoLook — Phase 7A: PostgreSQL Database Design

> **Status:** Architecture & Schema Specification (Phase 7A).  
> **Database:** PostgreSQL 16 managed via Prisma ORM migrations.

---

## 1. Design Principles

1. **Public/Casual vs. Protected Identity Separation**:
   - Account credentials, institutional email, date of birth, and student ID artifacts live in `users` and `student_verifications`.
   - Public Standard profile data (`profiles`) and Anonymous-safe traits (`anonymous_alias`, `vibe_tags`, `profile_photos.blurred_storage_key`) are explicitly projected by server serializers—never queried raw into Anonymous API responses.
2. **Symmetric Pair Uniqueness**:
   - `matches` and `user_privacy_settings` / `blocks` enforce deterministic `(user_low_id, user_high_id)` ordering (`CHECK (user_low_id < user_high_id)`) so duplicate reverse-order matches or race conditions cannot occur.
3. **Soft Deletion vs. Hard Wipe**:
   - Users, profiles, and Standard matches use `deleted_at` soft deletion for moderation/audit integrity.
   - Anonymous Casual **Unmatch & Wipe** and **48-hour expiry** hard-delete or cryptographically scrub casual messages and match linkages while keeping minimal non-identifying abuse/audit metadata if a safety report exists.

---

## 2. Entity-Relationship Overview

```mermaid
erDiagram
    campuses ||--o{ campus_email_domains : allows
    campuses ||--o{ users : contains
    users ||--o{ student_verifications : verifies
    users ||--|| profiles : owns
    profiles ||--o{ profile_photos : has
    profiles ||--o{ profile_interests : has
    users ||--o{ user_privacy_settings : configures
    users ||--o{ swipes : initiates
    users ||--o{ matches : participates
    matches ||--|| conversations : opens
    conversations ||--o{ messages : contains
    messages ||--o{ message_receipts : tracks
    conversations ||--o| identity_reveal_requests : has
    identity_reveal_requests ||--o{ identity_reveal_consents : records
    users ||--o{ blocks : creates
    users ||--o{ reports : files
    users ||--o{ notifications : receives
```

---

## 3. Normalized Table Definitions (All 18 Entities)

### 3.1 `campuses` & `campus_email_domains`

#### `campuses`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | Campus identifier |
| `slug` | `VARCHAR(80)` | `UNIQUE, NOT NULL` | e.g. `alderwood-university` |
| `college_name` | `VARCHAR(160)` | `NOT NULL` | Display name |
| `short_name` | `VARCHAR(60)` | `NOT NULL` | Short badge name |
| `monogram` | `VARCHAR(8)` | `NOT NULL` | e.g. `AU` |
| `city` | `VARCHAR(120)` | `NOT NULL` | Campus location |
| `config_json` | `JSONB` | `NOT NULL` | Departments, batches, spots, vibe prompts |
| `is_active` | `BOOLEAN` | `NOT NULL, DEFAULT true` | Launch toggle |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | |

#### `campus_email_domains`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | |
| `campus_id` | `UUID` | `FK -> campuses(id) ON DELETE CASCADE, NOT NULL` | |
| `domain` | `VARCHAR(120)` | `UNIQUE, NOT NULL` | Lowercase normalized e.g. `alderwood.edu` |
| `allows_auto_otp` | `BOOLEAN` | `NOT NULL, DEFAULT true` | False for alumni/guest domains |
| `is_active` | `BOOLEAN` | `NOT NULL, DEFAULT true` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | |

- **Indexes:** `idx_campus_domains_campus (campus_id)`, unique lower-case index on `domain`.

---

### 3.2 `users` & `student_verifications` (Protected Identity Boundary)

#### `users`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | Never exposed in Anonymous Mode APIs |
| `campus_id` | `UUID` | `FK -> campuses(id), NOT NULL` | Single-campus isolation |
| `email` | `VARCHAR(255)` | `UNIQUE, NOT NULL` | Protected PII — never returned in discovery/chat |
| `password_hash` | `TEXT` | `NOT NULL` | Argon2id hash |
| `date_of_birth` | `DATE` | `NOT NULL` | Protected PII — checked `>= 18` server-side; only computed age/bracket exposed |
| `account_status` | `VARCHAR(32)` | `NOT NULL, DEFAULT 'pending_verification'` | `pending_verification`, `active`, `suspended`, `banned` |
| `campus_verified_at` | `TIMESTAMPTZ` | `NULL` | Set only on approved verification |
| `verification_expires_at` | `TIMESTAMPTZ` | `NULL` | Term re-verification boundary |
| `last_seen_at` | `TIMESTAMPTZ` | `NULL` | Server-only presence tracking |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | Soft delete |

- **Indexes:** `idx_users_campus_status (campus_id, account_status) WHERE deleted_at IS NULL`.

#### `student_verifications`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | |
| `user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | |
| `campus_id` | `UUID` | `FK -> campuses(id), NOT NULL` | |
| `method` | `VARCHAR(24)` | `NOT NULL` | `email_otp`, `college_id`, `campus_sso` |
| `status` | `VARCHAR(24)` | `NOT NULL` | `pending`, `otp_sent`, `pending_review`, `approved`, `rejected`, `expired` |
| `otp_hmac` | `VARCHAR(128)` | `NULL` | HMAC-SHA256 of 6-digit OTP |
| `otp_attempts` | `SMALLINT` | `NOT NULL, DEFAULT 0` | Max 5 attempts |
| `otp_expires_at` | `TIMESTAMPTZ` | `NULL` | 10-minute TTL |
| `id_document_storage_key` | `TEXT` | `NULL` | Private S3 key — purged post-review |
| `id_document_mime` | `VARCHAR(64)` | `NULL` | `image/jpeg`, `image/png`, `application/pdf` |
| `reviewer_notes` | `TEXT` | `NULL` | Admin moderation note |
| `reviewed_by_user_id` | `UUID` | `FK -> users(id), NULL` | Moderator reference |
| `reviewed_at` | `TIMESTAMPTZ` | `NULL` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | |

- **Indexes:** `idx_verifications_user (user_id, created_at DESC)`, `idx_verifications_review_queue (campus_id, status) WHERE status = 'pending_review'`.
- **Retention:** `id_document_storage_key` is deleted from S3 within 24 hours after `approved`/`rejected` decision; audit metadata stays 90 days.

---

### 3.3 `profiles`, `profile_photos`, `profile_interests`

#### `profiles`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | |
| `user_id` | `UUID` | `UNIQUE, FK -> users(id) ON DELETE CASCADE, NOT NULL` | |
| `campus_id` | `UUID` | `FK -> campuses(id), NOT NULL` | Denormalized for fast campus-scoped discovery queries |
| `first_name` | `VARCHAR(60)` | `NOT NULL` | Standard & Post-Reveal only |
| `full_name` | `VARCHAR(120)` | `NOT NULL` | Standard detail & Post-Reveal only |
| `gender` | `VARCHAR(32)` | `NOT NULL` | |
| `interested_in` | `VARCHAR(32)` | `NOT NULL` | `Women`, `Men`, `Everyone` |
| `department` | `VARCHAR(100)` | `NOT NULL` | Used by Privacy Engine; hidden in Anonymous responses |
| `graduation_year` | `VARCHAR(40)` | `NOT NULL` | Used by Privacy Engine; hidden in Anonymous responses |
| `academic_status` | `VARCHAR(60)` | `NOT NULL` | Hidden in Anonymous responses |
| `short_intro` | `VARCHAR(200)` | `NOT NULL` | Standard only |
| `bio` | `VARCHAR(300)` | `NOT NULL` | Standard & Post-Reveal only |
| `prompts_json` | `JSONB` | `NOT NULL, DEFAULT '[]'` | Standard only |
| `vibe_answers_json` | `JSONB` | `NOT NULL, DEFAULT '{}'` | Used server-side for deterministic compatibility |
| `preferred_spot_id` | `VARCHAR(80)` | `NULL` | Standard & Post-Reveal only |
| `anonymous_alias` | `VARCHAR(40)` | `NOT NULL` | Server-assigned or user-picked non-identifying alias (`Solstice`, `Meadow`, etc.) |
| `anonymous_vibe_tags` | `TEXT[]` | `NOT NULL, DEFAULT '{}'` | Derived non-identifying mood tags |
| `onboarding_completed` | `BOOLEAN` | `NOT NULL, DEFAULT false` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | Soft delete |

- **Indexes:**
  - `idx_profiles_discovery (campus_id, onboarding_completed, department, graduation_year) WHERE deleted_at IS NULL`
  - `UNIQUE (campus_id, anonymous_alias) WHERE deleted_at IS NULL`

#### `profile_photos`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | |
| `profile_id` | `UUID` | `FK -> profiles(id) ON DELETE CASCADE, NOT NULL` | |
| `original_storage_key` | `TEXT` | `NOT NULL` | Private S3 key — NEVER sent for unrevealed Anonymous users |
| `blurred_storage_key` | `TEXT` | `NOT NULL` | Server-generated 12×15 downsampled/blurred S3 key for Anonymous Mode |
| `is_primary` | `BOOLEAN` | `NOT NULL, DEFAULT true` | |
| `position` | `SMALLINT` | `NOT NULL, DEFAULT 0` | |
| `moderation_status` | `VARCHAR(24)` | `NOT NULL, DEFAULT 'approved'` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | Soft delete |

- **Indexes:** `idx_photos_profile_primary (profile_id, is_primary) WHERE deleted_at IS NULL`.

#### `profile_interests`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | |
| `profile_id` | `UUID` | `FK -> profiles(id) ON DELETE CASCADE, NOT NULL` | |
| `interest_slug` | `VARCHAR(48)` | `NOT NULL` | e.g. `music`, `photography` |
| `interest_label` | `VARCHAR(60)` | `NOT NULL` | e.g. `Music`, `Photography` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | |

- **Constraints & Indexes:** `UNIQUE (profile_id, interest_slug)`, `idx_interests_slug (interest_slug)`.

---

### 3.4 `user_privacy_settings` (Two-Way Privacy Blocker)

#### `user_privacy_settings`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | |
| `user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | |
| `mode` | `VARCHAR(16)` | `NOT NULL` | `'standard'` OR `'anonymous'` — strictly independent rows |
| `blocked_departments` | `TEXT[]` | `NOT NULL, DEFAULT '{}'` | Symmetric blocker applied in discovery & chat |
| `blocked_graduation_years` | `TEXT[]` | `NOT NULL, DEFAULT '{}'` | Symmetric blocker applied in discovery & chat |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | |

- **Constraints:** `UNIQUE (user_id, mode)`, `CHECK (mode IN ('standard', 'anonymous'))`.

---

### 3.5 `swipes` & `matches`

#### `swipes`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | |
| `campus_id` | `UUID` | `FK -> campuses(id), NOT NULL` | |
| `swiper_user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | |
| `target_user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | |
| `mode` | `VARCHAR(16)` | `NOT NULL` | `'standard'` OR `'anonymous'` |
| `action` | `VARCHAR(12)` | `NOT NULL` | `'like'` OR `'pass'` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | |

- **Constraints & Indexes:**
  - `UNIQUE (swiper_user_id, target_user_id, mode)` (prevents duplicate swipes per mode)
  - `CHECK (swiper_user_id <> target_user_id)`
  - `idx_swipes_target_like (target_user_id, mode, action)` (fast mutual-like check)

#### `matches`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | |
| `campus_id` | `UUID` | `FK -> campuses(id), NOT NULL` | |
| `user_low_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | Always `LEAST(userA, userB)` |
| `user_high_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | Always `GREATEST(userA, userB)` |
| `mode` | `VARCHAR(16)` | `NOT NULL` | `'standard'` OR `'anonymous'` |
| `status` | `VARCHAR(24)` | `NOT NULL, DEFAULT 'active'` | `'active'`, `'unmatched'`, `'expired'`, `'blocked'` |
| `base_compatibility` | `SMALLINT` | `NOT NULL` | `0..100` |
| `engagement_bonus` | `SMALLINT` | `NOT NULL, DEFAULT 0` | `0..20` |
| `anonymous_alias_low` | `VARCHAR(40)` | `NULL` | Snapshot for anonymous mode display |
| `anonymous_alias_high` | `VARCHAR(40)` | `NULL` | |
| `matched_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | |
| `ended_at` | `TIMESTAMPTZ` | `NULL` | |

- **Constraints & Indexes:**
  - `CHECK (user_low_id < user_high_id)`
  - `UNIQUE (user_low_id, user_high_id, mode)` (prevents duplicate active matches in same mode while keeping Standard & Anonymous independent)
  - `idx_matches_participants (user_low_id, status)`, `idx_matches_participants_high (user_high_id, status)`.

---

### 3.6 `conversations`, `messages`, `message_receipts`

#### `conversations`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | Used as `:conversationId` in `/chat/:conversationId` |
| `match_id` | `UUID` | `UNIQUE, FK -> matches(id) ON DELETE CASCADE, NOT NULL` | 1:1 with match |
| `mode` | `VARCHAR(16)` | `NOT NULL` | `'standard'` OR `'anonymous'` |
| `last_activity_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | Resets 48h timer on message |
| `expires_at` | `TIMESTAMPTZ` | `NULL` | `last_activity_at + 48h` for unrevealed Anonymous; `NULL` for Standard or Revealed |
| `last_sequence` | `BIGINT` | `NOT NULL, DEFAULT 0` | Monotonic message ordering counter |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | Soft delete (Standard) |

- **Indexes:** `idx_conversations_expiry (expires_at) WHERE mode = 'anonymous' AND expires_at IS NOT NULL AND deleted_at IS NULL`.

#### `messages`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | |
| `conversation_id` | `UUID` | `FK -> conversations(id) ON DELETE CASCADE, NOT NULL` | |
| `sender_user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | Never leaked raw in Anonymous payloads (mapped to `"self"` / `"peer"`) |
| `client_message_id` | `UUID` | `NOT NULL` | Idempotency key |
| `sequence_number` | `BIGINT` | `NOT NULL` | Monotonic within conversation |
| `body` | `TEXT` | `NOT NULL` | Validated non-empty (max 2000 chars) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | |

- **Constraints & Indexes:**
  - `UNIQUE (conversation_id, sender_user_id, client_message_id)` (duplicate message prevention)
  - `UNIQUE (conversation_id, sequence_number)`
  - `idx_messages_conv_seq (conversation_id, sequence_number DESC)`.

#### `message_receipts`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | |
| `message_id` | `UUID` | `FK -> messages(id) ON DELETE CASCADE, NOT NULL` | |
| `recipient_user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | |
| `delivered_at` | `TIMESTAMPTZ` | `NULL` | |
| `read_at` | `TIMESTAMPTZ` | `NULL` | |

- **Constraints & Indexes:** `UNIQUE (message_id, recipient_user_id)`, `idx_receipts_unread (recipient_user_id, read_at) WHERE read_at IS NULL`.

---

### 3.7 `identity_reveal_requests` & `identity_reveal_consents`

#### `identity_reveal_requests`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | |
| `conversation_id` | `UUID` | `UNIQUE, FK -> conversations(id) ON DELETE CASCADE, NOT NULL` | Only valid when `mode = 'anonymous'` |
| `status` | `VARCHAR(24)` | `NOT NULL, DEFAULT 'none'` | `none`, `requested_by_low`, `requested_by_high`, `mutual_pending`, `revealed`, `declined`, `cancelled` *(mapped per caller to `requested_by_me` / `requested_by_them`)* |
| `initiated_by_user_id` | `UUID` | `FK -> users(id), NULL` | |
| `requested_at` | `TIMESTAMPTZ` | `NULL` | |
| `responded_at` | `TIMESTAMPTZ` | `NULL` | |
| `revealed_at` | `TIMESTAMPTZ` | `NULL` | |
| `version` | `INT` | `NOT NULL, DEFAULT 1` | Optimistic concurrency guard alongside row lock |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | |

#### `identity_reveal_consents`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | |
| `reveal_request_id` | `UUID` | `FK -> identity_reveal_requests(id) ON DELETE CASCADE, NOT NULL` | |
| `user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | |
| `decision` | `VARCHAR(16)` | `NOT NULL` | `'consented'`, `'declined'`, `'cancelled'` |
| `decided_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | |
| `ip_hash` | `VARCHAR(64)` | `NULL` | Audit trail without raw IP retention |

- **Constraints:** `UNIQUE (reveal_request_id, user_id)`.
- **Security Invariant:** Server queries `COUNT(*) = 2` with `decision = 'consented'` for the two match participants inside a transaction before setting `identity_reveal_requests.status = 'revealed'`.

---

### 3.8 `blocks`, `reports`, `notifications`

#### `blocks`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | |
| `blocker_user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | |
| `blocked_user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | |
| `reason` | `VARCHAR(64)` | `NULL` | `unmatch_wipe`, `safety_block` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | |

- **Constraints:** `UNIQUE (blocker_user_id, blocked_user_id)`, `CHECK (blocker_user_id <> blocked_user_id)`.

#### `reports`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | |
| `campus_id` | `UUID` | `FK -> campuses(id), NOT NULL` | |
| `reporter_user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | |
| `reported_user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | |
| `conversation_id` | `UUID` | `FK -> conversations(id) ON DELETE SET NULL, NULL` | |
| `category` | `VARCHAR(48)` | `NOT NULL` | `harassment`, `fake_student`, `inappropriate_photo`, `underage`, `other` |
| `details` | `TEXT` | `NULL` | |
| `status` | `VARCHAR(24)` | `NOT NULL, DEFAULT 'open'` | `open`, `reviewing`, `resolved`, `dismissed` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | |
| `resolved_at` | `TIMESTAMPTZ` | `NULL` | |

#### `notifications`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK` | |
| `user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | |
| `type` | `VARCHAR(40)` | `NOT NULL` | `new_match`, `new_message`, `reveal_requested`, `reveal_accepted`, `reveal_declined`, `casual_expiring`, `verification_approved` |
| `reference_id` | `UUID` | `NULL` | Match or conversation ID (no leaked identity!) |
| `payload_json` | `JSONB` | `NOT NULL, DEFAULT '{}'` | Sanitized per mode |
| `read_at` | `TIMESTAMPTZ` | `NULL` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | |

- **Indexes:** `idx_notifications_user_unread (user_id, created_at DESC) WHERE read_at IS NULL`.

---

## 4. Data Retention & Wipe Policy

| Data Type | Retention Rule |
| --- | --- |
| **Student ID verification files** | Deleted from S3 within 24h after moderation decision; verification status & timestamp retained. |
| **Unmatched & Wiped Anonymous Casual conversations** | Hard-deleted (`messages`, `message_receipts`, `identity_reveal_requests`, `identity_reveal_consents`, `conversations`), `matches.status = 'unmatched'` (or deleted unless a `reports` row references the match, in which case message snapshot is moved to encrypted moderation archive). |
| **Expired 48h Anonymous Casual conversations** | Hard-deleted by server sweeper when `expires_at <= NOW()` and `status != 'revealed'`. |
| **Deleted User Account** | `users.deleted_at` set immediately; PII scrubbed and S3 photos deleted within 30 days. |
