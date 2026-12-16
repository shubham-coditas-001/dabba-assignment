# Sign-offs

A named person confirms each stage, with evidence. Oldest first; add new rows at the bottom of each table. Claude never signs.

| Gate | Confirms | Evidence needed |
|---|---|---|
| Spec | We are building the right thing | Design, specs and test cases read; blocking questions answered |
| Built | It works as specified | Merged pull request; all module tests pass |
| Staging | It works with the other modules | Staging version; flow tests; FDE tried it by hand |
| Live | It works for real users | Deployment log row; smoke test; 30-minute watch |
| Client | The client accepts it | Demo date and the client's written confirmation |

Decision is `Approved` or `Rejected`. The newest row for a module and gate counts.

## Gate decisions

| Date | Modules | Gate | Decision | By | Evidence |
|---|---|---|---|---|---|

## Manual test results

For tests that cannot be automated, such as restarting a phone. Result is `Pass` or `Fail`.

| Date | Test ID | Result | By | Evidence |
|---|---|---|---|---|
