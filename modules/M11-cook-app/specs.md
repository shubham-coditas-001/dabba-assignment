# M11 Cook app: specs

## 1. API
Uses: `/v1/auth/*`, `/v1/cooks/apply`, `/v1/cook/menu`, `/v1/cook/capacity`, `/v1/cook/price`, `/v1/cook/backup`, `/v1/cook/days/*`, `/v1/cook/offers/*`, `/v1/cook/earnings`, `/v1/cook/bank-account`, `/v1/devices`.

## 2. Service interface and events
Push for count, offer, menu conflict and payout opens the right screen.

## 3. Rules
- R1 Hindi, English and one local language; chosen at first start with each language in its own script.
- R2 Buttons at least 56 px high; text at least 18 px; icon and word together.
- R3 "Can't cook" is one tap from Home plus one confirmation that shows how many meals are affected.
- R4 A dish cannot be saved with unanswered allergen questions; "none" must be chosen actively.
- R5 Never show a customer's phone, address or surname.
- R6 Price change screen says: "Present customers pay the old price until renewal."
- R7 Deductions always show the reason and the meal.
- R8 The official ready time is server time. A delayed "ready" goes to fault review as a claim, not proof.

## 4. Jobs and config
Download the count at 20:15 through a silent push, and again when the app opens.

## 5. Build tasks
1. Shell, languages, login, application.
2. Home, count, pack, food ready.
3. Menu with tags and copy.
4. Can't cook, capacity, price, backup.
5. Offers.
6. My money and bank account.

## 6. Done when
Tests pass, and two real cooks complete count, ready and can't cook without help.
