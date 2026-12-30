import { describe, expect, it } from "vitest";
import {
  MIN_POSTURE_FOR_ONCHAIN,
  planSocialRecovery,
  recoveryPlanHonesty,
} from "./recoveryPlan";
import type { BackupPosture, SocialRecoveryPolicy } from "./types";

const weakPosture: BackupPosture = {
  offlineCopies: 0,
  restoreDrilled: false,
  ownerSeparatedFromDaily: false,
  writtenRunbook: false,
};

const strongPosture: BackupPosture = {
  offlineCopies: 2,
  restoreDrilled: true,
  ownerSeparatedFromDaily: true,
  writtenRunbook: true,
};

const balancedPolicy: SocialRecoveryPolicy = {
  helperCount: 3,
  threshold: 2,
  helpersHoldFullSeeds: false,
  usesMultisigWeights: true,
};

describe("recoveryPlan", () => {
  it("improves posture before on-chain when score is low", () => {
    const plan = planSocialRecovery({
      posture: weakPosture,
      policy: balancedPolicy,
      proposeOnChain: true,
      account: "alice",
      yourPublicKey: "PUB_K1_ABCDEFGH",
      helpers: [
        { actor: "bob", weight: 1 },
        { actor: "carol", weight: 1 },
      ],
      threshold: 2,
    });
    expect(plan.next.step).toBe("improve-posture");
    if (plan.next.step === "improve-posture") {
      expect(plan.next.score).toBeLessThan(MIN_POSTURE_FOR_ONCHAIN);
    }
  });

  it("fixes policy when seeds are shared", () => {
    const plan = planSocialRecovery({
      posture: strongPosture,
      policy: { ...balancedPolicy, helpersHoldFullSeeds: true },
      proposeOnChain: true,
    });
    expect(plan.next.step).toBe("fix-policy");
  });

  it("builds hybrid owner updateauth when gates pass", () => {
    const plan = planSocialRecovery({
      posture: strongPosture,
      policy: balancedPolicy,
      proposeOnChain: true,
      account: "alice",
      yourPublicKey: "PUB_K1_ABCDEFGHJKLMNP",
      helpers: [
        { actor: "bob", weight: 1 },
        { actor: "carol", weight: 1 },
      ],
      threshold: 2,
    });
    expect(plan.next.step).toBe("updateauth-owner");
    if (plan.next.step === "updateauth-owner") {
      expect(plan.next.executed).toBe(false);
      expect(plan.next.actions[0].name).toBe("updateauth");
    }
    expect(recoveryPlanHonesty().seedsAreNotTheRecoveryTransport).toBe(true);
  });
});
