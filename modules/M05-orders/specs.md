# M05 Orders: specs

## 1. API

| Endpoint | Role | Request | Response | Errors |
|---|---|---|---|---|
| GET `/v1/orders?date=` | CUSTOMER | date | own meals: member, dish, cook, status, times | |
| GET `/v1/orders/:id` | owner, OPS | none | order with timeline | `NOT_FOUND` |
| POST `/v1/orders/:id/emergency-skip` | owner | `{reason?}` | order, skips left | `LIMIT_REACHED`, `CUTOFF_PASSED`, `INVALID_STATE` |
| GET `/v1/cook/days/:date/count` | COOK | none | `{status, total, byDish[], jainCount, allergyNotes[], labels[]}` | `INVALID_STATE` before publish time |
| POST `/v1/cook/days/:date/ready` | COOK | `{orderIds?}` | `{readyAt, count}` | `INVALID_STATE` |
| GET `/v1/ops/board?date=` | OPS | filters | counts by status, by cook, by rider; problem orders | |
| POST `/v1/ops/orders/:id/reassign-cook` | OPS | `{cookId, reason}` | order | `CAPACITY_FULL`, `FOOD_UNSAFE`, `INVALID_STATE` |
| POST `/v1/ops/orders/:id/fail`, `/cancel` | OPS | `{reason}` | order | `INVALID_STATE` |
| POST `/v1/ops/days/:date/run-cutoff` | OPS | none | counts | `INVALID_STATE` before cutoff |

## 2. Service interface and events
`transition(tx, orderId, toStatus, {actor, occurredAt, data})`, `assignCook(tx, orderId, cookId)`, `getOrders(ids)`, `ordersFor(date, cookId?)`.
Handles `CookDayCancelled` when `afterCutoff` is true. Emits all `Order...` events and `DayLocked`.

## 3. Rules
- R1 Lock `service_days` first, then read plans, then insert with "on conflict do nothing", in batches per cook.
- R2 Skip non-working days completely.
- R3 Dish: the first safe item for the member. No menu: unrestricted members get "cook's choice"; restricted members get `NEEDS_COOK`.
- R4 `assignCook` rechecks `isSafe`, reserves a date seat with the new cook, copies the new cook's price, and keeps the customer's price.
- R5 Emergency skip is allowed after cutoff until `emergency_skip_deadline`, at most `emergency_skips_per_month` per subscription and calendar month. Two members skipping on one day count as one use.
- R6 The cook is paid for an emergency skip only if a cook was assigned.
- R7 Cook cannot mark ready before 06:00 on the day. `ready_at` is server time.
- R8 Only `CUSTOMER_UNREACHABLE` charges the customer for a failed meal. Other reasons: `NOT_PREPARED`, `NOT_PICKED_UP`, `LOST_OR_DAMAGED`, `RIDER_PROBLEM`.
- R9 The cook sees first names and food needs only, never phone or address.

## 4. Jobs and config
`cutoff_time`: lock and create. 20:05: count check. 23:00: alert if any order is not final.

## 5. Build tasks
1. Tables and `transition()` with the full status table tested.
2. Cutoff job with repeat and crash tests.
3. Kitchen count and mark ready.
4. Emergency skip.
5. Cook cancellation and `assignCook`.
6. Customer order view and operations board.

## 6. Done when
Tests pass, 2,000 members lock in under 5 minutes, and running the job twice changes nothing.
