import {
  CLASS_DEFINITIONS,
  EQUIPMENT_SETS,
  SKILLS,
  addStats,
} from "../../catalogs/WorldCatalog";
import { PlayerFactory } from "../../factories/PlayerFactory";
import { Player } from "../../abstract/Player";
import { createWeapon } from "../../catalogs/WeaponCatalog";
import {
  DEFAULT_TACTICAL_PROFILES,
  FIGHTER_SCARS,
  FIGHTER_TRAITS,
  TOURNAMENT_RULES,
} from "../../catalogs/WorldExpansionCatalog";
import {
  EnemyMemoryCombatRead,
  heroLoadoutSignature,
  readEnemyStyleMemory,
} from "./EnemyMemory";
import {
  CombatantSnapshot,
  EnemyProfile,
  EquipmentItem,
  EquipmentSet,
  HeroClass,
  HeroProfile,
  SkillDefinition,
  Stats,
  TacticalProfile,
} from "../core/WorldTypes";
import { FighterPowerCalculator } from "./FighterPowerCalculator";
import {
  ENEMY_CLASS_MUTATIONS,
  EnemyMutationState,
  initialEnemyMutationState,
  resolveEnemyMutation,
  SelectedEnemyMutation,
} from "../world/EraChallenges";
import {
  BattleEffectPipeline,
  BattleStatus,
  BattleStatusId,
  ClassResourceState,
  StatusCombinationId,
  createClassResource,
} from "./CombatEffects";
import {
  analyzeBattle,
  BattleAnalytics,
  DetailedBattleTurn,
} from "./BattleAnalytics";
import { chooseTacticalSkill, TacticalDecision } from "./BattleTactics";
import {
  attackGrowth,
  combatActionRate,
  combatArmorMultiplier,
  combatPressure,
  CRITICAL_DAMAGE_MULTIPLIER,
  MAX_CRITICAL_CHANCE,
  MAX_DIRECT_DAMAGE_SHARE,
  MEMORY_CRIT_PENALTY,
  MEMORY_HEAL_PENALTY,
  skillHealing,
} from "./CombatBalance";
import { selectActiveSkills } from "./SkillLoadout";
import {
  equipmentResonance,
  resonanceCooldownCadence,
  resonanceDamageMultiplier,
  resonanceGuardMultiplier,
} from "../equipment/EquipmentEvolution";
import {
  nativeRandom,
  RandomSnapshot,
  RandomSource,
  SeededRandom,
} from "../core/RandomSource";

export { MAX_ACTIVE_SKILLS } from "../world/WorldRules";

interface RuntimeFighter extends CombatantSnapshot {
  model: Player;
  cooldowns: Record<string, number>;
  buff: number;
  weakened: number;
  attackCounter: number;
  actionsTaken: number;
  combo: number;
  setCounts: Record<string, number>;
  tactics: TacticalProfile;
  disableHealing: boolean;
  statuses: BattleStatus[];
  resource: ClassResourceState;
  nextActionAt: number;
  usedMechanics: Set<string>;
  memoryRead?: EnemyMemoryCombatRead;
  mutation?: SelectedEnemyMutation;
  mutationState: EnemyMutationState;
}

export interface CombatResolution {
  hero: CombatantSnapshot;
  enemy: CombatantSnapshot;
  winnerId: string;
  turns: DetailedBattleTurn[];
  analysis: BattleAnalytics;
}

export interface CombatStatMultipliers {
  health?: number;
  attack?: number;
  defense?: number;
}

export interface CombatOptions {
  /** Background NPC bouts use the same rules without retaining a replay. */
  recordTurns?: boolean;
  heroLevelCap?: number;
  enemyLevelCap?: number;
  ruleIds?: string[];
  heroStatMultipliers?: CombatStatMultipliers;
  enemyStatMultipliers?: CombatStatMultipliers;
  randomSource?: RandomSource;
}

export type BattleAction =
  { type: "basic" } | { type: "skill"; skillId: string };

export interface BattleActionOption {
  id: string;
  name: string;
  kind: "basic" | SkillDefinition["kind"];
  cooldown: number;
  available: boolean;
  recommended?: boolean;
  reason?: string;
  score?: number;
}

export interface BattleFighterState extends CombatantSnapshot {
  statuses: BattleStatus[];
  resource: ClassResourceState;
  nextActionAt: number;
}

export interface BattleRuntimeSnapshot extends CombatantSnapshot {
  cooldowns: Record<string, number>;
  buff: number;
  weakened: number;
  attackCounter: number;
  actionsTaken?: number;
  combo: number;
  tactics: TacticalProfile;
  disableHealing: boolean;
  statuses: BattleStatus[];
  resource: ClassResourceState;
  nextActionAt: number;
  usedMechanics: string[];
  memoryRead?: EnemyMemoryCombatRead;
  mutationState: EnemyMutationState;
}

export interface BattleSessionSnapshot {
  version: 1;
  heroBefore: CombatantSnapshot;
  enemyBefore: CombatantSnapshot;
  hero: BattleRuntimeSnapshot;
  enemy: BattleRuntimeSnapshot;
  turns: DetailedBattleTurn[];
  nextActorId: string;
  winnerId?: string;
  random: RandomSnapshot;
}

function equippedItems(
  inventory: EquipmentItem[],
  equipped: EquipmentSet,
): EquipmentItem[] {
  const ids = new Set(Object.values(equipped));
  return inventory.filter((item) => ids.has(item.id));
}

function itemStats(items: EquipmentItem[], levelCap?: number): Partial<Stats> {
  return items.reduce<Partial<Stats>>((sum, item) => {
    const scale =
      levelCap && item.level > levelCap
        ? Math.max(0.35, levelCap / item.level)
        : 1;
    for (const [key, value] of Object.entries(item.stats) as Array<
      [keyof Stats, number]
    >) {
      sum[key] = (sum[key] ?? 0) + Math.max(1, Math.round(value * scale));
    }
    if (item.affix)
      sum[item.affix.stat] =
        (sum[item.affix.stat] ?? 0) +
        Math.max(1, Math.round(item.affix.value * scale));
    (item.relicProperties ?? []).forEach((property) => {
      sum[property.stat] =
        (sum[property.stat] ?? 0) +
        Math.max(1, Math.round(property.value * scale));
    });
    return sum;
  }, {});
}

function setCounts(items: EquipmentItem[]): Record<string, number> {
  return items.reduce<Record<string, number>>((counts, item) => {
    if (item.setId) counts[item.setId] = (counts[item.setId] ?? 0) + 1;
    return counts;
  }, {});
}

function applySetStats(stats: Stats, counts: Record<string, number>): Stats {
  const result = { ...stats };
  EQUIPMENT_SETS.forEach((set) => {
    const count = counts[set.id] ?? 0;
    if (!count) return;
    set.bonuses
      .filter((bonus) => count >= bonus.pieces && bonus.stats)
      .forEach((bonus) => {
        for (const [stat, value] of Object.entries(bonus.stats!) as Array<
          [keyof Stats, number]
        >) {
          result[stat] += value;
        }
      });
  });
  return result;
}

function skillsFor(
  classId: HeroClass,
  level: number,
  items: EquipmentItem[],
): SkillDefinition[] {
  const ids = new Set(items.map((item) => item.grantedSkillId).filter(Boolean));
  return SKILLS.filter(
    (skill) =>
      (!skill.equipmentOnly &&
        (skill.classes === "all" || skill.classes.includes(classId)) &&
        skill.unlockLevel <= level) ||
      ids.has(skill.id),
  );
}

function featureStats(profile: HeroProfile | EnemyProfile): Partial<Stats> {
  const ids = [...(profile.traitIds ?? []), ...(profile.scarIds ?? [])];
  const definitions = [...FIGHTER_TRAITS, ...FIGHTER_SCARS];
  const result: Partial<Stats> = {};
  ids.forEach((id) => {
    const feature = definitions.find((candidate) => candidate.id === id);
    if (!feature) return;
    Object.entries(feature.stats).forEach(([stat, value]) => {
      const key = stat as keyof Stats;
      result[key] = (result[key] ?? 0) + Number(value);
    });
  });
  (profile.injuries ?? [])
    .filter((injury) => injury.remainingDays > 0)
    .forEach((injury) => {
      Object.entries(injury.stats).forEach(([stat, value]) => {
        const key = stat as keyof Stats;
        result[key] = (result[key] ?? 0) + Number(value);
      });
    });
  return result;
}

