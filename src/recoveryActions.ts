/**
 * Educational hybrid owner authority for social recovery.
 * Helpers are account@permission weights — not shared seeds.
 * Does not broadcast. Does not generate keys.
 */

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const PUB = /^(PUB_K1_|PUB_R1_|EOS)[A-Za-z0-9]+$/;
const PRIV =
  /PVT_|BEGIN (EC |RSA )?PRIVATE KEY|^5[HJK][1-9A-HJ-NP-Za-km-z]{49}$/i;
const SEED_HINT =
  /\b(seed|mnemonic|recovery phrase|12 words|24 words)\b/i;

export type Helper = {
  actor: string;
  /** Default active — the permission the helper uses to authorize */
  permission?: string;
  weight: number;
};

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

export function refusesSeedSharingLanguage(text: string): boolean {
  return SEED_HINT.test(text);
}

/**
 * Build eosio::updateauth for owner with your key + helper accounts.
 * Threshold must be ≥ 2 for this lab's notion of social recovery.
 */
export function buildHybridOwnerUpdateAuth(input: {
  account: string;
  yourPublicKey: string;
  yourWeight?: number;
  helpers: Helper[];
  threshold: number;
}): { ok: false; reason: string } | { ok: true; actions: ChainAction[]; executed: false; notes: string[] } {
  if (!NAME.test(input.account)) return fail("account must be an Antelope name");
  if (PRIV.test(input.yourPublicKey) || refusesSeedSharingLanguage(input.yourPublicKey)) {
    return fail("owner material must be a public key, not a private key or seed phrase");
  }
  if (!PUB.test(input.yourPublicKey.trim())) {
    return fail("yourPublicKey must look like PUB_K1_ / PUB_R1_ / EOS…");
  }
  const yourWeight = input.yourWeight ?? 1;
  if (!Number.isInteger(yourWeight) || yourWeight < 1) {
    return fail("yourWeight must be a positive integer");
  }
  if (!Number.isInteger(input.threshold) || input.threshold < 2) {
    return fail("threshold must be ≥ 2 for social recovery in this lab (threshold 1 is not multi-party)");
  }
  if (input.helpers.length < 2) {
    return fail("at least two independent helpers are required");
  }

  const accounts: Array<{ permission: { actor: string; permission: string }; weight: number }> = [];
  const seen = new Set<string>();
  for (const h of input.helpers) {
    if (!NAME.test(h.actor)) return fail(`helper actor invalid: ${h.actor}`);
    if (h.actor === input.account) return fail("helper cannot be the same account as owner subject");
    if (!Number.isInteger(h.weight) || h.weight < 1) return fail("helper weight must be a positive integer");
    const perm = h.permission ?? "active";
    const key = `${h.actor}@${perm}`;
    if (seen.has(key)) return fail(`duplicate helper ${key}`);
    seen.add(key);
    accounts.push({
      permission: { actor: h.actor, permission: perm },
      weight: h.weight,
    });
  }

  const maxWeight =
    yourWeight + accounts.reduce((s, a) => s + a.weight, 0);
  if (input.threshold > maxWeight) {
    return fail(`threshold ${input.threshold} exceeds max achievable weight ${maxWeight}`);
  }

  const notes: string[] = [];
  if (yourWeight >= input.threshold) {
    notes.push("Your key alone meets threshold — helpers are optional; single-key loss still hurts");
  }
  const helpersAlone = accounts.reduce((s, a) => s + a.weight, 0);
  if (helpersAlone >= input.threshold && yourWeight < input.threshold) {
    notes.push("Helpers alone can meet threshold without you — intentional social recovery or lower helper weights");
  }
  notes.push("Never give helpers a full seed; they authorize with their own keys via account weights");
  notes.push("Prefer two-step rotation when changing owner — see wax-safe-key-rotation-assistant");

  return {
    ok: true,
    executed: false,
    notes,
    actions: [
      {
        account: "eosio",
        name: "updateauth",
        authorization: [{ actor: input.account, permission: "owner" }],
        data: {
          account: input.account,
          permission: "owner",
          parent: "",
          auth: {
            threshold: input.threshold,
            keys: [{ key: input.yourPublicKey.trim(), weight: yourWeight }],
            accounts,
            waits: [],
          },
        },
      },
    ],
  };
}

/** Seeds are never a recovery transport in this lab. */
export function seedsAreNotTheRecoveryTransport(): true {
  return true;
}
