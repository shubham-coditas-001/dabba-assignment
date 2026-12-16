# M12 Rider app: specs

## 1. API
Uses: `/v1/auth/*`, GET `/v1/rider/route`, POST `/v1/rider/events`, POST `/v1/files`, `/v1/devices`.

## 2. Service interface and events
Creates the event types listed in M06 specs section 1.

## 3. Rules
- R1 Save the event and the screen change in one SQLite transaction.
- R2 `eventId` is made once, when tapped, and never changes on retry.
- R3 Sync when: network returns, app opens, after a tap, and every 60 seconds. Batches of up to 100, oldest first, one sync at a time.
- R4 Retry delays: 5, 15, 30, 60 seconds, then every 60 seconds. Never give up.
- R5 Three states with colour and words: "Saved, waiting to sync", "Synced", "Needs attention".
- R6 A confirmed event is not tappable again; undo is allowed for 10 seconds, before sync.
- R7 "Customer unreachable" is enabled only after two calls from the app or 5 minutes at the stop.
- R8 Scan mismatch (box or label of another kitchen) warns before saving.
- R9 Location is read only when an event is made, not continuously.
- R10 Clear route personal data from the phone at the end of the next day, if everything is synced.

## 4. Jobs and config
Download the route when published and before starting. Background sync where the phone allows it.

## 5. Build tasks
1. Local database and event queue, tested without screens.
2. Sync engine with a fake server: lost replies, timeouts, repeats.
3. Route, pickup with scanning.
4. Drop, proof, failed reasons.
5. Box collection, end of route.
6. Route updates, login expiry, clean-up.

## 6. Done when
Tests pass, and a full route in flight mode with one restart syncs with nothing lost or repeated.
