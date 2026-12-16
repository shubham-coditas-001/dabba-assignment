# M00 Platform: test cases

## 1. Flow and integration tests

| ID | Type | Scenario | Expected |
|---|---|---|---|
| M00-T01 | I | Same event delivered twice | Handler effect happens once |
| M00-T02 | I | Transaction rolls back after `Outbox.add` | No event published |
| M00-T03 | I | Redis is down, then returns | Waiting events are published |
| M00-T04 | I | Update or delete an audit row | Database refuses |
| M00-T14 | F | Pull request with a failing test | CI fails and merge is blocked |
| M00-T15 | F | Merge to `main` | Same build reaches staging, smoke test passes, deployment recorded |
| M00-T16 | F | Smoke test fails after deployment | Previous build is restored; no data lost |
| M00-T17 | F | Production release without approval | Does not start |

## 2. Unit tests per API

| ID | Type | API | Case | Expected |
|---|---|---|---|---|
| M00-T05 | U | PUT config | Valid; wrong type; non-admin | Saved and audited; 400; 403 |
| M00-T06 | U | GET calendar | Range with weekend and holiday | Both marked non-working |
| M00-T07 | U | Calendar | Cutoff for a Monday | Sunday 20:00 IST |
| M00-T08 | U | POST holidays | Open day; locked day | Created; `CUTOFF_PASSED` |
| M00-T09 | U | Idempotency | Same key and body; same key, other body | First result; 400 |
| M00-T10 | U | POST files | Image 1 MB; PDF; 6 MB | URL; 400; 400 |
| M00-T11 | U | GET health | Database down | 503 |
| M00-T12 | U | GET audit | Finance; customer | List; 403 |
| M00-T13 | U | DELETE holidays | Nothing credited yet; already credited | 204; `INVALID_STATE` |

## 3. Required, developed, changed

| Requirement | Required | Tests | Developed | Changed |
|---|---|---|---|---|
| Section 10 | Safe repeat of jobs and requests | T01, T02, T09 | Not started | None |
| Section 10 | Changes logged with who and when | T04, T05 | Not started | None |
| Release process | Pull request checks, pipeline, rollback, deployment log | T14 to T17 | Not started | None |
| G16 | Holiday calendar | T06, T08, T13 | Not started | None |
