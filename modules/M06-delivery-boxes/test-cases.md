# M06 Delivery and boxes: test cases

## 1. Flow and integration tests

| ID | Type | Scenario | Expected |
|---|---|---|---|
| M06-T01 | F | Deliver offline, close the app, reconnect | One delivery with the original time |
| M06-T02 | I | Same batch sent three times, once in parallel | Applied once, then `DUPLICATE` |
| M06-T03 | F | Two kitchens, five drops, boxes collected | All delivered; every box has the right holder |
| M06-T04 | F | Order marked failed by operations, delivered event syncs later | Stored as `REVIEW`, status still `FAILED` |

## 2. Unit tests per API

| ID | Type | API | Case | Expected |
|---|---|---|---|---|
| M06-T05 | U | POST events | Phone clock 20 minutes wrong | Applied and flagged |
| M06-T06 | U | POST events | One invalid event among five | Four applied, one reported |
| M06-T07 | U | POST events | Delivered before picked up in one batch | Sorted and applied |
| M06-T08 | U | POST events | Reception without proof; unreachable without attempts | Both invalid |
| M06-T09 | U | POST events | Another rider's order | `REVIEW` |
| M06-T10 | U | GET route | Fields in response | No price, payment or allergy |
| M06-T11 | U | POST generate | More meals than one rider can carry | Split across riders |
| M06-T12 | U | PATCH routes | New rider; old version | Moved; `INVALID_STATE` |
| M06-T13 | U | POST publish | One order without a route | `INVALID_STATE` |
| M06-T14 | U | `OrderReassigned` | Cook changed after publishing | Pickup stop and version updated |
| M06-T15 | U | POST, GET, PATCH boxes | Duplicate QR; older than 2 days; mark lost | 400; listed; saved with reason |
| M06-T16 | U | Box scan | Box held by another customer | Holder corrected, move recorded |
| M06-T17 | U | POST riders, GET and resolve events | Non-OPS; OPS resolves twice | 403; second gives `INVALID_STATE` |

## 3. Required, developed, changed

| Requirement | Required | Tests | Developed | Changed |
|---|---|---|---|---|
| R1 | Route with several kitchens and drops | T03, T11, T13 | Not started | None |
| R2 | Scan box at pickup, drop, return | T03, T16 | Not started | None |
| R3 | Mark deliveries without network | T01, T02, T06, T07 | Not started | None |
| R4 | Left at reception with proof | T08 | Not started | None |
| R5 | Failed delivery with reason | T04, T08 | Not started | None |
| R6 | Boxes to collect | T03 | Not started | None |
| O3 | Change rider | T12 | Not started | None |
| O5 | Track boxes | T15, T16 | Not started | None |
| G10, G11, G12 | Rider setup, arrival event, conflicting sync | T04, T09, T12, T17 | Not started | None |
