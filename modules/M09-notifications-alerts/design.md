# M09 Notifications and alerts: design

## 1. Purpose
Tell the right person at the right time, and warn operations before the customer calls.

**In scope:** push, SMS, WhatsApp, templates, languages, operations alerts.
**Out of scope:** deciding business outcomes.

## 2. Requirements covered
C8 (notifications), O2, reminders for boxes, renewals and menus.

## 3. Dependencies
Depends on: M00, M01. Reads orders and routes through M05 and M06 services for alerts. Used by: M01 (OTP) and, through events, all modules.

## 4. Data owned

| Table | Columns |
|---|---|
| `devices` | id, user_id, push_token, platform, last_seen |
| `messages` | id, user_id, template, channel, language, status, provider_ref, dedupe_key unique, sent_at |
| `alerts` | id, type, severity (INFO, WARN, URGENT), entity, entity_id, dedupe_key unique, status (OPEN, ACKNOWLEDGED, RESOLVED), assigned_to, created_at |

## 5. Key decisions
- **Events in, messages out.** Other modules never write message text.
- **Important messages fall back:** push, then WhatsApp, then SMS if not confirmed in 2 minutes. Others are push only, to control cost.
- **`dedupe_key`** stops a repeated event from sending a second message.
- **Alerts predict.** They fire before the deadline is missed, and close themselves when the problem is gone.

## 6. Flow
Event → template and language → channel → provider → delivery status. Separately, every minute in the morning: compare real times with plan → create or resolve alerts → dashboard.

## 7. Failure handling

| Failure | Behaviour |
|---|---|
| Provider down | Use the next channel; alert operations if all fail |
| Push token invalid | Remove it |
| Many meals affected by one cook | One alert per cook, not per meal |

## 8. Open questions
N3 (languages). Message templates need provider approval; start early.
