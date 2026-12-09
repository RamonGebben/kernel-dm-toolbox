import { z } from 'zod';
import {
  createCustomCreatureInputSchema,
  CUSTOM_CREATURE_ACTION_TYPES,
  type CreateCustomCreatureInput,
} from '~/server/trpc/schemas/customCreatures';
import {
  experienceByChallengeRating,
  fractionalChallengeRatingLabels,
} from '~/content/challengeRating';
import type { CustomCreatureFormValues } from '~/molecules/CustomCreatureForm';
import { toCustomCreatureFormValues } from '~/molecules/CustomCreatureForm/toCustomCreatureFormValues';

export type ParseCreatureJsonResult =
  { ok: true; values: CustomCreatureFormValues } | { ok: false; error: string };

const CHALLENGE_RATINGS = Object.keys(experienceByChallengeRating).map(Number);

const FRACTION_TO_CR = new Map<string, number>(
  fractionalChallengeRatingLabels.map(([value, label]) => [label, value]),
);

const isValidJsonSyntax = (text: string): boolean => {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
};

const stripMarkdownCodeFences = (raw: string): string => {
  const trimmed = raw.trim();
  if (trimmed.startsWith('{')) return trimmed;

  const blocks = [
    ...trimmed.matchAll(/```(?:[a-z0-9_-]+(?=\s))?\s*([\s\S]*?)```/gi),
  ].map(match => match[1]?.trim() ?? '');

  // When the entire input is one fenced block, a non-greedy regex stops early
  // if a description string contains triple backticks; try the full outer
  // block too and prefer whichever candidate parses as JSON.
  const outerMatch = trimmed.match(
    /^```(?:[a-z0-9_-]+(?=\s))?\s*([\s\S]*)\s*```$/i,
  );
  const candidates = [
    ...blocks.filter(block => block.startsWith('{')),
    ...(outerMatch?.[1] ? [outerMatch[1].trim()] : []),
    ...blocks,
  ];

  const validCandidate = candidates.find(isValidJsonSyntax);
  if (validCandidate !== undefined) return validCandidate;

  return candidates[0] ?? trimmed;
};

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * LLMs frequently emit `null` for absent optional fields (`"swim": null`,
 * `"attack": null`). Converting `null` to `undefined` lets the Zod schema treat
 * them identically to omitted keys while still rejecting `null` on required
 * fields.
 */
const nullsToUndefined = (value: unknown): unknown => {
  if (value === null) return undefined;
  if (Array.isArray(value)) return value.map(nullsToUndefined);
  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, entry]) => entry !== null)
        .map(([key, entry]) => [key, nullsToUndefined(entry)]),
    );
  }
  return value;
};

const normalizeChallengeRating = (value: unknown): unknown => {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string') return value;

  const cleaned = value
    .trim()
    .replace(/^cr\s+/i, '')
    .trim();
  const fraction = FRACTION_TO_CR.get(cleaned);
  if (fraction !== undefined) return fraction;

  if (cleaned === '') return value;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : value;
};

const normalizeActionType = (value: unknown): unknown => {
  if (typeof value !== 'string') return value;
  return value
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_');
};

const CHALLENGE_RATING_ERROR =
  'Not a valid challenge rating (use 0, 1/8, 1/4, 1/2, or an integer 1–30).';

const flexibleChallengeRatingSchema = z.preprocess(
  normalizeChallengeRating,
  z
    .number({ error: CHALLENGE_RATING_ERROR })
    .refine(value => CHALLENGE_RATINGS.includes(value), {
      message: CHALLENGE_RATING_ERROR,
    }),
);

const importActionSchema = createCustomCreatureInputSchema.shape.actions
  .unwrap()
  .element.extend({
    actionType: z.preprocess(
      normalizeActionType,
      z.enum(CUSTOM_CREATURE_ACTION_TYPES),
    ),
  });

const importCreatureSchema = createCustomCreatureInputSchema.extend({
  challengeRating: flexibleChallengeRatingSchema,
  passivePerception: z.number().int().min(0).max(40).optional(),
  actions: z.array(importActionSchema).default([]),
});

const defaultPassivePerception = (
  wisdomScore: number,
  perceptionBonus: number | undefined,
): number => {
  const raw = 10 + (perceptionBonus ?? Math.floor((wisdomScore - 10) / 2));
  return Math.max(0, Math.min(40, raw));
};

const formatZodError = (error: z.ZodError): string => {
  const firstIssues = error.issues.slice(0, 3).map(issue => {
    const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
    return `${path}${issue.message}`;
  });
  const remaining = error.issues.length - firstIssues.length;
  const suffix = remaining > 0 ? ` (+${remaining} more)` : '';
  return `${firstIssues.join('; ')}${suffix}`;
};

