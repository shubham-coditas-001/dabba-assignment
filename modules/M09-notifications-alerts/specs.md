# M09 Notifications and alerts: specs

## 1. API

| Endpoint | Role | Request | Response | Errors |
|---|---|---|---|---|
| POST `/v1/devices` | any user | `{pushToken, platform}` | device | `VALIDATION_FAILED` |
| GET `/v1/notifications` | any user | cursor | own messages | |
| GET `/v1/ops/alerts?status=` | OPS | filters | list, urgent first | |
| POST `/v1/ops/alerts/:id/acknowledge`, `/resolve` | OPS | `{note?}` | alert | `INVALID_STATE` |
| GET `/v1/ops/alerts/stream` | OPS | none | server-sent events | |
| POST `/v1/webhooks/messages` | provider | raw | 200 | 401 for a bad signature |

## 2. Service interface and events
`sendOtp(phone, code)`, `send({userId, template, entityId, data})`, `raiseAlert(tx, {type, severity, entity, entityId, dedupeKey})`, `resolveAlert(dedupeKey)`.

| Event | Customer | Cook | Important |
|---|---|---|---|
| `SubscriptionActivated`, `PaymentFailed` | Yes | | Yes |
| `DayLocked` | | Count at 20:15 | Yes |
| `CookDayCancelled` | | Confirmation | No |
| Offer created (called by M07) | | Offer | Yes |
| `OrderReassigned` | New cook and dish | | Yes |
| `OrderPickedUp`, `OrderDelivered` | Yes | | No |
| `OrderFailed`, `OrderCancelled`, `IssueCompensated` | Yes | | Yes |
| `PayoutPaid` | | Yes | No |
| `BoxOverdue`, renewal reminder | Yes | | No |
| `MenuConflictFound`, menu reminder | | Yes | Yes |

## 3. Rules
- R1 One message per `dedupe_key` = template + entity + user.
- R2 Text uses the user's language, with English as fallback. No allergies, OTPs or amounts in logs.
- R3 Only important messages and OTPs are sent between 21:30 and 07:00.
- R4 Alert rules, all times configurable:

| Alert | Fires when | Severity |
|---|---|---|
| Food not ready | 15 minutes before `ready_by_time`, not ready | WARN; URGENT at the time |
| Rider late | Expected arrival at any stop is after `delivery_deadline` − 15 minutes | WARN |
| Rider silent | No event for 45 minutes on a started route | WARN |
| Rider not started | 15 minutes after the planned first pickup | URGENT |
| Meal without a cook | M07 escalates | URGENT |
| Count not seen | Cook has not opened the count by 21:30 | WARN |
| Count mismatch, ledger imbalance, job failed | Raised by the owner module | URGENT |

- R5 "Rider silent" says "may be offline", because basements have no network.

## 4. Jobs and config
Every minute from 06:00 to 14:00: alert rules. Every minute: fallback for unconfirmed messages.

## 5. Build tasks
1. Provider adapters with fakes; OTP.
2. Templates, languages, dedupe, fallback.
3. Event handlers from the table.
4. Alerts: raise, resolve, stream.
5. Time-based alert rules as pure functions.

## 6. Done when
Tests pass, and no repeated event sends a second message.
