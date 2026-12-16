# M02 Cooks and menus: design

## 1. Purpose
What each cook offers, how much they can cook, whether a dish is safe for a person, and how customers find cooks.

**In scope:** cook onboarding, menus, prices, capacity, cook day off, food safety check, discovery and ranking.
**Out of scope:** finding replacements (M07), earnings (M04).

## 2. Requirements covered
C2, K1, K2, K3, K5 (marking the day), K6, K9 (opt-in), section 6.6, G1, G2, G3, G9, G13. Protects rules 1 and 4.

## 3. Dependencies
Depends on: M00, M01. Used by: M03, M05, M07.

## 4. Data owned

| Table | Columns |
|---|---|
| `cooks` | id, user_id, kitchen_name, lat, lng, status (APPLIED, APPROVED, SUSPENDED, LEFT), fssai_no, standing_max, standing_committed, price_paise, is_backup, rating_avg, rating_count, reliability |
| `cook_prices` | cook_id, price_paise, effective_at, changed_by |
| `cook_days` | (cook_id, service_date) PK, max_meals, booked, is_off, off_reason |
| `menu_items` | id, cook_id, service_date, dish, allergens text[], is_jain, tags_confirmed |

Checks: `standing_committed <= standing_max`; `booked <= max_meals`.

## 5. Key decisions
- **Two capacity limits.** `standing_committed` counts seats promised to subscribers; `cook_days.booked` counts seats on one date. A subscription needs both. A replacement or trial needs only the date. This prevents selling an existing customer's renewal seat (G1).
- **The database enforces the limit.** A single conditional update plus a check constraint makes overbooking impossible even with a code bug.
- **Food safety is one function,** `isSafe(member, menuItem)`, used everywhere. Unconfirmed tags are unsafe.
- **Several dishes per day allowed.** A cook can serve a Jain variant next to the regular dish.

## 6. Flow
Menu published → check every member subscribed for that date → if no dish is safe, return a warning to the cook and emit `MenuConflictFound` → cook adds a variant, or M05 sends the meal to replacement at cutoff.

## 7. Failure handling

| Failure | Behaviour |
|---|---|
| Two bookings for the last seat | One succeeds, the other gets `CAPACITY_FULL` |
| No menu by cutoff | Reminder the day before at 12:00; then G9 |
| Cook lowers capacity below sold seats | `BELOW_BOOKED`, with the sold number |

## 8. Open questions
Question 1 (number of cooks). Who verifies FSSAI numbers (question 11).
