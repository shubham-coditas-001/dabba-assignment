# M02 Cooks and menus: specs

## 1. API

| Endpoint | Role | Request | Response | Errors |
|---|---|---|---|---|
| POST `/v1/cooks/apply` | COOK | `{kitchenName, lat, lng, standingMax, pricePaise, fssaiNo?, photoFileIds[]}` | cook | `VALIDATION_FAILED`, `INVALID_STATE` |
| POST `/v1/cooks/:id/approve`, `/suspend`, `/leave` | OPS | `{reason?}` | cook | `INVALID_STATE` if leaving with active subscribers |
| GET `/v1/cooks?addressId=&memberIds=` | CUSTOMER | filters | list: name, distance, price, rating or `isNew`, seats left, `canServeAll` | `NOT_FOUND` |
| GET `/v1/cooks/:id` | CUSTOMER | none | details, this week's menu | `NOT_FOUND` |
| PUT `/v1/cook/menu/:date` | COOK | `{items:[{dish, allergens[], isJain, tagsConfirmed}]}` | `{items, conflicts:{count}}` | `CUTOFF_PASSED` |
| GET `/v1/cook/menu?from=&to=` | COOK | range | items by date | |
| PUT `/v1/cook/capacity` | COOK | `{standingMax}` | capacity | `BELOW_BOOKED` |
| PUT `/v1/cook/capacity/:date` | COOK | `{maxMeals}` | day | `BELOW_BOOKED`, `CUTOFF_PASSED` |
| PUT `/v1/cook/price` | COOK | `{pricePaise}` | price | `VALIDATION_FAILED` |
| POST `/v1/cook/days/:date/off` | COOK, OPS | `{reason}` | day | `INVALID_STATE` after food is ready |
| PUT `/v1/cook/backup` | COOK | `{enabled}` | cook | |

## 2. Service interface and events
- `reserveSubscription(tx, cookId, dates[], seats)`, `releaseSubscription(...)`: both limits
- `reserveDay(tx, cookId, date, seats)`, `releaseDay(...)`: date limit only
- `isSafe(member, item)`, `safeItem(cookId, date, member)`
- `findCandidates({date, points, seats})` for M07
- `currentPrice(cookId)`
- `registerSubscriberLookup(fn)`: M03 supplies the members subscribed to a cook on a date. Until M03 exists, use a fake
- Emits `CookApproved`, `CookDayCancelled`, `MenuConflictFound`. Handles `MealRated`, `FaultDecided`.

## 3. Rules
- R1 Reserve with `UPDATE ... SET booked = booked + n WHERE booked + n <= max_meals AND NOT is_off`. Process dates in ascending order to avoid deadlocks. Any failed date rolls back everything.
- R2 Safe means: `tagsConfirmed`, no shared allergen, and `isJain` if the member is Jain. A member with no restriction is always safe.
- R3 A price change applies to new subscriptions and renewals only. M03 stores the locked price.
- R4 Ranking score = 0.5 rating + 0.3 distance + 0.2 reliability, each scaled 0 to 1. Cooks with fewer than `new_cook_rating_count` ratings are labelled New and get `new_cook_slots_in_top_10` places in the top 10.
- R5 Reliability = days cooked without own cancellation or fault, divided by planned days, over 60 days.
- R6 `canServeAll` uses published menus for the next 7 days. If menus are missing it is "unknown", never "yes".
- R7 Marking a day off after cutoff sets `afterCutoff: true` in the event. Before cutoff, M05 uses `is_off` at cutoff.

## 4. Jobs and config
Daily: create `cook_days` 60 days ahead from `standing_max`; remind cooks with no menu for tomorrow (12:00).

## 5. Build tasks
1. Cook application and approval.
2. Capacity tables and reserve functions, with the race test first.
3. Menus, tags and `isSafe`.
4. Price history.
5. Day off and backup opt-in.
6. Discovery and ranking.
7. Conflict check when a menu or member changes.

## 6. Done when
Tests pass, including 50 parallel bookings that never exceed capacity.
