import { describe, expect, it } from "vitest";
import {
  buildHybridOwnerUpdateAuth,
  refusesSeedSharingLanguage,
  seedsAreNotTheRecoveryTransport,
} from "./recoveryActions";

describe("recoveryActions", () => {
  it("builds 2-of-3 style owner and refuses anti-patterns", () => {
    const ok = buildHybridOwnerUpdateAuth({
      account: "alice.wam",
      yourPublicKey: "PUB_K1_aliceownerkeyexample0001",
      yourWeight: 1,
      threshold: 2,
      helpers: [
        { actor: "bob.wam", weight: 1 },
        { actor: "carol.wam", weight: 1 },
      ],
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.executed).toBe(false);
      expect(ok.actions[0]!.name).toBe("updateauth");
      const auth = ok.actions[0]!.data.auth as { threshold: number; accounts: unknown[] };
      expect(auth.threshold).toBe(2);
      expect(auth.accounts).toHaveLength(2);
    }

    expect(
      buildHybridOwnerUpdateAuth({
        account: "alice.wam",
        yourPublicKey: "PUB_K1_aliceownerkeyexample0001",
        threshold: 1,
        helpers: [
          { actor: "bob.wam", weight: 1 },
          { actor: "carol.wam", weight: 1 },
        ],
      }).ok
    ).toBe(false);

    expect(
      buildHybridOwnerUpdateAuth({
        account: "alice.wam",
        yourPublicKey: "PVT_K1_SECRET",
        threshold: 2,
        helpers: [
          { actor: "bob.wam", weight: 1 },
          { actor: "carol.wam", weight: 1 },
        ],
      }).ok
    ).toBe(false);

    expect(refusesSeedSharingLanguage("helpers hold the mnemonic seed")).toBe(true);
    expect(seedsAreNotTheRecoveryTransport()).toBe(true);
  });
});
