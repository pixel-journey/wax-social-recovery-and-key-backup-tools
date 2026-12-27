# Social recovery as owner weights — not shared seeds

> **Trust:** `educational-reference`. `src/recoveryActions.ts` does not broadcast.

| Anti-pattern | This lab |
| --- | --- |
| Threshold **1** | **Refused** — any single party can "recover" |
| Helpers hold full **seeds** | **Refused** as a transport; use account weights |
| Private key in the form | **Refused** |
| Fewer than **2** helpers | **Refused** |
| Threshold > max weight | **Refused** |

## Hybrid owner shape

`buildHybridOwnerUpdateAuth` produces one unsigned `eosio::updateauth` on **owner**:

- Your **public** key with weight (default 1)
- Helper rows: `bob.wam@active` weight 1, `carol.wam@active` weight 1
- `threshold: 2` → classic 2-of-3 style (you +1 helper, or both helpers)

`executed` is always **false** until a wallet confirms. Changing owner is sensitive — prefer the **two-step** key rotation course so you never leave owner with only an untested key: [wax-safe-key-rotation-assistant](https://github.com/pixel-journey/wax-safe-key-rotation-assistant).

## Host sketch

```ts
import { buildHybridOwnerUpdateAuth } from "../src/recoveryActions";

const built = buildHybridOwnerUpdateAuth({
  account: "alice.wam",
  yourPublicKey: "PUB_K1_…", // real public key only
  yourWeight: 1,
  threshold: 2,
  helpers: [
    { actor: "bob.wam", weight: 1 },
    { actor: "carol.wam", weight: 1 },
  ],
});
if (!built.ok) throw new Error(built.reason);
// Show built.notes in the UI before confirm
// await session.transact({ actions: built.actions }); // owner permission
```

Named multi-sig *proposals* (propose/approve/exec) are a different tool: [wax-multi-sig-proposal-builder-and-simulator](https://github.com/pixel-journey/wax-multi-sig-proposal-builder-and-simulator).

## What this page will not claim

- That any helper account has agreed offline.
- Live `get_account` verification of weights.
- A seed backup UX (out of scope by design).
- A broadcast from this repository.

Official: [WAX permissions](https://docs.wax.io/build/core-concepts/permissions) · [Security and recovery](https://docs.wax.io/learn/getting-started/security-and-recovery).
