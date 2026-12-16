# M01 Accounts: test cases

## 1. Flow and integration tests

| ID | Type | Scenario | Expected |
|---|---|---|---|
| M01-T01 | F | New customer logs in, adds two members (one Jain, one peanut allergy) and an address | All saved, user has role CUSTOMER |
| M01-T02 | I | Refresh token used twice | Second use fails and session is revoked |

## 2. Unit tests per API

| ID | Type | API | Case | Expected |
|---|---|---|---|---|
| M01-T03 | U | POST otp | Fourth request in 10 minutes | `RATE_LIMITED` |
| M01-T04 | U | POST verify | Right code; wrong; expired; used; sixth attempt | Tokens; 401; 401; 401; 429 |
| M01-T05 | U | POST members | Allergy without consent; unknown allergen | 400; 400 |
| M01-T06 | U | PATCH members, addresses | Another customer's record | 404 |
| M01-T07 | U | DELETE members, addresses | In use by active subscription | `INVALID_STATE` |
| M01-T08 | U | POST, PATCH staff | Non-admin; admin | 403; created |
| M01-T09 | U | DELETE me | Active subscription; clean account | `INVALID_STATE`; personal data removed |
| M01-T10 | U | GET, PATCH me | Change language; try to change roles | Saved; roles ignored |
| M01-T11 | U | POST addresses | Missing location | 400 |
| M01-T12 | U | POST logout | Use refresh token afterwards | 401 |

## 3. Required, developed, changed

| Requirement | Required | Tests | Developed | Changed |
|---|---|---|---|---|
| C1 | Sign up with phone and OTP | T01, T03, T04 | Not started | None |
| C6 | Allergies and Jain per person | T01, T05 | Not started | None |
| C7 | Several people under one customer | T01, T07 | Not started | None |
| G24 | Consent and deletion | T05, T09 | Not started | None |
