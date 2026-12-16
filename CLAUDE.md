# Dabba: rules for every agent working in this repo

Dabba is a home-cooked lunch subscription platform. Start at `docs/README.md`.

## Before coding a module
1. Read `docs/conventions.md`, then the module's `design.md`, `specs.md` and `test-cases.md`.
2. Read the `specs.md` of each module it depends on. Use only their public service interface and events.
3. Check `docs/gaps-and-decisions.md` for open questions that affect the module. Build the listed default; do not invent another.
4. Add a "Module started" entry to the module's `conversation.txt` (create the file if missing): who is building it, the task given, and the open questions. Do this before writing any code.

## While coding
- Work only inside your module's folders. A module never reads or writes another module's tables.
- If a spec is wrong or unclear, stop that task, write the question in `conversation.txt`, and ask. Do not silently change behaviour.
- A change to `docs/conventions.md` affects everyone: the user must approve it first.
- Every API added or changed ships with its unit tests in the same change. No test, not done.
- Put a test ID from `test-cases.md` in each test name, e.g. `it('M03-T04 refuses a skip after cutoff')`.

## Before saying a module is done
1. All its tests pass. Report the real output.
2. Update section 3 of `test-cases.md` (required / developed / changed).
3. If behaviour changed, update `design.md` or `specs.md` in the same change.
4. Append an entry to the module's `conversation.txt`.
5. Run `node scripts/check-docs.mjs` and `node scripts/status.mjs`. In section 3, write `Done` in Developed only when the code is written and its tests pass.
6. Ask the user to sign the gate in `SIGNOFFS.md`. Never sign or record a manual test result yourself. Do not start a module before its Spec gate is approved.

## Git and releases
Follow `docs/git-and-release.md`.
- One branch per module. Commit on it after each build task whose tests pass; the squash merge gives one commit per module on `main`.
- Ask before pushing or opening a pull request. Never merge, deploy to production or force push.
- Record every deployment in `DEPLOYMENT_LOG.md`.

## conversation.txt
One per module, plus one in the root for project-wide conversations (planning, shared documents, client answers). Append only. Record each conversation that affects the module: what was asked, what was decided and why, what changed, what is still open. Summarise faithfully; quote the user where wording matters. Never put secrets, OTPs or customer data in it. A change touching several modules gets an entry in each.

Entry format:

    [YYYY-MM-DD] <topic>
    Who: <user / agent>
    Asked: ...
    Decided: ... (why)
    Changed: <files, or none>
    Open: ...

## Never break
1. No cook gets more meals than their capacity.
2. A customer pays only for meals received (exception: customer unreachable, see M08).
3. Every active subscriber gets lunch each working day unless skipped or paused.
4. No meal conflicts with an allergy or Jain need. Missing information counts as unsafe.
5. Every rupee is traceable and the ledger balances.