function tacticsFor(profile: HeroProfile | EnemyProfile): TacticalProfile {
  if ("tacticalProfiles" in profile) {
    return (
      profile.tacticalProfiles.find(
        (candidate) => candidate.id === profile.activeTacticalProfileId,
      ) ??
      profile.tacticalProfiles[0] ??
      DEFAULT_TACTICAL_PROFILES[0]
    );
  }
  return (
    DEFAULT_TACTICAL_PROFILES.find(
      (candidate) => candidate.style === profile.tacticalStyle,
    ) ?? DEFAULT_TACTICAL_PROFILES[0]
  );
}

interface RuntimeOptions {
  levelCap?: number;
  ruleIds?: string[];
  side?: "hero" | "enemy";
  statMultipliers?: CombatStatMultipliers;
  bonusStats?: Partial<Stats>;
}

function safeStatMultiplier(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return 1;
  return Math.max(0.1, Math.min(3, value));
}

function classStats(classId: HeroClass, level: number): Stats {
  const { startingStats } = CLASS_DEFINITIONS[classId];
  const completedLevels = level - 1;
  return addStats(startingStats, {
    health: completedLevels * 16 + completedLevels ** 2 * 0.27,
    attack: attackGrowth(startingStats.attack, completedLevels),
    defense: completedLevels * 0.85,
    speed: Math.floor(completedLevels / 4),
    crit: Math.floor(completedLevels / 6),
  });
}

export function heroStatSources(hero: HeroProfile) {
  const items = equippedItems(hero.inventory, hero.equipped);
  return {
    base: classStats(hero.classId, hero.level),
    equipment: itemStats(items),
    features: featureStats(hero),
    sets: applySetStats(
      { health: 0, attack: 0, defense: 0, speed: 0, crit: 0 },
      setCounts(items),
    ),
  };
}

function toRuntime(
  profile: HeroProfile | EnemyProfile,
  options: RuntimeOptions = {},
): RuntimeFighter {
  const {
    levelCap,
    ruleIds = [],
    side = "enemy",
    statMultipliers = {},
    bonusStats = {},
  } = options;
  const items = equippedItems(
    "inventory" in profile ? profile.inventory : profile.equipment,
    profile.equipped,
  );
  const definition = CLASS_DEFINITIONS[profile.classId];
  const effectiveLevel = levelCap
    ? Math.min(profile.level, levelCap)
    : profile.level;
  const counts = setCounts(items);
  let stats = applySetStats(
    addStats(
      addStats(
        classStats(profile.classId, effectiveLevel),
        itemStats(items, levelCap),
      ),
      featureStats(profile),
    ),
    counts,
  );
  const rules = TOURNAMENT_RULES.filter((rule) => ruleIds.includes(rule.id));
  rules.forEach((rule) => {
    stats = addStats(
      stats,
      side === "hero" ? (rule.heroStats ?? {}) : (rule.enemyStats ?? {}),
    );
  });
  stats = addStats(stats, bonusStats);
  stats.health = Math.max(
    1,
    Math.round(stats.health * safeStatMultiplier(statMultipliers.health)),
  );
  stats.attack = Math.max(
    1,
    Math.round(stats.attack * safeStatMultiplier(statMultipliers.attack)),
  );
  stats.defense = Math.max(
    0,
    Math.round(stats.defense * safeStatMultiplier(statMultipliers.defense)),
  );
  stats.speed = Math.max(1, Math.round(stats.speed));
  const critBeforeCap = Math.round(stats.crit);
  stats.crit = Math.max(0, Math.min(MAX_CRITICAL_CHANCE, critBeforeCap));
  const disableHealing = rules.some((rule) => rule.disableHealing);
  const availableSkills = skillsFor(profile.classId, effectiveLevel, items);
  if ("legacySkillId" in profile && profile.legacySkillId) {
    const inheritedSkill = SKILLS.find(
      (skill) => skill.id === profile.legacySkillId,
    );
    if (
      inheritedSkill &&
      !availableSkills.some((skill) => skill.id === inheritedSkill.id)
    )
      availableSkills.push(inheritedSkill);
  }
  const skills = selectActiveSkills(
    profile,
    availableSkills.filter((skill) => !disableHealing || skill.kind !== "heal"),
    tacticsFor(profile),
  );
  const model = new PlayerFactory().create({
    className: profile.classId,
    health: Math.round(stats.health),
    strength: Math.round(stats.attack),
    name: profile.name,
    weapon: createWeapon(
      items.find((item) => item.slot === "weapon")?.name ??
        definition.startingWeapon,
      0,
    ),
    skills: [],
  });
  const mutationDefinition =
    "eraMutationId" in profile && profile.eraMutationId
      ? ENEMY_CLASS_MUTATIONS.find(
          (candidate) =>
            candidate.id === profile.eraMutationId &&
            candidate.classId === profile.classId,
        )
      : undefined;
  const mutation = mutationDefinition
    ? {
        ...mutationDefinition,
        potency: Math.max(
          1,
          Number(
            "eraMutationPotency" in profile ? profile.eraMutationPotency : 1,
          ) || 1,
        ),
      }
    : undefined;
  return {
    id: profile.id,
    name: profile.name,
    classId: profile.classId,
    level: effectiveLevel,
    originalLevel: effectiveLevel === profile.level ? undefined : profile.level,
    maxHealth: Math.round(stats.health),
    health: Math.round(stats.health),
    attack: Math.round(stats.attack),
    defense: Math.round(stats.defense),
    speed: Math.round(stats.speed),
    crit: Math.round(stats.crit),
    critBeforeCap,
    arts: profile.arts,
    lesson: profile.lesson,
    preparation: "preparation" in profile ? profile.preparation : undefined,
    relicMemory: items
      .filter((i) => i.worldRelicId)
      .flatMap((i) => i.relicProperties ?? [])
      .map((p) =>
        p.name === "Память крови"
          ? ("blood" as const)
          : p.name === "Память пути"
            ? ("journey" as const)
            : p.name === "Память триумфа"
              ? ("conquest" as const)
              : undefined,
      )
      .find(Boolean),
    equipmentScore: FighterPowerCalculator.equipment(items, levelCap),
    skills: skills.map((skill) => skill.id),
    traitIds: [...(profile.traitIds ?? [])],
    injuryNames: (profile.injuries ?? [])
      .filter((injury) => injury.remainingDays > 0)
      .map((injury) => injury.name),
    tacticalStyle: tacticsFor(profile).style,
    model,
    cooldowns: {},
    buff: 0,
    weakened: 0,
    attackCounter: 0,
    actionsTaken: 0,
    combo: 0,
    setCounts: counts,
    equipmentResonance: equipmentResonance(items),
    tactics: tacticsFor(profile),
    disableHealing,
    statuses: [],
    resource: createClassResource(profile.classId),
    nextActionAt: 0,
    usedMechanics: new Set<string>(),
    mutation,
    mutationState: initialEnemyMutationState(),
  };
}

function isCombatantSnapshot(
  profile: HeroProfile | EnemyProfile | CombatantSnapshot,
): profile is CombatantSnapshot {
  return "maxHealth" in profile && "attack" in profile && "skills" in profile;
}

