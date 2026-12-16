# M08 Issues and ratings: design

## 1. Purpose
Put things right for the customer quickly, decide fault fairly from evidence, and let customers rate meals.

**In scope:** reporting problems, automatic compensation, fault decision, disputes, ratings.
**Out of scope:** posting money (M04), ranking (M02).

## 2. Requirements covered
C9, C12, O4, section 6.3, G5, G11, G20.

## 3. Dependencies
Depends on: M04, M05, M06. Used by: M10, M13.

## 4. Data owned

| Table | Columns |
|---|---|
| `issues` | id, order_id, type (LATE, WRONG, MISSING, QUALITY), source (CUSTOMER, SYSTEM), note, photo_ids, status (OPEN, COMPENSATED, REVIEW, CLOSED, REJECTED), refund_paise, compensation_paise, fault (COOK, DELIVERY, CUSTOMER, DABBA), suggested_fault, evidence jsonb, decided_by |
| `ratings` | order_id PK, customer_id, cook_id, stars, comment, hidden |

Unique: one issue per (order_id, type).

## 5. Key decisions
- **Customer first, fault later.** Compensation does not wait for the argument between kitchen and rider.
- **The system opens issues itself** for failed, cancelled and late meals. Customers should not have to ask.
- **Automatic only when the records support the claim.** "Late" is checked against times. "Wrong" and "quality" cannot be proven by records, so repeated claims go to review.
- **The system suggests fault; operations confirm.** The suggestion and its evidence are stored.
- **The rating belongs to the cook who actually cooked,** not the original cook.

## 6. Flow
Problem → evidence from M05 and M06 timelines → compensate (`IssueCompensated`) → suggested fault → operations confirm → `FaultDecided` → cost moved in the ledger.

## 7. Failure handling

| Failure | Behaviour |
|---|---|
| Evidence missing or clock flagged | Fault suggestion is Dabba; goes to review |
| Same problem reported twice | Returns the existing issue |
| Customer has more than 3 wrong or quality claims in 30 days | Review before paying |

## 8. Open questions
8 (amounts), 9 (rider liability), N1 (unreachable customer).
