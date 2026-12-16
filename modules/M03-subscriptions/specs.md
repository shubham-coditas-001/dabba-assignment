# M03 Subscriptions: specs

## 1. API

| Endpoint | Role | Request | Response | Errors |
|---|---|---|---|---|
| POST `/v1/subscriptions/quote` | CUSTOMER | `{cookId, memberIds[], addressId, startDate}` | `{meals, pricePaise, totalPaise, walletPaise, endDate, warnings[]}` | `NOT_SERVICEABLE`, `CAPACITY_FULL` |
| POST `/v1/subscriptions` | CUSTOMER | quote fields + `useWallet`, `kind` | `{subscription, payment}` | same + `TRIAL_USED`, `CUTOFF_PASSED` |
| GET `/v1/subscriptions`, `/:id` | owner, OPS | none | subscription | `NOT_FOUND` |
| GET `/v1/subscriptions/:id/days?from=&to=` | owner | range | per date and member: scheduled, skipped, holiday, address, dish | |
| POST `/v1/subscriptions/:id/skips` | owner | `{from, to, memberIds?, type: SKIP or PAUSE}` | `{changes[], creditPaise}` | `CUTOFF_PASSED`, `VALIDATION_FAILED` |
| DELETE `/v1/day-changes/:id` | owner | none | 204 | `CUTOFF_PASSED`, `CAPACITY_FULL` |
| PUT `/v1/subscriptions/:id/days/:date/address` | owner | `{addressId}` | change | `CUTOFF_PASSED`, `NOT_SERVICEABLE` |
| POST `/v1/subscriptions/:id/renew` | owner | `{useWallet}` | `{subscription, payment}` | `INVALID_STATE`, `CAPACITY_FULL` |
| POST `/v1/subscriptions/:id/cancel` | owner, OPS | `{reason?}` | `{lastDate, unusedPaise}` | `INVALID_STATE` |
| POST `/v1/subscriptions/:id/change-cook` | OPS | `{cookId, fromDate}` | subscription | `CAPACITY_FULL`, `NOT_SERVICEABLE` |
| GET `/v1/trial-claims?status=REVIEW` | OPS | none | list | |

Emergency skips after cutoff act on an order and belong to M05.

## 2. Service interface and events
`mealsFor(serviceDate)` returns each active member's subscription, cook, address, price and kind after day changes; M05 uses it at cutoff. `creditHoliday(date)`. `memberIdsFor(cookId, date)`, registered with M02 at startup so that M02 does not depend on M03.
Emits `SubscriptionActivated`, `SubscriptionEnded`, `MealSkipped`, `SkipUndone`. Handles `PaymentCaptured`, `PaymentFailed`.

## 3. Rules
- R1 Period is one calendar month from the start date. Meals = working days × members. Total = meals × price.
- R2 The first possible start date is the next working day whose cutoff has not passed.
- R3 Creating: one transaction checks the address radius, reserves seats, saves `PENDING_PAYMENT` with the hold time, and creates the payment. If the wallet covers everything, activate at once.
- R4 A skip on an unlocked day releases the date seat (not the standing seat) and emits `MealSkipped`. Ignores non-working days. At least one day must be valid.
- R5 If a range includes a locked day, refuse the whole request and name the day.
- R6 Trial: `trial_meals` days, one member, date seats only, price 0. Needs a ₹1 verification payment, refunded at once. Same phone or payment method → `TRIAL_USED`. Same address → allowed, marked REVIEW.
- R7 Renewal opens 7 days before the end, starts the day after, and uses the cook's current price. Standing seats stay with the customer until the last day.
- R8 Cancel takes effect from the first unlocked day. Unused = remaining unskipped meals × locked price.
- R9 Warn, do not block, if a member may be unsafe with this cook's published menus. The meal itself is still protected at cutoff.
- R10 Changing cook keeps the customer's locked price until renewal.

## 4. Jobs and config
Every minute: expire holds. Daily: end finished subscriptions; send renewal reminders 7 and 2 days before.

## 5. Build tasks
1. Quote and period calculation.
2. Create, hold, activate, expire, late payment.
3. Skip, pause, undo, with the cutoff check.
4. One-day address change.
5. Trial checks.
6. Renewal, cancellation, change of cook, holiday credit.
7. `mealsFor`.
8. Later: referral, once the reward is decided.

## 6. Done when
Tests pass, and for any subscription: paid = delivered + credited + still in advance.
