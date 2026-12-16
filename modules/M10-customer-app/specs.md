# M10 Customer app: specs

## 1. API
Uses: `/v1/auth/*`, `/v1/me`, `/v1/members`, `/v1/addresses`, `/v1/cooks`, `/v1/subscriptions/*`, `/v1/day-changes`, `/v1/wallet/*`, `/v1/payments/:id`, `/v1/orders/*`, `/v1/issues`, `/v1/notifications`, `/v1/devices`, `/v1/calendar`. Types come from `packages/contracts`.

## 2. Service interface and events
Push message opens the related screen: meal, plan, wallet or issue.

## 3. Rules
- R1 Every screen has loading, empty, error and offline states.
- R2 Dates and times show in IST, whatever the phone's setting.
- R3 Amounts show in rupees, formatted from paise; no calculations in the app.
- R4 Allergy notice at setup and checkout: meals are matched by tags given by the cook, and traces are possible in a home kitchen.
- R5 `CAPACITY_FULL` at checkout returns to the cook list with a message.
- R6 Each paying or booking action sends one idempotency key and disables the button.
- R7 Works on Android 9 and later, iOS 15 and later; text scales; screen reader labels.

## 4. Jobs and config
Refresh Home every 60 seconds while open. Cutoff time comes from the server.

## 5. Build tasks
1. App shell, login, setup.
2. Find a cook, details, checkout, trial.
3. Home and calendar.
4. Plan, wallet, cancellation.
5. Report, rate, notifications.
6. Offline viewing, accessibility.

## 6. Done when
Tests pass, and a new person can subscribe in under 5 minutes without help.
