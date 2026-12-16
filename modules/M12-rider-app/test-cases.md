# M12 Rider app: test cases

## 1. Flow and integration tests

| ID | Type | Scenario | Expected |
|---|---|---|---|
| M12-T01 | F | Flight mode: 10 deliveries, close the app, restart the phone, go online | 10 deliveries on the server, original times |
| M12-T02 | F | Server saves the event but the reply is lost | Retry gives "Synced", one delivery |
| M12-T03 | F | Pickup at two kitchens, drop, collect empties | Boxes match on the server |

## 2. Unit tests per API

| ID | Type | API used | Case | Expected |
|---|---|---|---|---|
| M12-T04 | U | events | Tap with no network | Saved under 1 second, "waiting" shown |
| M12-T05 | U | events | Retry | Same `eventId` |
| M12-T06 | U | events | Network returns and tap at the same time | One sync at a time |
| M12-T07 | U | events | Server returns `REVIEW` | "Needs attention"; others continue |
| M12-T08 | U | events | 250 waiting | Three batches in order |
| M12-T09 | U | auth | Token expired with a full queue | Login asked, queue kept |
| M12-T10 | U | auth | Logout with waiting events | Blocked |
| M12-T11 | U | route | New version with a finished stop | Stop stays finished |
| M12-T12 | U | drop | Reception without proof; early "unreachable" | Cannot save |
| M12-T13 | U | scan | Wrong label; unreadable QR | Warning; code can be typed |
| M12-T14 | U | files | Photo fails, event succeeds | Event synced, photo retried |
| M12-T15 | U | clean-up | Next day, all synced; some waiting | Cleared; kept |

## 3. Required, developed, changed

| Requirement | Required | Tests | Developed | Changed |
|---|---|---|---|---|
| R1 | Route | T03, T11 | Not started | None |
| R2 | Scan boxes | T03, T13 | Not started | None |
| R3 | Offline with clear message | T01, T02, T04 to T10 | Not started | None |
| R4 | Reception proof | T12, T14 | Not started | None |
| R5 | Failed with reason | T12 | Not started | None |
| R6 | Boxes to collect | T03 | Not started | None |