function runtimeFromSnapshot(snapshot: CombatantSnapshot): RuntimeFighter {
  const definition = CLASS_DEFINITIONS[snapshot.classId];
  const tactics =
    DEFAULT_TACTICAL_PROFILES.find(
      (profile) => profile.style === snapshot.tacticalStyle,
    ) ?? DEFAULT_TACTICAL_PROFILES[0];
  const model = new PlayerFactory().create({
    className: snapshot.classId,
    health: snapshot.maxHealth,
    strength: snapshot.attack,
    name: snapshot.name,
    weapon: createWeapon(definition.startingWeapon, 0),
    skills: [],
  });
  const mutationDefinition = snapshot.mutationId
    ? ENEMY_CLASS_MUTATIONS.find(
        (candidate) =>
          candidate.id === snapshot.mutationId &&
          candidate.classId === snapshot.classId,
      )
    : undefined;
  const mutation = mutationDefinition
    ? {
        ...mutationDefinition,
        potency: Math.max(1, Number(snapshot.mutationPotency) || 1),
      }
    : undefined;
  return {
    ...snapshot,
    originalLevel: snapshot.originalLevel,
    health: snapshot.health,
    skills: [...snapshot.skills],
    traitIds: [...(snapshot.traitIds ?? [])],
    injuryNames: [...(snapshot.injuryNames ?? [])],
    model,
    cooldowns: {},
    buff: 0,
    weakened: 0,
    attackCounter: 0,
    actionsTaken: 0,
    combo: 0,
    setCounts: { ...(snapshot.setCounts ?? {}) },
    equipmentResonance: snapshot.equipmentResonance
      ? { ...snapshot.equipmentResonance }
      : undefined,
    tactics,
    tacticalStyle: tactics.style,
    disableHealing: false,
    statuses: [],
    resource: createClassResource(snapshot.classId),
    nextActionAt: 0,
    usedMechanics: new Set<string>(),
    mutation,
    mutationState: initialEnemyMutationState(),
  };
}

function cloneCombatantSnapshot(
  snapshot: CombatantSnapshot,
): CombatantSnapshot {
  return {
    ...snapshot,
    skills: [...snapshot.skills],
    traitIds: snapshot.traitIds ? [...snapshot.traitIds] : undefined,
    injuryNames: snapshot.injuryNames ? [...snapshot.injuryNames] : undefined,
    setCounts: snapshot.setCounts ? { ...snapshot.setCounts } : undefined,
    equipmentResonance: snapshot.equipmentResonance
      ? { ...snapshot.equipmentResonance }
      : undefined,
  };
}

function cloneBattleTurn(turn: DetailedBattleTurn): DetailedBattleTurn {
  return {
    ...turn,
    statusComboIds: turn.statusComboIds ? [...turn.statusComboIds] : undefined,
    resourceEvents: turn.resourceEvents?.map((event) => ({ ...event })),
  };
}

function battleRuntimeSnapshot(runtime: RuntimeFighter): BattleRuntimeSnapshot {
  return {
    ...runtimeSnapshot(runtime),
    cooldowns: { ...runtime.cooldowns },
    buff: runtime.buff,
    weakened: runtime.weakened,
    attackCounter: runtime.attackCounter,
    actionsTaken: runtime.actionsTaken,
    combo: runtime.combo,
    tactics: { ...runtime.tactics },
    disableHealing: runtime.disableHealing,
    statuses: runtime.statuses.map((status) => ({ ...status })),
    resource: { ...runtime.resource },
    nextActionAt: runtime.nextActionAt,
    usedMechanics: [...runtime.usedMechanics],
    memoryRead: runtime.memoryRead
      ? {
          ...runtime.memoryRead,
          countermeasureIds: [...runtime.memoryRead.countermeasureIds],
          evidence: runtime.memoryRead.evidence
            ? [...runtime.memoryRead.evidence]
            : undefined,
        }
      : undefined,
    mutationState: { ...runtime.mutationState },
  };
}

function runtimeFromBattleSnapshot(
  snapshot: BattleRuntimeSnapshot,
): RuntimeFighter {
  const runtime = runtimeFromSnapshot(snapshot);
  runtime.cooldowns = { ...snapshot.cooldowns };
  runtime.buff = snapshot.buff;
  runtime.weakened = snapshot.weakened;
  runtime.attackCounter = snapshot.attackCounter;
  runtime.actionsTaken = Math.max(0, Number(snapshot.actionsTaken) || 0);
  runtime.combo = snapshot.combo;
  runtime.tactics = { ...snapshot.tactics };
  runtime.tacticalStyle = snapshot.tactics.style;
  runtime.disableHealing = snapshot.disableHealing;
  runtime.statuses = snapshot.statuses.map((status) => ({ ...status }));
  runtime.resource = {
    ...createClassResource(snapshot.classId),
    ...snapshot.resource,
  };
  runtime.nextActionAt = snapshot.nextActionAt;
  runtime.usedMechanics = new Set(snapshot.usedMechanics);
  runtime.memoryRead = snapshot.memoryRead
    ? {
        ...snapshot.memoryRead,
        countermeasureIds: [...snapshot.memoryRead.countermeasureIds],
        evidence: snapshot.memoryRead.evidence
          ? [...snapshot.memoryRead.evidence]
          : undefined,
      }
    : undefined;
  runtime.mutationState = { ...snapshot.mutationState };
  return runtime;
}

function isBattleSessionSnapshot(
  value: unknown,
): value is BattleSessionSnapshot {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<BattleSessionSnapshot>;
  return (
    candidate.version === 1 &&
    Boolean(candidate.heroBefore) &&
    Boolean(candidate.enemyBefore) &&
    Boolean(candidate.hero) &&
    Boolean(candidate.enemy) &&
    Boolean(candidate.random) &&
    Array.isArray(candidate.turns)
  );
}

export function combatantSnapshot(
  profile: HeroProfile | EnemyProfile,
  levelCap?: number,
): CombatantSnapshot {
  const runtime = toRuntime(profile, {
    levelCap,
    side: profile.id === "hero" ? "hero" : "enemy",
  });
  return runtimeSnapshot(runtime);
}

function readySkills(actor: RuntimeFighter): SkillDefinition[] {
  return SKILLS.filter(
    (skill) =>
      actor.skills.includes(skill.id) && (actor.cooldowns[skill.id] ?? 0) <= 0,
  );
}

function skillDecision(
  ready: SkillDefinition[],
  actor: RuntimeFighter,
  target: RuntimeFighter,
): TacticalDecision {
  const pressure = combatPressure(actor.actionsTaken + 1, target.actionsTaken);
  const denial =
    actor.id === "hero" && hasMemoryCounter(target, "healing-denial")
      ? 1 - MEMORY_HEAL_PENALTY * (target.memoryRead?.strength ?? 0)
      : 1;
  const context = {
    attackCounter: actor.attackCounter + 1,
    combo: actor.combo,
    healthRatio: actor.health / actor.maxHealth,
    setCounts: actor.setCounts,
  };
  const secondary =
    actor.model.modifyCombatAttack(1, context).secondaryDamageRatio ?? 0;
  const expectedCrit =
    1 +
    (0.45 *
      Math.min(
        MAX_CRITICAL_CHANCE,
        actor.crit + actor.model.criticalChanceBonus(context),
      )) /
      100;
  const basicAttackPower =
    1 + secondary * ((actor.setCounts.powder ?? 0) >= 6 ? 1 : 1 / expectedCrit);
  return chooseTacticalSkill(
    ready,
    {
      ...actor,
      basicAttackPower,
      healingMultiplier: pressure.healingMultiplier * denial,
    },
    target,
  );
}

function cooldownTick(fighter: RuntimeFighter): void {
  Object.keys(fighter.cooldowns).forEach((id) => {
    fighter.cooldowns[id] = Math.max(0, fighter.cooldowns[id] - 1);
  });
}

function hasMemoryCounter(
  target: RuntimeFighter,
  id: EnemyMemoryCombatRead["countermeasureIds"][number],
): boolean {
  return (
    target.memoryRead?.countermeasureIds.includes(id) === true &&
    (target.memoryRead?.strength ?? 0) > 0
  );
}

function addStatusWithMutation(
  target: RuntimeFighter,
  effects: BattleEffectPipeline,
  id: BattleStatusId,
  duration: number,
  sourceId?: string,
): string | undefined {
  if (target.mutation) {
    const mutation = resolveEnemyMutation(
      target.mutation,
      target.mutationState,
      { type: "incoming-status", statusId: id },
    );
    target.mutationState = mutation.state;
    if (mutation.effect.cancelIncomingStatus) {
      target.nextActionAt = Math.max(
        0,
        target.nextActionAt - mutation.effect.initiativeDelta / 10,
      );
      return mutation.effect.detail;
    }
  }
  effects.addStatus(target, id, duration, sourceId);
  return undefined;
}

