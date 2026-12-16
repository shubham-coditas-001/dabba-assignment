# M06 Delivery and boxes: design

## 1. Purpose
Get every meal from kitchen to customer before lunch, work without a network, and bring the steel boxes back.

**In scope:** riders, routes, stops, rider events and sync, delivery proof, boxes.
**Out of scope:** order status rules (M05), the phone's own storage (M12).

## 2. Requirements covered
R1 to R6, O3 (changing rider), O5, sections 6.7 and 6.8, G10, G11, G12, G27.

## 3. Dependencies
Depends on: M01, M02, M05. Used by: M08, M12, M13.

## 4. Data owned

| Table | Columns |
|---|---|
| `riders` | user_id PK, vehicle, max_boxes, active |
| `routes` | id, service_date, rider_id, status (DRAFT, PUBLISHED, STARTED, DONE), version |
| `stops` | id, route_id, seq, type (PICKUP, DROP), cook_id, address_snapshot jsonb, planned_at |
| `stop_orders` | (stop_id, order_id) PK |
| `rider_events` | event_id PK (made on the phone), rider_id, type, order_id, box_id, stop_id, occurred_at, received_at, clock_diff_sec, lat, lng, data jsonb, result (APPLIED, DUPLICATE, REVIEW) |
| `boxes` | id, qr_code unique, holder_type (COOK, RIDER, CUSTOMER, DABBA), holder_id, since, status (ACTIVE, LOST, RETIRED) |
| `box_moves` | id, box_id, from_holder, to_holder, order_id, event_id, at |

## 5. Key decisions
- **The phone creates the event ID.** Sending the same event again is harmless, so the app can always retry.
- **Events are always stored, even when they conflict.** Evidence is never thrown away; conflicts go to operations.
- **Arrival at the kitchen is an event.** It settles "kitchen gave late" against "rider came late".
- **Box and meal are linked at pickup:** rider scans the QR, then picks the label code. Cooks do no scanning.
- **Simple routes first:** group by area, then nearest next stop; operations adjust. Optimisation is phase 4.

## 6. Flow
`DayLocked` → draft routes → operations adjust → published at 08:30 → rider downloads the route → arrive, scan, deliver, collect empties → events sync in order → orders and boxes updated.

## 7. Failure handling

| Failure | Behaviour |
|---|---|
| No network | Events wait on the phone; server applies them later with original times |
| Delivered event for an order already `FAILED` | Stored as `REVIEW`; status unchanged |
| Events arrive out of order | Sorted by `occurredAt` in each batch; an impossible step goes to `REVIEW` |
| QR cannot be read | Type the code printed under it |
| Rider does not show up | Move the whole route to another rider |
| Cook replaced after routes are made | Pickup stop moves to the new kitchen; route version increases |

## 8. Open questions
9 (rider employment), 10 (deposit or lost-box charge).
