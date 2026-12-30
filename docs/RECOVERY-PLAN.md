# Social recovery plan

> **Trust:** `educational-reference`. `src/recoveryPlan.ts` does not broadcast and does not collect seeds.

| Gate | Outcome |
| --- | --- |
| Backup posture score < **50** | `improve-posture` (drill, copies, owner split, runbook) |
| Blocking policy risk (`threshold-1`, `seed-sharing`, `impossible`, `few-helpers`) | `fix-policy` |
| Gates pass + `proposeOnChain` | `updateauth-owner` via hybrid weights |

Helpers are **account@permission weights**, not shared mnemonics — [RECOVERY-SUBMIT.md](RECOVERY-SUBMIT.md).

```ts
const plan = planSocialRecovery({
  posture: { offlineCopies: 2, restoreDrilled: true, ownerSeparatedFromDaily: true, writtenRunbook: true },
  policy: { helperCount: 3, threshold: 2, helpersHoldFullSeeds: false, usesMultisigWeights: true },
  proposeOnChain: true,
  account: "alice",
  yourPublicKey: "PUB_K1_…",
  helpers: [
    { actor: "bob", weight: 1 },
    { actor: "carol", weight: 1 },
  ],
  threshold: 2,
});
```

Prefer [key rotation](https://github.com/pixel-journey/wax-safe-key-rotation-assistant) when changing owner so you never leave a single untested key. Named `eosio.msig` proposals are a different tool: [msig builder](https://github.com/pixel-journey/wax-multi-sig-proposal-builder-and-simulator).

## What this page will not claim

- Live helper agreement offline.
- That score 50 is "safe enough" for every account.
- A broadcast from this repository.
