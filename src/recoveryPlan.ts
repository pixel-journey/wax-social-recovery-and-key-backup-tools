/**
 * Educational recovery plan: posture + policy → optional hybrid owner updateauth.
 * Does not broadcast. Does not ask for seeds.
 */

import {
  analyzeSocialRecovery,
  scoreBackupPosture,
} from "./engines";
import {
  buildHybridOwnerUpdateAuth,
  seedsAreNotTheRecoveryTransport,
  type ChainAction,
  type Helper,
} from "./recoveryActions";
import type {
  BackupPosture,
  RecoveryRisk,
  SocialRecoveryPolicy,
} from "./types";

export type RecoveryPlanNext =
  | {
      step: "improve-posture";
      score: number;
      executed: false;
      reasons: string[];
    }
  | {
      step: "fix-policy";
      risks: RecoveryRisk[];
      executed: false;
    }
  | {
      step: "updateauth-owner";
      actions: ChainAction[];
      notes: string[];
      executed: false;
    }
  | { step: "blocked"; reason: string; executed: false };

const BLOCKING = new Set([
  "threshold-1",
  "seed-sharing",
  "impossible",
  "few-helpers",
]);

/** Minimum educational backup score before suggesting on-chain owner change. */
export const MIN_POSTURE_FOR_ONCHAIN = 50;

export function planSocialRecovery(input: {
  posture: BackupPosture;
  policy: SocialRecoveryPolicy;
  /** When true, attempt hybrid owner builder after gates. */
  proposeOnChain: boolean;
  account?: string;
  yourPublicKey?: string;
  yourWeight?: number;
  helpers?: Helper[];
  threshold?: number;
}): { ok: true; next: RecoveryPlanNext } {
  const scored = scoreBackupPosture(input.posture);
  if (scored.score < MIN_POSTURE_FOR_ONCHAIN) {
    return {
      ok: true,
      next: {
        step: "improve-posture",
        score: scored.score,
        executed: false,
        reasons: scored.items.filter((i) => !i.passed).map((i) => i.label),
      },
    };
  }

  const risks = analyzeSocialRecovery(input.policy);
  const blocking = risks.filter((r) => BLOCKING.has(r.id));
  if (blocking.length > 0) {
    return {
      ok: true,
      next: { step: "fix-policy", risks: blocking, executed: false },
    };
  }

  if (!input.proposeOnChain) {
    return {
      ok: true,
      next: {
        step: "fix-policy",
        risks: risks.filter((r) => r.level !== "low"),
        executed: false,
      },
    };
  }

  if (!input.account || !input.yourPublicKey || !input.helpers || input.threshold == null) {
    return {
      ok: true,
      next: {
        step: "blocked",
        reason:
          "on-chain plan needs account, yourPublicKey, helpers, and threshold",
        executed: false,
      },
    };
  }

  const built = buildHybridOwnerUpdateAuth({
    account: input.account,
    yourPublicKey: input.yourPublicKey,
    yourWeight: input.yourWeight,
    helpers: input.helpers,
    threshold: input.threshold,
  });
  if (!built.ok) {
    return {
      ok: true,
      next: { step: "blocked", reason: built.reason, executed: false },
    };
  }

  return {
    ok: true,
    next: {
      step: "updateauth-owner",
      actions: built.actions,
      notes: built.notes,
      executed: false,
    },
  };
}

export function recoveryPlanHonesty(): {
  seedsAreNotTheRecoveryTransport: true;
  minPosture: number;
} {
  return {
    seedsAreNotTheRecoveryTransport: seedsAreNotTheRecoveryTransport(),
    minPosture: MIN_POSTURE_FOR_ONCHAIN,
  };
}
