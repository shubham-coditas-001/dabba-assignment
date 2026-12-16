# M03 Subscriptions: test cases

## 1. Flow and integration tests

| ID | Type | Scenario | Expected |
|---|---|---|---|
| M03-T01 | F | Quote, subscribe, pay | Active, seats booked, advance in ledger |
| M03-T02 | F | Two customers buy the last seat | One gets the seat; the other is refused before paying |
| M03-T03 | F | Skip before cutoff, then cutoff runs | No order; wallet credited once |
| M03-T04 | F | Skip requested at 20:00:00 for tomorrow | `CUTOFF_PASSED`; at 19:59:59 it works |
| M03-T05 | F | Hold expires, payment arrives later | Seat booked again, or full refund if full |
| M03-T06 | F | Cook raises price mid-month, customer renews | Old price until the end, new price on renewal |

## 2. Unit tests per API

| ID | Type | API | Case | Expected |
|---|---|---|---|---|
| M03-T07 | U | POST quote | Month with 1 holiday, 2 members | Meals = working days × 2 |
| M03-T08 | U | POST quote | Address too far | `NOT_SERVICEABLE` |
| M03-T09 | U | POST subscriptions | Wallet covers all; repeated idempotency key | Active at once; same subscription |
| M03-T10 | U | POST subscriptions, TRIAL | Same phone; same payment method; same address | Refused; refused; allowed with REVIEW |
| M03-T11 | U | POST skips | One member of three | Seats reduced by 1, credit for 1 meal |
| M03-T12 | U | POST skips | Pause over a weekend; repeated | Working days only; credited once |
| M03-T13 | U | DELETE day-changes | Seat free; seat taken; after cutoff | Undone; `CAPACITY_FULL`; `CUTOFF_PASSED` |
| M03-T14 | U | PUT days/address | In range; out of range; after cutoff | Saved; `NOT_SERVICEABLE`; `CUTOFF_PASSED` |
| M03-T15 | U | POST renew | 8 days before end; 7 days before | `INVALID_STATE`; payment created |
| M03-T16 | U | POST cancel | Mid-month with 2 skips used | Correct unused amount, seats released |
| M03-T17 | U | POST change-cook | OPS; customer | Price kept; 403 |
| M03-T18 | U | `creditHoliday` | Run twice | Credited once |
| M03-T19 | U | GET days | Another customer's subscription | 404 |
| M03-T20 | U | GET trial-claims | OPS; customer | List; 403 |

## 3. Required, developed, changed

| Requirement | Required | Tests | Developed | Changed |
|---|---|---|---|---|
| C3 | Monthly, paid in advance | T01, T02, T07, T09 | Not started | None |
| C4 | Skip or pause before cutoff | T03, T04, T12 | Not started | None |
| C5 | Address for one day | T14 | Not started | None |
| C7 | Shared subscription | T07, T11 | Not started | None |
| C11 | One free trial | T10, T20 | Not started | None |
| C13 | Referral (after launch) | to be written when the reward is decided | Not started | None |
| 6.4 | Price locked until renewal | T06 | Not started | None |
| G4, G6, G13 to G16 | Cancel, late payment, change cook, member skip, renewal, holiday | T05, T11, T15 to T18 | Not started | None |