function attackDamage(
  actor: RuntimeFighter,
  target: RuntimeFighter,
  random: RandomSource,
  effects: BattleEffectPipeline,
  multiplier = 1,
  skillId?: string,
): {
  damage: number;
  critical: boolean;
  detail: string;
  statusComboIds: StatusCombinationId[];
} {
  actor.attackCounter += 1;
  let detail = "обычная атака";
  let mutationDamageMultiplier = 1;
  let mutationBonusDamageRatio = 0;
  if (actor.mutation) {
    const eventTypes: Array<"attack" | "skill-used"> = [
      "attack",
      ...(skillId ? ["skill-used" as const] : []),
    ];
    eventTypes.forEach((type) => {
      const mutation = resolveEnemyMutation(
        actor.mutation!,
        actor.mutationState,
        {
          type,
          currentHealth: actor.health,
          maxHealth: actor.maxHealth,
          targetHealthRatio: target.health / target.maxHealth,
        },
      );
      actor.mutationState = mutation.state;
      mutationDamageMultiplier *= mutation.effect.damageMultiplier;
      mutationBonusDamageRatio += mutation.effect.bonusDamageRatio;
      actor.health = Math.max(0, actor.health - mutation.effect.selfDamage);
      actor.nextActionAt = Math.max(
        0,
        actor.nextActionAt - mutation.effect.initiativeDelta / 10,
      );
      if (mutation.effect.cooldownReduction > 0) {
        Object.keys(actor.cooldowns).forEach((id) => {
          actor.cooldowns[id] = Math.max(
            0,
            actor.cooldowns[id] - mutation.effect.cooldownReduction,
          );
        });
      }
      if (mutation.effect.applyStatusId) {
        const blocked = addStatusWithMutation(
          target,
          effects,
          mutation.effect.applyStatusId as BattleStatusId,
          3,
          actor.id,
        );
        if (blocked) detail += `; ${blocked}`;
      }
      if (mutation.effect.detail) detail += `; ${mutation.effect.detail}`;
    });
  }
  const actorContext = {
    isSkill: Boolean(skillId),
    attackCounter: actor.attackCounter,
    combo: actor.combo,
    healthRatio: actor.health / actor.maxHealth,
    setCounts: actor.setCounts,
    random: () => random.next(),
  };
  const classAttack = actor.model.modifyCombatAttack(
    actor.attack * multiplier,
    actorContext,
  );
  actor.combo = classAttack.combo ?? actor.combo;
  if (classAttack.detail) detail = classAttack.detail;
  const memoryStrength =
    actor.id === "hero" ? (target.memoryRead?.strength ?? 0) : 0;
  const criticalGuard = hasMemoryCounter(target, "critical-guard")
    ? MEMORY_CRIT_PENALTY * memoryStrength
    : 0;
  const criticalChance = Math.min(
    MAX_CRITICAL_CHANCE,
    Math.max(
      0,
      actor.crit +
        actor.model.criticalChanceBonus(actorContext) -
        criticalGuard,
    ),
  );
  const critical = random.next() * 100 < criticalChance;
  const variance = 0.9 + random.next() * 0.2;
  const weakened = 1 - actor.weakened;
  actor.weakened = 0;
  const raw =
    classAttack.damage *
    mutationDamageMultiplier *
    (1 + actor.buff) *
    weakened *
    variance *
    (critical ? CRITICAL_DAMAGE_MULTIPLIER : 1);
  actor.buff = 0;
  const armorMultiplier = combatArmorMultiplier(
    effects.effectiveDefense(target) *
      (1 - (classAttack.armorPenetration ?? 0)),
  );
  let damage = Math.max(1, Math.round(raw * armorMultiplier));
  const defended = target.model.modifyCombatDefense(damage, {
    attackCounter: target.attackCounter,
    combo: target.combo,
    healthRatio: target.health / target.maxHealth,
    setCounts: target.setCounts,
    random: () => random.next(),
  });
  damage = defended.damage;
  target.combo = defended.combo ?? target.combo;
  if (defended.detail) detail += `; ${defended.detail}`;
  if (classAttack.secondaryDamageRatio && damage > 0) {
    const criticalCarriesToSecond = (actor.setCounts.powder ?? 0) >= 6;
    const secondaryBase =
      critical && !criticalCarriesToSecond
        ? Math.max(1, Math.round(damage / CRITICAL_DAMAGE_MULTIPLIER))
        : damage;
    const second = Math.max(
      1,
      Math.round(secondaryBase * classAttack.secondaryDamageRatio),
    );
    damage += second;
    detail += `; второй удар: ${second}${critical && criticalCarriesToSecond ? " (критический)" : ""}`;
  }
  if (
    actor.id === "hero" &&
    hasMemoryCounter(target, "guarded-opening") &&
    actor.attackCounter <= 2
  ) {
    damage = Math.max(1, Math.round(damage * (1 - 0.22 * memoryStrength)));
    detail += "; соперник ожидал ранний натиск";
  }
  if (
    actor.id === "hero" &&
    skillId === "execution" &&
    hasMemoryCounter(target, "execution-watch") &&
    target.health / target.maxHealth <= 0.42
  ) {
    damage = Math.max(1, Math.round(damage * (1 - 0.2 * memoryStrength)));
    detail += "; соперник прикрылся от добивания";
  }
  if (
    actor.id === "hero" &&
    skillId &&
    hasMemoryCounter(target, "signature-parry") &&
    target.memoryRead?.signatureSkillId === skillId &&
    random.next() < 0.28 * memoryStrength
  ) {
    damage = Math.max(1, Math.round(damage * (1 - 0.58 * memoryStrength)));
    detail += "; коронный приём частично парирован";
  }
  const modified = effects.modifyDamage(
    actor,
    target,
    damage,
    Boolean(skillId),
  );
  damage = modified.damage;
  if (modified.detail.length > 0) detail += `; ${modified.detail.join("; ")}`;
  if (mutationBonusDamageRatio > 0 && damage > 0) {
    const bonus = Math.max(1, Math.round(damage * mutationBonusDamageRatio));
    damage += bonus;
    detail += `; мутация добавила ${bonus} урона`;
  }
  if (target.mutation) {
    const mutation = resolveEnemyMutation(
      target.mutation,
      target.mutationState,
      {
        type: "received-hit",
        damage,
        currentHealth: target.health,
        maxHealth: target.maxHealth,
        critical,
      },
    );
    target.mutationState = mutation.state;
    if (
      mutation.effect.preventLethal &&
      damage >= target.health &&
      target.health > 1
    )
      damage = target.health - 1;
    if (mutation.effect.reflectedDamage > 0) {
      actor.health = Math.max(
        0,
        actor.health - mutation.effect.reflectedDamage,
      );
      detail += `; отражено ${mutation.effect.reflectedDamage} урона`;
    }
    if (mutation.effect.detail) detail += `; ${mutation.effect.detail}`;
  }
  return {
    damage,
    critical,
    detail,
    statusComboIds: [...modified.statusComboIds],
  };
}

