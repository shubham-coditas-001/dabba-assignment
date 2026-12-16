# M02 Cooks and menus: test cases

## 1. Flow and integration tests

| ID | Type | Scenario | Expected |
|---|---|---|---|
| M02-T01 | I | Capacity 40, 39 booked, two bookings at once | Exactly one succeeds |
| M02-T02 | I | 50 parallel bookings for 10 seats over 22 dates | 10 succeed, no deadlock |
| M02-T03 | I | One of 22 dates is full | Nothing is booked on any date |
| M02-T04 | I | All standing seats sold; some dates free because of a skip | New subscription refused, replacement allowed |
| M02-T05 | F | Cook applies, is approved, publishes a menu, appears in search | Visible only after approval |

## 2. Unit tests per API

| ID | Type | API | Case | Expected |
|---|---|---|---|---|
| M02-T06 | U | `isSafe` | No restriction; shared allergen; Jain with non-Jain dish; Jain with Jain dish; tags not confirmed | safe; unsafe; unsafe; safe; unsafe |
| M02-T07 | U | PUT menu | Peanut dish with an allergic subscriber | Saved, conflict count 1, event sent |
| M02-T08 | U | PUT menu | After cutoff | `CUTOFF_PASSED` |
| M02-T09 | U | PUT capacity, capacity/:date | Below sold; equal to sold | `BELOW_BOOKED`; saved |
| M02-T10 | U | PUT price | New price | History row added; old subscriptions unchanged |
| M02-T11 | U | POST days/off | Before cutoff; after; food ready | `afterCutoff` false; true; `INVALID_STATE` |
| M02-T12 | U | GET cooks | New cooks among rated ones | At least 2 new cooks in top 10, labelled |
| M02-T13 | U | GET cooks | Missing menus | `canServeAll` is unknown |
| M02-T14 | U | POST approve, suspend, leave | Not OPS; leaving with subscribers | 403; `INVALID_STATE` |
| M02-T15 | U | PUT backup | Turn on | Cook appears in `findCandidates` |
| M02-T16 | U | GET cooks/:id | Suspended cook | 404 |
| M02-T17 | U | POST apply | Applied twice | `INVALID_STATE` |

## 3. Required, developed, changed

| Requirement | Required | Tests | Developed | Changed |
|---|---|---|---|---|
| C2 | Find cooks with menu, price, rating | T05, T12, T13, T16 | Not started | None |
| K1 | Register and be approved | T05, T14, T17 | Not started | None |
| K2 | Weekly menu with tags | T07, T08 | Not started | None |
| K3 | Maximum meals per day | T01, T02, T03, T09 | Not started | None |
| K5 | Mark "can't cook" | T11 | Not started | None |
| K6 | Own price | T10 | Not started | None |
| K9 | Backup cook | T15 | Not started | None |
| G1 | Standing capacity protects renewals | T04 | Not started | None |
| G2, G3 | Food safety for own cook, unsafe if unknown | T06, T07 | Not started | None |
