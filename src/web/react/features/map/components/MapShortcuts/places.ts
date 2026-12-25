import type { WorldGame } from "../../../../../../gameplay/core/WorldGame";
import type {
  ContractObjective,
  EnemyProfile,
  GameSave,
} from "../../../../../../gameplay/core/WorldTypes";
import {
  CAMPAIGN_STAGES,
  campaignStage,
  campaignMapSectionAvailable,
} from "../../../../../../gameplay/progression/CampaignProgression";
import {
  isWorldPageAvailable,
  WORLD_PAGE_FEATURE,
  WORLD_PAGE_STAGE,
} from "../../../../app/routing/WorldPageCatalog";

export const places = {
  "duels-section": "Дуэли",
  "tournaments-section": "Турниры",
  "daily-actions-section": "Тренировка",
  shop: "Лавка",
  forge: "Кузница",
  "dungeons-section": "Данжи",
  contracts: "Таверна",
  chronicle: "Ратуша",
  legacy: "Наследие",
  fighters: "Школы",
  "bosses-section": "Боссы",
  "endgame-section": "Лига короны",
} as const;
export type PlaceId = keyof typeof places;
export const contractDestinations = {
  duel: "duels-section",
  tournament: "tournaments-section",
  training: "daily-actions-section",
  dungeon: "dungeons-section",
  boss: "bosses-section",
} as const satisfies Record<ContractObjective, PlaceId>;

export function isPlace(value?: string): value is PlaceId {
  return Boolean(value && Object.prototype.hasOwnProperty.call(places, value));
}
export function isLocal(
  place: PlaceId,
): place is Extract<PlaceId, `${string}-section`> {
  return place.endsWith("-section");
}

export function lockedReason(
  game: WorldGame,
  place: PlaceId,
): string | undefined {
  const save = game.save;
  if (place === "endgame-section") {
    const league = game.featureAvailability("crown-league");
    return league.unlocked ? undefined : league.reason;
  }
  let stage = 0;
  if (isLocal(place)) {
    if (campaignMapSectionAvailable(place, save)) return;
    stage = 1;
  } else {
    if (isWorldPageAvailable(place, (id) => game.isFeatureUnlocked(id), save))
      return;
    stage = WORLD_PAGE_STAGE[place] ?? 0;
    const feature = WORLD_PAGE_FEATURE[place];
    if (campaignStage(save) >= stage && feature)
      return game.featureAvailability(feature).reason;
  }
  return (
    "Откроется на арене " +
    (stage + 1) +
    " «" +
    CAMPAIGN_STAGES[stage].title +
    "». Побеждайте в турнирах, чтобы пройти дальше."
  );
}

export function battlePlace(
  active: NonNullable<GameSave["pendingBattle"]>,
): PlaceId {
  switch (active.kind) {
    case "arena-tournament":
      return "tournaments-section";
    case "duel":
      return active.context?.contestArenaId ? "contracts" : "duels-section";
    case "boss":
      return "bosses-section";
    case "dungeon":
    case "expedition":
      return "dungeons-section";
    case "world-encounter":
      return "contracts";
    default:
      return "endgame-section";
  }
}

export function presentFighters(save: GameSave, place: PlaceId) {
  const active = save.pendingBattle;
  const bracket = new Set(active?.tournament?.participantIds);
  const elite = new Set(save.eliteLeagueMemberIds);
  const location = (fighter: EnemyProfile): PlaceId => {
    if (bracket.has(fighter.id))
      return active?.tournament?.kind === "crown"
        ? "endgame-section"
        : "tournaments-section";
    if (active?.enemyId === fighter.id) return battlePlace(active);
    if (save.pendingEliteChallengeId === fighter.id) return "endgame-section";
    if(save.banners && !save.banners.endings.capital && !save.banners.war.hired && save.banners.war.mercenaries.includes(fighter.id))return "contracts";
    if(save.banners && !save.banners.endings.favor && save.banners.favor.friend===fighter.id)return "contracts";
    if(save.banners && !save.banners.endings.capital && save.banners.war.envoy===fighter.id)return "chronicle";
    const record = fighter.lastActivity;
    const activity =
      record && record.day <= save.worldDay && record.day >= save.worldDay - 1
        ? record.activity
        : undefined;
    switch (activity) {
      case "shopping":
        return "shop";
      case "forging":
        return "forge";
      case "dungeon":
        return "dungeons-section";
      case "training":
        return fighter.mentorId ? "fighters" : "daily-actions-section";
      case "arena":
        return elite.has(fighter.id)
          ? "endgame-section"
          : fighter.goal === "vengeance"
            ? "duels-section"
            : "tournaments-section";
    }
    if (elite.has(fighter.id)) return "endgame-section";
    if (fighter.injuries.length || fighter.mentorId) return "fighters";
    if (fighter.goal === "relic")
      return fighter.level > 15 ? "legacy" : "dungeons-section";
    if (fighter.goal === "vengeance") return "duels-section";
    if (fighter.goal === "wealth")
      return fighter.factionId ? "contracts" : "shop";
    if (fighter.goal === "elite") return "tournaments-section";
    if (activity === "rest")
      return fighter.factionId ? "chronicle" : "daily-actions-section";
    if (fighter.arenaIndex === 0)
      return fighter.duelWins || !fighter.tournamentWins
        ? "duels-section"
        : "tournaments-section";
    return fighter.arenaIndex === 1
      ? "daily-actions-section"
      : fighter.arenaIndex === 2
        ? "forge"
        : fighter.arenaIndex === 3
          ? "chronicle"
          : "bosses-section";
  };
  return save.enemies
    .filter(
      (f) => f.alive && !f.missing && f.retiredDay === undefined && location(f) === place,
    )
    .sort(
      (a, b) =>
        Number(bracket.has(b.id)) - Number(bracket.has(a.id)) ||
        Number(place==="contracts" && b.id===save.banners?.favor.friend) - Number(place==="contracts" && a.id===save.banners?.favor.friend) ||
        Math.abs(a.level - save.hero.level) -
          Math.abs(b.level - save.hero.level) ||
        b.rating - a.rating,
    );
}
