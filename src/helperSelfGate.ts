/**
 * Educational gate: a recovery helper account must not be the account itself.
 * Does not broadcast. Does not hold seeds.
 *
 * Putting alice@active on alice@owner is the self-control pattern the auditor
 * flags. Helpers are foreign accounts (or distinct keys), not the same name.
 */

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;

export type HelperAccount = { account: string; weight: number };

export function planHelperList(input: {
  ownerAccount: string;
  helpers: HelperAccount[];
  threshold: number;
}):
  | { ok: false; reason: string }
  | {
      ok: true;
      helpers: HelperAccount[];
      threshold: number;
      executed: false;
      notes: string[];
    } {
  if (!NAME.test(input.ownerAccount)) {
    return { ok: false, reason: "owner account must be an Antelope name" };
  }
  if (!Number.isInteger(input.threshold) || input.threshold < 2) {
    return { ok: false, reason: "threshold must be an integer ≥ 2 for social recovery" };
  }
  if (input.helpers.length === 0) {
    return { ok: false, reason: "at least one helper account is required" };
  }

  const seen = new Set<string>();
  let weightSum = 0;
  for (const h of input.helpers) {
    if (!NAME.test(h.account)) {
      return { ok: false, reason: `helper ${h.account} is not an Antelope name` };
    }
    if (h.account === input.ownerAccount) {
      return {
        ok: false,
        reason: "refuses helper that is the same account as the owner (self-control)",
      };
    }
    if (seen.has(h.account)) {
      return { ok: false, reason: `duplicate helper ${h.account}` };
    }
    seen.add(h.account);
    if (!Number.isInteger(h.weight) || h.weight < 1) {
      return { ok: false, reason: "each helper weight must be a positive integer" };
    }
    weightSum += h.weight;
  }

  if (weightSum < input.threshold) {
    return {
      ok: false,
      reason: "helper weights sum below threshold — recovery would be impossible",
    };
  }

  return {
    ok: true,
    executed: false,
    helpers: input.helpers,
    threshold: input.threshold,
    notes: [
      "Helpers are accounts, not shared seeds.",
      "Combine with your own key weights in the hybrid owner auth builder.",
    ],
  };
}

export function selfIsNotAHelper(): true {
  return true;
}
