# M04 Payments and ledger: test cases

## 1. Flow and integration tests

| ID | Type | Scenario | Expected |
|---|---|---|---|
| M04-T01 | F | Requirements example: 22 meals at ₹120, 2 skips, 20 delivered | Wallet ₹240, commission ₹360, cook ₹2,040, advance ₹0 |
| M04-T02 | I | Same webhook three times | One payment, one L1 batch |
| M04-T03 | I | Webhook with bad signature | 401, nothing saved |
| M04-T04 | I | Two requests spend the same wallet balance | One succeeds; never negative |
| M04-T05 | F | Random month of 100 subscribers | Debits equal credits; report matches gateway |
| M04-T06 | F | One gateway payment missing from the ledger | Listed as a difference |

## 2. Unit tests per API

| ID | Type | API | Case | Expected |
|---|---|---|---|---|
| M04-T07 | U | `post` | Unequal batch; repeated `source_key`; update an entry | Refused; ignored; refused |
| M04-T08 | U | Postings | Each of L1 to L14 with fixed amounts | Exact accounts and amounts |
| M04-T09 | U | L3 | Replacement costs ₹20 more; ₹20 less | Dabba pays; customer credited |
| M04-T10 | U | L3 | Price ₹99.99 at 15% | Commission rounded down; no lost paise |
| M04-T11 | U | POST payout-runs | Cook with negative balance; run twice | Carried forward; `INVALID_STATE` |
| M04-T12 | U | Approve payout, adjustment | By preparer; by another person | `FORBIDDEN`; approved |
| M04-T13 | U | POST withdraw | More than balance; valid | `LIMIT_REACHED`; L13 posted |
| M04-T14 | U | GET wallet, entries, payments | Another customer | Not visible or 404 |
| M04-T15 | U | GET earnings | Week with one deduction | Gross − commission − deduction = net |
| M04-T16 | U | PUT bank-account | Bad IFSC; valid | 400; stored encrypted, shown masked |
| M04-T17 | U | POST payouts/retry | Failed; already paid | Retried; `INVALID_STATE` |
| M04-T18 | U | GET month-end, reconciliation | OPS role; FINANCE | 403; report |
| M04-T19 | U | Trial verification | ₹1 captured | Refunded, advance unchanged |

## 3. Required, developed, changed

| Requirement | Required | Tests | Developed | Changed |
|---|---|---|---|---|
| C3 | Pay in advance | T01, T02 | Not started | None |
| C10 | Wallet with every charge and refund | T04, T13, T14 | Not started | None |
| K8 | Weekly earnings | T15 | Not started | None |
| O6 | Weekly payouts with approval | T11, T12, T17 | Not started | None |
| O7 | Month-end report | T05, T18 | Not started | None |
| O8 | Match gateway and ledger | T05, T06 | Not started | None |
| Section 7 | Double entry, whole paise | T07 to T10 | Not started | None |
| G5, G7, G8, G17 | Cook pay, negative balance, approval, cheaper cook | T08, T09, T11, T12 | Not started | None |
