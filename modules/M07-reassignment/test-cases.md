# M07 Reassignment: test cases

## 1. Flow and integration tests

| ID | Type | Scenario | Expected |
|---|---|---|---|
| M07-T01 | F | Cook with 10 meals cancels at 21:00; backup accepts | All 10 moved, customers told, price unchanged |
| M07-T02 | F | One affected customer is Jain; nearest cook has no Jain dish | That meal is offered only to a Jain-capable cook |
| M07-T03 | F | 10 meals, two cooks take 6 and 4 | Split correctly |
| M07-T04 | I | Two cooks accept the same last meal together | One gets it; the other `OFFER_CLOSED` |
| M07-T05 | F | Nobody accepts | Escalated, then cancelled; customer credited and compensated |
| M07-T06 | F | Replacement also cancels | New job without that cook |
| M07-T15 | I | Random cooks, members and cancellations, 1,000 runs | Never unsafe, never above capacity |

## 2. Unit tests per API

| ID | Type | API | Case | Expected |
|---|---|---|---|---|
| M07-T07 | U | Candidate filter | Each rule in R1 broken once | Excluded, with the reason |
| M07-T08 | U | POST accept | Expired; more than spare; another cook's offer | `OFFER_CLOSED`; reduced; 404 |
| M07-T09 | U | POST accept | Mixed Jain and regular meals, partial | Jain meal assigned first |
| M07-T10 | U | POST decline | Then next round | Cook not asked again |
| M07-T11 | U | Timing | 22:30 to 05:30 | No offers sent, time paused |
| M07-T12 | U | GET candidates, reassignments | OPS; COOK | List; 403 |
| M07-T13 | U | POST retry, give-up | Closed job | `INVALID_STATE` |
| M07-T14 | U | Reserve check | Spare 5% of booked | Alert sent |
| M07-T16 | U | GET offers | Expired and open offers | Only open offers shown |

## 3. Required, developed, changed

| Requirement | Required | Tests | Developed | Changed |
|---|---|---|---|---|
| 6.2 | Replacement in the stated steps | T01 to T06 | Not started | None |
| K5 | One tap starts the replacement | T01 | Not started | None |
| K9 | Backup cooks accept extra meals | T03, T08, T16 | Not started | None |
| O2 | Alert for a meal without a cook | T05, T14 | Not started | None |
| Rule 1, Rule 4 | Never over capacity, never unsafe | T02, T04, T07, T09, T15 | Not started | None |
