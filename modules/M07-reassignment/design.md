# M07 Reassignment: design

## 1. Purpose
When a cook cannot cook, find someone else who safely can, in time, without phone calls.

**In scope:** finding candidates, offers, accepting, splitting, escalation, reserve check.
**Out of scope:** changing the order itself (M05 `assignCook`), permanent change of cook (M03).

## 2. Requirements covered
Section 6.2, K5 (what follows), K9 (accepting), O2 (meal without a cook), rule 4, G19, G21.

## 3. Dependencies
Depends on: M01, M02, M05, M09 (sending offers). Used by: M11, M13.

## 4. Data owned

| Table | Columns |
|---|---|
| `reassign_jobs` | id, service_date, source_cook_id, status (OPEN, DONE, ESCALATED, CLOSED), round, deadline |
| `reassign_job_orders` | (job_id, order_id) PK, resolved_at |
| `offers` | id, job_id, cook_id, max_meals, accepted_meals, pay_paise, status (SENT, ACCEPTED, DECLINED, EXPIRED, CLOSED), expires_at |

## 5. Key decisions
- **Offer to three cooks at once.** Asking one at a time with a 15-minute limit could take the whole night.
- **A cook may accept part of the meals,** which allows splitting without extra logic.
- **Hardest meals first.** On acceptance, assign the meals with the fewest possible cooks first, so a Jain meal is not left over.
- **Cooks must accept.** Nobody is given extra work automatically, because the pilot lost cooks that way.
- **The reserve is an alert,** not a block on sales (G19).

## 6. Flow
`OrderNeedsCook` → group into a job → candidates: near, spare seats, safe for at least one meal → ranked → offers to the top 3 → accept → `assignCook` → meals left? next round → none left: done. At the deadline: operations decide, or cancel with credit and compensation.

## 7. Failure handling

| Failure | Behaviour |
|---|---|
| Two cooks accept the same last meals | First one gets them; second gets `OFFER_CLOSED` |
| No candidate | Escalate at once, do not wait for the deadline |
| Cancellation at 07:00 | Same flow; deadline is 08:30, so escalate after one round |
| Replacement cook also cancels | Order needs a cook again; that cook is excluded |

## 8. Open questions
3 (credit and compensation accepted when nobody can cook).
