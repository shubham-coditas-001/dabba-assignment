# The FDE workflow, and how to explain it

## 1. In 30 seconds

> "I turn a client conversation into working software, and I can prove every step. Each thing the client asked for gets an ID. That ID follows it through the spec, the code, the tests and the release. At any time I can show what is built, what is tested, what is live and what the client accepted. Claude writes much of the code; people make the decisions and approve each stage."

## 2. The stages

| Stage | Question it answers | Output | Who confirms |
|---|---|---|---|
| 1. Discover | What does the client need? | Call transcript, `Dabba_Requirements.md` | Client |
| 2. Find gaps | What did nobody say? | `docs/gaps-and-decisions.md` | Client |
| 3. Design | How will we build it, in which order? | `docs/`, `design.md`, `specs.md`, `test-cases.md` | FDE: **Spec** gate |
| 4. Build | Is it made as specified? | Module branch, code and unit tests | Automatic checks |
| 5. Review | Is it correct and safe? | Pull request, one commit on `main` | Reviewer, then FDE: **Built** gate |
| 6. Staging | Does it work with everything else? | Staging version, flow tests | FDE: **Staging** gate |
| 7. Go live | Does it work for real users? | `DEPLOYMENT_LOG.md` | Approver: **Live** gate |
| 8. Accept | Is the client happy? | Demo, `SIGNOFFS.md` | Client: **Client** gate |
| 9. Learn | What changed? | `conversation.txt`, updated specs | FDE |

A change request goes back to stage 2. It never goes straight into code.

## 3. Follow one requirement

The best way to explain the workflow is one real example: **"Customer can skip a day."**

| Step | Where to look |
|---|---|
| Client said: "they should be able to skip a day" | Call transcript |
| It became requirement **C4** | `Dabba_Requirements.md` section 4.1 |
| Gap found: what if only one flatmate skips? (**G14**) | `docs/gaps-and-decisions.md` |
| Rules: 8 PM cutoff, credit to the wallet | `modules/M03-subscriptions/specs.md` |
| Proof: skip at 19:59:59 works, at 20:00:00 is refused (**M03-T04**) | `modules/M03-subscriptions/test-cases.md` |
| Built, tested and live? | `docs/status.md`, row C4 |
| When was it released, and by whom? | `DEPLOYMENT_LOG.md` |
| Who accepted it? | `SIGNOFFS.md` |

## 4. Five-minute walkthrough

| Minute | Show | Say |
|---|---|---|
| 0 to 1 | Call transcript | "The client told us problems, not features." |
| 1 to 2 | `docs/gaps-and-decisions.md` | "Before coding, I looked for what was missing. 15 or 50 cooks decides whether launch is possible." |
| 2 to 3 | One module folder | "Every module has the same four files, so any person or agent can pick it up." |
| 3 to 4 | Requirement C4, as above | "I can follow one sentence from the client all the way to production." |
| 4 to 5 | `docs/status.md` | "Nothing is called done because someone said so. The report counts tests that passed." |

## 5. Change the words for the listener

| Listener | Cares about | Lead with |
|---|---|---|
| Client founder | Will it work, and when? | Gaps, demo, status |
| Client operations or finance | Will my bad day be handled? | One example: cook cancels, or month-end tally |
| Engineer | Can I build from this? | Conventions, specs, tests |
| Manager | Risk and control | Gates, review, rollback |
| Interviewer or assessor | How you think | One gap you found and why it mattered |

## 6. Likely questions

| Question | Answer |
|---|---|
| Claude writes the code, so what do you do? | I decide what to build, find what is missing, check the risky parts and own the result |
| How do you know the code is right? | Tests are agreed before coding, checks run automatically, and a person reviews |
| What if the requirement changes? | Update the gap log and spec first, then tests, then code. The conversation file says why |
| What if a release fails? | Restore the previous version, log it, then fix it |
| Why so many documents for one project? | Each answers a different question. Agents start each session fresh, so written context replaces memory |

## 7. FDE routine

| When | Do |
|---|---|
| Start of day | Run `node scripts/status.mjs`; read warnings |
| Before a module | Read its spec; sign the Spec gate |
| Before a merge | Read the code and test output |
| After a deployment | Check the log row and try it yourself |
| Weekly | Show the client the status report and open questions |
