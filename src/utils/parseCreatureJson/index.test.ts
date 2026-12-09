import { describe, expect, it } from 'vitest';
import { parseCreatureJson } from '~/utils/parseCreatureJson';
import {
  CREATURE_AI_PROMPT,
  CREATURE_JSON_TEMPLATE,
} from '~/content/creatureJsonTemplate';
import { toCreateCustomCreatureInput } from '~/molecules/CustomCreatureForm';
import { createCustomCreatureInputSchema } from '~/server/trpc/schemas/customCreatures';

describe('parseCreatureJson', () => {
  it('parses the bundled example template into valid form values', () => {
    const result = parseCreatureJson(JSON.stringify(CREATURE_JSON_TEMPLATE));

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.values.name).toBe('Cinder Hound');
    expect(result.values.challengeRating).toBe(3);
    expect(result.values.abilityScores.Strength).toBe(16);
    expect(result.values.savingThrows.Dexterity).toBe('5');
    expect(result.values.savingThrows.Strength).toBe('');
    expect(result.values.skills.Stealth).toBe('5');
    expect(result.values.walk).toBe('40');
    expect(result.values.swim).toBe('');
    expect(result.values.traits).toHaveLength(2);
    expect(result.values.actions).toHaveLength(2);
    expect(result.values.actions[0]?.attack).toMatchObject({
      name: 'Bite',
      toHitMod: '5',
      damageDieCount: '2',
      damageDieType: 'd6',
      extraDamageType: 'fire',
    });
    expect(result.values.actions[1]?.attack).toBeNull();

    // Round-tripping back through the form's submit mapper satisfies the server schema.
    const apiInput = toCreateCustomCreatureInput(result.values);
    expect(() => createCustomCreatureInputSchema.parse(apiInput)).not.toThrow();
  });

  it('parses the JSON block embedded inside CREATURE_AI_PROMPT', () => {
    const result = parseCreatureJson(CREATURE_AI_PROMPT);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.values.name).toBe('Cinder Hound');
  });

  it('strips markdown code fences and surrounding prose', () => {
    const raw = `Here is your creature:\n\n\`\`\`json\n${JSON.stringify(CREATURE_JSON_TEMPLATE)}\n\`\`\`\n\nHope it helps!`;
    const result = parseCreatureJson(raw);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.values.name).toBe('Cinder Hound');
  });

  it('handles jsonc fences and triple backticks inside description strings', () => {
    const withBackticks = {
      ...CREATURE_JSON_TEMPLATE,
      traits: [{ name: 'Note', desc: 'Uses ```markdown``` safely.' }],
    };

    const rawResult = parseCreatureJson(JSON.stringify(withBackticks));
    expect(rawResult.ok).toBe(true);

    const fencedResult = parseCreatureJson(
      `\`\`\`jsonc\n${JSON.stringify(withBackticks)}\n\`\`\``,
    );
    expect(fencedResult.ok).toBe(true);
    if (!fencedResult.ok) return;
    expect(fencedResult.values.traits[0]?.desc).toBe(
      'Uses ```markdown``` safely.',
    );
  });

  it('accepts fractional challenge rating strings and CR prefixes', () => {
    const cases: Array<[string, number]> = [
      ['0', 0],
      ['1/8', 0.125],
      ['1/4', 0.25],
      ['1/2', 0.5],
      ['CR 1/4', 0.25],
      ['cr 5', 5],
      ['0.5', 0.5],
    ];

    for (const [inputCr, expectedCr] of cases) {
      const result = parseCreatureJson(
        JSON.stringify({
          ...CREATURE_JSON_TEMPLATE,
          challengeRating: inputCr,
        }),
      );
      expect(result.ok).toBe(true);
      if (!result.ok) continue;
      expect(result.values.challengeRating).toBe(expectedCr);
    }
  });

  it('treats null optional fields as omitted and computes passivePerception when absent', () => {
    const { passivePerception: _pp, ...withoutPassivePerception } =
      CREATURE_JSON_TEMPLATE;

    const result = parseCreatureJson(
      JSON.stringify({
        ...withoutPassivePerception,
        armorDetail: null,
        initiativeBonus: null,
        swim: null,
        fly: null,
        abilityScoreWisdom: 14,
        skillBonusPerception: null,
        traits: [{ name: 'Keen', desc: 'Alert.', type: null }],
        actions: [
          {
            name: 'Pounce',
            desc: 'Leaps at target.',
            actionType: 'bonus action',
            legendaryActionCost: null,
            attack: null,
          },
        ],
      }),
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.values.armorDetail).toBe('');
    expect(result.values.swim).toBe('');
    expect(result.values.passivePerception).toBe(12);
    expect(result.values.actions[0]?.actionType).toBe('BONUS_ACTION');
    expect(result.values.actions[0]?.attack).toBeNull();
  });

  it('rejects empty input, invalid JSON, and arrays', () => {
    expect(parseCreatureJson('   ')).toEqual({
      ok: false,
      error: 'Paste creature JSON before importing.',
    });

    const syntaxErr = parseCreatureJson('{ not valid json');
    expect(syntaxErr.ok).toBe(false);
    if (!syntaxErr.ok) {
      expect(syntaxErr.error).toMatch(/^Invalid JSON:/);
    }

    expect(parseCreatureJson(JSON.stringify([CREATURE_JSON_TEMPLATE]))).toEqual(
      {
        ok: false,
        error: 'Expected a single creature JSON object.',
      },
    );
  });

  it('reports clear validation errors for invalid challenge rating or missing required fields', () => {
    const badCr = parseCreatureJson(
      JSON.stringify({
        ...CREATURE_JSON_TEMPLATE,
        challengeRating: 3.5,
      }),
    );
    expect(badCr.ok).toBe(false);
    if (!badCr.ok) {
      expect(badCr.error).toContain('challengeRating');
    }

    const missingName = parseCreatureJson(
      JSON.stringify({
        ...CREATURE_JSON_TEMPLATE,
        name: '',
      }),
    );
    expect(missingName.ok).toBe(false);
    if (!missingName.ok) {
      expect(missingName.error).toContain('name');
    }

    const nonNumericCr = parseCreatureJson(
      JSON.stringify({
        ...CREATURE_JSON_TEMPLATE,
        challengeRating: '1/3',
      }),
    );
    expect(nonNumericCr.ok).toBe(false);
    if (!nonNumericCr.ok) {
      expect(nonNumericCr.error).toContain('Not a valid challenge rating');
    }

    const manyErrors = parseCreatureJson(JSON.stringify({}));
    expect(manyErrors.ok).toBe(false);
    if (!manyErrors.ok) {
      expect(manyErrors.error).toContain('; ');
      expect(manyErrors.error).toMatch(/\(\+\d+ more\)$/);
    }
  });

  it('defaults omitted traits and actions to empty arrays', () => {
    const {
      traits: _traits,
      actions: _actions,
      ...withoutTraitsOrActions
    } = CREATURE_JSON_TEMPLATE;

    const result = parseCreatureJson(JSON.stringify(withoutTraitsOrActions));

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.values.traits).toEqual([]);
    expect(result.values.actions).toEqual([]);
  });
});
