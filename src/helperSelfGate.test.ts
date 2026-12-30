import { describe, expect, it } from "vitest";
import { planHelperList, selfIsNotAHelper } from "./helperSelfGate";

describe("helperSelfGate", () => {
  it("accepts foreign helpers and refuses self", () => {
    const ok = planHelperList({
      ownerAccount: "alice",
      helpers: [
        { account: "bob", weight: 1 },
        { account: "carol", weight: 1 },
      ],
      threshold: 2,
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.executed).toBe(false);

    expect(
      planHelperList({
        ownerAccount: "alice",
        helpers: [{ account: "alice", weight: 1 }],
        threshold: 2,
      }).ok
    ).toBe(false);

    expect(selfIsNotAHelper()).toBe(true);
  });
});
