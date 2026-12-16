# M13 Operations dashboard: specs

## 1. API
Uses: all `/v1/ops/*`, `/v1/payout-runs`, `/v1/payouts`, `/v1/reports/*`, `/v1/reconciliation`, `/v1/ledger/adjustments`, `/v1/config`, `/v1/holidays`, `/v1/staff`, `/v1/audit`, `/v1/cooks/:id/approve`, `/v1/trial-claims`.

## 2. Service interface and events
Listens to `/v1/ops/alerts/stream`.

## 3. Rules
- R1 Today screen loads under 2 seconds with 2,000 orders and updates within 5 seconds.
- R2 Alerts: urgent first, then oldest. New urgent alerts make a sound.
- R3 Actions that affect customers or money need a reason and a confirmation that names the effect, for example "12 customers will be credited ₹1,440".
- R4 The approve button is disabled for the person who prepared the run; the server also refuses.
- R5 Screens hidden by role also return 403 from the API.
- R6 Excluded cooks are listed with the reason, so operations do not force an unsafe choice. There is no override for food safety.
- R7 Export month-end and payouts as CSV, in rupees with two decimals.
- R8 Status is never shown by colour alone.

## 4. Jobs and config
Printable lists at 20:30 (kitchens) and 08:30 (routes), sent to the operations email.

## 5. Build tasks
1. Shell, login, role menus.
2. Cook approval and settings.
3. Today, order, alerts.
4. Routes and printing.
5. Replacements and review.
6. Payouts, books, export.
7. Boxes and customers.

## 6. Done when
Tests pass, and Rahul's team runs a staged bad day (a cook cancels, a rider is late, a box is lost) without WhatsApp.
