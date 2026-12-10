import { sql } from 'drizzle-orm';
import {
  sqliteTable,
  text,
  integer,
  real,
  check,
  index,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';
import type { BasicFacilityType, FacilitySpace } from '~/content/bastion/types';

/**
 * Every table in this app spreads `syncMeta`.
 *
 * The columns exist so that rows can be created offline on one device and
 * reconciled later: `id` is a UUID the client can generate, `version` and
 * `updatedAt` drive last-write-wins conflict resolution, `updatedBy` records
 * which device wrote last, and `deletedAt` is a tombstone.
 *
 * **Never hard-delete.** Set `deletedAt` and filter it out on read.
 */
export const syncMeta = {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  /** Tombstone. Non-null means the row is deleted as far as the app cares. */
  deletedAt: integer('deleted_at', { mode: 'timestamp_ms' }),
  version: integer('version').notNull().default(1),
  /** Which device last wrote the row. There are no user accounts. */
  updatedBy: text('updated_by').notNull().default('local'),
};

/**
 * The one table the skeleton ships with: instance-local key/value settings.
 *
 * It exists to make the migration and query pipeline real and testable. Domain
 * tables (encounters, combatants, …) arrive with the initiative tracker.
 *
 * Note `sortOrder`, not `order` — `order` is a reserved word.
 */
export const appSettings = sqliteTable('app_settings', {
  ...syncMeta,
  key: text('key').notNull().unique(),
  value: text('value').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
});

export type AppSetting = typeof appSettings.$inferSelect;
export type NewAppSetting = typeof appSettings.$inferInsert;

/* ---------------------------------------------------------------------------
 * Library tables
 *
 * Imported from the Open5e fixtures (SRD 5.2, CC-BY-4.0) and never edited, so
 * they are the one documented exception to `syncMeta`: there is nothing to
 * reconcile, no soft delete, and no `updatedBy`. They are keyed by the
 * upstream slug (`srd-2024_aboleth`), which makes re-import an upsert.
 *
 * The mirror is faithful except for fields deliberately left out:
 *   - `experience_points_integer` and `proficiency_bonus` are null in 330 of
 *     331 records upstream; both are derived from CR instead (DECISIONS #17).
 *   - `illustration`, `unit`, `weight`, `subcategory`, `environments` and
 *     `normal_sight_range` are empty or not part of a statblock.
 * ------------------------------------------------------------------------- */

export const creatures = sqliteTable('creatures', {
  /** The upstream primary key, e.g. `srd-2024_aboleth`. */
  slug: text('slug').primaryKey(),
  document: text('document').notNull(),
  name: text('name').notNull(),
  size: text('size').notNull(),
  type: text('type').notNull(),
  category: text('category').notNull(),
  alignment: text('alignment').notNull(),

  /** Stored as a number so CR ranges are queryable. 1/8 imports as 0.125. */
  challengeRating: real('challenge_rating').notNull(),

  armorClass: integer('armor_class').notNull(),
  armorDetail: text('armor_detail'),
  hitPoints: integer('hit_points').notNull(),
  hitDice: text('hit_dice').notNull(),

  /** Precomputed upstream, so adding a monster can roll initiative directly. */
  initiativeBonus: integer('initiative_bonus'),

  abilityScoreStrength: integer('ability_score_strength').notNull(),
  abilityScoreDexterity: integer('ability_score_dexterity').notNull(),
  abilityScoreConstitution: integer('ability_score_constitution'),
  abilityScoreIntelligence: integer('ability_score_intelligence').notNull(),
  abilityScoreWisdom: integer('ability_score_wisdom').notNull(),
  abilityScoreCharisma: integer('ability_score_charisma').notNull(),

  savingThrowStrength: integer('saving_throw_strength'),
  savingThrowDexterity: integer('saving_throw_dexterity'),
  savingThrowConstitution: integer('saving_throw_constitution'),
  savingThrowIntelligence: integer('saving_throw_intelligence'),
  savingThrowWisdom: integer('saving_throw_wisdom'),
  savingThrowCharisma: integer('saving_throw_charisma'),

  skillBonusAcrobatics: integer('skill_bonus_acrobatics'),
  skillBonusAnimalHandling: integer('skill_bonus_animal_handling'),
  skillBonusArcana: integer('skill_bonus_arcana'),
  skillBonusAthletics: integer('skill_bonus_athletics'),
  skillBonusDeception: integer('skill_bonus_deception'),
  skillBonusHistory: integer('skill_bonus_history'),
  skillBonusInsight: integer('skill_bonus_insight'),
  skillBonusIntimidation: integer('skill_bonus_intimidation'),
  skillBonusInvestigation: integer('skill_bonus_investigation'),
  skillBonusMedicine: integer('skill_bonus_medicine'),
  skillBonusNature: integer('skill_bonus_nature'),
  skillBonusPerception: integer('skill_bonus_perception'),
  skillBonusPerformance: integer('skill_bonus_performance'),
  skillBonusPersuasion: integer('skill_bonus_persuasion'),
  skillBonusReligion: integer('skill_bonus_religion'),
  skillBonusSleightOfHand: integer('skill_bonus_sleight_of_hand'),
  skillBonusStealth: integer('skill_bonus_stealth'),
  skillBonusSurvival: integer('skill_bonus_survival'),

  walk: integer('walk'),
  swim: integer('swim'),
  fly: integer('fly'),
  climb: integer('climb'),
  burrow: integer('burrow'),
  hover: integer('hover', { mode: 'boolean' }).notNull().default(false),

  darkvisionRange: integer('darkvision_range'),
  blindsightRange: integer('blindsight_range'),
  tremorsenseRange: integer('tremorsense_range'),
  truesightRange: integer('truesight_range'),
  telepathyRange: integer('telepathy_range'),
  passivePerception: integer('passive_perception').notNull(),

  /**
   * Kept as both the queryable slug array and the pre-rendered string upstream
   * supplies, so the statblock never has to re-derive prose from slugs.
   */
  damageImmunities: text('damage_immunities', { mode: 'json' })
    .$type<Array<string>>()
    .notNull()
    .default([]),
  damageImmunitiesDisplay: text('damage_immunities_display'),
  damageResistances: text('damage_resistances', { mode: 'json' })
    .$type<Array<string>>()
    .notNull()
    .default([]),
  damageResistancesDisplay: text('damage_resistances_display'),
  damageVulnerabilities: text('damage_vulnerabilities', { mode: 'json' })
    .$type<Array<string>>()
    .notNull()
    .default([]),
  damageVulnerabilitiesDisplay: text('damage_vulnerabilities_display'),
  conditionImmunities: text('condition_immunities', { mode: 'json' })
    .$type<Array<string>>()
    .notNull()
    .default([]),
  conditionImmunitiesDisplay: text('condition_immunities_display'),

  nonmagicalAttackImmunity: integer('nonmagical_attack_immunity', {
    mode: 'boolean',
  })
    .notNull()
    .default(false),
  nonmagicalAttackResistance: integer('nonmagical_attack_resistance', {
    mode: 'boolean',
  })
    .notNull()
    .default(false),

  languages: text('languages', { mode: 'json' })
    .$type<Array<string>>()
    .notNull()
    .default([]),
  languagesDesc: text('languages_desc'),
});

/** ACTION | BONUS_ACTION | REACTION | LEGENDARY_ACTION, ordered for display. */
export const creatureActions = sqliteTable('creature_actions', {
  slug: text('slug').primaryKey(),
  creatureSlug: text('creature_slug')
    .notNull()
    .references(() => creatures.slug, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  desc: text('desc').notNull(),
  actionType: text('action_type').notNull(),
  /** Upstream's display order. Named sortOrder — `order` is reserved. */
  sortOrder: integer('sort_order').notNull().default(0),
  legendaryActionCost: integer('legendary_action_cost'),
  usesType: text('uses_type'),
  usesParam: integer('uses_param'),
});

/** Structured attack rolls hanging off an action. */
export const creatureActionAttacks = sqliteTable('creature_action_attacks', {
  slug: text('slug').primaryKey(),
  actionSlug: text('action_slug')
    .notNull()
    .references(() => creatureActions.slug, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  attackType: text('attack_type'),
  toHitMod: integer('to_hit_mod'),
  reach: integer('reach'),
  range: integer('range'),
  longRange: integer('long_range'),
  targetCreatureOnly: integer('target_creature_only', { mode: 'boolean' })
    .notNull()
    .default(false),
  damageDieCount: integer('damage_die_count'),
  damageDieType: text('damage_die_type'),
  damageBonus: integer('damage_bonus'),
  damageType: text('damage_type'),
  extraDamageDieCount: integer('extra_damage_die_count'),
  extraDamageDieType: text('extra_damage_die_type'),
  extraDamageBonus: integer('extra_damage_bonus'),
  extraDamageType: text('extra_damage_type'),
});

export const creatureTraits = sqliteTable('creature_traits', {
  slug: text('slug').primaryKey(),
  creatureSlug: text('creature_slug')
    .notNull()
    .references(() => creatures.slug, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  desc: text('desc').notNull(),
  type: text('type'),
});

/**
 * The fifteen 2024 conditions. Upstream has no display name — only the slug it
 * `describes` — so the name is derived on import.
 */
export const conditions = sqliteTable('conditions', {
  slug: text('slug').primaryKey(),
  key: text('key').notNull().unique(),
  name: text('name').notNull(),
  desc: text('desc').notNull(),
});

/**
 * Provenance. Because the library is fetched on demand rather than vendored
 * (DECISIONS #12), the database has to be able to answer "which upstream
 * revision is this, and when did it land?".
 */
export const importRuns = sqliteTable('import_runs', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  gitRef: text('git_ref').notNull(),
  startedAt: integer('started_at', { mode: 'timestamp_ms' }).notNull(),
  finishedAt: integer('finished_at', { mode: 'timestamp_ms' }),
  creatureCount: integer('creature_count').notNull().default(0),
  actionCount: integer('action_count').notNull().default(0),
  attackCount: integer('attack_count').notNull().default(0),
  traitCount: integer('trait_count').notNull().default(0),
  conditionCount: integer('condition_count').notNull().default(0),
  spellCount: integer('spell_count').notNull().default(0),
  castingOptionCount: integer('casting_option_count').notNull().default(0),
  /** How many spells matched an animated effect this run — see
   * `spellEffects`. Not how many *files* were downloaded: several spells
   * commonly share one deduplicated clip. */
  effectCount: integer('effect_count').notNull().default(0),
  error: text('error'),
});

/**
 * The SRD 5.2 spell list.
 *
 * Imported alongside the creatures because it is the same document, the same
 * licence and the same fetch: a DM who wants to know what Hold Person does
 * should not have to leave the toolbox. Like every other library table it is
 * keyed by the upstream slug and exempt from `syncMeta`.
 *
 * `material_cost` is null in every upstream record and is not mirrored.
 */
export const spells = sqliteTable('spells', {
  /** The upstream primary key, e.g. `srd-2024_acid-arrow`. */
  slug: text('slug').primaryKey(),
  document: text('document').notNull(),
  name: text('name').notNull(),
  desc: text('desc').notNull(),
  /** 0 for a cantrip. */
  level: integer('level').notNull(),
  school: text('school').notNull(),
  higherLevel: text('higher_level'),

  targetType: text('target_type'),
  /** The prose upstream renders ("90 feet"), kept beside the number. */
  rangeText: text('range_text'),
  range: real('range').notNull().default(0),
  rangeUnit: text('range_unit'),
  targetCount: integer('target_count').notNull().default(0),

  castingTime: text('casting_time').notNull(),
  /** Set only for a reaction: what triggers it. */
  reactionCondition: text('reaction_condition'),
  ritual: integer('ritual', { mode: 'boolean' }).notNull().default(false),
  concentration: integer('concentration', { mode: 'boolean' })
    .notNull()
    .default(false),
  duration: text('duration').notNull(),

  verbal: integer('verbal', { mode: 'boolean' }).notNull().default(false),
  somatic: integer('somatic', { mode: 'boolean' }).notNull().default(false),
  material: integer('material', { mode: 'boolean' }).notNull().default(false),
  materialSpecified: text('material_specified'),
  materialConsumed: integer('material_consumed', { mode: 'boolean' })
    .notNull()
    .default(false),

  /** Empty upstream when the spell allows no saving throw. */
  savingThrowAbility: text('saving_throw_ability'),
  attackRoll: integer('attack_roll', { mode: 'boolean' })
    .notNull()
    .default(false),
  damageRoll: text('damage_roll'),
  damageTypes: text('damage_types', { mode: 'json' })
    .$type<Array<string>>()
    .notNull()
    .default([]),

  shapeType: text('shape_type'),
  shapeSize: real('shape_size'),
  shapeSizeUnit: text('shape_size_unit'),

  /** Which classes get it, as upstream class slugs. */
  classes: text('classes', { mode: 'json' })
    .$type<Array<string>>()
    .notNull()
    .default([]),
});

/**
 * What changes when a spell is cast with a higher slot — the structured form
 * of the "At Higher Levels" paragraph.
 *
 * Keyed by the stringified upstream integer pk, because this is one of the few
 * Open5e models without a slug.
 */
export const spellCastingOptions = sqliteTable('spell_casting_options', {
  id: text('id').primaryKey(),
  spellSlug: text('spell_slug')
    .notNull()
    .references(() => spells.slug, { onDelete: 'cascade' }),
  /** `slot_level_3`, `pact_slot`, … */
  type: text('type').notNull(),
  desc: text('desc'),
  damageRoll: text('damage_roll'),
  duration: text('duration'),
  /** Prose upstream, unlike the spell's numeric range. */
  range: text('range'),
  targetCount: integer('target_count'),
  shapeSize: real('shape_size'),
  concentration: integer('concentration', { mode: 'boolean' }),
});

export type Creature = typeof creatures.$inferSelect;
export type NewCreature = typeof creatures.$inferInsert;
export type CreatureAction = typeof creatureActions.$inferSelect;
export type NewCreatureAction = typeof creatureActions.$inferInsert;
export type CreatureActionAttack = typeof creatureActionAttacks.$inferSelect;
export type NewCreatureActionAttack = typeof creatureActionAttacks.$inferInsert;
export type CreatureTrait = typeof creatureTraits.$inferSelect;
export type NewCreatureTrait = typeof creatureTraits.$inferInsert;
export type Condition = typeof conditions.$inferSelect;
export type NewCondition = typeof conditions.$inferInsert;
export type Spell = typeof spells.$inferSelect;
export type NewSpell = typeof spells.$inferInsert;
export type SpellCastingOption = typeof spellCastingOptions.$inferSelect;
export type NewSpellCastingOption = typeof spellCastingOptions.$inferInsert;

/**
 * An animated VFX clip auto-matched to a spell by damage type + area shape
 * (see `~/server/library/effectCandidates`), fetched from
 * `jackkerouac/animated-spell-effects` (GPL-3.0) at import time. One row per
 * spell that got a match — most don't, since that repo is a general elemental
 * VFX library with no per-spell mapping of its own, not a per-spell
 * compendium. Like the library tables above, this is derived and rewritten
 * wholesale on every import, so it is exempt from `syncMeta` too.
 *
 * `sourcePath` is the upstream repo-relative path (for provenance and to
 * detect when a re-import's match changed); `storagePath` is content-
 * addressed (a hash of `sourcePath`), so spells that match the same upstream
 * clip share one file on disk instead of a copy each.
 */
export const spellEffects = sqliteTable('spell_effects', {
  spellSlug: text('spell_slug')
    .primaryKey()
    .references(() => spells.slug, { onDelete: 'cascade' }),
  sourcePath: text('source_path').notNull(),
  storagePath: text('storage_path').notNull(),
  mimeType: text('mime_type').notNull().default('video/webm'),
  byteSize: integer('byte_size').notNull(),
});

export type SpellEffect = typeof spellEffects.$inferSelect;
export type NewSpellEffect = typeof spellEffects.$inferInsert;

export type ImportRun = typeof importRuns.$inferSelect;

/* ---------------------------------------------------------------------------
 * Session state
 *
 * Ours, not imported. Everything here spreads `syncMeta` and is soft-deleted.
 * ------------------------------------------------------------------------- */

/**
 * The party. Characters outlive any single fight — clearing an encounter
 * removes the monsters and leaves these in place (DECISIONS #14).
 *
 * `level` is not decoration: the encounter difficulty readout needs party
 * level as well as party size (DECISIONS #17).
 */
export const playerCharacters = sqliteTable('player_characters', {
  ...syncMeta,
  name: text('name').notNull(),
  /** Who is playing them, so the DM knows whose turn to call. */
  playerName: text('player_name'),
  armorClass: integer('armor_class').notNull(),
  maxHitPoints: integer('max_hit_points').notNull(),
  /** Added to a d20 when the DM types in what the player rolled. */
  initiativeModifier: integer('initiative_modifier').notNull().default(0),
  level: integer('level').notNull().default(1),
  /**
   * One of the twelve classes in `~/content/characterOptions`, or null. A
   * multiclass character records their main class here and the rest in
   * `notes` — later bastion facility prerequisites key off this.
   */
  className: text('class_name'),
  /** Free text: the SRD has one subclass per class, the table has more. */
  subclass: text('subclass'),
  /** Free text, suggested from the SRD list, since PHB species are not in it. */
  species: text('species'),
  /**
   * Benched rather than deleted: someone who left the group or died stays on
   * the record but is hidden from the tracker's pick list (DECISIONS #32).
   * Not the same as "absent this session", which is never stored.
   */
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  passivePerception: integer('passive_perception'),
  passiveInsight: integer('passive_insight'),
  passiveInvestigation: integer('passive_investigation'),
  notes: text('notes'),
});

export type PlayerCharacter = typeof playerCharacters.$inferSelect;
export type NewPlayerCharacter = typeof playerCharacters.$inferInsert;

/**
 * The party itself — one per campaign, so one row with a fixed id, the same
 * shape as `encounters` (DECISIONS #32). Members are every live row in
 * `player_characters`; this holds what belongs to the group rather than to
 * any one of them.
 */
export const CURRENT_PARTY_ID = 'current';

export const parties = sqliteTable(
  'parties',
  {
    ...syncMeta,
    /**
     * The shared treasury, in whole gold pieces. Never negative. The only gold
     * the app tracks — characters have no purse of their own (DECISIONS #32).
     */
    treasuryGold: integer('treasury_gold').notNull().default(0),
    /**
     * One bastion per character (the 2024 default), or one the whole party
     * shares (DECISIONS #34). Switching merges or splits existing bastions.
     */
    bastionMode: text('bastion_mode')
      .$type<BastionMode>()
      .notNull()
      .default('per-character'),
  },
  table => [
    check(
      'parties_bastion_mode_is_valid',
      sql`${table.bastionMode} in ('per-character', 'party')`,
    ),
  ],
);

export type BastionMode = 'per-character' | 'party';

export type Party = typeof parties.$inferSelect;

/**
 * A DM-authored ("homebrew") creature, alongside the read-only Open5e
 * library. Curated to the fields an actual statblock card renders —
 * spellcasting, lair actions and regional effects are out of scope (issue
 * #3).
 *
 * Column names deliberately mirror `creatures`' own field names so the same
 * `buildStatblock` derivation can consume either shape — see
 * `~/server/trpc/helpers/toCustomCreatureStatblockSource`.
 */
export const customCreatures = sqliteTable('custom_creatures', {
  ...syncMeta,
  name: text('name').notNull(),
  size: text('size').notNull(),
  type: text('type').notNull(),
  alignment: text('alignment').notNull(),

  challengeRating: real('challenge_rating').notNull(),

  armorClass: integer('armor_class').notNull(),
  armorDetail: text('armor_detail'),
  hitPoints: integer('hit_points').notNull(),
  hitDice: text('hit_dice').notNull(),
  initiativeBonus: integer('initiative_bonus'),

  abilityScoreStrength: integer('ability_score_strength').notNull().default(10),
  abilityScoreDexterity: integer('ability_score_dexterity')
    .notNull()
    .default(10),
  abilityScoreConstitution: integer('ability_score_constitution')
    .notNull()
    .default(10),
  abilityScoreIntelligence: integer('ability_score_intelligence')
    .notNull()
    .default(10),
  abilityScoreWisdom: integer('ability_score_wisdom').notNull().default(10),
  abilityScoreCharisma: integer('ability_score_charisma').notNull().default(10),

  savingThrowStrength: integer('saving_throw_strength'),
  savingThrowDexterity: integer('saving_throw_dexterity'),
  savingThrowConstitution: integer('saving_throw_constitution'),
  savingThrowIntelligence: integer('saving_throw_intelligence'),
  savingThrowWisdom: integer('saving_throw_wisdom'),
  savingThrowCharisma: integer('saving_throw_charisma'),

  skillBonusAcrobatics: integer('skill_bonus_acrobatics'),
  skillBonusAnimalHandling: integer('skill_bonus_animal_handling'),
  skillBonusArcana: integer('skill_bonus_arcana'),
  skillBonusAthletics: integer('skill_bonus_athletics'),
  skillBonusDeception: integer('skill_bonus_deception'),
  skillBonusHistory: integer('skill_bonus_history'),
  skillBonusInsight: integer('skill_bonus_insight'),
  skillBonusIntimidation: integer('skill_bonus_intimidation'),
  skillBonusInvestigation: integer('skill_bonus_investigation'),
  skillBonusMedicine: integer('skill_bonus_medicine'),
  skillBonusNature: integer('skill_bonus_nature'),
  skillBonusPerception: integer('skill_bonus_perception'),
  skillBonusPerformance: integer('skill_bonus_performance'),
  skillBonusPersuasion: integer('skill_bonus_persuasion'),
  skillBonusReligion: integer('skill_bonus_religion'),
  skillBonusSleightOfHand: integer('skill_bonus_sleight_of_hand'),
  skillBonusStealth: integer('skill_bonus_stealth'),
  skillBonusSurvival: integer('skill_bonus_survival'),

  walk: integer('walk'),
  swim: integer('swim'),
  fly: integer('fly'),
  climb: integer('climb'),
  burrow: integer('burrow'),
  hover: integer('hover', { mode: 'boolean' }).notNull().default(false),

  darkvisionRange: integer('darkvision_range'),
  blindsightRange: integer('blindsight_range'),
  tremorsenseRange: integer('tremorsense_range'),
  truesightRange: integer('truesight_range'),
  telepathyRange: integer('telepathy_range'),
  passivePerception: integer('passive_perception').notNull().default(10),

  /**
   * Plain prose, unlike the library's paired slug-array + display columns —
   * v1 has no need to filter custom creatures by resistance type.
   */
  damageImmunitiesDisplay: text('damage_immunities_display'),
  damageResistancesDisplay: text('damage_resistances_display'),
  damageVulnerabilitiesDisplay: text('damage_vulnerabilities_display'),
  conditionImmunitiesDisplay: text('condition_immunities_display'),

  languagesDesc: text('languages_desc'),
});

export type CustomCreature = typeof customCreatures.$inferSelect;
export type NewCustomCreature = typeof customCreatures.$inferInsert;

export const customCreatureTraits = sqliteTable('custom_creature_traits', {
  ...syncMeta,
  customCreatureId: text('custom_creature_id')
    .notNull()
    .references(() => customCreatures.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  desc: text('desc').notNull(),
  type: text('type'),
});

export type CustomCreatureTrait = typeof customCreatureTraits.$inferSelect;
export type NewCustomCreatureTrait = typeof customCreatureTraits.$inferInsert;

/** ACTION | BONUS_ACTION | REACTION | LEGENDARY_ACTION, ordered for display. */
export const customCreatureActions = sqliteTable('custom_creature_actions', {
  ...syncMeta,
  customCreatureId: text('custom_creature_id')
    .notNull()
    .references(() => customCreatures.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  desc: text('desc').notNull(),
  actionType: text('action_type').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  legendaryActionCost: integer('legendary_action_cost'),
  usesType: text('uses_type'),
  usesParam: integer('uses_param'),
});

export type CustomCreatureAction = typeof customCreatureActions.$inferSelect;
export type NewCustomCreatureAction = typeof customCreatureActions.$inferInsert;

/** Structured attack rolls hanging off a custom creature's action. */
export const customCreatureActionAttacks = sqliteTable(
  'custom_creature_action_attacks',
  {
    ...syncMeta,
    customCreatureActionId: text('custom_creature_action_id')
      .notNull()
      .references(() => customCreatureActions.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    attackType: text('attack_type'),
    toHitMod: integer('to_hit_mod'),
    reach: integer('reach'),
    range: integer('range'),
    longRange: integer('long_range'),
    targetCreatureOnly: integer('target_creature_only', { mode: 'boolean' })
      .notNull()
      .default(false),
    damageDieCount: integer('damage_die_count'),
    damageDieType: text('damage_die_type'),
    damageBonus: integer('damage_bonus'),
    damageType: text('damage_type'),
    extraDamageDieCount: integer('extra_damage_die_count'),
    extraDamageDieType: text('extra_damage_die_type'),
    extraDamageBonus: integer('extra_damage_bonus'),
    extraDamageType: text('extra_damage_type'),
  },
);

export type CustomCreatureActionAttack =
  typeof customCreatureActionAttacks.$inferSelect;
export type NewCustomCreatureActionAttack =
  typeof customCreatureActionAttacks.$inferInsert;

/**
 * The encounter. There is exactly one (DECISIONS #14), held as a single row
 * with a fixed id so there is never a "which encounter?" question to answer.
 */
export const CURRENT_ENCOUNTER_ID = 'current';

export const encounters = sqliteTable('encounters', {
  ...syncMeta,
  roundNumber: integer('round_number').notNull().default(0),
  /** Null before the fight starts and after it is cleared. */
  activeCombatantId: text('active_combatant_id'),
});

/**
 * A row in the initiative order.
 *
 * References the library (or a custom creature) rather than copying a
 * statblock (DECISIONS #15): it carries only what changes during a fight.
 * Exactly one of `creatureSlug`, `playerCharacterId` and `customCreatureId`
 * is set — the check constraint below enforces it, because a combatant that
 * is more than one or none of these has no statblock to show.
 */
export const combatants = sqliteTable(
  'combatants',
  {
    ...syncMeta,
    encounterId: text('encounter_id')
      .notNull()
      .references(() => encounters.id, { onDelete: 'cascade' }),
    creatureSlug: text('creature_slug').references(() => creatures.slug),
    playerCharacterId: text('player_character_id').references(
      () => playerCharacters.id,
    ),
    customCreatureId: text('custom_creature_id').references(
      () => customCreatures.id,
    ),

    /** "Goblin 3", or "Meat" for a renamed dragon. */
    displayName: text('display_name').notNull(),
    initiative: integer('initiative').notNull().default(0),
    currentHitPoints: integer('current_hit_points').notNull(),
    maxHitPoints: integer('max_hit_points').notNull(),
    temporaryHitPoints: integer('temporary_hit_points').notNull().default(0),
    armorClass: integer('armor_class').notNull(),

    /** Omitted from the player view entirely — an ambush must stay hidden. */
    isHidden: integer('is_hidden', { mode: 'boolean' })
      .notNull()
      .default(false),
    /** Stepped out of the order, waiting to re-enter. */
    isDelayed: integer('is_delayed', { mode: 'boolean' })
      .notNull()
      .default(false),
    /** Tie-break and manual drag order. Never `order` — reserved word. */
    sortOrder: integer('sort_order').notNull().default(0),
  },
  table => [
    check(
      'combatant_has_exactly_one_source',
      sql`(case when ${table.creatureSlug} is not null then 1 else 0 end)
        + (case when ${table.playerCharacterId} is not null then 1 else 0 end)
        + (case when ${table.customCreatureId} is not null then 1 else 0 end)
        = 1`,
    ),
  ],
);

export type Encounter = typeof encounters.$inferSelect;
export type Combatant = typeof combatants.$inferSelect;
export type NewCombatant = typeof combatants.$inferInsert;

/**
 * A condition applied to a combatant, optionally with a countdown.
 *
 * `roundsRemaining` is null for an indefinite condition — Prone stays until
 * someone stands up, and guessing a duration for it would be worse than
 * tracking none. A number counts down as rounds pass and expires at zero.
 */
export const combatantConditions = sqliteTable('combatant_conditions', {
  ...syncMeta,
  combatantId: text('combatant_id')
    .notNull()
    .references(() => combatants.id, { onDelete: 'cascade' }),
  conditionSlug: text('condition_slug')
    .notNull()
    .references(() => conditions.slug),
  roundsRemaining: integer('rounds_remaining'),
  /** Free text: "concentrating on Hold Person", "grappled by the dragon". */
  note: text('note'),
});

export type CombatantCondition = typeof combatantConditions.$inferSelect;
export type NewCombatantCondition = typeof combatantConditions.$inferInsert;

/**
 * A saved encounter: a named set of monsters, with how many of each.
 *
 * Deliberately not a snapshot of the fight. Hit points, initiative, conditions
 * and the round counter are all state of one evening; what is worth keeping is
 * "the ambush at the bridge is three goblins and a hobgoblin". Player
 * characters are excluded for the same reason `clearNonPlayerCombatants`
 * exists — the party is a roster, not part of an encounter (DECISIONS #14).
 */
export const encounterPresets = sqliteTable('encounter_presets', {
  ...syncMeta,
  name: text('name').notNull(),
  note: text('note'),
});

/**
 * One creature line of a saved encounter.
 *
 * A count rather than one row per monster, because that is how a preset is
 * read and edited — "4 goblins", not four goblins. The individual rows are
 * created when the preset is applied. Exactly one of `creatureSlug` and
 * `customCreatureId` is set, same XOR shape as `combatants`' own sources.
 */
export const encounterPresetEntries = sqliteTable(
  'encounter_preset_entries',
  {
    ...syncMeta,
    presetId: text('preset_id')
      .notNull()
      .references(() => encounterPresets.id, { onDelete: 'cascade' }),
    creatureSlug: text('creature_slug').references(() => creatures.slug),
    customCreatureId: text('custom_creature_id').references(
      () => customCreatures.id,
    ),
    count: integer('count').notNull().default(1),
    /** Display order within the preset. Never `order` — reserved word. */
    sortOrder: integer('sort_order').notNull().default(0),
  },
  table => [
    check(
      'encounter_preset_entry_has_exactly_one_source',
      sql`(${table.creatureSlug} is not null) <> (${table.customCreatureId} is not null)`,
    ),
  ],
);

export type EncounterPreset = typeof encounterPresets.$inferSelect;
export type NewEncounterPreset = typeof encounterPresets.$inferInsert;
export type EncounterPresetEntry = typeof encounterPresetEntries.$inferSelect;
export type NewEncounterPresetEntry =
  typeof encounterPresetEntries.$inferInsert;

/* ---------------------------------------------------------------------------
 * Maps
 *
 * Ours, not imported — everything here spreads `syncMeta` and is soft-deleted,
 * same as every other session-state table above.
 * ------------------------------------------------------------------------- */

/** A single fog-of-war brush stroke, replayed in order to rebuild the mask. */
export interface MapFogStroke {
  id: string;
  x: number;
  y: number;
  radius: number;
  /** 0 = hard edge, 1 = fully feathered. */
  softness: number;
  shape: 'circle' | 'square';
  mode: 'reveal' | 'cover';
}

export interface MapFogState {
  enabled: boolean;
  /** What the strokes are layered on top of — "reveal all"/"reset" are a
   * one-field flip plus `strokes: []`, not a synthesized full-canvas stroke. */
  baseState: 'covered' | 'revealed';
  /** DM's own overlay darkness. Never crosses to the player view. */
  opacityDm: number;
  /** What the player screen actually renders at. */
  opacityTable: number;
  /**
   * A rasterized snapshot of `baseState` plus every stroke committed before
   * it was taken (a data URL, painted by the client's own offscreen mask
   * canvas — see `useFogMask`), or null before the first compaction. Without
   * this, `strokes` grows for the life of the map: every individual brush
   * dab from every gesture, forever, replayed from scratch on every redraw
   * and resent in full on every SSE push — the mechanism behind the player
   * screen's lag growing over a long session of heavy painting. Once
   * `strokes.length` crosses `FOG_COMPACTION_STROKE_THRESHOLD`
   * (`~/utils/fogMask`), the client bakes the mask into this field and the
   * server clears `strokes`, so both stay bounded regardless of how much
   * more painting happens. `resetFog`/`revealFog` clear it back to null —
   * it must never outlive the strokes it was captured from.
   */
  baselineImage: string | null;
  strokes: Array<MapFogStroke>;
}

export const DEFAULT_MAP_FOG_STATE: MapFogState = {
  enabled: false,
  baseState: 'covered',
  opacityDm: 0.6,
  opacityTable: 0.9,
  baselineImage: null,
  strokes: [],
};

/**
 * A folder in the map gallery. One level deep — nothing here ever needs a
 * `parentId`; the source app's own folder tree never went deeper either.
 *
 * A real table rather than a string column on `maps`, because a folder is no
 * longer a filesystem path here: renaming it is a single `UPDATE`, not a
 * cascading rewrite of every contained map's storage path.
 */
export const mapFolders = sqliteTable('map_folders', {
  ...syncMeta,
  name: text('name').notNull(),
  /** Never `order` — reserved word. */
  sortOrder: integer('sort_order').notNull().default(0),
});

export type MapFolder = typeof mapFolders.$inferSelect;
export type NewMapFolder = typeof mapFolders.$inferInsert;

/**
 * An uploaded battle map (image or looping video).
 *
 * `storagePath` is always server-generated (a random id plus extension, see
 * `src/utils/mapStorage`) and never derived from the original filename, so
 * there is no user-controlled filesystem path anywhere in this table.
 *
 * Grid calibration lives here, per map, rather than in a separate metadata
 * file: `gridCellSize` is null until the two-click calibration flow commits
 * it. Fog is also per-map, not global — switching the active map must not
 * require deciding what happens to fog progress on the previous one.
 */
export const maps = sqliteTable(
  'maps',
  {
    ...syncMeta,
    folderId: text('folder_id').references(() => mapFolders.id, {
      onDelete: 'set null',
    }),
    name: text('name').notNull(),
    /** 'image' | 'video' */
    kind: text('kind').notNull(),
    storagePath: text('storage_path').notNull().unique(),
    originalFilename: text('original_filename').notNull(),
    mimeType: text('mime_type').notNull(),
    byteSize: integer('byte_size').notNull(),
    /** Null until the client reports them after first decode. */
    nativeWidth: integer('native_width'),
    nativeHeight: integer('native_height'),
    /** Null means "uncalibrated". */
    gridCellSize: real('grid_cell_size'),
    gridOriginX: real('grid_origin_x').notNull().default(0),
    gridOriginY: real('grid_origin_y').notNull().default(0),
    fog: text('fog', { mode: 'json' })
      .$type<MapFogState>()
      .notNull()
      .default(DEFAULT_MAP_FOG_STATE),
  },
  table => [
    check('maps_kind_is_valid', sql`${table.kind} in ('image', 'video')`),
  ],
);

export type MapAsset = typeof maps.$inferSelect;
export type NewMapAsset = typeof maps.$inferInsert;

/**
 * A folder in the artwork library: the same one-level shape as
 * `map_folders`, kept as its own table so handouts and battle maps never
 * share a folder list.
 */
export const artworkFolders = sqliteTable('artwork_folders', {
  ...syncMeta,
  name: text('name').notNull(),
  /** Never `order` — reserved word. */
  sortOrder: integer('sort_order').notNull().default(0),
});

export type ArtworkFolder = typeof artworkFolders.$inferSelect;

/**
 * An uploaded piece of artwork (an NPC portrait, a location, a handout) the
 * DM can put on the player screen as an overlay — see
 * `mapSessions.displayedArtworkId`. Images only. Stored beside the maps under
 * the same storage root, in an `artwork/` subfolder, with the same
 * server-generated naming (`~/utils/artworkStorage`).
 */
export const artworks = sqliteTable('artworks', {
  ...syncMeta,
  folderId: text('folder_id').references(() => artworkFolders.id, {
    onDelete: 'set null',
  }),
  name: text('name').notNull(),
  storagePath: text('storage_path').notNull().unique(),
  originalFilename: text('original_filename').notNull(),
  mimeType: text('mime_type').notNull(),
  byteSize: integer('byte_size').notNull(),
});

export type Artwork = typeof artworks.$inferSelect;

/**
 * The live map session. There is exactly one, mirroring `encounters`: a
 * single row with a fixed id, so there is never a "which session?" question.
 *
 * The DM's own viewport is persisted so it survives a restart, but it is
 * never sent to the player — only `playerViewport*` (the "lens" the DM drags
 * and zooms to control exactly what the second screen shows) crosses that
 * boundary, in `toPlayerMapView`.
 */
export const CURRENT_MAP_SESSION_ID = 'current';

/** The live-drag preview of a measurement shape — see `livePreviewShape`
 * below and `~/utils/mapMeasurement`. `mapId` guards against a stale preview
 * rendering against whatever map happens to be active after a switch. */
export interface MapMeasurementPreview {
  mapId: string;
  shapeType: 'ruler' | 'circle' | 'cone' | 'line' | 'cube';
  originX: number;
  originY: number;
  extentFeet: number;
  orientation: number | null;
  color: string;
  label: string | null;
}

/** Where the DM's cursor sits on the map while the measurement tool is
 * armed but no origin has been clicked yet — see `measurementCursor` below.
 * `mapId` guards the same way `MapMeasurementPreview.mapId` does. */
export interface MapMeasurementCursor {
  mapId: string;
  x: number;
  y: number;
  /** The armed tool's own color, broadcast alongside the position — the
   * player screen has no other way to know what color to tint the aim-cell
   * highlight, since `measurementTool` itself is DM-local UI state that
   * never reaches the player canvas. */
  color: string;
}

export type PlayerScreenMode = 'map' | 'tracker' | 'both';
export type PlayerScreenOrientation = 'auto' | 'landscape' | 'portrait';

export const mapSessions = sqliteTable(
  'map_sessions',
  {
    ...syncMeta,
    activeMapId: text('active_map_id').references(() => maps.id, {
      onDelete: 'set null',
    }),

    /** The artwork shown as an overlay on the player screen, over whatever
     * `playerScreenMode` is live. Null when nothing is shown. It stays up
     * until the DM hides it: the table never dismisses it on its own. */
    displayedArtworkId: text('displayed_artwork_id').references(
      () => artworks.id,
      { onDelete: 'set null' },
    ),

    dmViewportX: real('dm_viewport_x').notNull().default(0),
    dmViewportY: real('dm_viewport_y').notNull().default(0),
    dmViewportZoom: real('dm_viewport_zoom').notNull().default(1),

    playerViewportX: real('player_viewport_x').notNull().default(0),
    playerViewportY: real('player_viewport_y').notNull().default(0),
    playerViewportZoom: real('player_viewport_zoom').notNull().default(1),
    playerViewportRotation: real('player_viewport_rotation'),

    /** Reported by the player screen itself, so the DM's lens rectangle
     * sizes correctly against its actual aspect ratio. */
    playerScreenWidth: integer('player_screen_width').notNull().default(1920),
    playerScreenHeight: integer('player_screen_height').notNull().default(1080),

    isViewportLocked: integer('is_viewport_locked', { mode: 'boolean' })
      .notNull()
      .default(false),

    gridVisible: integer('grid_visible', { mode: 'boolean' })
      .notNull()
      .default(true),
    gridColor: text('grid_color').notNull().default('#e0e5f5'),
    gridOpacity: real('grid_opacity').notNull().default(0.18),
    gridBackgroundColor: text('grid_background_color')
      .notNull()
      .default('#0c0d11'),

    /** What the second screen currently shows. The extension point for a
     * future richer per-widget layout — this milestone ships only the
     * three-way toggle. Defaults to the tracker so a session that predates
     * Maps doesn't have its player screen silently switch away from it. */
    playerScreenMode: text('player_screen_mode')
      .$type<PlayerScreenMode>()
      .notNull()
      .default('tracker'),

    /** Page-level, independent of `playerViewportRotation` (which is an
     * unused per-viewport field): whether the player screen's whole content
     * is rotated 90° to match a physically landscape/portrait TV. `auto`
     * follows whatever the player screen itself reports. */
    playerScreenOrientation: text('player_screen_orientation')
      .$type<PlayerScreenOrientation>()
      .notNull()
      .default('auto'),

    /** The tracker overlay in 'both' mode. Anchor is a 0..1 fraction of the
     * player's own visible area (not raw pixels), so it stays proportionally
     * placed across screen sizes. `showConditions` toggles whether
     * `TrackerOverlayBoardView` renders the (already player-safe) condition
     * names carried on `PlayerViewCombatant`. */
    trackerOverlayAnchorX: real('tracker_overlay_anchor_x')
      .notNull()
      .default(0.98),
    trackerOverlayAnchorY: real('tracker_overlay_anchor_y')
      .notNull()
      .default(0.98),
    trackerOverlayScale: real('tracker_overlay_scale').notNull().default(1),
    trackerOverlayOpacity: real('tracker_overlay_opacity')
      .notNull()
      .default(0.9),
    trackerOverlayShowInitiative: integer('tracker_overlay_show_initiative', {
      mode: 'boolean',
    })
      .notNull()
      .default(true),
    trackerOverlayShowName: integer('tracker_overlay_show_name', {
      mode: 'boolean',
    })
      .notNull()
      .default(true),
    trackerOverlayShowHealth: integer('tracker_overlay_show_health', {
      mode: 'boolean',
    })
      .notNull()
      .default(true),
    trackerOverlayShowConditions: integer('tracker_overlay_show_conditions', {
      mode: 'boolean',
    })
      .notNull()
      .default(false),

    /** A multiplier on the base 12px label font a placed shape's distance/
     * spell text draws at (`drawShapeLabel`, `~/organisms/MapCanvas`) — the
     * same "make the TV readable from across the room" purpose
     * `trackerOverlayScale` already serves for the tracker overlay, though
     * with a wider 0.5–3 range (tracker's own is 0.5–2). Applies on both
     * the DM and player canvases, since
     * both draw through the same `MapCanvasView`. */
    measurementLabelScale: real('measurement_label_scale').notNull().default(1),

    /** The measurement shape the DM is currently dragging into place, before
     * the confirming second click commits it to `map_measurement_shapes`.
     * Written live, at most once per animation frame, the same cadence as
     * `playerViewport*` — so the player screen tracks the shape being aimed,
     * not just the final result (DECISIONS: same live-diff pattern as the
     * player-view lens, issue #1). Null once there is nothing in progress. */
    livePreviewShape: text('live_preview_shape', {
      mode: 'json',
    }).$type<MapMeasurementPreview | null>(),

    /** The DM's raw cursor position while the measurement tool is armed and
     * no origin has been clicked yet — lets the player screen show an "aim"
     * reticle before there's a shape to preview at all. Same live, at-most-
     * once-per-frame cadence as `livePreviewShape`; null whenever the tool
     * isn't armed, the pointer has left the canvas, or a shape is already
     * being aimed (`livePreviewShape` takes over at that point). */
    measurementCursor: text('measurement_cursor', {
      mode: 'json',
    }).$type<MapMeasurementCursor | null>(),

    /** A multiplier on the base 8px radius the "aim" reticle draws at
     * (`~/organisms/MapCanvas`'s `MapCanvasView`) — same TV-readability
     * purpose and range as `measurementLabelScale` above, kept as a
     * separate column since a DM may want a bigger reticle without also
     * enlarging every placed shape's label, or vice versa. */
    measurementCursorScale: real('measurement_cursor_scale')
      .notNull()
      .default(1),
  },
  table => [
    check(
      'map_sessions_mode_is_valid',
      sql`${table.playerScreenMode} in ('map', 'tracker', 'both')`,
    ),
    check(
      'map_sessions_orientation_is_valid',
      sql`${table.playerScreenOrientation} in ('auto', 'landscape', 'portrait')`,
    ),
  ],
);

export type MapSession = typeof mapSessions.$inferSelect;

/**
 * A ruler measurement or spell-area template the DM placed on a map's
 * canvas — a distance line or a circle/cone/line/cube footprint, per issue
 * #1. Scoped per-map, like grid calibration and fog: switching away and
 * back to a map still shows what was left on it.
 *
 * `extentFeet` is grid-square-counted (5e's diagonal-costs-the-same
 * convention), not pixel distance — see `~/utils/mapMeasurement`.
 * `orientation` is a free angle in radians, null for `circle`, which has no
 * direction.
 */
export type MapMeasurementShapeType =
  'ruler' | 'circle' | 'cone' | 'line' | 'cube';

export const mapMeasurementShapes = sqliteTable(
  'map_measurement_shapes',
  {
    ...syncMeta,
    mapId: text('map_id')
      .notNull()
      .references(() => maps.id, { onDelete: 'cascade' }),
    shapeType: text('shape_type').$type<MapMeasurementShapeType>().notNull(),
    originX: real('origin_x').notNull(),
    originY: real('origin_y').notNull(),
    extentFeet: real('extent_feet').notNull(),
    orientation: real('orientation'),
    label: text('label'),
    color: text('color').notNull().default('#6fa7ff'),
    /** Set when placed via the spell-lookup auto-fill, so a re-opened panel
     * could show what it came from — and, if that spell matched an animated
     * effect (`spellEffects`), which clip to play. */
    sourceSpellSlug: text('source_spell_slug').references(() => spells.slug),
    /** Set once, at creation, when `sourceSpellSlug` is present — never on a
     * later move. The clip plays once, timed from this moment; moving an
     * already-placed shape must not replay it. Harmless if the spell turned
     * out to have no matched effect: the client's video element just 404s
     * and falls back to the plain static shape. */
    effectPlaybackStartedAt: integer('effect_playback_started_at', {
      mode: 'timestamp_ms',
    }),
    /** Set once, at creation, from the source spell's `duration` (see
     * `shouldLoopSpellEffect`) — an ongoing-area spell (Spirit Guardians,
     * Wall of Fire, …) loops its clip for as long as the shape stays on the
     * board, unlike an instantaneous one (Fireball), which plays once and
     * settles into the plain static shape. False for a plain ruler/shape
     * with no `sourceSpellSlug`. */
    effectLoops: integer('effect_loops', { mode: 'boolean' })
      .notNull()
      .default(false),
  },
  table => [
    check(
      'map_measurement_shapes_type_is_valid',
      sql`${table.shapeType} in ('ruler', 'circle', 'cone', 'line', 'cube')`,
    ),
  ],
);

export type MapMeasurementShape = typeof mapMeasurementShapes.$inferSelect;
export type NewMapMeasurementShape = typeof mapMeasurementShapes.$inferInsert;

/* ---------------------------------------------------------------------------
 * Bastions (2024 DMG, chapter 8)
 *
 * Session state like everything else here: `syncMeta`, soft deletes. The
 * facility catalog itself is static content in `~/content/bastion` — a row
 * stores only the catalog key and what is particular to this bastion.
 * ------------------------------------------------------------------------- */

/** SQL list of the three facility sizes, for check constraints. */
const facilitySpaceList = sql`('cramped', 'roomy', 'vast')`;

/**
 * A bastion. In per-character mode it belongs to `ownerCharacterId`, one
 * live bastion per owner — the partial unique index ignores tombstoned rows,
 * so an abandoned bastion does not block founding a new one. In party mode
 * there is a single live bastion with no owner: the party holds it, and each
 * special facility records which member holds that facility (DECISIONS #34).
 */
export const bastions = sqliteTable(
  'bastions',
  {
    ...syncMeta,
    /** Null for the party's shared bastion. */
    ownerCharacterId: text('owner_character_id').references(
      () => playerCharacters.id,
    ),
    name: text('name').notNull(),
    notes: text('notes'),
    /**
     * Bastion Defenders on the roster — one pool even in a party bastion,
     * since any member may absorb another's losses. Barracks house them; see
     * `defenderCapacity`.
     */
    defenderCount: integer('defender_count').notNull().default(0),
    /** Defensive wall built so far, in 5-foot squares. */
    wallSquares: integer('wall_squares').notNull().default(0),
    /** A fully enclosed bastion rolls two fewer dice for Attack losses. */
    isFullyEnclosed: integer('is_fully_enclosed', { mode: 'boolean' })
      .notNull()
      .default(false),
    /** A stocked Armory: Attack losses roll d8s instead of d6s, once. */
    isArmoryStocked: integer('is_armory_stocked', { mode: 'boolean' })
      .notNull()
      .default(false),
    /** A friendly monster guest: the next Attack costs no defenders. */
    hasGuestMonster: integer('has_guest_monster', { mode: 'boolean' })
      .notNull()
      .default(false),
  },
  table => [
    uniqueIndex('bastions_one_live_per_owner')
      .on(table.ownerCharacterId)
      .where(sql`${table.deletedAt} is null`),
    check('bastions_defenders_not_negative', sql`${table.defenderCount} >= 0`),
    check('bastions_walls_not_negative', sql`${table.wallSquares} >= 0`),
  ],
);

export type Bastion = typeof bastions.$inferSelect;

/**
 * A special facility in a bastion, by catalog key (`specialFacilityByKey`).
 * `space` starts at the catalog's size and becomes `vast` once enlarged.
 */
export const bastionSpecialFacilities = sqliteTable(
  'bastion_special_facilities',
  {
    ...syncMeta,
    bastionId: text('bastion_id')
      .notNull()
      .references(() => bastions.id),
    facilityKey: text('facility_key').notNull(),
    /**
     * The character who holds it: counts against their allowance, and only
     * they give it orders. In a per-character bastion, always the owner.
     */
    holderCharacterId: text('holder_character_id').references(
      () => playerCharacters.id,
    ),
    space: text('space').$type<FacilitySpace>().notNull(),
    /** The chosen variant — a Garden's type, a Guildhall's guild — if any. */
    variant: text('variant'),
    /** The order it is working on, by catalog option key; null when idle. */
    jobOptionKey: text('job_option_key'),
    /** What it was told to do, as the DM wrote it at the bastion turn. */
    jobNote: text('job_note'),
    /** Days left on the job. Each bastion turn takes 7 off. */
    jobDaysRemaining: integer('job_days_remaining').notNull().default(0),
    /**
     * Gold riding on the job, for the orders whose result is known up front:
     * what a Storehouse paid for the goods it is buying, or what the goods it
     * is selling will bring in. 0 for everything else.
     */
    jobValueGp: integer('job_value_gp').notNull().default(0),
    /**
     * A head count riding on the job: the Bastion Defenders a Barrack was
     * told to recruit, who join when the order finishes. 0 otherwise.
     */
    jobQuantity: integer('job_quantity').notNull().default(0),
    /**
     * Bastion turns it can take no orders — hirelings arrested, lost, or the
     * facility hit in an attack with no defenders.
     */
    outOfActionTurns: integer('out_of_action_turns').notNull().default(0),
  },
  table => [
    index('bastion_special_facilities_bastion').on(table.bastionId),
    check(
      'bastion_special_facilities_space_is_valid',
      sql`${table.space} in ${facilitySpaceList}`,
    ),
  ],
);

export type BastionSpecialFacility =
  typeof bastionSpecialFacilities.$inferSelect;

/** A flavour room: no mechanics, only a type and a size. */
export const bastionBasicFacilities = sqliteTable(
  'bastion_basic_facilities',
  {
    ...syncMeta,
    bastionId: text('bastion_id')
      .notNull()
      .references(() => bastions.id),
    type: text('type').$type<BasicFacilityType>().notNull(),
    space: text('space').$type<FacilitySpace>().notNull(),
    /**
     * Set on the two free rooms a character brings when their bastion is
     * founded — or when they join a party bastion. Lets the page ask about a
     * member who reached level 5 later, and decides where a room goes when a
     * party bastion is split back up.
     */
    contributedByCharacterId: text('contributed_by_character_id').references(
      () => playerCharacters.id,
    ),
  },
  table => [
    index('bastion_basic_facilities_bastion').on(table.bastionId),
    check(
      'bastion_basic_facilities_type_is_valid',
      sql`${table.type} in ('bedroom', 'dining-room', 'parlor', 'courtyard', 'kitchen', 'storage')`,
    ),
    check(
      'bastion_basic_facilities_space_is_valid',
      sql`${table.space} in ${facilitySpaceList}`,
    ),
  ],
);

export type BastionBasicFacility = typeof bastionBasicFacilities.$inferSelect;

export type BastionProjectKind =
  'add-basic' | 'enlarge-basic' | 'enlarge-special' | 'walls';

/**
 * Construction under way: paid for up front from the party treasury, done
 * after `daysRemaining` days. Bastion turns count it down (7 days each); the
 * DM can also finish it on the spot. On completion its effect is applied —
 * a new basic facility, a bigger one, more wall — and `completedAt` is set.
 * A cancelled project is tombstoned.
 */
export const bastionProjects = sqliteTable(
  'bastion_projects',
  {
    ...syncMeta,
    bastionId: text('bastion_id')
      .notNull()
      .references(() => bastions.id),
    kind: text('kind').$type<BastionProjectKind>().notNull(),
    /** add-basic: which room. */
    basicType: text('basic_type').$type<BasicFacilityType>(),
    /** add-basic: its size; enlarge-*: the size it grows to. */
    space: text('space').$type<FacilitySpace>(),
    /** enlarge-*: the facility being enlarged (basic or special row id). */
    facilityId: text('facility_id'),
    /** walls: how many 5-foot squares. */
    wallSquares: integer('wall_squares'),
    costGp: integer('cost_gp').notNull(),
    daysRemaining: integer('days_remaining').notNull(),
    completedAt: integer('completed_at', { mode: 'timestamp_ms' }),
  },
  table => [
    index('bastion_projects_bastion').on(table.bastionId),
    check(
      'bastion_projects_kind_is_valid',
      sql`${table.kind} in ('add-basic', 'enlarge-basic', 'enlarge-special', 'walls')`,
    ),
    check(
      'bastion_projects_days_not_negative',
      sql`${table.daysRemaining} >= 0`,
    ),
  ],
);

export type BastionProject = typeof bastionProjects.$inferSelect;

/**
 * What a bastion has produced and nobody has collected yet — a crafted
 * focus, harvested potions, event treasure. Claiming records who took it.
 */
export const bastionStorageItems = sqliteTable(
  'bastion_storage_items',
  {
    ...syncMeta,
    bastionId: text('bastion_id')
      .notNull()
      .references(() => bastions.id),
    name: text('name').notNull(),
    quantity: integer('quantity').notNull().default(1),
    note: text('note'),
    /**
     * What the lot is worth, for trade goods a Storehouse bought and can sell
     * on. Null for everything that is simply an item.
     */
    valueGp: integer('value_gp'),
    claimedByCharacterId: text('claimed_by_character_id').references(
      () => playerCharacters.id,
    ),
    claimedAt: integer('claimed_at', { mode: 'timestamp_ms' }),
  },
  table => [
    index('bastion_storage_items_bastion').on(table.bastionId),
    check(
      'bastion_storage_items_quantity_positive',
      sql`${table.quantity} >= 1`,
    ),
  ],
);

export type BastionStorageItem = typeof bastionStorageItems.$inferSelect;

/**
 * A bastion turn: seven days for every bastion in the campaign. One draft at
 * a time holds the guided wizard's progress, so a refresh or a closed tab
 * picks up at the same step; committing applies it all and keeps the result
 * as history. The JSON shapes live in `~/server/trpc/schemas/bastionTurns`.
 */
export const bastionTurns = sqliteTable(
  'bastion_turns',
  {
    ...syncMeta,
    /** 1, 2, 3… across the whole campaign. */
    number: integer('number').notNull(),
    status: text('status').$type<'draft' | 'committed'>().notNull(),
    draft: text('draft', { mode: 'json' }).$type<unknown>().notNull(),
    /** Set on commit: what the turn changed, for the history. */
    summary: text('summary', { mode: 'json' }).$type<unknown>(),
    committedAt: integer('committed_at', { mode: 'timestamp_ms' }),
  },
  table => [
    check(
      'bastion_turns_status_is_valid',
      sql`${table.status} in ('draft', 'committed')`,
    ),
    uniqueIndex('bastion_turns_one_draft')
      .on(table.status)
      .where(sql`${table.status} = 'draft' and ${table.deletedAt} is null`),
  ],
);

export type BastionTurn = typeof bastionTurns.$inferSelect;