const toFormValuesFromCreateInput = (
  input: CreateCustomCreatureInput,
): CustomCreatureFormValues =>
  toCustomCreatureFormValues({
    creature: {
      slug: 'imported-json',
      name: input.name,
      size: input.size,
      type: input.type,
      alignment: input.alignment,
      armorClass: input.armorClass,
      armorDetail: input.armorDetail ?? null,
      hitPoints: input.hitPoints,
      hitDice: input.hitDice,
      initiativeBonus: input.initiativeBonus ?? null,
      challengeRating: input.challengeRating,
      abilityScoreStrength: input.abilityScoreStrength,
      abilityScoreDexterity: input.abilityScoreDexterity,
      abilityScoreConstitution: input.abilityScoreConstitution,
      abilityScoreIntelligence: input.abilityScoreIntelligence,
      abilityScoreWisdom: input.abilityScoreWisdom,
      abilityScoreCharisma: input.abilityScoreCharisma,
      savingThrowStrength: input.savingThrowStrength ?? null,
      savingThrowDexterity: input.savingThrowDexterity ?? null,
      savingThrowConstitution: input.savingThrowConstitution ?? null,
      savingThrowIntelligence: input.savingThrowIntelligence ?? null,
      savingThrowWisdom: input.savingThrowWisdom ?? null,
      savingThrowCharisma: input.savingThrowCharisma ?? null,
      skillBonusAcrobatics: input.skillBonusAcrobatics ?? null,
      skillBonusAnimalHandling: input.skillBonusAnimalHandling ?? null,
      skillBonusArcana: input.skillBonusArcana ?? null,
      skillBonusAthletics: input.skillBonusAthletics ?? null,
      skillBonusDeception: input.skillBonusDeception ?? null,
      skillBonusHistory: input.skillBonusHistory ?? null,
      skillBonusInsight: input.skillBonusInsight ?? null,
      skillBonusIntimidation: input.skillBonusIntimidation ?? null,
      skillBonusInvestigation: input.skillBonusInvestigation ?? null,
      skillBonusMedicine: input.skillBonusMedicine ?? null,
      skillBonusNature: input.skillBonusNature ?? null,
      skillBonusPerception: input.skillBonusPerception ?? null,
      skillBonusPerformance: input.skillBonusPerformance ?? null,
      skillBonusPersuasion: input.skillBonusPersuasion ?? null,
      skillBonusReligion: input.skillBonusReligion ?? null,
      skillBonusSleightOfHand: input.skillBonusSleightOfHand ?? null,
      skillBonusStealth: input.skillBonusStealth ?? null,
      skillBonusSurvival: input.skillBonusSurvival ?? null,
      walk: input.walk ?? null,
      swim: input.swim ?? null,
      fly: input.fly ?? null,
      climb: input.climb ?? null,
      burrow: input.burrow ?? null,
      hover: input.hover,
      darkvisionRange: input.darkvisionRange ?? null,
      blindsightRange: input.blindsightRange ?? null,
      tremorsenseRange: input.tremorsenseRange ?? null,
      truesightRange: input.truesightRange ?? null,
      telepathyRange: input.telepathyRange ?? null,
      passivePerception: input.passivePerception,
      damageImmunitiesDisplay: input.damageImmunitiesDisplay ?? null,
      damageResistancesDisplay: input.damageResistancesDisplay ?? null,
      damageVulnerabilitiesDisplay: input.damageVulnerabilitiesDisplay ?? null,
      conditionImmunitiesDisplay: input.conditionImmunitiesDisplay ?? null,
      languagesDesc: input.languagesDesc ?? null,
    },
    traits: input.traits.map(trait => ({
      name: trait.name,
      desc: trait.desc,
      type: trait.type ?? null,
    })),
    actions: input.actions.map(action => ({
      name: action.name,
      desc: action.desc,
      actionType: action.actionType,
      legendaryActionCost: action.legendaryActionCost ?? null,
      attack: action.attack
        ? {
            name: action.attack.name,
            attackType: action.attack.attackType ?? null,
            toHitMod: action.attack.toHitMod ?? null,
            reach: action.attack.reach ?? null,
            range: action.attack.range ?? null,
            longRange: action.attack.longRange ?? null,
            targetCreatureOnly: action.attack.targetCreatureOnly,
            damageDieCount: action.attack.damageDieCount ?? null,
            damageDieType: action.attack.damageDieType ?? null,
            damageBonus: action.attack.damageBonus ?? null,
            damageType: action.attack.damageType ?? null,
            extraDamageDieCount: action.attack.extraDamageDieCount ?? null,
            extraDamageDieType: action.attack.extraDamageDieType ?? null,
            extraDamageBonus: action.attack.extraDamageBonus ?? null,
            extraDamageType: action.attack.extraDamageType ?? null,
          }
        : null,
    })),
  });

/**
 * Parses AI-generated or hand-written creature JSON into the form's draft
 * shape so it can populate `CustomCreatureForm` for review before saving.
 *
 * Strips markdown code fences, treats `null` optional fields as omitted,
 * accepts fractional CR strings (`"1/4"`, `"1/2"`, `"1/8"`), and validates all
 * constraints against the server's creature schema.
 */
export const parseCreatureJson = (raw: string): ParseCreatureJsonResult => {
  const cleaned = stripMarkdownCodeFences(raw);
  if (!cleaned) {
    return { ok: false, error: 'Paste creature JSON before importing.' };
  }

  let decoded: unknown;
  try {
    decoded = JSON.parse(cleaned);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to parse JSON.';
    return { ok: false, error: `Invalid JSON: ${message}` };
  }

  if (!isPlainObject(decoded)) {
    return { ok: false, error: 'Expected a single creature JSON object.' };
  }

  const parsed = importCreatureSchema.safeParse(nullsToUndefined(decoded));
  if (!parsed.success) {
    return { ok: false, error: formatZodError(parsed.error) };
  }

  const normalized: CreateCustomCreatureInput = {
    ...parsed.data,
    passivePerception:
      parsed.data.passivePerception ??
      defaultPassivePerception(
        parsed.data.abilityScoreWisdom,
        parsed.data.skillBonusPerception,
      ),
  };

  return { ok: true, values: toFormValuesFromCreateInput(normalized) };
};
