/**
 * Flags on weighted social recovery designs.
 * Threshold 1 is high risk. No updateauth is broadcast.
 */

import {
  type WeightParty,
  canReachThreshold,
  totalWeight,
} from "./thresholdMath";

/** Threshold 1 means any single positive-weight party can act alone. High risk. */
export function isThresholdOneHighRisk(threshold: number): boolean {
  return threshold === 1;
}

/** True when the self party alone meets the threshold. */
export function selfAloneMeets(
  parties: WeightParty[],
  threshold: number
): boolean {
  const self = parties.find((p) => p.isSelf);
  if (!self) return false;
  return canReachThreshold(parties, threshold, [self.id]);
}

/** True when helpers (non-self) can meet the threshold without the owner. */
export function helpersAloneMeets(
  parties: WeightParty[],
  threshold: number
): boolean {
  const helperIds = parties.filter((p) => !p.isSelf).map((p) => p.id);
  if (helperIds.length === 0) return false;
  return canReachThreshold(parties, threshold, helperIds);
}

/** True when no subset can meet the threshold (impossible design). */
export function isImpossibleThreshold(
  parties: WeightParty[],
  threshold: number
): boolean {
  return threshold > totalWeight(parties);
}

/** Count of parties that each meet the threshold alone. */
export function singlePartyControlCount(
  parties: WeightParty[],
  threshold: number
): number {
  return parties.filter((p) => p.weight >= threshold && threshold > 0).length;
}

/** True when helpers exist and threshold is greater than any single party weight. */
export function needsCollusion(
  parties: WeightParty[],
  threshold: number
): boolean {
  if (parties.length < 2 || threshold <= 0) return false;
  if (isImpossibleThreshold(parties, threshold)) return false;
  return singlePartyControlCount(parties, threshold) === 0;
}
