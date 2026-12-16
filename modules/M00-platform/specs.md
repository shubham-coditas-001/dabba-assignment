# M00 Platform: specs

## 1. API

| Endpoint | Role | Request | Response | Errors |
|---|---|---|---|---|
| GET `/v1/health` | public | none | `{status, db, redis}` | 503 if a part is down |
| GET `/v1/config` | OPS | none | `{items:[{key,value,updatedAt}]}` | |
| PUT `/v1/config/:key` | ADMIN | `{value}` | updated item | `VALIDATION_FAILED`, `NOT_FOUND` |
| GET `/v1/calendar?from=&to=` | any user | dates | `{days:[{date,isWorking,holidayName}]}` | |
| POST `/v1/holidays` | OPS | `{date,name}` | holiday | `CUTOFF_PASSED` if that day is locked |
| DELETE `/v1/holidays/:date` | OPS | none | 204 | `CUTOFF_PASSED`, `INVALID_STATE` if subscriptions were already credited |
| POST `/v1/files` | any user | `{purpose, contentType, sizeBytes}` | `{fileId, uploadUrl}` | `VALIDATION_FAILED` above 5 MB or not an image |
| GET `/v1/audit?entity=&entityId=` | ADMIN, FINANCE | filters | list | |

## 2. Service interface and events
`Clock.now()`, `Config.get(key)`, `Calendar.isWorkingDay(date)`, `Calendar.workingDays(from,to)`, `Calendar.cutoffFor(serviceDate)`, `Outbox.add(tx,type,payload)`, `Audit.record(tx,...)`, `Files.signedUrl(fileId)`.
Adding a holiday calls `SubscriptionsService.creditHoliday(date)` through a handler registered by M03.

## 3. Rules
- R1 Cutoff for a service date is `cutoff_time` on the previous calendar day. Monday lunch closes Sunday 20:00.
- R2 Config values are checked against a schema per key. A change never affects orders already locked.
- R3 Audit rows cannot be updated or deleted; database permissions enforce this.

## 4. Jobs and config
Outbox relay every second; delete expired files daily. Seeds all keys in conventions section 7.

## 5. Build tasks
1. Monorepo, lint, Docker Compose with PostgreSQL and Redis. Root scripts `lint`, `typecheck`, `test`, `build`, so the code steps in `.github/workflows/ci.yml` start working. Vitest also writes `reports/test-results.json` (JSON reporter, all packages merged), which `scripts/status.mjs` reads. Add secret and dependency scans.
2. `packages/contracts`: error codes, enums, event schemas from conventions.
3. Config, clock, calendar.
4. Outbox, handler base class, job runner.
5. Idempotency and error middleware, audit, file upload.
6. Test helpers: fake clock, test database, user factory.
7. Staging and production pipeline, smoke test and rollback, following `docs/git-and-release.md`. Needs decisions D1 to D3; until then, M00 can merge without this task but no pilot can start.

## 6. Done when
All tests in `test-cases.md` pass and a sample module can publish and handle an event end to end.
