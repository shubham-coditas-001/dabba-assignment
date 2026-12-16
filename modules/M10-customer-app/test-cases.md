# M10 Customer app: test cases

## 1. Flow and integration tests

| ID | Type | Scenario | Expected |
|---|---|---|---|
| M10-T01 | F | New user to paid subscription on staging | Plan active, Home shows the next meal |
| M10-T02 | F | Two flatmates; one skips Friday | Only that person shows skipped; credit in wallet |
| M10-T03 | F | Pay, close the app during payment, reopen | Correct final result |

## 2. Unit tests per API

| ID | Type | API used | Case | Expected |
|---|---|---|---|---|
| M10-T04 | U | skips | Server returns `CUTOFF_PASSED` | Emergency skip offered |
| M10-T05 | U | subscriptions | Double tap on Pay | One request key |
| M10-T06 | U | subscriptions | `CAPACITY_FULL`, `TRIAL_USED` | Clear message and next step |
| M10-T07 | U | orders | Each order status | Right text and action |
| M10-T08 | U | wallet | 10050 paise | ₹100.50 |
| M10-T09 | U | members | Allergy without consent | Cannot save |
| M10-T10 | U | cooks | New cook; suits everyone unknown | "New" label; "ask or check menu", not "yes" |
| M10-T11 | U | any | No network | Saved data, changes disabled |
| M10-T12 | U | issues, rating | Late meal; delivered meal | Report sent; rating saved |
| M10-T13 | U | days/address, calendar | Phone in another time zone | Correct IST date sent |
| M10-T14 | U | cancel | Mid-month | Unused amount shown before confirming |

## 3. Required, developed, changed

| Requirement | Required | Tests | Developed | Changed |
|---|---|---|---|---|
| C1, C6, C7 | Login, food needs, sharing | T01, T02, T09 | Not started | None |
| C2, C3, C11 | Find, subscribe, trial | T01, T03, T05, T06, T10 | Not started | None |
| C4, C5 | Skip, pause, address | T02, T04, T13 | Not started | None |
| C8 | Meal status | T07 | Not started | None |
| C9, C12 | Report and rate | T12 | Not started | None |
| C10 | Wallet | T08 | Not started | None |
| C13 | Referral (after launch) | to be written when the reward is decided | Not started | None |
| G4 | Cancel and refund | T14 | Not started | None |
