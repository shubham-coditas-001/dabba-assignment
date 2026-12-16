# Dabba: Product Requirements (Draft v1)

**Source:** Dabba discovery call transcript
**Status:** Draft, needs client confirmation

**How to read the tags**
- **[Stated]**: said by the client on the call
- **[Proposed]**: our suggestion to fill a gap; the client must confirm it

---

## 1. Summary

Dabba connects home cooks with office workers and students who want home-cooked lunch every working day. Customers prepay a monthly subscription, cooks prepare within a capacity they set, and riders deliver before lunch in returnable steel boxes. Dabba earns a commission on every meal.

A pilot was run manually over WhatsApp. The platform must replace that manual work, especially the daily exceptions: skips, cook cancellations, failed deliveries, and who pays for each.

**Launch scale:** 2,000 subscribers and 50 cooks (about 40 meals per cook per day). The call mentions both 15 and 50 cooks, so this must be confirmed.

## 2. Users and what we build

| User | Interface | Main job |
|---|---|---|
| Customer | Mobile app | Subscribe, manage days, track, rate |
| Cook | Mobile app, very simple to use | Publish menu, set capacity, see the day's count, get paid |
| Rider | Mobile app that works offline | Pick up, deliver, collect boxes |
| Operations (Rahul + 2) | Web dashboard | Spot and fix problems early |
| Finance (Shatakshi) | Section of the same dashboard | Ledger, payouts, month-end tally |

One shared backend serves all of these.

## 3. Rules that must never break

1. A cook is never assigned more meals than their declared capacity. **[Stated]**
2. A customer pays only for meals they actually receive. **[Stated]**
3. Every active subscriber gets lunch every working day, unless they skipped or paused. **[Stated]**
4. A meal never conflicts with a person's allergy or Jain requirement, including meals from a replacement cook. **[Proposed, for safety]**
5. Every rupee is traceable and the books tally. **[Stated]**

Rules 1 and 3 can collide when a cook cancels and nobody has room. Section 6.2 covers this.

## 4. Functional requirements

Priority: **M** = must have at launch, **S** = soon after launch.

### 4.1 Customer

| ID | Requirement | Priority | Source |
|---|---|---|---|
| C1 | Sign up with phone number and OTP | M | Proposed |
| C2 | Find nearby cooks; see menu, price and rating | M | Stated |
| C3 | Subscribe monthly and pay in advance | M | Stated |
| C4 | Skip a day or pause for a date range before the cutoff | M | Stated |
| C5 | Change the delivery address for one day before the cutoff | M | Stated |
| C6 | Record allergies and Jain preference for each person | M | Stated |
| C7 | Share one subscription among flatmates or family, with a food profile for each person | M | Stated |
| C8 | See today's meal status and receive notifications | M | Proposed |
| C9 | Report a late, wrong or missing meal and receive compensation | M | Stated |
| C10 | See a wallet with every charge, credit and refund | M | Proposed |
| C11 | Use one free trial only | M | Stated |
| C12 | Rate meals | M | Stated |
| C13 | Refer a friend and earn a reward (reward undecided) | S | Stated |

### 4.2 Cook

| ID | Requirement | Priority | Source |
|---|---|---|---|
| K1 | Register and be approved by operations | M | Proposed |
| K2 | Publish the weekly menu, with allergen and Jain tags | M | Stated (tags proposed) |
| K3 | Set the maximum meals per day | M | Stated |
| K4 | See the final meal count after the cutoff, before going to market | M | Stated need |
| K5 | Mark "I can't cook" for a day in one tap | M | Stated need |
| K6 | Set and change own prices | M | Stated |
| K7 | Mark food as ready, recorded with the time | M | Proposed |
| K8 | See weekly earnings, deductions and payout | M | Stated |
| K9 | Offer spare capacity as a backup cook | M | Proposed |

### 4.3 Rider

| ID | Requirement | Priority | Source |
|---|---|---|---|
| R1 | See a route with several kitchen pickups and drops | M | Stated |
| R2 | Scan each box's QR code at pickup, drop and return | M | Proposed |
| R3 | Mark deliveries with no network; show "Saved, waiting to sync" | M | Stated need |
| R4 | Mark "left at reception" with a photo or receiver's name | M | Stated need |
| R5 | Record a failed delivery with a reason | M | Proposed |
| R6 | See which empty boxes to collect at each stop | M | Stated need |

### 4.4 Operations and finance

