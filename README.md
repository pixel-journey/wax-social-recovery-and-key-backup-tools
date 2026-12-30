# Social recovery is a threshold, not a shared seed

> **Trust:** `educational-reference`  
> **Course:** [EDUCATION.md](EDUCATION.md) · hybrid owner submit [docs/RECOVERY-SUBMIT.md](docs/RECOVERY-SUBMIT.md) · plan gates [docs/RECOVERY-PLAN.md](docs/RECOVERY-PLAN.md) · helpers [docs/HELPER-SELF.md](docs/HELPER-SELF.md)

**One-sentence goal:** Score a backup posture, and show that threshold 1 is not recovery, seed sharing is high risk, and a 2-of-3 weight design has three minimal pairs — including one that excludes you.

`2` helpers at threshold `2` is `review`, not `balanced` and not `impossible`. `3` of `3` is `balanced`. Two offline copies, and nothing else, score `25`. One copy scores `0`. [TWO-OF-TWO.md](TWO-OF-TWO.md).

**Code under test:** `npm test`. Does not broadcast `updateauth`. Does not ask for a seed.

`buildHybridOwnerUpdateAuth` builds an unsigned owner authority with **your public key + helper account weights** (threshold ≥ 2). Private keys and seed language are refused. `planSocialRecovery` refuses on-chain propose until posture ≥ 50 and blocking policy risks are cleared. `planHelperList` refuses a helper that is the **same account** as the owner.

Official: [WAX permissions](https://docs.wax.io/build/core-concepts/permissions) · [Security and recovery](https://docs.wax.io/learn/getting-started/security-and-recovery).

## What is true (executed)

| Rule | Result |
| --- | --- |
| Perfect backup posture | score 100 |
| One undrilled copy, owner mixed with daily | score 0 |
| Threshold 1 with 3 helpers | `threshold-1` high |
| Helpers hold full seeds | `seed-sharing` |
| 2-of-3, no seed sharing | `balanced` low |
| Threshold 5 with 2 helpers | `impossible` |
| You alone at the threshold | note `Self alone` |
| `buildHybridOwnerUpdateAuth` threshold 1 | **Refused** |
| Plan with weak posture | `improve-posture` before updateauth |
| Helper name equals owner | **Refused** |

## Related

- [auditor](https://github.com/pixel-journey/wax-account-permission-auditor) — foreign helpers on owner are not the critical self-active bug
- [rotation](https://github.com/pixel-journey/wax-safe-key-rotation-assistant)
- [eosio.msig builder](https://github.com/pixel-journey/wax-multi-sig-proposal-builder-and-simulator) — a named proposal, not this permission weight
- [hardware](https://github.com/pixel-journey/wax-hardware-wallet-integration-patterns)
- [session keys](https://github.com/pixel-journey/wax-wharfkit-session-keys-and-linked-permissions)

```bash
npm test
```

MIT — Pixel Journey
