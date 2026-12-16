# M04 Payments and ledger: specs

## 1. API

| Endpoint | Role | Request | Response | Errors |
|---|---|---|---|---|
| POST `/v1/webhooks/gateway` | gateway | raw event | 200 | 401 for a bad signature |
| GET `/v1/payments/:id` | owner | none | status | `NOT_FOUND` |
| GET `/v1/wallet` | CUSTOMER | none | `{balancePaise, advancePaise}` | |
| GET `/v1/wallet/entries` | CUSTOMER | cursor | list: date, text, amount, linked meal | |
| POST `/v1/wallet/withdraw` | CUSTOMER | `{amountPaise}` | refund | `LIMIT_REACHED` above balance |
| GET `/v1/cook/earnings?week=` | COOK | week | `{meals, grossPaise, commissionPaise, deductions[], netPaise, payoutStatus}` | |
| PUT `/v1/cook/bank-account` | COOK | `{accountNo, ifsc, name}` | masked account | `VALIDATION_FAILED` |
| POST `/v1/payout-runs` | FINANCE | `{weekStart}` | draft with payouts | `INVALID_STATE` if it exists |
| GET `/v1/payout-runs`, `/:id` | FINANCE | none | run | |
| POST `/v1/payout-runs/:id/approve` | FINANCE, ADMIN | none | run | `FORBIDDEN` for the preparer, `INVALID_STATE` |
| POST `/v1/payouts/:id/retry` | FINANCE | none | payout | `INVALID_STATE` |
| GET `/v1/reports/month-end?month=` | FINANCE | month, `format=csv` optional | advances, refunds, payouts, commission, expenses, opening and closing balances | |
| GET `/v1/reconciliation?date=` | FINANCE | date | `{matched, differences[]}` | |
| POST `/v1/ledger/adjustments` | FINANCE | `{lines[], reason}` or `{reversesBatchId, reason}` | batch awaiting approval | `VALIDATION_FAILED` |
| POST `/v1/ledger/adjustments/:id/approve` | FINANCE, ADMIN | none | posted batch | `FORBIDDEN` for the preparer |

## 2. Service interface and events
`createPayment(tx, {customerId, purpose, referenceId, totalPaise, useWallet})`, `refundPayment(paymentId, reason)`, `walletBalance(customerId)`, `post(tx, batch)`.
Handles: `MealSkipped`, `SkipUndone`, `SubscriptionEnded`, `OrderDelivered`, `OrderSkipped`, `OrderFailed`, `OrderCancelled`, `IssueCompensated`, `FaultDecided`. Emits: `PaymentCaptured`, `PaymentFailed`, `PayoutPaid`.

## 3. Rules
- R1 Post exactly as in conventions section 6. Each batch has equal debits and credits, in whole paise.
- R2 A wallet cannot go below zero. Lock the customer's wallet before using it.
- R3 `OrderFailed` with reason `CUSTOMER_UNREACHABLE` uses L3. All other reasons use L5.
- R4 Verification payments (purpose `TRIAL_VERIFICATION`) are captured, then refunded; they never reach the advance account. Post debit `GATEWAY_CLEARING`, credit `CUSTOMER_WALLET`, then L13.
- R5 Withdrawals go back to the customer's original payment methods, newest first.
- R6 A payout run covers Monday to Sunday delivered meals plus deductions up to the preparation time. Amounts are fixed at draft time.
- R7 Webhook handling: verify signature, save, ignore if the gateway payment ID is known.
- R8 Never log card, bank or UPI details. Store only a hash of the payment method.
- R9 `refundPayment` for a subscription that never became active posts L2 for the full amount, then L13 for the gateway part. Any wallet part stays in the wallet.

## 4. Jobs and config
Every 10 minutes: check pending payments. Nightly: match settlements and confirm the ledger sums to zero; alert if not.

## 5. Build tasks
1. Ledger tables, `post()`, balance checks.
2. Posting handlers L1 to L14, one test per code.
3. Gateway adapter with a fake, webhook, pending check.
4. Wallet and withdrawal.
5. Cook earnings, payout run, approval.
6. Month-end report and reconciliation.
7. Adjustments with approval.

## 6. Done when
Tests pass, and a simulated month with random skips, failures and replacements ends with a zero-sum ledger and zero unexplained difference.
