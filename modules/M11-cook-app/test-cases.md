# M11 Cook app: test cases

## 1. Flow and integration tests

| ID | Type | Scenario | Expected |
|---|---|---|---|
| M11-T01 | F | Publish week, receive count, mark ready | Order status is Ready; count matches |
| M11-T02 | F | Can't cook at 21:00 | Meals go to replacement; cook sees confirmation |
| M11-T03 | F | Backup cook accepts 4 of 6 offered meals | Count increases by 4 |

## 2. Unit tests per API

| ID | Type | API used | Case | Expected |
|---|---|---|---|---|
| M11-T04 | U | count | No network | Saved count with time |
| M11-T05 | U | count | Jain and allergy meals | Highlighted with label code |
| M11-T06 | U | menu | Allergen question unanswered | Cannot save |
| M11-T07 | U | menu | Copy last week | Tags must be confirmed again |
| M11-T08 | U | menu | Conflict returned | Warning with number of people |
| M11-T09 | U | capacity | `BELOW_BOOKED` | Shows how many are sold |
| M11-T10 | U | offers | Time runs out on screen | Accept disabled |
| M11-T11 | U | earnings | Week with deduction | Reason and meal shown |
| M11-T12 | U | all screens | Each language | No missing or cut text |
| M11-T13 | U | price, backup, bank-account | Change each | Message shown and saved |
| M11-T14 | U | apply | Missing location | Cannot send |
| M11-T15 | U | ready | No network | Waiting, then sent once |

## 3. Required, developed, changed

| Requirement | Required | Tests | Developed | Changed |
|---|---|---|---|---|
| K1 | Register | T14 | Not started | None |
| K2 | Menu with tags | T01, T06, T07, T08 | Not started | None |
| K3, K6, K9 | Capacity, price, backup | T03, T09, T10, T13 | Not started | None |
| K4 | Count | T01, T04, T05 | Not started | None |
| K5 | Can't cook | T02 | Not started | None |
| K7 | Food ready | T01, T15 | Not started | None |
| K8 | Earnings | T11 | Not started | None |
| Section 10 | Languages, large buttons | T12 | Not started | None |
