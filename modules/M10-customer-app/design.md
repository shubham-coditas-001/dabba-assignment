# M10 Customer app: design

## 1. Purpose
Let an office worker or student arrange lunch once and then hardly think about it.

**In scope:** screens, form checks, caching, push handling.
**Out of scope:** business rules; the server decides and the app displays.

## 2. Requirements covered
User side of C1 to C12 (C13 after launch), G3, G4.

## 3. Dependencies
Depends on: M01, M02, M03, M04, M05, M08, M09. Used by: customers.

## 4. Data owned
None on the server. On the phone: tokens in secure storage, last loaded data for viewing offline.

## 5. Key decisions
- **Home answers one question:** "what about my lunch today?"
- **Skipping takes two taps** and shows the cutoff time, so nobody is surprised.
- **Show the result before confirming:** credit amount, dates and last day.
- **Payment success is shown only after the server confirms.**

## 6. Flow

| Screen | Shows | Main actions |
|---|---|---|
| Login | Phone, OTP | Verify |
| Setup | Members, allergies, Jain, address, consent | Add, edit |
| Find a cook | Distance, price, rating or New, seats, "suits everyone" | Filter, open |
| Cook details | Week's menu with tags, reviews | Try free, subscribe |
| Checkout | Meals, dates, total, wallet, warnings | Pay |
| Home | Today's meal status and times, cutoff countdown | Emergency skip, report, rate |
| Calendar | Each day: scheduled, skipped, holiday, other address | Skip, pause, undo, change address |
| Plan | Members, end date, price | Renew, cancel |
| Wallet | Balance, advance, history | Withdraw |
| Help | Own issues | Report, dispute |
| Profile | Language, addresses, boxes to return | Edit, delete account |

## 7. Failure handling

| Failure | Behaviour |
|---|---|
| No network | Show saved data with its time; disable changes |
| Cutoff passes while the screen is open | Show the server message and offer an emergency skip |
| Payment closed or pending | "Checking your payment", then the server result |

## 8. Open questions
Brand and visual design from the client. Wording for allergy notice (G3).