| ID | Requirement | Priority | Source |
|---|---|---|---|
| O1 | Live board of today's meals by status | M | Stated need |
| O2 | Alerts for likely problems: food not ready, rider late, meal without a cook | M | Stated |
| O3 | Reassign a cook or rider manually | M | Proposed |
| O4 | Review disputes using the recorded event times | M | Stated need |
| O5 | Track boxes: where each one is and for how long | M | Stated need |
| O6 | Run weekly cook payouts with an approval step | M | Stated (approval proposed) |
| O7 | Month-end report: advances, refunds, payouts, commission | M | Stated |
| O8 | Match payment gateway records against the ledger | M | Proposed |

## 5. How it works, day by day

Times are **[Proposed]** and configurable.

| When | What happens |
|---|---|
| Weekly | Cook publishes menu and capacity |
| Until 8:00 PM the day before | Customers can skip, pause or change address freely |
| 8:00 PM | System creates tomorrow's orders and locks the count |
| 8:15 PM | Cook receives the final count and food notes |
| Until early morning | If a cook cancels, the system finds a replacement |
| Morning | Riders receive routes |
| Late morning | Cook marks ready; rider scans boxes at pickup |
| Before lunch | Rider delivers and collects empty boxes |
| After lunch | Customer is charged for the delivered meal, can rate it or report a problem |
| Weekly | Cook payouts |
| Month end | Books are reconciled |

**Order statuses:** Scheduled → Locked → Ready → Picked up → Delivered
**Exception statuses:** Skipped, Reassigned, Failed, Cancelled

## 6. Logic for the difficult cases (all Proposed)

### 6.1 Late skip, such as waking up with fever
- **Before the cutoff:** full credit to the customer; the cook is not paid for that meal.
- **After the cutoff:** each subscription gets 2 emergency skips per month. The customer is credited, the cook is still paid, and Dabba absorbs the cost.
- **Emergency skips used up:** the meal is still delivered and charged.

This answers "who pays for the sabzi?" without being too strict.

### 6.2 Cook cancels
1. Find cooks nearby with spare capacity.
2. Remove anyone who cannot meet the allergy or Jain needs.
3. Rank by distance, rating and price.
4. Offer the meals to them; a cook must accept within a time limit. Split across cooks if needed.
5. Tell the customer about the change. The customer never pays extra; Dabba covers any price difference.
6. If nobody is available, alert operations. If it still can't be solved, credit the customer in full plus compensation.

Because the lunch promise is public, we should keep a reserve of backup capacity each day, for example 10%.

### 6.3 Who was at fault

| Evidence | Cost borne by |
|---|---|
| Food marked ready after the agreed time | Cook |
| Food ready on time, rider arrived late | Delivery side |
| Wrong meal packed | Cook |
| Picked up but never delivered | Delivery side |
| Customer unreachable or wrong address | Customer; meal is charged |
| Evidence unclear | Dabba, after operations review |

The customer is compensated immediately. Fault is settled afterwards. Pickup is confirmed by both rider and cook, so neither can backdate it.

### 6.4 Price change
A new price applies to new subscriptions immediately and to existing ones only at renewal.

### 6.5 Free trial misuse
One trial per verified phone number, payment method and delivery address. Shared addresses such as offices and hostels are flagged for review, not blocked.

### 6.6 Fair order distribution
Ranking uses rating, distance and reliability. New cooks get a visible "New" label and a reserved share of top positions until they have enough ratings.

### 6.7 No network in basements
The app saves each action on the phone with a unique ID and time, shows that it is saved, and syncs when online. The server ignores duplicates, so retrying is always safe.

### 6.8 Lost boxes
Each box has a QR code and one current holder: cook, rider, customer or Dabba. Customers are reminded after 2 days. Any deposit or charge needs a client decision.

## 7. Money model

Customer advance is money Dabba **owes**, not income. It becomes income only when a meal is delivered.

**Example** (₹120 meal and 15% commission are illustrative only):

| Step | Amount |
|---|---|
| Customer prepays 22 meals | ₹2,640 |
| Skips 2 meals, credited to wallet | ₹240 |
| 20 meals delivered | ₹2,400 |
| Dabba commission (15%) | ₹360 |
| Cook receives | ₹2,040 |

Check: 240 + 360 + 2,040 = 2,640.

**Rules**
- Use a double-entry ledger; entries are never edited, only reversed.
- Store amounts in paise as whole numbers to avoid rounding errors.
- Every entry links to an order, payment, refund or payout.

