# M12 Rider app: design

## 1. Purpose
A rider can finish the whole route even with no network, and always knows whether an action was saved.

**In scope:** rider screens, local database, sync, scanning, photos.
**Out of scope:** route creation, order status rules.

## 2. Requirements covered
User side of R1 to R6, section 6.7, G11, G12, G27.

## 3. Dependencies
Depends on: M01, M06, M09. Used by: riders.

## 4. Data owned
On the phone, in SQLite:

| Table | Columns |
|---|---|
| `route_cache` | date, version, json |
| `event_queue` | event_id, type, payload, occurred_at, state (WAITING, SENT, REVIEW), attempts |
| `photo_queue` | photo_id, event_id, path, state |

## 5. Key decisions
- **Save locally first, always,** even with network. There is one path to test, and the screen never hangs.
- **The screen reads from local data,** so a tap shows its result at once.
- **Data first, photos later.** A small event gets through a weak network; a photo may not.
- **Events are removed only after the server confirms them.**

## 6. Flow
Tap → write to `event_queue` → "Saved, waiting to sync" → sync in order when online → "Synced".

| Screen | Shows | Main actions |
|---|---|---|
| Route | Stops in order, progress, number waiting to sync | Start, open |
| Pickup | Kitchen, label codes, Jain meals marked by label | Arrived, scan and choose label |
| Drop | Name, notes such as "reception only", boxes to collect | Call, map, delivered, left at reception, failed |
| Proof | Camera or receiver's name | Save |
| End of route | Boxes held | Hand in |
| Sync | Waiting and problem events | Retry |

## 7. Failure handling

| Failure | Behaviour |
|---|---|
| App closed or phone restarted | Queue survives; sync continues |
| Login expires while offline | Keep working; sign in before sync; the queue is kept |
| Logout with events waiting | Blocked with a warning |
| Route changed while offline | New version merged; finished stops stay finished |
| Phone lost | Operations enter the events by hand |

## 8. Open questions
9 (own phones or company phones). Lowest phone model to support.
