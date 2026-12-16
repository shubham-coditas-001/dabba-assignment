# Shared conventions

All modules follow this file. If a module document disagrees with it, this file wins.

## 1. Stack and folders

TypeScript everywhere. pnpm monorepo.

| Path | Content |
|---|---|
| `apps/api/src/modules/<name>/` | NestJS backend, one folder per module M00 to M09 |
| `apps/customer`, `apps/cook`, `apps/rider` | React Native (Expo) apps |
| `apps/dashboard` | Next.js |
| `packages/contracts` | Zod schemas, shared types, error codes, event types |
| `apps/api/migrations` | SQL migrations, file name starts with the module number |

PostgreSQL with Drizzle. Redis with BullMQ for jobs. Vitest for tests, with a real PostgreSQL (Testcontainers) for integration tests.

## 2. Data rules

- **Money:** whole paise, integer, column suffix `_paise`. Percentages are basis points, suffix `_bps` (1500 = 15%). Round commission down; the cook gets the remainder.
- **Time:** timestamps stored in UTC (`timestamptz`). Business dates and times use Asia/Kolkata. `service_date` is the lunch date, `YYYY-MM-DD`.
- **IDs:** UUID. Never expose sequential numbers.
- **History:** ledger entries, order events, delivery events and audit rows are insert-only.
- **Seat:** one meal for one member on one date. A subscription with 3 members uses 3 seats a day.

## 3. API style

- Base path `/v1`. JSON in `camelCase`; database in `snake_case`.
- Auth: `Authorization: Bearer <JWT>`. Roles: `CUSTOMER`, `COOK`, `RIDER`, `OPS`, `FINANCE`, `ADMIN`. "Owner" in a spec means the record must belong to the caller.
- `ADMIN` may do anything `OPS` or `FINANCE` may, except approve their own payout run.
- Creating money, booking or rider events needs an `Idempotency-Key` header or a client `eventId`. A repeat returns the first result.
- Lists use `?cursor=&limit=` and return `{ items, nextCursor }`.
- Errors: `{ "error": { "code", "message", "details" } }`.