## 8. Main data

| Entity | Key information |
|---|---|
| User | Phone, role |
| Member | Person eating, allergies, Jain flag |
| Address | Location, delivery notes such as "reception only" |
| Cook | Kitchen location, approval status, rating |
| Menu item | Cook, date, dish, allergen tags |
| Capacity | Cook, date, maximum meals, meals booked |
| Subscription | Customer, cook, price locked in, dates, status |
| Day change | Skip, pause or address change for a date |
| Order | One meal for one member on one date, with status |
| Delivery event | Who, what, when; never edited |
| Route | Rider, date, ordered stops |
| Box | QR code, current holder |
| Issue | Type, evidence, fault, compensation |
| Ledger entry | Accounts, amount, linked record |
| Payout | Cook, week, amount, status |

The key design choice: a **subscription** is the plan, while an **order** is one real meal on one day. Skips, replacements, delivery and charges all act on the order.

## 9. Suggested technology

| Part | Suggestion | Why |
|---|---|---|
| Mobile apps | React Native | One codebase for Android and iOS |
| Rider offline storage | SQLite on the phone | Survives app restarts |
| Dashboard | Next.js | Fast to build, shares TypeScript |
| Backend | NestJS, as a single modular application | Enough for 2,000 subscribers; microservices would add needless work |
| Database | PostgreSQL | Strong transactions for capacity and money |
| Scheduled jobs | Redis with BullMQ | Cutoff, alerts, payouts |
| Payments | Razorpay or similar | UPI, refunds and payouts |
| Messages | Push, with WhatsApp or SMS as backup | Cooks already use WhatsApp |
| Maps | Google Maps | Distance and routes |

**Backend modules:** Accounts, Cooks and Menus, Subscriptions, Orders, Reassignment, Delivery, Boxes, Payments and Ledger, Issues, Ratings, Notifications.

## 10. Quality requirements (Proposed)

- Two people booking a cook's last slot at the same moment must never exceed capacity.
- Cook app available in Hindi, English and the local language, with large buttons.
- Running the nightly order job twice must not create duplicate orders.
- Each role sees only the data it needs; riders don't see payment details.
- Changes to money and capacity are logged with who and when.

## 11. Build order

| Phase | Delivers | Proves |
|---|---|---|
| 1. Core | Accounts, cooks, menus, capacity, subscription, payment, ledger | Customers can subscribe without overbooking |
| 2. Daily operations | Skip and pause, nightly orders, rider app with offline mode, boxes, live board | A full day runs without WhatsApp |
| 3. Exceptions and money | Cook replacement, issues, compensation, payouts, reconciliation | Bad days are handled and books tally |
| 4. Growth | Referrals, smarter ranking, route optimisation | Scale |

Phases 1 to 3 are needed for public launch. A small group of cooks can test after phase 2, with operations handling exceptions manually.

## 12. Acceptance tests for the riskiest parts

1. Cook has capacity 40 with 39 booked; two customers book together → exactly one succeeds.
2. Customer skips before the cutoff → no order is created and the credit appears.
3. Cook cancels with a Jain customer affected → only a cook who can serve Jain food is offered the meal.
4. Rider marks delivery offline, closes the app, then reconnects → exactly one delivery is recorded, with the original time.
5. Same person tries a second trial with the same phone number or payment method → refused.
6. Cook raises the price mid-month → existing customer's price is unchanged until renewal.
7. Month-end report → ledger total matches the payment gateway, with differences listed.

## 13. Questions for the client

**Needed before building**
1. Is it 15 or 50 cooks at launch?
2. What is the skip cutoff, and is the emergency-skip rule acceptable?
3. If no replacement cook is available, is credit plus compensation acceptable under the lunch guarantee?
4. What is the commission percentage?
5. Are credits refunded to the bank, or kept in the wallet?
6. What are the launch date and budget?
7. Which city, and which days count as working days?

**Needed before launch**

8. How much compensation for late, wrong or missing meals?
9. Are riders employees, freelancers or a partner company? Who bears a rider's mistake?
10. Is there a box deposit or lost-box charge?
11. Who handles cooks' food safety registration (FSSAI) and GST? Needs expert advice.
12. How long is the free trial, and who pays the cook for it?
13. What is the referral reward?

## 14. Not included at launch (Proposed)

Dinner and breakfast, one-off orders, live rider map, in-app chat, several cities, AI recommendations.
