# Delivery plan

## 1. Service targets (Proposed)

| Target | Value |
|---|---|
| API response, 95th percentile | under 500 ms |
| Cutoff job for 2,000 subscribers | under 5 minutes |
| Availability 06:00 to 14:00 and 19:30 to 21:00 IST | 99.9% |
| Rider action saved on the phone | under 1 second, with no network |
| Database recovery | lose at most 5 minutes of data; restore within 1 hour |

## 2. Environments

| Environment | Use | Payments and messages |
|---|---|---|
| Local | Development | Fakes |
| Staging | Client testing with made-up data | Gateway test mode; messages only to listed numbers |
| Production | Live | Real |

Commits, pull requests and the deployment pipeline are described in [git-and-release.md](git-and-release.md). Migrations must work with the previous app version, because phones update late.

## 3. Moving from the pilot

1. Collect pilot lists: customers, food needs, balances, cooks, boxes.
2. Import into staging. Rahul checks people; Shatakshi checks balances.
3. Each customer confirms their own allergies in the app. Never trust allergies copied from WhatsApp.
4. Opening balances enter the ledger as one signed-off posting against `GATEWAY_CLEARING` or `BANK`.
5. Label every box with a QR code.

## 4. Rollout

| Step | Who | Move on when |
|---|---|---|
| Staging trial | Team and client | All flow tests pass |
| Shadow week | 2 cooks; WhatsApp still in charge | App counts match the real counts for 5 days |
| Small pilot (after wave 5) | 5 cooks, up to 100 customers; exceptions handled manually | 5 days with no missed meal caused by software |
| Public launch (after wave 6) | All | One week of books tallies to zero unexplained difference; compliance cleared |

## 5. Go-live checklist

- [ ] Questions 1 to 7 and N1 answered
- [ ] CA or legal advice received on wallet, GST, tax deduction and FSSAI
- [ ] Privacy notice and terms published
- [ ] Payment gateway live and payouts tested with ₹1
- [ ] SMS and WhatsApp templates approved by providers (can take weeks; start early)
- [ ] App store and Play Store approvals
- [ ] Backup restore tested
- [ ] Cooks and riders trained in person, in their language
- [ ] Printed fallback lists tested
- [ ] On-call person named for each lunch

## 6. Daily watch

| Time | Check |
|---|---|
| 20:05 | Cutoff job finished; orders + skips = active seats |
| 20:20 | Every cook received a count |
| 08:30 | No order is in `NEEDS_COOK` |
| 11:00 | All food ready or explained |
| 13:15 | Every order is in a final status |
| 23:00 | Ledger sums to zero |

## 7. Incident runbook

| Problem | First action | Then |
|---|---|---|
| Cutoff job failed | Run it again from the dashboard; it is safe to repeat | If it still fails by 20:30, export active seats and call cooks |
| App or API down in the morning | Use the printed kitchen and route lists | Enter events afterwards with real times, marked "entered by operations" |
| Riders not syncing | Tell them to keep working; actions are on the phone | Do not uninstall the app; check the server |
| Payment webhook missing | Run reconciliation for the day | Replay from the gateway |
| Ledger does not balance | Stop payouts | Find the batch; correct by reversal, never by editing |
| Food allergy incident | Call the customer and advise medical help; stop that cook's deliveries | Keep the evidence; inform the founders immediately |

## 8. Handover

Client receives: source code, these documents, admin access, a one-page guide per role, and a recorded walkthrough for operations and for finance.