// Effects travel with the combat snapshot. No random calls, including when previewing an action.
function bladeExchange(
  a: RuntimeFighter,
  b: RuntimeFighter,
  hit: number,
  skill: string | undefined,
) {
  const notes: string[] = [];
  const once = (f: RuntimeFighter, key: string) => {
    if (f.usedMechanics.has(key)) return false;
    f.usedMechanics.add(key);
    return true;
  };
  const previous = (f: RuntimeFighter, key: string) =>
    [...f.usedMechanics].find((mark) => mark.startsWith(key));
  const am = a.usedMechanics,
    bm = b.usedMechanics;
  let damage = hit;
  if (skill && a.arts?.includes("clock") && once(a, "clock")) {
    a.cooldowns[skill] = Math.max(1, a.cooldowns[skill] - 2);
    notes.push("Украденная секунда");
  }
  const last = previous(a, "blade:last:");
  if (damage > 0) {
    if (am.delete("guard:cost")) damage *= 0.8;
    if (am.delete("second:student")) {
      damage *= 1.12;
      notes.push("секундант настроил оружие");
    }
    if (
      skill &&
      last === "blade:last:basic" &&
      a.arts?.includes("feint") &&
      once(a, "feint")
    ) {
      damage *= 1.25;
      notes.push("Обманный замах");
    }
    const mirror = previous(a, "mirror:");
    if (mirror) {
      const reflected = Number(mirror.slice(7));
      if (Number.isSafeInteger(reflected) && reflected > 0) damage += reflected;
      am.delete(mirror);
      notes.push("Зеркальный приём");
    }
    if (
      skill &&
      (b.arts?.includes("read") || bm.has("second:rival")) &&
      once(b, "read")
    ) {
      damage *= 0.8;
      notes.push("Чтение противника");
    }
    if (
      last === "blade:last:" + (skill ?? "basic") &&
      b.arts?.includes("abbot") &&
      once(b, "abbot")
    ) {
      damage *= 0.35;
      notes.push("Прерывание серии");
    }
    if (
      b.arts?.includes("guard") &&
      b.health / b.maxHealth < 0.45 &&
      once(b, "guard")
    ) {
      damage *= 0.5;
      bm.add("guard:cost");
      notes.push("Глухая защита");
    }
    damage = Math.max(
      1,
      Math.min(
        Math.round(damage),
        Math.round(b.maxHealth * MAX_DIRECT_DAMAGE_SHARE),
      ),
    );
    if (
      b.arts?.includes("widow") &&
      damage >= 0.18 * b.maxHealth &&
      once(b, "widow")
    ) {
      damage = 0;
      notes.push("Абсолютный блок");
    }
    if (damage && skill && b.arts?.includes("mirror") && once(b, "mirror"))
      bm.add("mirror:" + Math.ceil(damage / 2));
    if (
      damage &&
      a.arts?.includes("disrupt") &&
      b.resource.current > 0 &&
      once(a, "disrupt")
    ) {
      b.resource.current = Math.max(0, b.resource.current - 2);
      notes.push("Срыв концентрации");
    }
    if (
      b.arts?.includes("riposte") &&
      (damage === 0 ||
        b.statuses.some((st) => st.id === "guarded") ||
        b.classId === "Knight") &&
      once(b, "riposte")
    ) {
      a.health = Math.max(1, a.health - Math.ceil(0.06 * a.maxHealth));
      notes.push("Ответный выпад");
    }
    if (
      damage >= b.health &&
      b.health > 0.1 * b.maxHealth &&
      b.arts?.includes("last") &&
      once(b, "last")
    ) {
      damage = b.health - 1;
      notes.push("Последний рубеж");
    }
    if (
      damage < b.health &&
      b.health - damage < b.maxHealth / 2 &&
      bm.delete("second:friend")
    ) {
      damage = Math.max(0, damage - Math.ceil(0.06 * b.maxHealth));
      notes.push("помощь друга");
    }
  }
  if (a.arts?.includes("feint") || b.arts?.includes("abbot")) {
    if (last) am.delete(last);
    am.add("blade:last:" + (skill ?? "basic"));
  }
  return { damage, detail: notes.length ? "; " + notes.join(" · ") : "" };
}

