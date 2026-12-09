import type { CreateCustomCreatureInput } from '~/server/trpc/schemas/customCreatures';

/**
 * Validated example creature used in `CREATURE_AI_PROMPT`. Kept as plain data
 * (no JSON comments) so it parses cleanly if pasted directly into the importer
 * and stays type-checked against `CreateCustomCreatureInput`.
 */
export const CREATURE_JSON_TEMPLATE: CreateCustomCreatureInput = {
  name: 'Cinder Hound',
  size: 'medium',
  type: 'monstrosity',
  alignment: 'neutral evil',
  challengeRating: 3,
  armorClass: 15,
  armorDetail: 'natural armor',
  hitPoints: 52,
  hitDice: '7d8 + 21',
  initiativeBonus: 3,

  abilityScoreStrength: 16,
  abilityScoreDexterity: 16,
  abilityScoreConstitution: 16,
  abilityScoreIntelligence: 6,
  abilityScoreWisdom: 13,
  abilityScoreCharisma: 8,

  savingThrowDexterity: 5,
  savingThrowConstitution: 5,

  skillBonusPerception: 3,
  skillBonusStealth: 5,

  walk: 40,
  hover: false,

  darkvisionRange: 60,
  passivePerception: 13,

  damageImmunitiesDisplay: 'fire',
  damageVulnerabilitiesDisplay: 'cold',
  languagesDesc: 'understands Ignan but cannot speak',

  traits: [
    {
      name: 'Keen Hearing and Smell',
      desc: 'The hound has advantage on Wisdom (Perception) checks that rely on hearing or smell.',
    },
    {
      name: 'Ember Coat',
      desc: 'A creature that touches the hound or hits it with a melee attack while within 5 feet of it takes 4 (1d8) fire damage.',
    },
  ],

  actions: [
    {
      name: 'Bite',
      desc: 'Melee Weapon Attack: +5 to hit, reach 5 ft., one target. Hit: 10 (2d6 + 3) piercing damage plus 7 (2d6) fire damage.',
      actionType: 'ACTION',
      attack: {
        name: 'Bite',
        attackType: 'Melee Weapon Attack',
        toHitMod: 5,
        reach: 5,
        targetCreatureOnly: true,
        damageDieCount: 2,
        damageDieType: 'd6',
        damageBonus: 3,
        damageType: 'piercing',
        extraDamageDieCount: 2,
        extraDamageDieType: 'd6',
        extraDamageType: 'fire',
      },
    },
    {
      name: 'Cinder Leap',
      desc: 'The hound leaps up to 20 feet toward a creature it can see without provoking opportunity attacks.',
      actionType: 'BONUS_ACTION',
    },
  ],
};

/**
 * Ready-to-paste prompt + schema guide + JSON template for any LLM/AI agent.
 * Includes valid CR values, enum options, and optional-field rules so the
 * generated JSON imports on the first try.
 */
export const CREATURE_AI_PROMPT = `Create a D&D 5e creature as a single JSON object matching the schema and example below.
Reply with ONLY valid JSON (a Markdown JSON code block is fine).

Field notes:
- Required core fields: name, size, type, alignment, challengeRating, armorClass, hitPoints, hitDice, abilityScoreStrength, abilityScoreDexterity, abilityScoreConstitution, abilityScoreIntelligence, abilityScoreWisdom, abilityScoreCharisma, passivePerception.
- challengeRating: number or fraction string from: 0, 0.125 ("1/8"), 0.25 ("1/4"), 0.5 ("1/2"), or integer 1 through 30.
- size: "tiny" | "small" | "medium" | "large" | "huge" | "gargantuan".
- type: e.g. "aberration", "beast", "celestial", "construct", "dragon", "elemental", "fey", "fiend", "giant", "humanoid", "monstrosity", "ooze", "plant", "undead".
- Ability scores: integers 1–30. armorClass: integer 0–30. hitPoints: integer 1–999. passivePerception: integer 0–40.
- Optional modifiers (omit or set to null if not proficient / absent):
  - initiativeBonus
  - savingThrowStrength, savingThrowDexterity, savingThrowConstitution, savingThrowIntelligence, savingThrowWisdom, savingThrowCharisma
  - skillBonusAcrobatics, skillBonusAnimalHandling, skillBonusArcana, skillBonusAthletics, skillBonusDeception, skillBonusHistory, skillBonusInsight, skillBonusIntimidation, skillBonusInvestigation, skillBonusMedicine, skillBonusNature, skillBonusPerception, skillBonusPerformance, skillBonusPersuasion, skillBonusReligion, skillBonusSleightOfHand, skillBonusStealth, skillBonusSurvival
- Optional speeds (integers 0–200, in ft.): walk, swim, fly, climb, burrow; hover: boolean (default false).
- Optional senses (integers 0–200, in ft.): darkvisionRange, blindsightRange, tremorsenseRange, truesightRange, telepathyRange.
- Optional display strings: armorDetail, damageImmunitiesDisplay, damageResistancesDisplay, damageVulnerabilitiesDisplay, conditionImmunitiesDisplay, languagesDesc.
- traits: array of { name, desc, type? }.
- actions: array of { name, desc, actionType, legendaryActionCost?, attack? }:
  - actionType: "ACTION" | "BONUS_ACTION" | "REACTION" | "LEGENDARY_ACTION"
  - legendaryActionCost: integer 1–5 (only when actionType is "LEGENDARY_ACTION")
  - attack: optional object { name, attackType?, toHitMod?, reach?, range?, longRange?, targetCreatureOnly?, damageDieCount?, damageDieType?, damageBonus?, damageType?, extraDamageDieCount?, extraDamageDieType?, extraDamageBonus?, extraDamageType? } (or omit/null for non-attack actions).

Example JSON template:
\`\`\`json
${JSON.stringify(CREATURE_JSON_TEMPLATE, null, 2)}
\`\`\`

Creature concept to generate:
[Describe the creature name, CR, role, theme, or special abilities here]
`;
