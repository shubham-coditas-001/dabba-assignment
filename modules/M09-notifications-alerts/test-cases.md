# M09 Notifications and alerts: test cases

## 1. Flow and integration tests

| ID | Type | Scenario | Expected |
|---|---|---|---|
| M09-T01 | I | Same event three times | One message |
| M09-T02 | F | Food not ready at 10:45, then marked ready | Alert appears, then resolves itself |
| M09-T03 | F | Push not confirmed in 2 minutes, important message | WhatsApp, then SMS |

## 2. Unit tests per API

| ID | Type | API | Case | Expected |
|---|---|---|---|---|
| M09-T04 | U | Event table | Each event | Right person, template, importance |
| M09-T05 | U | Alert rules | Each rule just before and at its time | Silent, then fires |
| M09-T06 | U | Alert rules | Cook with 40 meals late | One alert |
| M09-T07 | U | Quiet hours | Normal and important at 22:00 | Held until 07:00; sent |
| M09-T08 | U | Language | Hindi user; missing translation | Hindi; English |
| M09-T09 | U | POST devices | Same token, new user | Moved to the new user |
| M09-T10 | U | GET alerts, acknowledge, resolve | OPS; RIDER; resolved twice | OK; 403; `INVALID_STATE` |
| M09-T11 | U | POST webhooks/messages | Bad signature | 401 |
| M09-T12 | U | GET notifications | Two users | Only own messages |
| M09-T13 | U | `sendOtp` | First provider fails | Second used; code not logged |
| M09-T14 | U | GET alerts/stream | New alert; CUSTOMER connects | Received within 2 seconds; 403 |

## 3. Required, developed, changed

| Requirement | Required | Tests | Developed | Changed |
|---|---|---|---|---|
| C8 | Notifications | T01, T03, T04, T12 | Not started | None |
| O2 | Early alerts | T02, T05, T06, T10, T14 | Not started | None |