| HTTP | Codes |
|---|---|
| 400 | `VALIDATION_FAILED` |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN` |
| 404 | `NOT_FOUND` (also used for a record the caller does not own) |
| 409 | `CAPACITY_FULL`, `CUTOFF_PASSED`, `INVALID_STATE`, `TRIAL_USED`, `OFFER_CLOSED`, `BELOW_BOOKED` |
| 422 | `FOOD_UNSAFE`, `NOT_SERVICEABLE`, `LIMIT_REACHED` |
| 429 | `RATE_LIMITED` |

## 4. Order status machine

Owned by M05. Other modules request a change through `OrdersService.transition()`.

| From | To | Trigger |
|---|---|---|
| (new) | `LOCKED` | Cutoff job, cook available and food safe |
| (new) | `NEEDS_COOK` | Cutoff job, cook unavailable or no safe dish |
| `LOCKED` | `NEEDS_COOK` | Cook cancels after cutoff |
| `NEEDS_COOK` | `LOCKED` | Replacement cook accepted |
| `NEEDS_COOK` | `CANCELLED` | No replacement found |
| `LOCKED`, `NEEDS_COOK` | `SKIPPED` | Emergency skip |
| `LOCKED` | `READY` | Cook marks ready |
| `LOCKED`, `READY` | `PICKED_UP` | Rider scans at pickup (cook may have forgotten "ready") |
| `LOCKED`, `READY` | `FAILED` | Operations: never prepared or never picked up |
| `PICKED_UP` | `DELIVERED` | Handed over or left at reception |
| `PICKED_UP` | `FAILED` | Rider records a failed delivery |

`DELIVERED`, `FAILED`, `SKIPPED` and `CANCELLED` are final. Before cutoff no order row exists; apps show future days as "Scheduled". Reassignment is recorded as an event and `original_cook_id`, not as a status.

## 5. Modules talking to each other

- **Need an answer now:** call the other module's public service.
- **Something happened:** write an event to the outbox in the same transaction. Delivery is at least once, so every handler must ignore a repeated `eventId`.

| Event | From | Payload | Used by |
|---|---|---|---|
| `PaymentCaptured` | M04 | paymentId, purpose, referenceId, amountPaise | M03, M09 |
| `PaymentFailed` | M04 | paymentId, purpose, referenceId | M03, M09 |
| `SubscriptionActivated` | M03 | subscriptionId, customerId, cookId, kind | M09 |
| `SubscriptionEnded` | M03 | subscriptionId, customerId, unusedPaise, reason | M04, M09 |
| `MealSkipped` | M03 | dayChangeId, subscriptionId, memberId, serviceDate, pricePaise | M04 |
| `SkipUndone` | M03 | dayChangeId, pricePaise | M04 |
| `CookApproved` | M02 | cookId | M09 |
| `CookDayCancelled` | M02 | cookId, serviceDate, reason, afterCutoff | M05, M07, M09 |
| `MenuConflictFound` | M02 | cookId, serviceDate, memberIds | M09 |
| `DayLocked` | M05 | serviceDate, counts per cook | M06, M07, M09 |
| `OrderNeedsCook` | M05 | orderId, serviceDate, reason | M07, M09 |
| `OrderReassigned` | M05 | orderId, oldCookId, newCookId | M06, M09 |
| `OrderReady` | M05 | orderIds, cookId, readyAt | M06 |
| `OrderPickedUp` | M05 | orderId, at | M09 |
| `OrderDelivered` | M05 | orderId, price and cook terms, deliveredAt | M04, M08, M09 |
| `OrderSkipped` | M05 | orderId, hadCook, price and cook terms | M04, M07 |
| `OrderFailed` | M05 | orderId, reason, price and cook terms | M04, M08, M09 |
| `OrderCancelled` | M05 | orderId, pricePaise | M04, M08, M09 |
| `IssueCompensated` | M08 | issueId, orderId, refundPaise, compensationPaise | M04, M09 |
| `FaultDecided` | M08 | issueId, orderId, party | M02, M04 |
| `MealRated` | M08 | orderId, cookId, stars | M02 |
| `PayoutPaid` | M04 | payoutId, cookId, amountPaise | M09 |
| `BoxOverdue` | M06 | boxId, customerId, days | M09 |

"Price and cook terms" means `customerId`, `subscriptionId`, `kind`, `cookId`, `pricePaise` (what the customer agreed), `cookPricePaise` (the serving cook's price) and `commissionBps`, copied onto the order when it is locked or reassigned.

## 6. Ledger postings

Owned by M04. P = `pricePaise`, R = `cookPricePaise`, commission = floor(R × bps / 10000), cook share = R − commission.

| Code | When | Debit | Credit |
|---|---|---|---|
| L1 | Payment captured | `GATEWAY_CLEARING`; `CUSTOMER_WALLET` for any wallet part | `CUSTOMER_ADVANCE` |
| L2 | Skip, pause, cancelled order | `CUSTOMER_ADVANCE` P | `CUSTOMER_WALLET` P |
| L3 | Delivered, or customer unreachable | `CUSTOMER_ADVANCE` P; `PRICE_DIFF_EXPENSE` R−P if R > P | `COOK_PAYABLE` cook share; `COMMISSION_REVENUE` commission; `CUSTOMER_WALLET` P−R if R < P |
| L4 | Emergency skip | L2, plus `EMERGENCY_SKIP_EXPENSE` cook share if a cook was assigned | `COOK_PAYABLE` cook share |
| L5 | Failed, not the customer's fault | `CUSTOMER_ADVANCE` P | `CUSTOMER_WALLET` P |
| L6 | Compensation | `COMPENSATION_EXPENSE` | `CUSTOMER_WALLET` |
| L7 | Fault: cook | `COOK_PAYABLE` compensation | `COMPENSATION_EXPENSE` |
| L8 | Fault: delivery | `DELIVERY_RECOVERABLE` compensation, plus cook share if the meal failed | `COMPENSATION_EXPENSE`; `COOK_PAYABLE` |
| L9 | Fault: Dabba | `COMPENSATION_EXPENSE` cook share if the meal failed | `COOK_PAYABLE` |
| L10 | Trial meal delivered | `TRIAL_EXPENSE` cook share | `COOK_PAYABLE` cook share |
| L11 | Payout to cook | `COOK_PAYABLE` | `BANK` |
| L12 | Gateway settlement | `BANK` net; `GATEWAY_FEES` | `GATEWAY_CLEARING` gross |
| L13 | Refund to bank | `CUSTOMER_WALLET` | `GATEWAY_CLEARING` |
| L14 | Full refund of a delivered wrong meal | Reverse L3 and credit P to `CUSTOMER_WALLET`. If the fault is not the cook's, also post the cook share as in L8 or L9 | |

Trial orders have P = 0 for L2 and L5. Subscriptions ended early move the unused advance using L2.

## 7. Configuration

Stored by M00, editable by `ADMIN`, each change audited. **All values are our proposals until the client confirms.**

| Key | Default | Key | Default |
|---|---|---|---|
| `cutoff_time` | 20:00 day before | `seat_hold_minutes` | 15 |
| `count_publish_time` | 20:15 | `trial_meals` | 2 |
| `ready_by_time` | 11:00 | `discovery_radius_km` | 5 |
| `delivery_deadline` | 13:00 | `new_cook_rating_count` | 20 |
| `working_weekdays` | Mon to Fri | `new_cook_slots_in_top_10` | 2 |
| `commission_bps` | 1500 | `box_reminder_days` | 2 |
| `emergency_skips_per_month` | 2 | `issue_window_hours` | 24 |
| `emergency_skip_deadline` | 08:00 same day | `comp_late_bps` | 2500 |
| `offer_timeout_minutes` | 15 | `comp_wrong_bps` | 2500 |
| `reassign_deadline` | 08:30 same day | `comp_missing_bps` | 5000 |
| `backup_reserve_bps` | 1000 | `late_grace_minutes` | 10 |

Compensation is a share of the meal price, paid on top of any refund.

## 8. Testing

- **Unit:** each API's success, validation, permission and state errors. Other modules are faked.
- **Integration:** real PostgreSQL; used for locks, idempotency and ledger balance.
- **Flow:** several modules together, following a real day.
- Use a fake clock. Never depend on the real time.
- Test IDs are `MXX-TNN`. Type is U, I or F.
