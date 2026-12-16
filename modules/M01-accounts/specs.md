# M01 Accounts: specs

## 1. API

| Endpoint | Role | Request | Response | Errors |
|---|---|---|---|---|
| POST `/v1/auth/otp` | public | `{phone}` | `{requestId, resendAfterSec}` | `VALIDATION_FAILED`, `RATE_LIMITED` |
| POST `/v1/auth/verify` | public | `{requestId, code, as: CUSTOMER or COOK}` | `{accessToken, refreshToken, user, isNew}` | `UNAUTHENTICATED`, `RATE_LIMITED` |
| POST `/v1/auth/refresh` | public | `{refreshToken}` | new tokens | `UNAUTHENTICATED` |
| POST `/v1/auth/logout` | any user | none | 204 | |
| GET, PATCH `/v1/me` | any user | `{name?, language?}` | user | `VALIDATION_FAILED` |
| DELETE `/v1/me` | CUSTOMER | none | 202 | `INVALID_STATE` if a subscription is active or wallet is not zero |
| GET `/v1/members` | CUSTOMER | none | list | |
| POST `/v1/members` | CUSTOMER | `{name, allergens[], isJain, notes?, consent:true}` | member | `VALIDATION_FAILED` |
| PATCH `/v1/members/:id` | owner | any field above | member | `NOT_FOUND` |
| DELETE `/v1/members/:id` | owner | none | 204 | `INVALID_STATE` if on an active subscription |
| GET `/v1/addresses` | CUSTOMER | none | list | |
| POST `/v1/addresses` | CUSTOMER | `{label, line, lat, lng, deliveryNotes?, receptionOnly}` | address | `VALIDATION_FAILED` |
| PATCH, DELETE `/v1/addresses/:id` | owner | fields | address or 204 | `NOT_FOUND`, `INVALID_STATE` if in use |
| POST `/v1/staff` | ADMIN | `{phone, name, roles[]}` | user | `VALIDATION_FAILED` |
| PATCH `/v1/staff/:id` | ADMIN | `{roles?, status?}` | user | `NOT_FOUND` |

## 2. Service interface and events
`getUser(id)`, `getMembers(ids)`, `getAddress(id)`, `addressFingerprint(id)`, `addRole(userId, role)`.
When food needs change it calls registered listeners so M02 can recheck menus.

## 3. Rules
- R1 OTP: 6 digits, 5 minutes, 5 attempts, single use, stored hashed.
- R2 Limits: 3 OTP requests per phone in 10 minutes, 20 per IP in an hour.
- R3 The OTP response is the same whether or not the phone is registered.
- R4 A member with allergens or Jain set needs `consent:true`.
- R5 Address edits never alter locked orders; M05 keeps a copy.
- R6 Deletion anonymises the user as described in `security-privacy.md`.

## 4. Jobs and config
Delete OTP rows after 24 hours.

## 5. Build tasks
1. Tables, OTP request and verify, with limits.
2. Sessions, refresh rotation, role guard, owner check helper.
3. Members with consent.
4. Addresses with fingerprint.
5. Staff management and account deletion.

## 6. Done when
Tests pass, and every endpoint has a permission test for a wrong role and for another owner's record.
