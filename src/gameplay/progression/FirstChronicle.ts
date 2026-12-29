import { ARENAS } from "../../catalogs/WorldCatalog";
import type { WorldGame } from "../core/WorldGame";
import type {
  FirstChronicle,
  GameSave,
  StoryChapter,
} from "../core/WorldTypes";
import { campaignStage } from "./CampaignProgression";

export function isGuidedTour(story?: FirstChronicle) {
  return story?.chapter === "tour" || story?.chapter === "road-tour";
}

export function existingChronicle(save: GameSave): FirstChronicle {
  return {
    stage: campaignStage(save),
    royal: save.hero.arenaWins[ARENAS.length - 1] > 0,
    line: 0,
  };
}

export function startChapter(
  game: WorldGame,
  chapter: Exclude<StoryChapter, "cup">,
) {
  const save = game.save;
  const returning = save.legacy.cycle > 1;
  if (returning !== (chapter === "recognition")) return;
  const story = (save.story ??= existingChronicle(save));
  const old = save.enemies.find((f) => f.id === story.guideId);
  if (!old?.alive || old.missing || old.retiredDay !== undefined) {
    const leaders = [...game.leaderboard(10), ...game.eliteLeaderboard()];
    const veteran =
      chapter === "recognition" &&
      save.enemies.find(
        (e) =>
          e.alive && !e.missing &&
          e.retiredDay === undefined &&
          e.carriedFromCycle === save.legacy.cycle - 1,
      );
    const successor =
      veteran ||
      leaders.find(
        (row) =>
          !row.isHero &&
          save.enemies.some(
            (f) => f.id === row.id && f.alive && !f.missing && f.retiredDay === undefined,
          ),
      );
    story.guideId = successor?.id ?? save.enemies.find((f) => f.alive && !f.missing && f.retiredDay === undefined)?.id;
    if (chapter === "barracks") story.firstGuideId = story.guideId;
  }
  if (chapter === "road-tour" && story.chapter !== chapter) {
    // Pin the destination while actions during the tour may unlock another arena.
    const stage = campaignStage(save);
    if (!stage) return;
    story.stage = stage;
  }
  if (story.chapter !== chapter) story.line = 0;
  story.chapter = chapter;
}

export function nextLandmark(save: GameSave) {
  if (!save.story || save.activeExpedition || save.pendingBattle) return;
  const story = save.story;
  if (save.legacy.cycle > 1)
    return story.chapter === "recognition" ? "recognition" : undefined;
  if (story.chapter && story.chapter !== "cup") return story.chapter;
  if (campaignStage(save) > story.stage) return "road";
  if (!story.royal && save.hero.arenaWins[ARENAS.length - 1] > 0)
    return "royal";
}

export function finishChapter(game: WorldGame) {
  const save = game.save;
  const story = save.story;
  if (!story?.chapter || story.chapter === "cup") return;
  switch (story.chapter) {
    case "debrief":
      story.line = 0;
      story.chapter = "tour";
      return;
    case "recognition":
    case "barracks":
    case "tour":
      // Start the offline clock when the player is free to explore.
      save.lastSimulatedAt = Date.now();
      save.tutorialCompleted = true;
      break;
    case "road":
    case "road-tour":
      if (story.chapter === "road") story.stage = campaignStage(save);
      save.lastSimulatedAt = Date.now();
      if (story.stage === 1 && game.isFeatureUnlocked("forge"))
        game.markTutorialSeen("forge");
      if (story.stage === 2) {
        if (game.isFeatureUnlocked("contracts"))
          game.markTutorialSeen("contracts");
        if (game.isFeatureUnlocked("equipment-legacy"))
          game.markTutorialSeen("equipment-legacy");
      }
      break;
    case "royal":
      story.royal = true;
      break;
    default:
      game.markTutorialSeen(story.chapter);
  }
  delete story.chapter;
  story.line = 0;
}
