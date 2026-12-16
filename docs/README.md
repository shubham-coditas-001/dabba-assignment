# Dabba build documents

**Source of truth for scope:** `Dabba_Requirements.md` (draft, client has not confirmed it).
**Status:** documents ready for review; no product code yet.

## Shared documents

| Document | Use it for |
|---|---|
| [conventions.md](conventions.md) | Stack, folders, money, time, API style, order statuses, events, config. All modules follow it |
| [gaps-and-decisions.md](gaps-and-decisions.md) | What the requirements missed, the default we build, and questions for the client |
| [traceability.md](traceability.md) | Which module and tests cover each requirement |
| [delivery-plan.md](delivery-plan.md) | Pilot data, rollout, go-live, monitoring, incident runbook |
| [git-and-release.md](git-and-release.md) | Branches, commits, pull requests, pipeline, deployment log |
| [status.md](status.md) | What is developed, tested, live and accepted (generated) |
| [fde-workflow.md](fde-workflow.md) | The whole workflow, and how to explain it |
| [../SIGNOFFS.md](../SIGNOFFS.md) | Who confirmed each stage, with evidence |
| [security-privacy.md](security-privacy.md) | Access by role, personal data, threats, compliance checks |

## Modules

Each folder in `modules/` has the same four files: `design.md` (why and how), `specs.md` (what to build), `test-cases.md` (how we verify it) and `conversation.txt` (what was discussed).

| Module | Owns | Depends on | Phase |
|---|---|---|---|
| M00-platform | Config, calendar, outbox, audit, jobs, errors, file storage | none | 1 |
| M01-accounts | Users, OTP, roles, members, addresses | M00 | 1 |
| M02-cooks-menus | Cooks, menus, capacity, food safety check, discovery | M00, M01 | 1 |
| M03-subscriptions | Subscriptions, skips, pauses, trials, renewal, referral | M01, M02, M04 | 1, 2 |
| M04-payments-ledger | Payments, wallet, ledger, payouts, reconciliation | M00, M01 | 1, 3 |
| M05-orders | Nightly cutoff, orders, status machine, live board | M01, M02, M03 | 2 |
| M06-delivery-boxes | Riders, routes, delivery events, boxes | M01, M02, M05 | 2 |
| M07-reassignment | Replacement cook matching and offers | M01, M02, M05, M09 | 3 |
| M08-issues-ratings | Complaints, fault, compensation, ratings | M04, M05, M06 | 3 |
| M09-notifications-alerts | Push, SMS, WhatsApp, operations alerts | M00, M01 | 1, 2 |
| M10-customer-app | Customer mobile app | M01 to M05, M08, M09 | 1 to 3 |
| M11-cook-app | Cook mobile app | M01, M02, M04, M05, M07, M09 | 1 to 3 |
| M12-rider-app | Rider mobile app, offline | M01, M06, M09 | 2 |
| M13-ops-dashboard | Operations and finance web app | all backend modules | 1 to 3 |

## Build order

Modules in the same wave can be built by separate agents at the same time.

| Wave | Modules | Gate before the next wave |
|---|---|---|
| 0 | M00 | Shared contracts published in `packages/contracts` |
| 1 | M01, M09 (sending) | Login works for all roles |
| 2 | M02, M04 (payments, ledger) | Capacity race test and ledger balance test pass |
| 3 | M03; first screens of M10, M11, M13 | A customer can subscribe and pay without overbooking |
| 4 | M05 | Cutoff job is safe to run twice |
| 5 | M06, M12, M09 (alerts), M13 live board | A full day runs without WhatsApp: small pilot can start |
| 6 | M07, M08, M04 (payouts, reconciliation), remaining screens | Bad days handled, books tally: public launch |

Phase 4 items (referral C13, smarter ranking, route optimisation) come after launch.

## Giving a module to a sub-agent

> Build module `modules/MXX-name`. Follow `CLAUDE.md`. Work through the tasks in `specs.md` section 5 in order, writing the tests from `test-cases.md` for each. Add a "Module started" entry to `conversation.txt` first. Finish by updating `test-cases.md` section 3 and `conversation.txt`.
