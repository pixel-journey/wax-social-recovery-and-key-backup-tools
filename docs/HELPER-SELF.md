# Helpers are other accounts

> **Trust:** `educational-reference`. `src/helperSelfGate.ts` does not broadcast.

| Input | Result |
| --- | --- |
| Helper name equals owner | **Refused** (self-control) |
| Duplicate helper | **Refused** |
| Threshold < 2 | **Refused** |
| Weight sum < threshold | **Refused** |

Putting the same account on its own owner authority is the pattern the [permission auditor](https://github.com/pixel-journey/wax-account-permission-auditor) treats as high risk. Social recovery uses **foreign** helper accounts (or distinct keys), not `alice` helping `alice`.

Pairs with [RECOVERY-PLAN.md](RECOVERY-PLAN.md) and [RECOVERY-SUBMIT.md](RECOVERY-SUBMIT.md).

## What this page will not claim

- That any named helper is trustworthy offline.
- A seed-sharing scheme.
- A broadcast from this repository.
