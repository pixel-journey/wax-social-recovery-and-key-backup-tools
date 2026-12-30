import { describe, expect, it } from "vitest";
import { analyzeSocialRecovery, scoreBackupPosture } from "./engines";

const clean = { helpersHoldFullSeeds: false, usesMultisigWeights: true };

describe("2-of-2 is possible and still not balanced", () => {
  it("falls through to review, and two copies score 25", () => {
    const two = analyzeSocialRecovery({ helperCount: 2, threshold: 2, ...clean });
    expect(two.map((r) => r.id)).toEqual(["review"]);
    const three = analyzeSocialRecovery({ helperCount: 3, threshold: 3, ...clean });
    expect(three.map((r) => r.id)).toEqual(["balanced"]);
    const over = analyzeSocialRecovery({ helperCount: 2, threshold: 3, ...clean });
    expect(over.map((r) => r.id)).toContain("impossible");
    expect(over.map((r) => r.id)).not.toContain("balanced");
    expect(
      scoreBackupPosture({
        offlineCopies: 2,
        restoreDrilled: false,
        ownerSeparatedFromDaily: false,
        writtenRunbook: false,
      }).score,
    ).toBe(25);
    expect(
      scoreBackupPosture({
        offlineCopies: 1,
        restoreDrilled: false,
        ownerSeparatedFromDaily: false,
        writtenRunbook: false,
      }).score,
    ).toBe(0);
  });
});
