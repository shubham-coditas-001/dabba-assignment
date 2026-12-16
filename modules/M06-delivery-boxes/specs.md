# M06 Delivery and boxes: specs

## 1. API

| Endpoint | Role | Request | Response | Errors |
|---|---|---|---|---|
| GET `/v1/rider/route?date=` | RIDER | date | `{version, stops[], orders[], boxesToCollect[]}` complete enough to work offline | `NOT_FOUND` |
| POST `/v1/rider/events` | RIDER | `{deviceTime, events:[RiderEvent]}` up to 100 | `{results:[{eventId, result, message?}]}` | `VALIDATION_FAILED` |
| POST `/v1/ops/riders` | OPS | `{userId, vehicle, maxBoxes}` | rider | `VALIDATION_FAILED` |
| POST `/v1/ops/routes/generate` | OPS | `{date}` | draft routes | `INVALID_STATE` before cutoff |
| PATCH `/v1/ops/routes/:id` | OPS | `{riderId?, stopOrder?, version}` | route | `INVALID_STATE` if the version is old |
| POST `/v1/ops/routes/publish` | OPS | `{date}` | routes | `INVALID_STATE` if an order has no route |
| GET `/v1/ops/rider-events?result=REVIEW` | OPS | filters | list | |
| POST `/v1/ops/rider-events/:id/resolve` | OPS | `{note}` | event | `INVALID_STATE` |
| POST `/v1/ops/boxes` | OPS | `{qrCodes[]}` | boxes | `VALIDATION_FAILED` for duplicates |
| GET `/v1/ops/boxes?holderType=&olderThanDays=` | OPS | filters | list with holder and days | |
| PATCH `/v1/ops/boxes/:id` | OPS | `{status or holder, reason}` | box | |

**RiderEvent:** `{eventId, type, stopId?, orderId?, boxCode?, occurredAt, lat?, lng?, data}`

| Type | Needs | Effect |
|---|---|---|
| `ARRIVED_KITCHEN` | stopId | Evidence only |
| `PICKED_UP` | orderId, boxCode | Order `PICKED_UP`; box → rider |
| `DELIVERED` | orderId | Order `DELIVERED`; box → customer |
| `LEFT_AT_RECEPTION` | orderId, photo or receiver name | Same as delivered, with proof |
| `FAILED` | orderId, reason | Order `FAILED`; box stays with rider |
| `BOX_RETURNED` | boxCode | Box → rider, then Dabba or cook at the end of the route |
| `BOX_HANDED_IN` | boxCode, to | Box → cook or Dabba |

## 2. Service interface and events
`timeline(orderId)` returns ready, arrival, pickup and delivery times for M08. `routeFor(orderId)`.
Handles `DayLocked`, `OrderReassigned`, `OrderReady`. Emits `BoxOverdue`. Calls `OrdersService.transition`.

## 3. Rules
- R1 Insert the event first; a repeated `eventId` returns `DUPLICATE` and changes nothing.
- R2 Each event is applied in its own transaction, so one bad event does not block others.
- R3 The rider must own the route; otherwise the event is stored as `REVIEW`.
- R4 `clock_diff_sec` = server time − `deviceTime`. If above 5 minutes, flag the event and show it to operations in disputes.
- R5 `LEFT_AT_RECEPTION` without proof is invalid. Photos may upload later; the event is valid with a pending photo ID.
- R6 `CUSTOMER_UNREACHABLE` needs two recorded call attempts or 5 minutes waiting, because the customer is charged.
- R7 A route cannot hold more boxes than `max_boxes`. Planned arrival must be before `delivery_deadline`.
- R8 The route response has name, phone, address and delivery notes, but no price, payment or allergy data.
- R9 A box has exactly one holder. Scanning a box held by someone else moves it and records the correction.

## 4. Jobs and config
After cutoff: generate drafts. 08:30: publish reminder. Daily: `BoxOverdue` after `box_reminder_days`.

## 5. Build tasks
1. Rider events endpoint with repeat and order tests.
2. Connect events to order transitions.
3. Boxes and moves.
4. Routes: generate, edit, publish, reassign.
5. Review queue, overdue boxes.

## 6. Done when
Tests pass, including the offline flow test with the real rider app storage (M12).
