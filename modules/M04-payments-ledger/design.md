# M04 Payments and ledger: design

## 1. Purpose
Every rupee: money in, what is owed to whom, money out, and proof that it tallies.

**In scope:** gateway payments, wallet, ledger, refunds, cook payouts, month-end report, reconciliation.
**Out of scope:** deciding compensation or fault (M08).

## 2. Requirements covered
C3 (payment), C10, K8, O6, O7, O8, section 7, G5, G7, G8, G17. Protects rules 2 and 5.

## 3. Dependencies
Depends on: M00, M01. Used by: M03, M08, M10, M11, M13.

## 4. Data owned

| Table | Columns |
|---|---|
| `payments` | id, customer_id, purpose, reference_id, amount_paise, wallet_paise, gateway_order_id, gateway_payment_id unique, method_hash, status |
| `refunds` | id, customer_id, payment_id, amount_paise, gateway_refund_id, status |
| `ledger_batches` | id, code (L1 to L14, ADJ), source_key unique, reference_type, reference_id, reverses_id, at |
| `ledger_entries` | id, batch_id, account, owner_id, debit_paise, credit_paise |
| `payout_runs` | id, week_start, week_end, status (DRAFT, APPROVED, PAID), prepared_by, approved_by |
| `payouts` | id, run_id, cook_id, amount_paise, status, gateway_payout_id, failure |
| `gateway_settlements` | id, gateway_ref, type, gross_paise, fee_paise, settled_at, matched_batch_id |
| `cook_bank_accounts` | cook_id, account_encrypted, ifsc, verified_at |

## 5. Key decisions
- **Double entry, insert only.** A mistake is fixed by a reversing batch, so history always explains the balance.
- **`source_key` is unique,** for example `delivered:<orderId>`. A repeated event cannot post twice.
- **Balances are calculated from entries,** not stored separately, so they cannot drift. At launch scale this is fast with an index.
- **Advance and wallet are separate.** Advance belongs to planned meals; wallet is free for the customer to use or withdraw.
- **The webhook is the truth for payments,** not the app's success screen.

## 6. Flow
Payment captured (L1) → meal delivered (L3) or skipped (L2) → Monday payout run for last week → finance prepares, another person approves → gateway pays (L11) → settlement file matched (L12).

**Worked check** (requirements section 7): L1 ₹2,640; L2 ₹240; L3 ₹2,400 split ₹360 and ₹2,040. Advance ends at 0.

## 7. Failure handling

| Failure | Behaviour |
|---|---|
| Webhook lost | Job asks the gateway about payments pending over 10 minutes |
| Payout fails | Marked failed, nothing posted, can be retried |
| Cook balance negative | Skipped and carried forward |
| Batch does not balance | Transaction refused |

## 8. Open questions
4, 5, 8, 9, N4. Legal: wallet rules, GST, tax deduction (G23). New accounts can be added for taxes once advised.