function performTurn(
  turn: number,
  actor: RuntimeFighter,
  target: RuntimeFighter,
  random: RandomSource,
  effects: BattleEffectPipeline,
  choice?: BattleAction,
): DetailedBattleTurn {
  cooldownTick(actor);
  const startEffects = effects.beginTurn(actor);
  if (actor.health <= 0) {
    return {
      turn,
      actorId: actor.id,
      targetId: actor.id,
      actorName: actor.name,
      targetName: actor.name,
      action: "Последствия состояний",
      detail: startEffects.detail.join("; "),
      damage: startEffects.damage,
      healing: 0,
      actorHealth: actor.health,
      targetHealth: actor.health,
      critical: false,
      statusComboIds: [...startEffects.statusComboIds],
    };
  }
  let skill: SkillDefinition | undefined;
  let decisionReason = "";
  let decisionScore = 0;
  if (choice?.type === "skill") {
    skill = readySkills(actor).find(
      (candidate) => candidate.id === choice.skillId,
    );
    if (!skill)
      throw new RangeError(
        `Skill ${choice.skillId} is not available for ${actor.name}.`,
      );
    decisionReason = "приём выбран игроком вручную";
  } else if (!choice || choice.type !== "basic") {
    const decision = skillDecision(readySkills(actor), actor, target);
    skill = decision.skill;
    decisionReason = decision.reason;
    decisionScore = decision.score;
  } else {
    decisionReason = "обычная атака выбрана игроком вручную";
  }
  actor.actionsTaken += 1;
  let action = "Обычная атака";
  const turnStartDetail = startEffects.detail.join("; ");
  let detail = "";
  let damage = 0;
  let healing = 0;
  let critical = false;
  const statusComboIds = [...startEffects.statusComboIds];
  const targetAfflicted = target.statuses.some(
    (status) =>
      status.id === "burning" ||
      status.id === "bleeding" ||
      status.id === "marked",
  );

  const pressure = combatPressure(actor.actionsTaken, target.actionsTaken);
  const damagePressure = pressure.damageMultiplier;
  const healingPressure =
    pressure.healingMultiplier * (actor.lesson === "blood" ? 0.92 : 1);

  if (skill) {
    action = skill.name;
    actor.cooldowns[skill.id] = Math.max(
      1,
      (actor.setCounts.astral ?? 0) >= 6
        ? Math.max(2, skill.cooldown - 1)
        : skill.cooldown,
    );
    if (skill.kind === "heal") {
      let healingMultiplier = healingPressure;
      if (actor.id === "hero" && hasMemoryCounter(target, "healing-denial")) {
        healingMultiplier *=
          1 - MEMORY_HEAL_PENALTY * (target.memoryRead?.strength ?? 0);
        detail = "соперник частично сорвал восстановление; ";
      }
      healing = skillHealing(
        skill,
        actor.level,
        actor.health,
        actor.maxHealth,
        healingMultiplier,
      );
      actor.health += healing;
      detail += `восстановлено ${healing} HP`;
    } else if (skill.kind === "buff") {
      const preparation = attackDamage(
        actor,
        target,
        random,
        effects,
        0.5,
        skill.id,
      );
      damage = preparation.damage;
      critical = preparation.critical;
      statusComboIds.push(...preparation.statusComboIds);
      actor.buff = Math.max(actor.buff, skill.power);
      effects.addStatus(actor, "guarded", 3, actor.id);
      detail = `подготовительный удар: ${preparation.detail}; следующая атака усилена на ${Math.round(skill.power * 100)}%; защитная стойка прикрывает подготовку`;
    } else if (skill.kind === "control") {
      const result = attackDamage(
        actor,
        target,
        random,
        effects,
        skill.power,
        skill.id,
      );
      damage = result.damage;
      critical = result.critical;
      statusComboIds.push(...result.statusComboIds);
      const controlResistance =
        actor.id === "hero" && hasMemoryCounter(target, "control-discipline")
          ? 0.65 * (target.memoryRead?.strength ?? 0)
          : 0;
      target.weakened = Math.max(
        target.weakened,
        0.25 * (1 - controlResistance),
      );
      const blockedStatus = addStatusWithMutation(
        target,
        effects,
        "staggered",
        2,
        actor.id,
      );
      detail = `${result.detail}; следующий удар цели ослаблен${controlResistance > 0 ? " слабее из-за выученной дисциплины" : ""}`;
      if (blockedStatus) detail += `; ${blockedStatus}`;
    } else {
      const multiplier =
        skill.id === "execution" && target.health / target.maxHealth < 0.42
          ? skill.power * 1.25
          : skill.power;
      const result = attackDamage(
        actor,
        target,
        random,
        effects,
        multiplier,
        skill.id,
      );
      damage = result.damage;
      critical = result.critical;
      detail = result.detail;
      statusComboIds.push(...result.statusComboIds);
    }
    {
      const baseEcho = actor.disableHealing
        ? 0
        : actor.model.recoveryAfterSkill(actor.maxHealth, actor.health);
      const baseRecovery =
        (actor.setCounts.astral ?? 0) >= 4
          ? Math.min(actor.maxHealth - actor.health, baseEcho * 1.5)
          : baseEcho;
      const echo = Math.min(
        actor.maxHealth - actor.health,
        Math.max(0, Math.round(baseRecovery * healingPressure)),
      );
      if (echo > 0) {
        actor.health += echo;
        healing += echo;
        detail += `; отголосок восстановил ${echo} HP`;
      }
    }
  } else {
    const result = attackDamage(actor, target, random, effects);
    damage = result.damage;
    critical = result.critical;
    detail = result.detail;
    statusComboIds.push(...result.statusComboIds);
  }

  if (
    actor.lesson === "survive" &&
    actor.health * 3 < actor.maxHealth &&
    !actor.usedMechanics.has("survive")
  ) {
    for (const id of Object.keys(actor.cooldowns))
      actor.cooldowns[id] = Math.max(0, actor.cooldowns[id] - 1);
    actor.usedMechanics.add("survive");
    detail += "; второе дыхание: откат −1";
  }
  if (damage > 0) {
    let boost = 1;
    const marks = actor.usedMechanics;
    if (actor.lesson === "rush" && !marks.has("rush:2")) {
      boost = marks.has("rush:1") ? 0.92 : 1.15;
      marks.add(boost > 1 ? "rush:1" : "rush:2");
    }
    if (
      actor.lesson === "wall" &&
      marks.has("wall:ready") &&
      !marks.has("wall")
    ) {
      boost = 1.13;
      marks.add("wall");
    }
    if (actor.lesson === "bind" && targetAfflicted && !marks.has("bind")) {
      boost = 1.18;
      marks.add("bind");
    }
    if (actor.lesson === "blood" && target.health * 4 < target.maxHealth)
      boost = 1.1;
    if (
      actor.lesson === "chain" &&
      skill &&
      !marks.has("chain") &&
      [...marks].some((k) => k.startsWith("last:") && k !== "last:" + skill!.id)
    ) {
      boost = 1.14;
      marks.add("chain");
    }
    if (boost !== 1)
      detail +=
        "; традиция школы " +
        (boost > 1 ? "+" : "") +
        Math.round((boost - 1) * 100) +
        "%";
    if (target.lesson === "wall") target.usedMechanics.add("wall:ready");
    if (
      target.preparation?.counter === "brace" &&
      !target.usedMechanics.has("brace")
    ) {
      boost *= 0.75;
      target.usedMechanics.add("brace");
      detail += "; подготовка к реваншу −25%";
    }
    if (
      !marks.has("memory") &&
      ((actor.relicMemory === "blood" &&
        target.health * 2 <= target.maxHealth) ||
        (actor.relicMemory === "conquest" && skill))
    ) {
      marks.add("memory");
      boost *= 1.08;
      detail += "; память реликвии +8%";
    }
    if (
      target.relicMemory === "journey" &&
      !target.usedMechanics.has("memory")
    ) {
      boost *= 0.92;
      target.usedMechanics.add("memory");
      detail += "; память пути −8%";
    }
    damage = Math.max(1, Math.round(damage * boost));
  }
  if (actor.lesson === "chain") {
    for (const k of actor.usedMechanics)
      if (k.startsWith("last:")) actor.usedMechanics.delete(k);
    if (skill) actor.usedMechanics.add("last:" + skill.id);
  }
  const resonancePower = resonanceDamageMultiplier(
    actor.equipmentResonance,
    targetAfflicted,
  );
  if (damage > 0 && resonancePower > 1) {
    damage = Math.max(1, Math.round(damage * resonancePower));
    detail += `; наследие комплекта «${actor.equipmentResonance!.setName}» усилило удар по ослабленной цели`;
  }
  if (damage > 0 && damagePressure > 1) {
    damage = Math.max(1, Math.round(damage * damagePressure));
    if (damagePressure >= 1.25) detail += "; усталость боя усилила натиск";
  }
  damage = Math.min(
    damage,
    Math.max(1, Math.round(target.maxHealth * MAX_DIRECT_DAMAGE_SHARE)),
  );

  if (
    actor.arts?.length ||
    target.arts?.length ||
    target.usedMechanics.has("second:friend") ||
    target.usedMechanics.has("second:rival") ||
    actor.usedMechanics.has("second:student")
  ) {
    const exchange = bladeExchange(actor, target, damage, skill?.id);
    damage = exchange.damage;
    detail += exchange.detail;
  }
  if (
    damage > 0 &&
    target.health / target.maxHealth < 0.4 &&
    target.equipmentResonance?.path === "guard" &&
    !target.usedMechanics.has("resonance-last-guard")
  ) {
    target.usedMechanics.add("resonance-last-guard");
    damage = Math.max(
      1,
      Math.round(damage * resonanceGuardMultiplier(target.equipmentResonance)),
    );
    effects.addStatus(target, "guarded", 3, target.id);
    detail += `; наследие комплекта «${target.equipmentResonance.setName}» приняло часть удара и подготовило защиту`;
  }

  if (
    damage >= target.health &&
    target.health > 1 &&
    (target.setCounts.bastion ?? 0) >= 6 &&
    !target.usedMechanics.has("bastion-last-stand")
  ) {
    target.usedMechanics.add("bastion-last-stand");
    damage = target.health - 1;
    detail += "; последний бастион оставил бойцу 1 HP";
  }
  target.health = Math.max(0, target.health - damage);
  if (
    !actor.disableHealing &&
    critical &&
    damage > 0 &&
    (actor.setCounts.dusk ?? 0) >= 6
  ) {
    const restored = Math.min(
      actor.maxHealth - actor.health,
      Math.max(1, Math.round(actor.maxHealth * 0.03 * healingPressure)),
    );
    actor.health += restored;
    healing += restored;
    detail += `; парные сумерки восстановили ${restored} HP`;
  }
  const mechanic = effects.afterAction(actor, target, damage, Boolean(skill), {
    critical,
    skillKind: skill?.kind,
    skillId: skill?.id,
    combo: actor.combo,
    healing,
    healingMultiplier: healingPressure,
  });
  healing += mechanic.healing;
  if (mechanic.detail.length > 0) detail += `; ${mechanic.detail.join("; ")}`;
  const cadence = resonanceCooldownCadence(actor.equipmentResonance);
  if (skill && cadence && actor.actionsTaken % cadence === 0) {
    const cooling = Object.keys(actor.cooldowns).filter(
      (id) => id !== skill.id && actor.cooldowns[id] > 0,
    );
    cooling.forEach((id) => {
      actor.cooldowns[id] = Math.max(0, actor.cooldowns[id] - 1);
    });
    if (cooling.length > 0)
      detail += `; наследие комплекта «${actor.equipmentResonance!.setName}» ускорило возвращение ${cooling.length} навыков`;
  }
  if (healing > 0 && healingPressure <= 0.75)
    detail += "; усталость ослабила восстановление";
  if (turnStartDetail)
    detail = `${turnStartDetail}${detail ? `; ${detail}` : ""}`;
  if (decisionReason)
    detail += `${detail ? "; " : ""}Решение: ${decisionReason}`;
  detail = detail.replace(/^;\s*/, "");
  return {
    turn,
    actorId: actor.id,
    targetId: target.id,
    actorName: actor.name,
    targetName: target.name,
    action,
    skillId: skill?.id,
    detail,
    damage,
    healing,
    actorHealth: actor.health,
    targetHealth: target.health,
    critical,
    decisionReason,
    decisionScore,
    resourceChange:
      mechanic.resourceEvents.reduce((sum, event) => sum + event.gained, 0) ||
      undefined,
    resourceTriggered: mechanic.resourceEvents.find((event) => event.trigger)
      ?.trigger,
    statusComboIds: [...new Set(statusComboIds)],
    resourceEvents: mechanic.resourceEvents.map((event) => ({ ...event })),
  };
}

function runtimeSnapshot(runtime: RuntimeFighter): CombatantSnapshot {
  return {
    id: runtime.id,
    name: runtime.name,
    classId: runtime.classId,
    level: runtime.level,
    originalLevel: runtime.originalLevel,
    maxHealth: runtime.maxHealth,
    health: runtime.health,
    attack: runtime.attack,
    defense: runtime.defense,
    speed: runtime.speed,
    crit: runtime.crit,
    critBeforeCap: runtime.critBeforeCap,
    arts: runtime.arts,
    firstBlood: runtime.firstBlood,
    lesson: runtime.lesson,
    preparation: runtime.preparation,
    relicMemory: runtime.relicMemory,
    equipmentScore: runtime.equipmentScore,
    skills: [...runtime.skills],
    traitIds: runtime.traitIds ? [...runtime.traitIds] : undefined,
    injuryNames: runtime.injuryNames ? [...runtime.injuryNames] : undefined,
    tacticalStyle: runtime.tacticalStyle,
    setCounts: { ...runtime.setCounts },
    equipmentResonance: runtime.equipmentResonance
      ? { ...runtime.equipmentResonance }
      : undefined,
    mutationId: runtime.mutation?.id,
    mutationPotency: runtime.mutation?.potency,
  };
}

