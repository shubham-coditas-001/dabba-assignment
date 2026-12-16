# M13 Operations dashboard: design

## 1. Purpose
Three operations people run the whole day from one screen, and finance closes the month without surprises.

**In scope:** operations and finance web screens.
**Out of scope:** business rules; new APIs belong to their own modules.

## 2. Requirements covered
User side of O1 to O8, K1 (approval), G8, G10, G12, G13, G26.

## 3. Dependencies
Depends on: M00 to M09. Used by: operations, finance, admin.

## 4. Data owned
None. Filters are kept in the page address so a view can be shared.

## 5. Key decisions
- **Problems first.** The board opens with what needs action, not with charts.
- **Every alert links to its fix,** such as candidates for a meal without a cook.
- **Finance and operations see different menus,** based on role; the server also checks.
- **Printable lists** for kitchens and routes are the fallback when the system is down.

## 6. Flow

| Screen | Role | Shows | Main actions |
|---|---|---|---|
| Today | OPS | Open alerts, counts by status, by cook, by rider | Acknowledge, open, fix |
| Order | OPS | Full timeline, people involved | Change cook, fail, cancel |
| Replacements | OPS | Open jobs, offers, time left | Retry, assign, give up |
| Routes | OPS | Map and list, draft or published | Change order, change rider, publish, print |
| Review | OPS | Issues, rider events, trial claims | Decide |
| Cooks | OPS | Applications, capacity, reliability | Approve, suspend, mark day off |
| Customers | OPS | Plan, calendar, issues | Cancel, change cook |
| Boxes | OPS | Holder and days | Mark lost, add |
| Payouts | FINANCE | Draft run, deductions | Prepare, approve, retry |
| Books | FINANCE | Month-end report, gateway differences, adjustments | Export, adjust |
| Settings | ADMIN | Config, holidays, staff, audit | Change |

## 7. Failure handling

| Failure | Behaviour |
|---|---|
| Live connection lost | Banner with the last update time; refresh every 30 seconds |
| Two people act on one problem | Second sees `INVALID_STATE` and who did it |
| System down | Use the lists printed at 20:30 and 08:30 |

## 8. Open questions
Is the Excel format Shatakshi uses today needed for export?
