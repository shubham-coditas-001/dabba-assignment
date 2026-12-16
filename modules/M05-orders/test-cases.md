# M05 Orders: test cases

## 1. Flow and integration tests

| ID | Type | Scenario | Expected |
|---|---|---|---|
| M05-T01 | I | Cutoff job runs twice, and twice in parallel | Same orders, no duplicates |
| M05-T02 | I | Job crashes halfway, then runs again | All orders exist once |
| M05-T03 | I | Skip request while the job is running | Either skipped with no order, or refused; never both |
| M05-T04 | F | Normal day: lock, count, ready, pickup, deliver | Final status `DELIVERED`, full timeline, charge posted |
| M05-T05 | F | Own cook publishes peanut dish for an allergic member | Order starts as `NEEDS_COOK`; never sent to the customer |
| M05-T06 | I | 2,000 members | Under 5 minutes |

## 2. Unit tests per API

| ID | Type | API | Case | Expected |
|---|---|---|---|---|
| M05-T07 | U | `transition` | Every pair of statuses | Only listed moves allowed |
| M05-T08 | U | POST emergency-skip | First, second, third in a month | OK, OK, `LIMIT_REACHED` |
| M05-T09 | U | POST emergency-skip | After 08:00; food ready; another owner | `CUTOFF_PASSED`; `INVALID_STATE`; 404 |
| M05-T10 | U | GET count | Before 20:15; after | `INVALID_STATE`; totals match orders |
| M05-T11 | U | GET count | Response fields | No phone or address |
| M05-T12 | U | POST ready | Day before; on the day; twice | `INVALID_STATE`; time saved; first time kept |
| M05-T13 | U | POST reassign-cook | Full cook; unsafe cook; valid | `CAPACITY_FULL`; `FOOD_UNSAFE`; price kept |
| M05-T14 | U | Cutoff | No menu; restricted and unrestricted member | `NEEDS_COOK`; `LOCKED` cook's choice |
| M05-T15 | U | Cutoff | Holiday or weekend | No orders |
| M05-T16 | U | GET board | OPS; CUSTOMER | Counts match; 403 |
| M05-T17 | U | POST fail, cancel | Delivered order | `INVALID_STATE` |
| M05-T18 | U | GET orders, orders/:id | Own; another owner | Shown; 404 |
| M05-T19 | U | Address edited after lock | Order | Old address kept |
| M05-T20 | U | POST run-cutoff | Before cutoff; after | `INVALID_STATE`; counts |

## 3. Required, developed, changed

| Requirement | Required | Tests | Developed | Changed |
|---|---|---|---|---|
| C8 | Today's meal status | T04, T18 | Not started | None |
| K4 | Final count before market | T10, T11 | Not started | None |
| K7 | Mark ready with time | T12 | Not started | None |
| O1 | Live board | T16 | Not started | None |
| O3 | Change cook manually | T13 | Not started | None |
| 6.1 | Emergency skip | T08, T09 | Not started | None |
| Rule 3, Section 10 | Every seat gets one order; safe repeat | T01, T02, T03, T06, T20 | Not started | None |
| G2, G9 | Unsafe dish or missing menu | T05, T14 | Not started | None |
