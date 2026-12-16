# M08 Issues and ratings: test cases

## 1. Flow and integration tests

| ID | Type | Scenario | Expected |
|---|---|---|---|
| M08-T01 | F | Food ready late, meal late | Customer compensated at once; cook suggested; after decision the cook's payable drops |
| M08-T02 | F | Food ready on time, rider loses the meal | Full credit and compensation; cook still paid; delivery recoverable increases |
| M08-T03 | F | No replacement cook found | Automatic issue, credit and compensation without a report |
| M08-T04 | I | Same event twice, or same report twice | Compensated once |

## 2. Unit tests per API

| ID | Type | API | Case | Expected |
|---|---|---|---|---|
| M08-T05 | U | Amounts | Each type with ₹120 | Exact paise; missing is not refunded twice |
| M08-T06 | U | Fault | Each row of R5 | Expected party |
| M08-T07 | U | POST issues | Late claim, delivered on time | Review, nothing paid |
| M08-T08 | U | POST issues | Missing claim on a delivered order | Review with proof |
| M08-T09 | U | POST issues | Fourth wrong claim in 30 days | Review |
| M08-T10 | U | POST issues | After the window; another owner | `CUTOFF_PASSED`; 404 |
| M08-T11 | U | POST decide | Approve; reject; twice; non-OPS | Posted; rejected; `INVALID_STATE`; 403 |
| M08-T12 | U | PUT rating | Delivered; failed; replaced cook | Saved; `INVALID_STATE`; goes to the serving cook |
| M08-T13 | U | POST issues | Wrong meal for an allergic member | Urgent alert sent |
| M08-T14 | U | GET ratings, hide | Hidden comment | Not shown |
| M08-T15 | U | Unreachable customer | Order failed | Charged, no automatic issue |
| M08-T16 | U | GET issues, ops issues | Customer; OPS | Only own; all with timeline |

## 3. Required, developed, changed

| Requirement | Required | Tests | Developed | Changed |
|---|---|---|---|---|
| C9 | Report problems, get compensated | T01, T03, T05, T07 to T10 | Not started | None |
| C12 | Rate meals | T12, T14 | Not started | None |
| O4 | Disputes with event times | T06, T11, T16 | Not started | None |
| 6.3 | Who bears the cost | T01, T02, T06 | Not started | None |
| G5, G20 | Cook paid when not at fault; unreachable customer | T02, T15 | Not started | None |
