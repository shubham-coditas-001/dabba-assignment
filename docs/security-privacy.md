# Security and privacy

## 1. Who sees what

| Data | Customer | Cook | Rider | Ops | Finance |
|---|---|---|---|---|---|
| Customer name and phone | Own | First name only | On today's route | Yes | Yes |
| Address | Own | No | On today's route | Yes | No |
| Allergies and Jain | Own | For own meals, no phone or address | No | Yes | No |
| Customer payments, wallet | Own | No | No | Balance only | Yes |
| Cook earnings and bank details | No | Own | No | No | Yes, bank account masked |
| Location of riders | No | No | Own | At recorded events only | No |

## 2. Main threats

| Threat | Protection | Test |
|---|---|---|
| OTP guessing or SMS cost abuse | Limits per phone and IP; codes expire in 5 minutes; 5 attempts | M01-T03 |
| Reading another user's data by changing an ID | Owner check on every query; returns 404 | M01-T06 |
| Fake payment webhook | Signature check on the raw body | M04-T03 |
| Repeated payment or rider event | Idempotency key | M04-T02, M06-T02 |
| Rider changes the phone clock | Store server time and clock difference; flag large gaps | M06-T05 |
| Staff fraud in payouts or credits | Two-person approval, audit log | M04-T12 |
| Repeated free trials | Phone, payment method and address checks | M03-T10 |
| Stolen staff login | OTP plus short session; staff accounts created by admin only | M01-T08 |

Secrets live in the hosting secret store, never in code, logs or `conversation.txt`. Logs mask phone numbers and never contain OTPs, allergies or payment details.

## 3. Personal data

- Ask for consent when collecting allergies; say why they are needed. A member's data is entered by the account holder, who confirms they have permission.
- Collect only what the service uses.
- Delivery photos: delete after 90 days unless an issue is open.
- Account deletion: remove name, phone, addresses, members and food needs. Keep financial records with an anonymous customer ID for the legal period.
- Uploaded photos are private, opened through links that expire.

**Needs expert confirmation:** duties under India's data protection law (DPDP Act), record retention periods, and whether storing customer balances needs a licence.

## 4. Before launch

- [ ] Permission tests for every endpoint and role
- [ ] Dependency and secret scan in CI
- [ ] Independent security review of login, payments and payouts
- [ ] Backups encrypted and restore tested
