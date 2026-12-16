# M11 Cook app: design

## 1. Purpose
A cook who is not used to apps can see how many meals to make, say when they cannot cook, and trust their pay.

**In scope:** cook screens, languages, large controls.
**Out of scope:** business rules.

## 2. Requirements covered
User side of K1 to K9, section 10 (languages, large buttons), G2, G27.

## 3. Dependencies
Depends on: M01, M02, M04, M05, M07, M09. Used by: cooks.

## 4. Data owned
None on the server. On the phone: tokens, and the last count so it opens in a market without network.

## 5. Key decisions
- **Four large buttons on Home:** Tomorrow's count, Food ready, Can't cook, My money.
- **Copy last week's menu** with one tap. Allergen tags must be confirmed again, because a copied tag may be wrong.
- **WhatsApp also carries the count,** since cooks already use it.
- **Pictures and numbers before text.**

## 6. Flow

| Screen | Shows | Main actions |
|---|---|---|
| Apply | Kitchen, location, photos | Send |
| Home | Today and tomorrow at a glance | Four buttons |
| Count | Total, by dish, Jain and allergy meals highlighted, label codes | Mark seen |
| Pack | Label code, first name, dish | Food ready |
| Can't cook | Day, reason in pictures, meals affected | Confirm |
| Menu | Week by day, tags | Add, copy, confirm tags |
| Capacity and price | Daily maximum, own price, backup switch | Change |
| Offers | Meals, food needs, pay, time left | Accept some or all, decline |
| My money | Week total, commission, deductions with reason, payout | Open a meal |

## 7. Failure handling

| Failure | Behaviour |
|---|---|
| No network | Show saved count with its time |
| "Food ready" sent without network | Saved and sent later, shown as waiting; server also stores the tap time as a claim |
| Menu conflict | "2 customers cannot eat this. Add another dish?" |

## 8. Open questions
N3 (third language). A test with two real cooks before coding is strongly advised.
