# 2-of-2 is possible. It is not called balanced.

Impossible means the threshold is strictly above the helper count. Equal is allowed. Balanced also requires at least `3` helpers.

| Helpers | Threshold | Result |
| --- | --- | --- |
| `2` | `2` | `review` |
| `3` | `3` | `balanced` |
| `2` | `3` | `impossible` |

Two offline copies, with nothing else done, score `25`. One copy scores `0`. The copy check is `>= 2`, so the second copy is the one that starts the score.

This file does not call `updateauth`.
