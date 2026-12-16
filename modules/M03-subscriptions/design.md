# M03 Subscriptions: design

## 1. Purpose
The customer's plan: which cook, who eats, when, at what price, and every change to a day.

**In scope:** subscribing, skip, pause, one-day address, renewal, cancellation, free trial, moving to another cook, referral (after launch).
**Out of scope:** money movement (M04), actual meals (M05).

## 2. Requirements covered
C3, C4, C5, C7, C11, C13, sections 6.1, 6.4 and 6.5, G4, G6, G13, G14, G15, G16.

## 3. Dependencies
Depends on: M01, M02, M04. Used by: M05, M10.

## 4. Data owned

| Table | Columns |
|---|---|
| `subscriptions` | id, customer_id, cook_id, address_id, kind (PAID, TRIAL), status, price_paise, start_date, end_date, hold_expires_at, renews_id, payment_id |
| `subscription_members` | (subscription_id, member_id) PK |
| `day_changes` | id, subscription_id, member_id null = all, service_date, type (SKIP, PAUSE, HOLIDAY, ADDRESS), address_id, undone_at, created_by, created_at |
| `trial_claims` | id, customer_id, phone_hash, payment_hash, address_fingerprint, status (USED, REVIEW) |

`price_paise` is per meal and does not change during the period.

## 5. Key decisions
- **A subscription is the plan; an order is a real meal.** Day changes edit the plan, so before cutoff there is nothing to undo in M05.
- **Seats are held before payment** for 15 minutes, so nobody pays for a seat that is gone.
- **Credit goes to the wallet, not the end date.** This keeps the cook's seat dates fixed and the books simple.
- **Pause is stored as one change per date and member,** so skip and pause share the same code.

## 6. Flow

| Status | Next | When |
|---|---|---|
| `PENDING_PAYMENT` | `ACTIVE` | `PaymentCaptured` |
| `PENDING_PAYMENT` | `EXPIRED` | Hold time passed; seats released |
| `ACTIVE` | `ENDED` | End date passed |
| `ACTIVE` | `CANCELLED` | Customer or operations cancel |

## 7. Failure handling

| Failure | Behaviour |
|---|---|
| Payment arrives after expiry | Book again; if full, full refund and message |
| Undo a skip after the seat was given away | `CAPACITY_FULL` |
| Two skips for the same day | Second returns the first; credited once |

## 8. Open questions
2, 5, 7, 12, 13, N2.
