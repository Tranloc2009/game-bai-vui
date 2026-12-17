import {
  MAX_ACTIVE_RULES,
  type ActiveRule,
  type Card,
  type CardOutcome,
} from '../types/game';

export interface RuleTransitionResult {
  nextRules: ActiveRule[];
  expiredRules: ActiveRule[];
  activatedRule: ActiveRule | null;
  replacedRule: ActiveRule | null;
}

/**
 * Advances active rules lifecycle on a committed card transition.
 *
 * Lifecycle invariant:
 * 1. Currently active rules decrement by 1 for the turn just finished.
 * 2. Rules with remainingTurns <= 0 expire and are removed.
 * 3. If the card just completed is a 'rule' card AND was NOT skipped, AND has durationTurns > 0,
 *    it activates with full `durationTurns` (not decremented on the turn it was drawn).
 * 4. Maximum 2 concurrent active rules: adding a 3rd evicts the oldest rule (FIFO).
 *
 * Example: Rule with durationTurns=5 drawn at card #7:
 * - While viewing #7: not yet active.
 * - Advance #7 -> #8: activates with remainingTurns=5 (shown on #8).
 * - #8 -> #9: 4 (shown on #9)
 * - #9 -> #10: 3 (shown on #10)
 * - #10 -> #11: 2 (shown on #11)
 * - #11 -> #12: 1 (shown on #12)
 * - #12 -> #13: 0 -> expires before #13!
 */
export function advanceActiveRules(
  currentRules: readonly ActiveRule[],
  completedCard: Card,
  completedRenderedText: string,
  outcome: CardOutcome,
): RuleTransitionResult {
  const expiredRules: ActiveRule[] = [];
  const surviving: ActiveRule[] = [];

  for (const rule of currentRules) {
    const nextRemaining = rule.remainingTurns - 1;
    if (nextRemaining <= 0) {
      expiredRules.push({ ...rule, remainingTurns: 0 });
    } else {
      surviving.push({ ...rule, remainingTurns: nextRemaining });
    }
  }

  let activatedRule: ActiveRule | null = null;
  let replacedRule: ActiveRule | null = null;

  const shouldActivate =
    completedCard.type === 'rule' &&
    outcome !== 'skip' &&
    typeof completedCard.durationTurns === 'number' &&
    Number.isInteger(completedCard.durationTurns) &&
    completedCard.durationTurns > 0;

  if (shouldActivate) {
    const newRule: ActiveRule = {
      cardId: completedCard.id,
      text: completedRenderedText,
      remainingTurns: completedCard.durationTurns!,
    };

    // Guard against re-activating duplicate cardId if somehow already active
    const deduped = surviving.filter((r) => r.cardId !== newRule.cardId);
    if (deduped.length >= MAX_ACTIVE_RULES) {
      replacedRule = deduped.shift() ?? null;
    }
    deduped.push(newRule);
    activatedRule = newRule;

    return {
      nextRules: deduped,
      expiredRules,
      activatedRule,
      replacedRule,
    };
  }

  return {
    nextRules: surviving,
    expiredRules,
    activatedRule,
    replacedRule,
  };
}
