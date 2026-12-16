# M05 Orders: design

## 1. Purpose
Turn plans into real meals each evening and track each meal to its end.

**In scope:** cutoff job, order status, kitchen count, mark ready, emergency skip, live board data.
**Out of scope:** finding replacement cooks (M07), rider actions (M06).

## 2. Requirements covered
C8, K4, K7, O1, O3 (changing cook), section 6.1, rule 3, G2, G9, G18, G20.

## 3. Dependencies
Depends on: M01, M02, M03. Used by: M04 (events), M06, M07, M08, M11, M13.

## 4. Data owned

| Table | Columns |
|---|---|
| `service_days` | service_date PK, status (OPEN, LOCKED), locked_at, counts jsonb |
| `orders` | id, service_date, subscription_id, member_id, customer_id, kind, cook_id, original_cook_id, menu_item_id, address_snapshot jsonb, food_snapshot jsonb, price_paise, cook_price_paise, commission_bps, label_code, status, ready_at, picked_up_at, delivered_at |
| `order_events` | id, order_id, type, from_status, to_status, actor_id, occurred_at, recorded_at, data jsonb |
| `emergency_skips` | id, subscription_id, month, order_id unique |

Unique: (service_date, subscription_id, member_id).

## 5. Key decisions
- **The unique key makes the cutoff job safe to repeat.** A second run inserts nothing.
- **Address, food needs, price and commission are copied to the order.** Later edits cannot change a locked meal or past accounts.
- **One `transition()` function** checks the allowed moves in conventions section 4, writes the event and the outbox row together.
- **`label_code`** (for example A12) is short, unique per cook and day. The cook puts it on the box so the right meal reaches the right person (G27).

## 6. Flow
20:00 lock the day → `mealsFor(tomorrow)` → for each member: cook off or no safe dish? `NEEDS_COOK`, otherwise `LOCKED` → emit `DayLocked` → 20:15 count visible to the cook.

## 7. Failure handling

| Failure | Behaviour |
|---|---|
| Job stops halfway | Run again; finished orders are kept |
| Skip arrives during the job | Day is locked first, so the skip is refused |
| No menu published | See G9 |
| Number of orders + skips differs from active seats | Alert operations |

## 8. Open questions
2 (emergency skip rule), N1 (unreachable customer).
