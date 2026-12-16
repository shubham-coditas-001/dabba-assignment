# Gaps, decisions and open questions

Found by checking `Dabba_Requirements.md` against the call transcript and walking through a working day. "Default" is what the module documents assume. None of these is client-approved yet.

## 1. Gaps and contradictions in the requirements

### Could cause real harm or lost money

| ID | Gap | Default we build | Module |
|---|---|---|---|
| G1 | Cooks declare capacity **weekly**, but customers buy a **month**. Seats could be sold that the cook never promised, and a new customer could take the seats an existing customer needs to renew | Cook sets a standing daily maximum plus date overrides. Total subscribed seats can never exceed the standing maximum | M02, M03 |
| G2 | Allergy checks cover only replacement cooks. The customer's **own** cook may publish a peanut dish next week | Check every menu against every member. If no dish is safe, warn the cook at publishing, and find a replacement at cutoff | M02, M05 |
| G3 | A menu with missing allergen tags | Treated as unsafe for anyone with a restriction. Tags cannot prove there is no cross-contamination, so the app says so | M02, M10 |
| G4 | Cancelling a subscription mid-month is not mentioned | Customer can cancel from the next unlocked day. Unused money goes to the wallet and can be refunded to the bank | M03, M04 |
| G5 | When a meal fails because of the rider, is the cook paid? | Yes. The cook did the work; the cost sits with the party at fault | M04, M08 |
| G6 | Payment succeeds after the held seat has expired | Try to book again; if full, refund automatically | M03 |
| G7 | Cook deductions may exceed their weekly earnings | Carry the negative balance forward; never pay a negative amount | M04 |
| G8 | Who can approve payouts | The person who prepares a payout run cannot approve it | M04 |

### Daily operations

| ID | Gap | Default we build | Module |
|---|---|---|---|
| G9 | Cook forgets to publish a menu | Remind the day before. At cutoff, unrestricted members get "cook's choice"; restricted members get a replacement cook | M02, M05 |
| G10 | Rider registration, assignment and no-shows are missing | Operations create riders and assign routes; a whole route can move to another rider | M06, M13 |
| G11 | Rider and kitchen blame each other, but only "ready" and "pickup" are recorded | Also record when the rider **arrived** at the kitchen | M06, M08 |
| G12 | An offline delivery syncs after operations marked it failed | Keep the event, do not change the order automatically, send to operations review | M06 |
| G13 | Cook reduces capacity below seats already sold, or leaves Dabba | Reduction refused below sold seats. Operations move subscribers when a cook leaves | M02, M03 |
| G14 | One flatmate wants to skip, not the whole flat | Skips can apply to selected members | M03 |
| G15 | Renewal is not described | Reminder 7 and 2 days before the end, manual payment; seat kept until the last day | M03 |
| G16 | Public holidays | Calendar managed by operations. A holiday added after purchase credits the affected meals | M00, M03 |
| G17 | Replacement cook costs less than the original | The difference goes to the customer's wallet, following "pay only for what they get" | M04 |
| G27 | Boxes look the same, so a Jain or allergy meal could be handed to the wrong person | Short label code on each box, matched with the QR code at pickup | M05, M06, M12 |

### Contradictions settled

| ID | Contradiction | Decision |
|---|---|---|
| G18 | Section 5 lists "Skipped" as an order status, but acceptance test 2 says no order is created | Skip before cutoff: no order. Emergency skip after cutoff: order becomes `SKIPPED` |
| G19 | A 10% backup reserve per cook would fail acceptance test 1 (39 of 40 booked, one more must succeed) | The reserve is measured across all cooks and raises an alert; it does not block sales |
| G20 | "Pay only for meals received" against charging for an unreachable customer | The charge stands, as the only exception. The client must accept it, because it bends the public promise |
| G21 | The lunch guarantee against never exceeding capacity | Capacity wins. Customer is credited and compensated |

### Not software, but can block launch

| ID | Gap | Action |
|---|---|---|
| G22 | With 15 cooks, 2,000 subscribers means about **133 meals per cook per day**. With 50 it is 40. The call never settled this | Ask first: it decides whether the launch is possible |
| G23 | Holding customer money in a wallet, GST on food sold through a platform, tax deduction on cook payouts, FSSAI | Client must get advice from a CA or lawyer before launch |
| G24 | Allergy data is personal data | Consent at collection, limited access, deletion on request. See `security-privacy.md` |
| G25 | Pilot customers, cooks and boxes are in WhatsApp and possibly sheets | One-time import. See `delivery-plan.md` |
| G26 | Who answers when the app is down at 11 AM? | Printed route and kitchen lists as fallback. See `delivery-plan.md` |

## 2. Questions for the client

Numbers match section 13 of the requirements; N marks a new question.

| No. | Question | Default if no answer | Blocks |
|---|---|---|---|
| 1 | 15 or 50 cooks? | 50 | Launch plan |
| 2 | Skip cutoff and emergency-skip rule? | 8 PM; 2 per month | M03 rules (config) |
| 3 | Is credit plus compensation acceptable when nobody can cook? | Yes | M07 |
| 4 | Commission percentage? | 15% | Config only |
| 5 | Credits to bank or wallet? | Wallet; bank on request | M04 |
| 6 | Launch date and budget? | None | Team size and scope |
| 7 | City and working days? | One city, Mon to Fri | Config only |
| 8 | Compensation amounts? | See conventions section 7 | Config only |
| 9 | Who employs riders and who pays for their mistakes? | Recorded as recoverable, not deducted | M04 |
| 10 | Box deposit or lost-box charge? | None; only tracked | M06 |
| 11 | Who handles FSSAI and GST? | Client | Launch |
| 12 | Trial length and who pays the cook? | 2 meals, Dabba pays | M03, M04 |
| 13 | Referral reward? | Not built until decided | C13 |
| N1 | Is it acceptable to charge an unreachable customer? | Yes | M08 |
| N2 | Does food for one subscription go to one address? | Yes | M03 |
| N3 | Which languages besides Hindi and English? | Marathi as a placeholder | M11 |
| N4 | Do customers pay a delivery fee? The call does not say | No fee | M04 |
| N5 | What pilot data exists, and in what form? | Spreadsheet import | Rollout |

## 3. Decision log

| Date | Decision | By | Status |
|---|---|---|---|
| 2026-12-16 | Split into 14 modules, each with design, specs, test cases and a conversation file | User asked; split proposed by Claude | For user review |
| 2026-12-16 | One commit per module on `main`; pull request, pipeline and deployment log required | User asked; details proposed by Claude | For user review |
| 2026-12-16 | Defaults G1 to G21 and G27 | Proposed by Claude | For client confirmation |