export class BattleSession {
  private readonly hero: RuntimeFighter;
  private readonly enemy: RuntimeFighter;
  private readonly heroBefore: CombatantSnapshot;
  private readonly enemyBefore: CombatantSnapshot;
  private readonly random: RandomSource;
  private readonly effects = new BattleEffectPipeline();
  private readonly turnLog: DetailedBattleTurn[] = [];
  private readonly recordTurns: boolean;
  private actionCount = 0;
  private nextActor: RuntimeFighter;
  private winner?: RuntimeFighter;
  private readonly maximumActions = 120;

  public constructor(snapshot: BattleSessionSnapshot);
  public constructor(
    heroProfile: HeroProfile | CombatantSnapshot,
    enemyProfile: EnemyProfile | CombatantSnapshot,
    options?: CombatOptions,
  );
  public constructor(
    heroProfileOrSnapshot:
      HeroProfile | CombatantSnapshot | BattleSessionSnapshot,
    enemyProfile?: EnemyProfile | CombatantSnapshot,
    options: CombatOptions = {},
  ) {
    this.recordTurns = options.recordTurns !== false;
    if (isBattleSessionSnapshot(heroProfileOrSnapshot)) {
      const snapshot = heroProfileOrSnapshot;
      this.random = new SeededRandom(snapshot.random.seed, snapshot.random);
      this.hero = runtimeFromBattleSnapshot(snapshot.hero);
      this.enemy = runtimeFromBattleSnapshot(snapshot.enemy);
      this.heroBefore = cloneCombatantSnapshot(snapshot.heroBefore);
      this.enemyBefore = cloneCombatantSnapshot(snapshot.enemyBefore);
      this.turnLog.push(...snapshot.turns.map(cloneBattleTurn));
      this.actionCount = snapshot.turns.length;
      const nextActor =
        snapshot.nextActorId === this.hero.id
          ? this.hero
          : snapshot.nextActorId === this.enemy.id
            ? this.enemy
            : undefined;
      if (!nextActor)
        throw new RangeError(
          `Unknown next fighter in battle snapshot: ${snapshot.nextActorId}`,
        );
      this.nextActor = nextActor;
      if (snapshot.winnerId) {
        this.winner =
          snapshot.winnerId === this.hero.id
            ? this.hero
            : snapshot.winnerId === this.enemy.id
              ? this.enemy
              : undefined;
        if (!this.winner)
          throw new RangeError(
            `Unknown winner in battle snapshot: ${snapshot.winnerId}`,
          );
      }
      return;
    }
    const heroProfile = heroProfileOrSnapshot;
    if (!enemyProfile)
      throw new TypeError("BattleSession requires an enemy profile.");
    this.random = options.randomSource ?? nativeRandom;
    if (isCombatantSnapshot(heroProfile) && isCombatantSnapshot(enemyProfile)) {
      this.hero = runtimeFromSnapshot(heroProfile);
      this.enemy = runtimeFromSnapshot(enemyProfile);
      const rules = TOURNAMENT_RULES.filter((rule) =>
        options.ruleIds?.includes(rule.id),
      );
      const applyRules = (
        fighter: RuntimeFighter,
        opponent: RuntimeFighter,
        side: "hero" | "enemy",
      ) => {
        rules.forEach((rule) => {
          const bonus = side === "hero" ? rule.heroStats : rule.enemyStats;
          const health =
            (bonus?.health ?? 0) +
            (fighter.level < opponent.level
              ? (rule.lowerLevelHealthBonus ?? 0)
              : 0);
          fighter.maxHealth = Math.max(1, fighter.maxHealth + health);
          fighter.health = Math.max(
            1,
            Math.min(fighter.maxHealth, fighter.health + health),
          );
          fighter.attack = Math.max(1, fighter.attack + (bonus?.attack ?? 0));
          fighter.defense = Math.max(
            0,
            fighter.defense + (bonus?.defense ?? 0),
          );
          fighter.speed = Math.max(1, fighter.speed + (bonus?.speed ?? 0));
          fighter.crit = Math.max(
            0,
            Math.min(MAX_CRITICAL_CHANCE, fighter.crit + (bonus?.crit ?? 0)),
          );
          if (rule.disableHealing) fighter.disableHealing = true;
        });
        if (fighter.disableHealing)
          fighter.skills = fighter.skills.filter(
            (id) => SKILLS.find((skill) => skill.id === id)?.kind !== "heal",
          );
      };
      applyRules(this.hero, this.enemy, "hero");
      applyRules(this.enemy, this.hero, "enemy");
    } else if (
      !isCombatantSnapshot(heroProfile) &&
      !isCombatantSnapshot(enemyProfile)
    ) {
      const activeRules = TOURNAMENT_RULES.filter((rule) =>
        options.ruleIds?.includes(rule.id),
      );
      const challengerHealth = activeRules.reduce(
        (sum, rule) => sum + (rule.lowerLevelHealthBonus ?? 0),
        0,
      );
      const heroLevel = options.heroLevelCap
        ? Math.min(heroProfile.level, options.heroLevelCap)
        : heroProfile.level;
      const enemyLevel = options.enemyLevelCap
        ? Math.min(enemyProfile.level, options.enemyLevelCap)
        : enemyProfile.level;
      const heroBonus =
        heroLevel < enemyLevel ? { health: challengerHealth } : {};
      const enemyBonus =
        enemyLevel < heroLevel ? { health: challengerHealth } : {};
      this.hero = toRuntime(heroProfile, {
        levelCap: options.heroLevelCap,
        ruleIds: options.ruleIds,
        side: "hero",
        statMultipliers: options.heroStatMultipliers,
        bonusStats: heroBonus,
      });
      this.enemy = toRuntime(enemyProfile, {
        levelCap: options.enemyLevelCap,
        ruleIds: options.ruleIds,
        side: "enemy",
        statMultipliers: options.enemyStatMultipliers,
        bonusStats: enemyBonus,
      });
    } else {
      throw new TypeError(
        "BattleSession requires either two profiles or two combat snapshots.",
      );
    }
    if (!isCombatantSnapshot(enemyProfile) && enemyProfile.heroMemory) {
      this.enemy.memoryRead = readEnemyStyleMemory(
        enemyProfile.heroMemory,
        heroLoadoutSignature(heroProfile as HeroProfile, this.hero.skills),
      );
    }
    const prep = this.hero.preparation;
    if (prep?.enemyId !== this.enemy.id) this.hero.preparation = undefined;
    else if (prep && this.enemy.memoryRead)
      this.enemy.memoryRead.countermeasureIds =
        this.enemy.memoryRead.countermeasureIds.filter(
          (id) => id !== prep.counter,
        );
    this.heroBefore = runtimeSnapshot(this.hero);
    this.enemyBefore = runtimeSnapshot(this.enemy);
    this.hero.nextActionAt =
      this.actionInterval(this.hero) * (0.85 + this.random.next() * 0.3);
    this.enemy.nextActionAt =
      this.actionInterval(this.enemy) * (0.85 + this.random.next() * 0.3);
    this.nextActor = this.selectNextActor();
  }

  public get currentActorId(): string | undefined {
    return this.isFinished ? undefined : this.nextActor.id;
  }

  public get isFinished(): boolean {
    return Boolean(this.winner);
  }

  public get turns(): readonly DetailedBattleTurn[] {
    return this.turnLog;
  }

