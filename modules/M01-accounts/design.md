# M01 Accounts: design

## 1. Purpose
Who a person is, what they may do, who eats, and where food goes.

**In scope:** OTP login, sessions, roles, members with food needs, addresses, account deletion.
**Out of scope:** cook kitchen details (M02), rider operations (M06).

## 2. Requirements covered
C1, C6, C7 (members), G24.

## 3. Dependencies
Depends on: M00. Sends OTP through M09. Used by: all modules.

## 4. Data owned

| Table | Columns |
|---|---|
| `users` | id, phone unique, name, roles text[], language, status (ACTIVE, BLOCKED, DELETED) |
| `otp_requests` | id, phone, code_hash, expires_at, attempts, used_at, ip |
| `sessions` | id, user_id, refresh_hash, device, expires_at, revoked_at |
| `members` | id, customer_id, name, allergens text[], is_jain, notes, consent_at, active |
| `addresses` | id, customer_id, label, line, lat, lng, delivery_notes, reception_only, fingerprint, active |

Allergens: `PEANUT`, `TREE_NUT`, `MILK`, `GLUTEN`, `SOY`, `SESAME`, `EGG`, `FISH`, `SHELLFISH`, `MUSTARD`.

## 5. Key decisions
- **A member is separate from the customer.** Four flatmates have one payer and four food profiles, without four accounts.
- **Fixed allergen list.** Free text cannot be matched safely. Anything else goes in `notes`, which is shown to the cook but never used for automatic matching; the app says this clearly.
- **Staff accounts are created by an admin only.** Sign-up can create only customers and cook applicants.
- **Address fingerprint** (normalised text plus rounded location) supports the trial check in M03.

## 6. Flow
Phone → OTP → verify → user created if new → access token (15 minutes) and refresh token (30 days; staff 12 hours).

## 7. Failure handling

| Failure | Behaviour |
|---|---|
| SMS not delivered | Resend after 30 seconds through the second provider |
| Refresh token used twice | Revoke the session; it may be stolen |
| Food needs changed while subscribed | New needs apply to all unlocked days; M02 rechecks menus |

## 8. Open questions
None blocking. Expert advice is needed on consent wording.
