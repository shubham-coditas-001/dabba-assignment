# M00 Platform: design

## 1. Purpose
Shared building blocks so that other modules do not each invent configuration, jobs, events or logging.

**In scope:** project skeleton, config, working-day calendar, outbox, job runner, audit log, errors, idempotency, private file upload, health check, CI and deployment pipeline.
**Out of scope:** any business rule.

## 2. Requirements covered
Section 10 (safe repeat, audit), G16 (holidays).

## 3. Dependencies
Depends on: none. Used by: all modules.

## 4. Data owned

| Table | Columns |
|---|---|
| `config` | key PK, value jsonb, updated_by, updated_at |
| `holidays` | service_date PK, name, created_by |
| `outbox` | id PK, type, payload jsonb, created_at, published_at |
| `handled_events` | (event_id, handler) PK, handled_at |
| `idempotency_keys` | (user_id, key) PK, request_hash, response jsonb, created_at |
| `audit_log` | id, actor_id, action, entity, entity_id, before jsonb, after jsonb, at |
| `files` | id, owner_id, purpose, storage_key, created_at, delete_after |

## 5. Key decisions
- **Outbox instead of sending events directly.** The event is saved in the same transaction as the change, so a crash cannot lose it.
- **Config in the database.** Most business values are unconfirmed, so they must change without a release.
- **One clock service.** Tests can set the time, which the cutoff rules need.

## 6. Flow
Module saves change + outbox row → commit → relay reads unpublished rows every second → BullMQ → handler checks `handled_events` → runs once.

## 7. Failure handling

| Failure | Behaviour |
|---|---|
| Redis down | Outbox rows wait and publish later |
| Handler fails | 5 retries with growing delay, then failed queue and operations alert |
| Same idempotency key, different body | 400 `VALIDATION_FAILED` |

## 8. Open questions
Hosting provider and region are undecided; an Indian region is preferred.
