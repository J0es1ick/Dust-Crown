import {
  calendar,
  type Front,
  type Page as BannerPage,
} from "../../../../gameplay/world/banners/Chronicle";
import type { StopId } from "../../../../gameplay/progression/Traces";
import {
  existingChronicle,
  isGuidedTour,
  nextLandmark,
  startChapter,
} from "../../../../gameplay/progression/FirstChronicle";
import { campaignStage } from "../../../../gameplay/progression/CampaignProgression";
import { WorldGame } from "../../../../gameplay/core/WorldGame";
import {
  parseWorldSave,
  WorldSaveRepository,
  WorldSaveConflictError,
  type KeyValueStorage,
} from "../../../../gameplay/save/WorldSaveStorage";
import {
  WorldSaveWriter,
  type WorldSaveWorkerPort,
} from "../../../../gameplay/save/WorldSaveWriter";
import type {
  ContextualTutorialId,
  EquipmentItem,
  EquipmentSlot,
  HeroClass,
  HeroAppearance,
} from "../../../../gameplay/core/WorldTypes";
import {
  SeasonNoticeTracker,
  type SeasonNotice,
} from "../../features/world/utils/SeasonNotices";
import {
  enqueueEffect,
  type EffectNotice,
  type WorldEffectPresentation,
} from "./NotificationState";
export type { EffectNotice } from "./NotificationState";
import {
  WORLD_PAGE_IDS,
  isWorldPageAvailable,
  type WorldPageId,
} from "../routing/WorldPageCatalog";
import {
  pageFromHash,
  mapPlaceFromHash,
  visitingFromHash,
} from "../routing/UiRuntime";
import { UiPreferencesStore } from "./UiPreferences";

export type GameDialog =
  | { kind: "equipment"; slot: EquipmentSlot }
  | { kind: "comparison"; itemId: string; shopIndex?: number }
  | { kind: "battle" }
  | { kind: "story" }
  | { kind: "banners"; front?: Front }
  | { kind: "quests"; recap?: boolean }
  | { kind: "evidence"; item: import("../../../../gameplay/progression/StoryItems").StoryItem }
  | { kind: "crossing" }
  | { kind: "eternal"; step: import("../../../../gameplay/progression/EternalCrown").CrownStep }
  | { kind: "trace"; scene: StopId; school?: string; speaker?: string }
  | {
      kind: "blade";
      target?: string;
      page?: "board" | "arts" | "stake" | "envoy";
      place?: string;
    }
  | { kind: "farewell" }
  | { kind: "settings" }
  | { kind: "dungeon" }
  | { kind: "new-chronicle" }
  | {
      kind: "tutorial";
      id?: ContextualTutorialId | "base";
      firstVisit?: boolean;
    }
  | { kind: "season"; notice: SeasonNotice }
  | { kind: "narrative" };

export interface ActionOptions {
  notify?: string;
  deferFeatureUnlocks?: boolean;
}

export interface LootNotice {
  id: number;
  itemId: string;
  equippedItemId: string | null;
}

export interface AppSnapshot {
  mode: "loading" | "creation" | "world" | "error" | "conflict";
  page: WorldPageId;
  mapPlace?: string;
  visiting?: boolean;
  dialogs: GameDialog[];
  inConversation?: boolean;
  error: string | null;
  effects: EffectNotice[];
  loot: LootNotice[];
  navigation: { id: number; page: WorldPageId; anchor?: string } | null;
}

import { SAVE_KEY, hasCampaign } from "./StorageKeys";
export { SAVE_KEY } from "./StorageKeys";
const rankingKeys = [
  "dust-and-crown-leader-snapshot-v1",
  "dust-and-crown-elite-snapshot-v1",
];

