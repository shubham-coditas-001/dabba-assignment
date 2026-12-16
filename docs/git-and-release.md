# Git, pull requests and deployment

How work moves from a module to production. GitHub and GitHub Actions are assumed; the hosting provider is not chosen yet.

## 1. Branches

| Branch | Use | Rule |
|---|---|---|
| `main` | Always deployable | Protected: changes only through a pull request |
| `module/M05-orders` | Building one module | One branch per module, created when the module starts |
| `fix/M05-short-name` | A bug fix after merge | Branch from `main` |
| `docs/short-name` | Shared documents only | Branch from `main` |

A module that a wave needs must be merged before the next wave starts (see `docs/README.md`).

## 2. Commits

**Rule: one commit on `main` for every finished module.**

- On the module branch, commit after each build task in `specs.md` section 5, once its tests pass. These are save points.
- The pull request is **squash merged**, so `main` gets one clean commit per module, easy to read and to revert.
- Module branches in the same wave stay separate. Never mix two modules in one commit.

Message format:

    M05: add cutoff job

    Why it was needed, in one or two lines.
    Requirements: K4, O1
    Tests: M05-T01, M05-T02

Never commit: failing tests, secrets, `.env` files, real customer data, or unrelated changes.

## 3. Pull requests

Open one when the module meets "Done when" in its `specs.md`. The template in `.github/pull_request_template.md` fills in the checklist.

| Check | Who |
|---|---|
| CI passes | Automatic |
| Code read and approved by a person who did not write it | Reviewer |
| Second, careful review for money, login, allergies, capacity or offline sync (M01 to M07, M12) | Senior reviewer |
| Change to `docs/conventions.md` approved | User |

Claude may review but does not count as the human approval. A person merges.

## 4. Pipeline

| Stage | Runs when | Steps | If it fails |
|---|---|---|---|
| 1. Check | Every pull request and push to `main` | Document check, install, lint, type check, unit and integration tests, build, secret and dependency scan | Cannot merge |
| 2. Staging | Merge to `main` | Build once and tag with the commit, back up, migrate, deploy, smoke test, flow tests | Roll back; fix before any other merge |
| 3. Production | A person approves the staging build | Deploy the **same build**, migrate, smoke test, watch for 30 minutes | Roll back |
| Mobile apps | Release tag `app-vX.Y.Z` | Build, internal testers, then gradual store rollout | Stop the rollout; server keeps supporting the old version |

**Release rules**
- No production release from 19:30 to 21:00 (cutoff) or 06:00 to 14:00 (delivery) IST. Urgent fixes need approval from the on-call person.
- Not on Friday afternoon or the day before a holiday.
- Migrations only add first; remove old columns in a later release. This keeps rollback safe.
- Smoke test: health check, login, read a menu, read today's board, ledger sums to zero.

**Rollback:** redeploy the previous build. Do not undo a migration or restore a backup without approval, because new orders and payments could be lost.

## 5. Deployment log

Every staging and production deployment, including failed ones and rollbacks, gets a row in `DEPLOYMENT_LOG.md` in the root.

- The pipeline records version, time, environment, person and result automatically, as a GitHub deployment record and a saved job log.
- The person who approved the release adds the row to `DEPLOYMENT_LOG.md` through a small pull request the same day. The pipeline does not push to `main`.
- Application logs are separate: JSON with a request ID, no personal data, kept for 30 days.

## 6. What Claude may do

| Action | Permission |
|---|---|
| Create a module branch and commit to it after tests pass | Yes |
| Push, open a pull request | Ask first |
| Merge, approve, deploy to production, force push, change secrets | Never; a person does it |

## 7. Still to decide

| No. | Question | Suggested |
|---|---|---|
| D1 | GitHub account or organisation, private repository? | Company organisation, private |
| D2 | Hosting provider? | An Indian region; managed PostgreSQL and Redis |
| D3 | Who reviews and who approves production? | Two named people |
| D4 | May the call recording transcript be stored in the repository? | No; keep it outside because it names people |

D1 blocks the first push. D2 and D3 block stage 2 and 3. Coding can start without them.
