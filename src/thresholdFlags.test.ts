import { describe, expect, it } from "vitest";
import type { WeightParty } from "./thresholdMath";
import {
  helpersAloneMeets,
  isImpossibleThreshold,
  isThresholdOneHighRisk,
  needsCollusion,
  selfAloneMeets,
  singlePartyControlCount,
} from "./thresholdFlags";

const parties: WeightParty[] = [
  { id: "self", label: "Self", weight: 1, isSelf: true },
  { id: "bob", label: "Bob", weight: 1 },
  { id: "carol", label: "Carol", weight: 1 },
];

describe("threshold flags", () => {
  it("marks threshold 1 as high risk and detects helper-only recovery", () => {
    expect(isThresholdOneHighRisk(1)).toBe(true);
    expect(isThresholdOneHighRisk(2)).toBe(false);
    expect(selfAloneMeets(parties, 1)).toBe(true);
    expect(helpersAloneMeets(parties, 2)).toBe(true);
    expect(needsCollusion(parties, 2)).toBe(true);
    expect(singlePartyControlCount(parties, 1)).toBe(3);
    expect(isImpossibleThreshold(parties, 4)).toBe(true);
  });
});