export class GameStore {
  public readonly preferences: UiPreferencesStore;
  public game: WorldGame | null = null;
  public readonly repository: WorldSaveRepository;
  private readonly writer: WorldSaveWriter;
  private revision = 0;
  private sequence = 0;
  private generation = 0;
  private importRequest = 0;
  private initialized = false;
  private disposed = false;
  private listeners = new Set<() => void>();
  private appListeners = new Set<() => void>();
  private lastBannerPage?: BannerPage;
  private seasons = new SeasonNoticeTracker();
  private snapshot: AppSnapshot = {
    mode: "loading",
    page: "map",
    mapPlace: undefined,
    visiting: false,
    dialogs: [],
    error: null,
    effects: [],
    loot: [],
    navigation: null,
  };
  private tutorialQueue: ContextualTutorialId[] = [];

  public constructor(
    public readonly storage: KeyValueStorage,
    createWorker?: () => WorldSaveWorkerPort,
    private readonly onMenu?: () => void,
  ) {
    this.preferences = new UiPreferencesStore(storage);
    this.repository = new WorldSaveRepository(storage, SAVE_KEY);
    this.writer = new WorldSaveWriter(this.repository, createWorker);
  }

  public subscribe = (listener: () => void): (() => void) => {
    if (this.disposed) return () => undefined;
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  public subscribeApp = (listener: () => void): (() => void) => {
    if (this.disposed) return () => undefined;
    this.appListeners.add(listener);
    return () => this.appListeners.delete(listener);
  };

  public getRevision = (): number => this.revision;
  public getSnapshot = (): AppSnapshot => this.snapshot;
  public getGeneration = (): number => this.generation;

  private assertActive(): void {
    if (this.disposed) throw new Error("Эта игровая сессия уже закрыта.");
    if (this.snapshot.mode === "conflict") throw new WorldSaveConflictError();
  }

  public hasBackup(): boolean {
    try {
      return this.storage.getItem(this.repository.backupKey) !== null;
    } catch {
      return false;
    }
  }

  private clearRankingSnapshots(): void {
    rankingKeys.forEach((key) => {
      try {
        this.storage.removeItem(key);
      } catch {
        return;
      }
    });
  }

  private update(patch: Partial<AppSnapshot>): void {
    if (this.disposed) return;
    this.snapshot = { ...this.snapshot, ...patch };
    this.appListeners.forEach((listener) => listener());
  }

  public publish = (): void => {
    if (this.disposed) return;
    this.revision += 1;
    this.listeners.forEach((listener) => listener());
  };

  private leaveCampaign(): boolean {
    if (this.disposed || this.snapshot.mode === "conflict") return false;
    if (this.game) {
      try {
        this.writer.flushSync(this.game.save);
      } catch (error) {
        this.fail(error, "Прогресс не записан");
        return false;
      }
    }
    this.generation += 1;
    return true;
  }

  public mainMenu = (): void => {
    if (!this.onMenu || !this.leaveCampaign()) return;
    this.closeSession();
    this.onMenu();
  };

  public beginNewGame = (): void => {
    if (!this.leaveCampaign()) return;
    this.showCreation();
  };

  public hasSavedGame(): boolean {
    if (this.game) return true;
    try {
      return hasCampaign(this.storage);
    } catch {
      return false;
    }
  }

  public initialize(newGame = false): void {
    if (this.disposed || this.initialized) return;
    this.initialized = true;
    this.generation += 1;
    if (this.game) {
      this.update({ mode: "world", error: null, navigation: null });
      this.resumeRestoredActivities();
      return;
    }
    this.update({ mode: "loading", navigation: null });
    try {
      if (newGame) {
        this.repository.assertUnchanged();
        this.update({ mode: "creation" });
        return;
      }
      const loaded = this.repository.load();
      if (!loaded) {
        const unreadable = hasCampaign(this.storage);
        this.update(
          unreadable
            ? {
                mode: "error",
                error:
                  "Основное сохранение и резервные копии не прошли проверку. Ваши данные не удалены.",
              }
            : { mode: "creation" },
        );
        return;
      }
      const game = WorldGame.restore(loaded.save);
      const rank = game.heroEliteRank();
      const { legendDefenses, losses } = game.save.hero;
      const elapsed = game.simulateElapsed();
      const victories = game.save.hero.legendDefenses - legendDefenses;
      const defeats = game.save.hero.losses - losses;
      const place = game.heroEliteRank();
      this.attach(game);
      if (typeof location !== "undefined" && !location.hash)
        history.replaceState(null, "", "#/map");
      this.update({
        mode: "world",
        error: null,
        page:
          typeof location === "undefined"
            ? "map"
            : pageFromHash(location.hash, WORLD_PAGE_IDS, "map"),
        visiting:
          typeof location !== "undefined" && visitingFromHash(location.hash),
        mapPlace:
          typeof location === "undefined"
            ? undefined
            : mapPlaceFromHash(location.hash),
        navigation: null,
      });
      this.persist();
      this.publish();
      if (elapsed > 0 && campaignStage(game.save) >= 2)
        this.notify({
          eyebrow: "ПОКА ВАС НЕ БЫЛО",
          title: `Мир прожил ещё ${elapsed} дн.`,
          description: rank
            ? `Элита: №${rank} → ${place ? "№" + place : "вне тридцатки"}. ${victories + defeats ? `Автозащита: побед — ${victories}, поражений — ${defeats}.` : "Защит за это время не было."} ${game.pendingLegendChallenge() ? "Вас ждёт новый вызов." : rank > 5 ? "Ниже пятёрки места зависят от рейтинга Лиги." : ""}`
            : "Соперники участвовали в турнирах, дуэлях и вылазках. В обзоре мира собраны изменения сезона и владений фракций.",
          tone: "neutral",
          symbol: "↻",
          variant: "season",
          duration: 8000,
          replaceKey: "offline-world-progress",
          action: {
            label: "Открыть обзор мира",
            run: () => this.navigate("chronicle"),
          },
        });
      if (loaded.source !== "primary")
        this.notify({
          eyebrow: "ВОССТАНОВЛЕНИЕ",
          title: "Летопись спасена",
          description: "Загружена последняя исправная резервная копия.",
          tone: "positive",
          symbol: "↺",
        });
      this.resumeRestoredActivities();
      if (
        elapsed >= 6 &&
        !this.snapshot.dialogs.length &&
        this.snapshot.page === "map" &&
        !this.snapshot.mapPlace &&
        !game.save.story?.chapter &&
        !game.save.blades?.death &&
        !game.save.blades?.awaiting &&
        !game.save.farewells?.some((f) => !f.answer) &&
        !(game.save.traces?.summitDay && !game.save.traces.read.finale) &&
        (game.save.eternal?.meeting ||
          Object.keys(game.save.traces?.read ?? {}).length)
      )
        this.openDialog({ kind: "quests", recap: true });
    } catch (error) {
      this.update({
        mode: "error",
        error:
          "Браузер не разрешил прочитать сохранение. Данные не удалены. " +
          (error as Error).message,
      });
    }
  }

  public attach(game: WorldGame): void {
    this.assertActive();
    this.generation += 1;
    this.writer.cancel();
    this.game = game;
    if (game.save.legacy.cycle === 1)
      game.save.story ??= existingChronicle(game.save);
    this.seasons.reset(game.save);
    this.lastBannerPage = game.save.banners?.journal[0];
    this.publish();
  }

  public createHero(
    name: string,
    classId: HeroClass,
    appearance: HeroAppearance | HeroAppearance["hairStyle"],
  ): void {
    if (this.disposed) return;
    try {
      if (name.trim().length < 2)
        throw new Error("Имя должно состоять минимум из двух символов.");
      this.repository.assertUnchanged();
      if (
        hasCampaign(this.storage) &&
        !window.confirm(
          "Заменить текущую летопись новой? Для сохранения старого героя сначала скачайте его летопись.",
        )
      )
        return;
      const game = WorldGame.create(name.trim(), classId);
      game.save.hero.appearance =
        typeof appearance === "number"
          ? { hairStyle: appearance, faceStyle: 0 }
          : { ...appearance };
      startChapter(game, "barracks");
      this.tutorialQueue = [];
      this.repository.save(game.save);
      this.attach(game);
      this.clearRankingSnapshots();
      this.update({
        mode: "world",
        page: "map",
        mapPlace: undefined,
        visiting: false,
        error: null,
        navigation: null,
      });
      if (typeof window !== "undefined")
        history.replaceState(null, "", "#/map");
      this.openDialog({ kind: "story" });
    } catch (error) {
      this.fail(error);
    }
  }

  public replaceGame = (game: WorldGame): void => {
    this.attach(game);
    this.clearRankingSnapshots();
    this.tutorialQueue = [];
    this.update({
      mode: "world",
      page: "map",
      mapPlace: undefined,
      visiting: false,
      dialogs: [],
      loot: [],
      effects: [],
      error: null,
      navigation: null,
    });
    this.persist();
    if (typeof window !== "undefined" && location.hash !== "#/map")
      history.replaceState(null, "", "#/map");
    if (game.save.story?.chapter === "recognition") this.presentLandmark();
  };

  public async importSave(
    source: string | { text(): Promise<string> },
  ): Promise<boolean> {
    this.assertActive();
    const generation = this.generation;
    const request = ++this.importRequest;
    const isCurrent = () =>
      !this.disposed &&
      generation === this.generation &&
      request === this.importRequest;
    let serialized: string;
    try {
      serialized = typeof source === "string" ? source : await source.text();
    } catch (error) {
      if (!isCurrent()) return false;
      throw error;
    }
    if (!isCurrent()) return false;
    const game = WorldGame.restore(parseWorldSave(serialized));
    if (!isCurrent()) return false;
    this.installImportedGame(game);
    return true;
  }

  public restoreBackup(): void {
    this.assertActive();
    ++this.importRequest;
    const serialized = this.storage.getItem(this.repository.backupKey);
    if (!serialized)
      throw new Error("Предыдущая исправная копия ещё не создана.");
    this.installImportedGame(WorldGame.restore(parseWorldSave(serialized)));
  }

  private installImportedGame(game: WorldGame): void {
    this.assertActive();
    this.repository.assertUnchanged();
    if (this.game) {
      try {
        this.writer.flushSync(this.game.save);
      } catch {
        this.writer.cancel();
      }
    }
    this.writer.cancel();
    try {
      this.repository.save(game.save);
    } catch (error) {
      this.enqueueSave();
      throw error;
    }
    this.replaceGame(game);
    this.resumeRestoredActivities();
  }

  private resumeRestoredActivities(): void {
    if (!this.game || this.disposed) return;
    if (this.game.currentPendingBattle()) this.openDialog({ kind: "battle" });
    else if (this.game.save.activeExpedition)
      this.openDialog({ kind: "dungeon" });
    else this.presentLandmark();
    this.queueAvailableTutorials();
  }

  public reset(): void {
    if (this.disposed) return;
    this.generation += 1;
    this.writer.cancel();
    try {
      this.repository.clear();
    } catch (error) {
      if (error instanceof WorldSaveConflictError) {
        this.fail(error);
        return;
      }
      this.persist();
      this.fail(
        new Error(
          "Браузер не разрешил удалить сохранение. Текущая игра остаётся открытой.",
        ),
        "Летопись не удалена",
      );
      return;
    }
    this.clearRankingSnapshots();
    this.showCreation();
  }

  private showCreation(): void {
    if (typeof window !== "undefined" && location.hash)
      history.replaceState(null, "", location.pathname + location.search);
    this.game = null;
    this.tutorialQueue = [];
    this.update({
      mode: "creation",
      dialogs: [],
      effects: [],
      loot: [],
      error: null,
      navigation: null,
    });
    this.publish();
  }

  public navigate = (
    page: WorldPageId,
    anchor?: string,
    visiting = false,
  ): void => {
    if (this.disposed) return;
    if (
      this.game &&
      !isWorldPageAvailable(
        page,
        (feature) => this.game!.isFeatureUnlocked(feature),
        this.game.save,
      )
    )
      return;
    const mapPlace =
      page === "map" && anchor?.endsWith("-section") ? anchor : undefined;
    this.update({
      page,
      mapPlace,
      visiting,
      navigation: { id: ++this.sequence, page, anchor },
    });
    if (typeof window !== "undefined") {
      const nextHash =
        "#/" +
        page +
        (mapPlace ? "?place=" + encodeURIComponent(mapPlace) : "") +
        (visiting ? (mapPlace ? "&walk=1" : "?walk=1") : "");
      if (location.hash !== nextHash) history.pushState(null, "", nextHash);
    }
  };

  public completeNavigation = (id: number): void => {
    if (this.snapshot.navigation?.id === id) this.update({ navigation: null });
  };

  public setPage = (
    page: WorldPageId,
    mapPlace?: string,
    visiting = false,
  ): void => {
    if (
      !this.game ||
      isWorldPageAvailable(
        page,
        (feature) => this.game!.isFeatureUnlocked(feature),
        this.game.save,
      )
    )
      this.update({
        page,
        visiting,
        mapPlace: page === "map" ? mapPlace : undefined,
        navigation: null,
      });
  };

  public openDialog = (dialog: GameDialog): void => {
    if (this.disposed) return;
    if (this.snapshot.dialogs.some((entry) => entry.kind === dialog.kind))
      return;
    if (dialog.kind === "tutorial" && dialog.firstVisit && this.game) {
      this.game.save.tutorialCompleted = true;
      this.persist();
    }
    this.update({ dialogs: [...this.snapshot.dialogs, dialog] });
  };

  public closeDialog = (): void => {
    this.update({ dialogs: this.snapshot.dialogs.slice(0, -1) });
  };

  public clearDialogs = (): void => this.update({ dialogs: [] });

  public act = <T>(
    action: (game: WorldGame) => T,
    options: ActionOptions = {},
  ): T | undefined => {
    if (!this.game || this.disposed) return;
    try {
      this.repository.assertUnchanged();
      const result = action(this.game);
      this.persist(options);
      this.publish();
      if (options.notify)
        this.notify({
          eyebrow: "ГОТОВО",
          title: options.notify,
          description: "",
          tone: "positive",
        });
      return result;
    } catch (error) {
      this.fail(error);
      return;
    }
  };

  public getStoryLine = (): number => this.game?.save.story?.line ?? 0;

  // Paging through a conversation changes only the reader's cursor. Chapter
  // transitions and actions taken on the tour still go through act().
  public setStoryLine = (line: number): void => {
    const story = this.game?.save.story;
    if (this.disposed || !story?.chapter || story.chapter === "cup") return;
    if (!Number.isSafeInteger(line) || line < 0 || line === story.line) return;
    try {
      this.assertActive();
      this.repository.assertUnchanged();
      story.line = line;
      this.enqueueSave();
      // Keep getRevision() stable so the world and its artwork stay mounted as-is.
      this.listeners.forEach((listener) => listener());
    } catch (error) {
      this.fail(error);
    }
  };

  public persist = (options: ActionOptions = {}): void => {
    if (!this.game || this.disposed) return;
    const unlocks = options.deferFeatureUnlocks
      ? []
      : this.game.consumeFeatureUnlocks();
    this.enqueueSave();
    const campaign = this.game.save.banners;
    const latest = campaign?.journal[0];
    if (campaign && latest && latest !== this.lastBannerPage) {
      this.lastBannerPage = latest;
      const front = campaign.start === latest.day ? "capital" : latest.front;
      if (!this.snapshot.dialogs.some((d) => d.kind === "banners"))
        this.notify({
          eyebrow: "ВЕК ЗНАМЁН · ДЕНЬ " + latest.day,
          title: calendar[front].title,
          description:
            campaign.journal.find((p) => p.front === front)?.text ??
            latest.text,
          replaceKey: "banners",
          tone: "legendary",
          duration: 6000,
          action: {
            label: "К событию",
            run: () => this.openDialog({ kind: "banners", front }),
          },
        });
    }
    this.seasons
      .collect(this.game.save)
      .filter(() => campaignStage(this.game!.save) >= 2)
      .forEach((notice) =>
        this.notify({
          variant: "season",
          replaceKey: `season-${notice.kind}`,
          eyebrow:
            notice.kind === "world"
              ? `ЭПОХА ${notice.cycle} · СЕЗОН ${notice.number}`
              : "СМЕНА СЕЗОНА · ЭЛИТА",
          title:
            notice.kind === "world"
              ? `Новый сезон: ${notice.title}`
              : notice.title,
          description: notice.description,
          symbol: "◈",
          tone: "legendary",
          sound: "reputation",
          duration: 7000,
          action: {
            label: "Узнать изменения",
            run: () => this.openDialog({ kind: "season", notice }),
          },
        }),
      );
    for (const unlock of unlocks) this.queueTutorial(unlock.tutorialId);
    const defense = this.game.consumeAutomaticLegendDefense();
    if (defense)
      this.notify({
        eyebrow: "АВТОМАТИЧЕСКАЯ ЗАЩИТА ТИТУЛА",
        variant: defense.heroWon ? "victory" : "defeat",
        replaceKey: "legend-defense-result",
        title: defense.heroWon
          ? "Место легенды сохранено"
          : "Место легенды потеряно",
        description: `${defense.enemyBefore.name}: ${defense.heroWon ? "вы защитили позицию в элите" : "соперник занял вашу позицию в элите"}.`,
        symbol: defense.heroWon ? "♛" : "↓",
        tone: defense.heroWon ? "positive" : "negative",
        sound: "reputation",
      });
  };

  private enqueueSave(): void {
    const game = this.game;
    if (!game || this.disposed) return;
    const generation = this.generation;
    void this.writer.save(game.save).catch((error) => {
      if (
        !this.disposed &&
        this.generation === generation &&
        this.game === game
      )
        this.fail(error, "Прогресс не записан");
    });
  }

  public checkpoint = (): void => {
    if (!this.game || this.disposed) return;
    try {
      this.writer.saveBattleProgress(this.game.save);
    } catch (error) {
      this.fail(error, "Ход не записан");
    }
  };

  public flush = (): void => {
    if (!this.game || this.disposed) return;
    try {
      this.writer.flushSync(this.game.save);
    } catch (error) {
      this.fail(error, "Прогресс не записан");
    }
  };

  public cancelSave = (): void => {
    this.assertActive();
    this.generation += 1;
    this.writer.cancel();
  };

  public dispose = (): void => {
    if (this.disposed) return;
    this.flush();
    this.closeSession();
  };

  private closeSession(): void {
    this.disposed = true;
    this.generation += 1;
    this.writer.dispose();
    this.listeners.clear();
    this.appListeners.clear();
  }

  // Conversations in a district are embedded in the scene, outside DialogStack.
  public setConversation(active: boolean) {
    if (Boolean(this.snapshot.inConversation) !== active)
      this.update({ inConversation: active });
  }

  public canShowEffects() {
    const {mode, dialogs, inConversation} = this.snapshot;
    return mode === "world" && !inConversation && dialogs.every(({kind}) =>
      kind === "battle" || (kind === "story" && isGuidedTour(this.game?.save.story)),
    );
  }

  public notify = (effect: WorldEffectPresentation): void => {
    if (this.disposed) return;
    const visible = this.canShowEffects();
    this.update({
      effects: enqueueEffect(
        this.snapshot.effects,
        { ...effect, id: ++this.sequence },
        visible,
      ),
    });
  };

  public dismissEffect = (id: number): void =>
    this.update({
      effects: this.snapshot.effects.filter((entry) => entry.id !== id),
    });

  public queueLoot = (
    items: EquipmentItem[],
    equippedBefore: Partial<Record<EquipmentSlot, string>> | null = null,
  ): void => {
    if (this.disposed) return;
    const existing = new Set(this.snapshot.loot.map((entry) => entry.itemId));
    const entries = items
      .filter((item) => {
        if (existing.has(item.id)) return false;
        existing.add(item.id);
        return true;
      })
      .map((item) => ({
        id: ++this.sequence,
        itemId: item.id,
        equippedItemId: equippedBefore
          ? (equippedBefore[item.slot] ?? null)
          : (this.game?.save.hero.equipped[item.slot] ?? null),
      }));
    if (entries.length)
      this.update({ loot: [...this.snapshot.loot, ...entries] });
  };

  public dismissLoot = (id: number): void =>
    this.update({
      loot: this.snapshot.loot.filter((entry) => entry.id !== id),
    });

  public fail = (error: unknown, title = "Проверьте условие"): void => {
    if (error instanceof WorldSaveConflictError) {
      this.writer.cancel();
      this.update({
        mode: "conflict",
        error: error.message,
        dialogs: [],
        effects: [],
        loot: [],
      });
      return;
    }
    this.notify({
      eyebrow: "ДЕЙСТВИЕ НЕ ВЫПОЛНЕНО",
      title,
      description: error instanceof Error ? error.message : String(error),
      tone: "negative",
      symbol: "!",
      replaceKey: "action-error",
      duration: 5000,
    });
  };

  private tutorialAvailable(id: ContextualTutorialId): boolean {
    if (!this.game) return false;
    const pages: Partial<Record<ContextualTutorialId, WorldPageId>> = {
      contracts: "contracts",
      forge: "forge",
      "equipment-legacy": "legacy",
      "crown-league": "elite",
      world: "chronicle",
      adaptation: "career",
    };
    return isWorldPageAvailable(
      pages[id] ?? "map",
      (feature) => this.game!.isFeatureUnlocked(feature),
      this.game.save,
    );
  }

  public queueTutorial(id: ContextualTutorialId): void {
    if (this.game?.save.legacy.cycle !== 1 || !this.tutorialAvailable(id))
      return;
    if (this.disposed) return;
    if (!this.game?.hasSeenTutorial(id) && !this.tutorialQueue.includes(id))
      this.tutorialQueue.push(id);
  }

  private queueAvailableTutorials(): void {
    if (!this.game) return;
    (
      ["contracts", "forge", "equipment-legacy", "crown-league"] as const
    ).forEach((id) => {
      if (this.game!.isFeatureUnlocked(id)) this.queueTutorial(id);
    });
    if (
      Object.values(this.game.save.hero.rivalries).some(
        (rival) => rival.memoryStage && rival.memoryStage !== "unknown",
      )
    )
      this.queueTutorial("adaptation");
  }

  public presentLandmark(): boolean {
    if (!this.game || this.disposed || this.snapshot.dialogs.length)
      return false;
    const chapter = nextLandmark(this.game.save);
    if (!chapter) return false;
    this.tellStory(chapter);
    return true;
  }

  private tellStory(chapter: Parameters<typeof startChapter>[1]): void {
    if (!this.game) return;
    startChapter(this.game, chapter);
    this.enqueueSave();
    this.openDialog({ kind: "story" });
  }

  public presentNextTutorial(world = false): void {
    if (
      this.disposed ||
      this.snapshot.mode !== "world" ||
      this.snapshot.dialogs.length ||
      !this.game
    )
      return;
    if (
      this.game.save.legacy.cycle !== 1 ||
      this.game.save.pendingBattle ||
      this.game.save.activeExpedition ||
      this.presentLandmark()
    )
      return;
    if (world && !this.game.hasSeenTutorial("world")) {
      this.tellStory("world");
      return;
    }
    this.queueAvailableTutorials();
    let id = this.tutorialQueue.shift();
    while (id && this.game.hasSeenTutorial(id)) id = this.tutorialQueue.shift();
    if (id) this.tellStory(id);
  }
}
