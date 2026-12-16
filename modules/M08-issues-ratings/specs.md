# M08 Issues and ratings: specs

## 1. API

| Endpoint | Role | Request | Response | Errors |
|---|---|---|---|---|
| POST `/v1/orders/:id/issues` | owner | `{type, note?, photoFileIds?}` | issue with amounts or "in review" | `INVALID_STATE`, `CUTOFF_PASSED` after the window |
| GET `/v1/issues` | CUSTOMER | cursor | own issues | |
| GET `/v1/ops/issues?status=` | OPS | filters | list | |
| GET `/v1/ops/issues/:id` | OPS | none | issue, timeline, suggested fault and why | `NOT_FOUND` |
| POST `/v1/ops/issues/:id/decide` | OPS | `{approve, fault, note}` | issue | `INVALID_STATE` |
| PUT `/v1/orders/:id/rating` | owner | `{stars 1-5, comment?}` | rating | `INVALID_STATE` unless delivered |
| GET `/v1/cooks/:id/ratings` | CUSTOMER | cursor | average, comments | |
| POST `/v1/ops/ratings/:id/hide` | OPS | `{reason}` | rating | |

## 2. Service interface and events
Handles `OrderDelivered`, `OrderFailed`, `OrderCancelled`. Emits `IssueCompensated`, `FaultDecided`, `MealRated`. Uses `timeline(orderId)` from M06.

## 3. Rules
- R1 Amounts (P = the order's price):

| Type | Refund | Compensation |
|---|---|---|
| LATE: delivered after `delivery_deadline` + `late_grace_minutes` | 0 | `comp_late_bps` |
| WRONG | P | `comp_wrong_bps` |
| MISSING: failed or cancelled | 0 here; M04 already credits P through L5 or L2 | `comp_missing_bps` |
| QUALITY | Decided by operations, at most P | 0 |

- R2 `CUSTOMER_UNREACHABLE` opens no automatic issue. The customer may still dispute it; that goes to review.
- R3 Late is created by the system at delivery. A late claim the records do not support goes to review.
- R4 "Missing" claimed on an order marked delivered always goes to review, with the proof shown.
- R5 Suggested fault, first match wins:

| Evidence | Fault |
|---|---|
| Needed times missing, or clock flagged | DABBA |
| Not prepared, or cancelled because no cook was found | COOK if the cook cancelled after cutoff, otherwise DABBA |
| Wrong meal, label and box matched at pickup | COOK |
| Wrong meal, rider gave another customer's box | DELIVERY |
| Ready after `ready_by_time`, or rider arrived and waited | COOK |
| Ready on time, rider arrived late or delivered late | DELIVERY |
| Picked up, never delivered | DELIVERY |

- R6 A wrong meal that breaks an allergy or Jain need is urgent: alert operations at once and follow the runbook.
- R7 Deciding the same issue twice is refused. Corrections use an M04 adjustment.
- R8 One rating per delivered order, editable for 7 days.
- R9 Reports are accepted until `issue_window_hours` after `delivery_deadline`.

## 4. Jobs and config
Daily: remind operations of issues in review for more than 24 hours.

## 5. Build tasks
1. Issue model and automatic issues from events.
2. Amounts and review rules as pure functions.
3. Fault suggestion as a pure function, one test per row.
4. Customer report and operations decision.
5. Ratings.

## 6. Done when
Tests pass, and each fault row produces the right ledger result with M04.
