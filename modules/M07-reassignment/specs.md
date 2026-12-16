# M07 Reassignment: specs

## 1. API

| Endpoint | Role | Request | Response | Errors |
|---|---|---|---|---|
| GET `/v1/cook/offers` | COOK | none | open offers: date, meals, food notes, pay, time left | |
| POST `/v1/cook/offers/:id/accept` | COOK | `{meals}` | `{acceptedMeals}` may be lower than asked | `OFFER_CLOSED`, `CAPACITY_FULL`, `NOT_FOUND` |
| POST `/v1/cook/offers/:id/decline` | COOK | none | 204 | `OFFER_CLOSED` |
| GET `/v1/ops/reassignments?date=` | OPS | date | jobs with remaining meals, offers, deadline | |
| GET `/v1/ops/orders/:id/candidates` | OPS | none | ranked cooks, with reasons for those excluded | |
| POST `/v1/ops/reassignments/:id/retry` | OPS | `{radiusKm?}` | job | `INVALID_STATE` |
| POST `/v1/ops/reassignments/:id/give-up` | OPS | `{reason}` | job; remaining orders cancelled | `INVALID_STATE` |

## 2. Service interface and events
Handles `OrderNeedsCook`, `CookDayCancelled`, `OrderSkipped`, `DayLocked`. Calls `findCandidates`, `isSafe`, `assignCook`, `transition`, and M09 `send` for offers. Has no events of its own; M05 emits the results.

## 3. Rules
- R1 Candidate: approved, backup turned on, not off, spare date seats, published and confirmed menu, inside the radius of the drop address, not the cancelling cook, not already declined.
- R2 Rank = 0.4 distance + 0.4 rating and reliability + 0.2 price difference.
- R3 Offer size = the smaller of spare seats and meals this cook can safely serve.
- R4 Accept locks the job row, assigns meals one by one, and closes other offers when none remain.
- R5 Offers expire after `offer_timeout_minutes`. No offers from 22:30 to 05:30; the clock pauses.
- R6 Escalate to operations when there are no candidates, after 2 rounds, or 45 minutes before the deadline.
- R7 At `reassign_deadline`, operations get a final alert. Orders are cancelled only by an operations action, or automatically 15 minutes later.
- R8 The customer is told of a new cook when the order is reassigned, and never pays more.
- R9 If a cook marks a future day off before cutoff, tell operations at once how many meals are affected.

## 4. Jobs and config
Every minute: expire offers, next round, escalate. At `DayLocked`: alert if total spare seats are below `backup_reserve_bps` of booked meals.

## 5. Build tasks
1. Job creation and grouping.
2. Candidate filter and ranking as pure functions.
3. Offers, accept with locking, decline, expiry.
4. Rounds, escalation, give up.
5. Reserve alert and operations endpoints.

## 6. Done when
Tests pass, and no test can produce an unsafe or over-capacity assignment.
