# M13 Operations dashboard: test cases

## 1. Flow and integration tests

| ID | Type | Scenario | Expected |
|---|---|---|---|
| M13-T01 | F | Cook cancels; nobody accepts; operator assigns by hand | Order has a cook; alert closes |
| M13-T02 | F | Food not ready | Alert on screen within 5 seconds |
| M13-T03 | F | One person prepares a payout, another approves | Paid; first person could not approve |
| M13-T04 | F | Month-end on seeded data | Totals equal the API; differences listed |

## 2. Unit tests per API

| ID | Type | API used | Case | Expected |
|---|---|---|---|---|
| M13-T05 | U | role menus | OPS, FINANCE, ADMIN | Only allowed screens |
| M13-T06 | U | board | Mixed statuses | Problems listed first |
| M13-T07 | U | candidates | Unsafe cook | Shown with the reason, cannot be chosen |
| M13-T08 | U | alerts stream | Connection lost | Banner and 30-second refresh |
| M13-T09 | U | issue decide | No reason | Cannot submit |
| M13-T10 | U | routes | Old version | Asks to reload |
| M13-T11 | U | month-end | CSV export | Rupees, two decimals, totals match |
| M13-T12 | U | printing | Kitchen and route lists | All orders present; no payment data |
| M13-T13 | U | boxes | Older than 2 days | Filter works, mark lost needs a reason |
| M13-T14 | U | approve cook | Application | Status changes |
| M13-T15 | U | config | Invalid value | Error shown, old value kept |

## 3. Required, developed, changed

| Requirement | Required | Tests | Developed | Changed |
|---|---|---|---|---|
| O1 | Live board | T06, T08 | Not started | None |
| O2 | Alerts | T02 | Not started | None |
| O3 | Change cook or rider | T01, T07, T10 | Not started | None |
| O4 | Disputes | T09 | Not started | None |
| O5 | Boxes | T13 | Not started | None |
| O6 | Payouts with approval | T03 | Not started | None |
| O7, O8 | Month-end and matching | T04, T11 | Not started | None |
| K1 | Approve cooks | T14 | Not started | None |
| G26 | Printed fallback | T12 | Not started | None |