  public snapshot(): BattleSessionSnapshot {
    if (!this.recordTurns)
      throw new Error("An unrecorded NPC battle cannot be saved.");
    const random = this.random as RandomSource & {
      snapshot?: () => RandomSnapshot;
    };
    if (typeof random.snapshot !== "function") {
      throw new Error(
        "BattleSession can only be persisted when its random source supports snapshots.",
      );
    }
    return {
      version: 1,
      heroBefore: cloneCombatantSnapshot(this.heroBefore),
      enemyBefore: cloneCombatantSnapshot(this.enemyBefore),
      hero: battleRuntimeSnapshot(this.hero),
      enemy: battleRuntimeSnapshot(this.enemy),
      turns: this.turnLog.map(cloneBattleTurn),
      nextActorId: this.nextActor.id,
      winnerId: this.winner?.id,
      random: random.snapshot(),
    };
  }

  public fighterState(id: string): BattleFighterState {
    const fighter =
      id === this.hero.id
        ? this.hero
        : id === this.enemy.id
          ? this.enemy
          : undefined;
    if (!fighter) throw new RangeError(`Unknown fighter: ${id}`);
    return {
      ...runtimeSnapshot(fighter),
      statuses: fighter.statuses.map((status) => ({ ...status })),
      resource: { ...fighter.resource },
      nextActionAt: fighter.nextActionAt,
    };
  }

  public availableActions(): BattleActionOption[] {
    if (this.isFinished) return [];
    const actor = this.nextActor;
    const target = actor.id === this.hero.id ? this.enemy : this.hero;
    // Recommendations use the same start-of-turn state as automatic combat.
    // Work on a copy so viewing actions never consumes health, effects or RNG.
    const preview = runtimeFromBattleSnapshot(battleRuntimeSnapshot(actor));
    cooldownTick(preview);
    this.effects.beginTurn(preview);
    const ready = readySkills(preview);
    const decision: TacticalDecision =
      preview.health > 0
        ? skillDecision(ready, preview, target)
        : {
            score: 0,
            reason: "Состояния исчерпают здоровье в начале хода.",
            considered: [],
          };
    return [
      {
        id: "basic",
        name: "Обычная атака",
        kind: "basic",
        cooldown: 0,
        available: true,
        recommended: !decision.skill,
        reason: !decision.skill ? decision.reason : undefined,
        score: !decision.skill ? decision.score : undefined,
      },
      ...SKILLS.filter((skill) => actor.skills.includes(skill.id)).map(
        (skill) => {
          const cooldown = Math.max(0, (actor.cooldowns[skill.id] ?? 0) - 1);
          return {
            id: skill.id,
            name: skill.name,
            kind: skill.kind,
            cooldown,
            available: cooldown === 0,
            recommended: decision.skill?.id === skill.id,
            reason:
              decision.skill?.id === skill.id ? decision.reason : undefined,
            score: decision.considered.find(
              (entry) => entry.skillId === skill.id,
            )?.score,
          };
        },
      ),
    ];
  }

  public step(action?: BattleAction): DetailedBattleTurn {
    if (this.isFinished) throw new Error("Battle session is already complete.");
    const actor = this.nextActor;
    const target = actor.id === this.hero.id ? this.enemy : this.hero;
    const turn = performTurn(
      this.actionCount + 1,
      actor,
      target,
      this.random,
      this.effects,
      action,
    );
    this.actionCount += 1;
    if (this.recordTurns) this.turnLog.push(turn);
    const early = actor.actionsTaken === 2 && actor.arts?.includes("tempo");
    if (early) turn.detail += "; Смена ритма";
    actor.nextActionAt += this.actionInterval(actor) * (early ? 0.55 : 1);
    if (this.hero.health <= 0 || this.enemy.health <= 0) {
      this.winner = this.hero.health > 0 ? this.hero : this.enemy;
    } else if (
      this.hero.firstBlood &&
      (actor.health <= actor.maxHealth * 0.75 ||
        target.health <= target.maxHealth * 0.75)
    ) {
      this.winner = actor.health <= actor.maxHealth * 0.75 ? target : actor;
      turn.detail += "; первая кровь";
    } else if (this.actionCount >= this.maximumActions) {
      this.winner =
        this.hero.health / this.hero.maxHealth >=
        this.enemy.health / this.enemy.maxHealth
          ? this.hero
          : this.enemy;
      const loser = this.winner.id === this.hero.id ? this.enemy : this.hero;
      loser.health = 0;
    } else {
      this.nextActor = this.selectNextActor();
    }
    return turn;
  }

  public runAutomatic(): CombatResolution {
    if (!this.recordTurns)
      throw new Error("Use runToWinner for an unrecorded NPC battle.");
    while (!this.isFinished) this.step();
    return this.resolution();
  }

  public runToWinner(): string {
    while (!this.isFinished) this.step();
    return this.winner!.id;
  }

  public forfeit(fighterId = this.hero.id): CombatResolution {
    if (!this.recordTurns)
      throw new Error(
        "An unrecorded NPC battle cannot be forfeited interactively.",
      );
    if (this.isFinished) return this.resolution();
    const loser =
      fighterId === this.hero.id
        ? this.hero
        : fighterId === this.enemy.id
          ? this.enemy
          : undefined;
    if (!loser) throw new RangeError(`Unknown fighter: ${fighterId}`);
    const winner = loser.id === this.hero.id ? this.enemy : this.hero;
    loser.health = 0;
    this.winner = winner;
    this.turnLog.push({
      turn: this.turnLog.length + 1,
      actorId: loser.id,
      targetId: winner.id,
      actorName: loser.name,
      targetName: winner.name,
      action: "Сдача",
      detail: `${loser.name} прекратил бой и признал поражение.`,
      damage: 0,
      healing: 0,
      actorHealth: 0,
      targetHealth: winner.health,
      critical: false,
    });
    return this.resolution();
  }

  public resolution(): CombatResolution {
    if (!this.recordTurns)
      throw new Error("An unrecorded NPC battle has no replay.");
    if (!this.winner) throw new Error("Battle session has not finished yet.");
    const turns = this.turnLog.map(cloneBattleTurn);
    return {
      hero: this.heroBefore,
      enemy: this.enemyBefore,
      winnerId: this.winner.id,
      turns,
      analysis: analyzeBattle(
        turns,
        this.heroBefore,
        this.enemyBefore,
        this.winner.id,
      ),
    };
  }

  private actionInterval(fighter: RuntimeFighter): number {
    return 100 / combatActionRate(fighter.speed);
  }

  private selectNextActor(): RuntimeFighter {
    if (Math.abs(this.hero.nextActionAt - this.enemy.nextActionAt) < 0.0001) {
      return this.random.chance(0.5) ? this.hero : this.enemy;
    }
    return this.hero.nextActionAt < this.enemy.nextActionAt
      ? this.hero
      : this.enemy;
  }
}

export function resolveCombat(
  heroProfile: HeroProfile,
  enemyProfile: EnemyProfile,
  options: CombatOptions = {},
): CombatResolution {
  return new BattleSession(heroProfile, enemyProfile, options).runAutomatic();
}

export function unlockedSkills(
  classId: HeroClass,
  level: number,
  inventory: EquipmentItem[] = [],
  extraSkillIds: string[] = [],
): SkillDefinition[] {
  const available = skillsFor(classId, level, inventory);
  extraSkillIds.forEach((id) => {
    const skill = SKILLS.find((candidate) => candidate.id === id);
    if (skill && !available.some((candidate) => candidate.id === id))
      available.push(skill);
  });
  return available;
}

export function nextSkills(
  classId: HeroClass,
  level: number,
): SkillDefinition[] {
  return SKILLS.filter(
    (skill) =>
      !skill.equipmentOnly &&
      (skill.classes === "all" || skill.classes.includes(classId)) &&
      skill.unlockLevel > level,
  ).sort((a, b) => a.unlockLevel - b.unlockLevel);
}

export function describeSetProgress(
  items: EquipmentItem[],
): Array<{ name: string; count: number; active: string[] }> {
  const counts = setCounts(items);
  const resonance = equipmentResonance(items);
  return EQUIPMENT_SETS.map((set) => ({
    name: set.name,
    count: counts[set.id] ?? 0,
    active: [
      ...set.bonuses
        .filter((bonus) => (counts[set.id] ?? 0) >= bonus.pieces)
        .map((bonus) => bonus.description),
      ...(resonance?.setId === set.id
        ? [`Наследие комплекта ${resonance.stage}: ${resonance.description}`]
        : []),
    ],
  })).filter((set) => set.count > 0);
}
