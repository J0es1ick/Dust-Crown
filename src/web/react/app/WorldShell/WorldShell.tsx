import { isGuidedTour } from "../../../../gameplay/progression/FirstChronicle";
import { campaignStage } from "../../../../gameplay/progression/CampaignProgression";
import "./CampaignLayout.css";
import "./weather.css";
import { WorldMoments } from "./WorldMoments";
import { Suspense, lazy, useLayoutEffect, useEffect, useRef } from "react";
import { GlossaryProvider } from "../GlossaryProvider/GlossaryProvider";
import { Header } from "../Header/Header";
import { LoadingScreen } from "../LoadingScreen/LoadingScreen";
import {
  NotificationDeck,
  TournamentReminder,
} from "../Notifications/Notifications";
import { DialogStack } from "../dialogs/DialogStack";
import { PageRouter } from "../routing/PageRouter";
import {
  WORLD_PAGE_IDS,
  WORLD_PAGE_NAV_GROUP,
  isWorldPageAvailable,
} from "../routing/WorldPageCatalog";
import {
  pageFromHash,
  mapPlaceFromHash,
  visitingFromHash,
} from "../routing/UiRuntime";
import { followScore } from "../audio/Score";
import {
  useAppSelector,
  useGame,
  useUiPreferences,
} from "../state/GameContext";

const FinalBlade = lazy(
  () => import("../../features/map/components/DuelSection/BladeScene"),
);
const Terrain = lazy(
  () => import("../../features/map/components/MapShortcuts/Terrain"),
);
const blockingLayer =
  '[role="dialog"],[role="alertdialog"],.header-save-menu[open]';
const mapBackground =
  ".campaign-layout, .game-shell, .page.active:has(.location-scene)";
const LootNotifications = lazy(() =>
  import("../../features/battle/components/LootNotifications/LootNotifications").then(
    (module) => ({
      default: module.LootNotifications,
    }),
  ),
);

export function WorldShell() {
  const { game, revision, store } = useGame();
  const { soundMuted, musicMuted, weather } = useUiPreferences();
  // Visual only. Reloads and travel must not consume any world RNG.
  const day = game.save.worldDay + (game.save.legacy.cycle - 1) * 73;
  const wet =
    weather === "rain" ||
    ((!weather || weather === "auto") &&
      Math.abs(Math.sin(day * 23.31) * 10000) % 1 < 0.29);
  useLayoutEffect(() => {
    document.documentElement.dataset.weather = wet ? "rain" : "clear";
    return () => {
      delete document.documentElement.dataset.weather;
    };
  }, [wet]);
  useEffect(() => {
    if (!soundMuted && !musicMuted)
      return followScore(
        () => !!store.game?.save.pendingBattle,
        () => {
          const { dialogs, inConversation } = store.getSnapshot();
          const current = dialogs[dialogs.length - 1]?.kind;
          return (
            inConversation ||
            current === "trace" ||
            current === "eternal" ||
            current === "story" ||
            current === "farewell" ||
            current === "crossing" ||
            current === "banners"
          );
        },
      );
  }, [store, soundMuted, musicMuted]);
  const page = useAppSelector((state) => state.page);
  const dialogs = useAppSelector((state) => state.dialogs);
  const speaking = useAppSelector((state) => state.inConversation);
  const notices = useAppSelector(
    (state) => state.effects.length + state.loot.length,
  );
  const mapPlace = useAppSelector((state) => state.mapPlace);
  const backgroundPress = useRef<EventTarget | null>(null);
  const inWindow = page !== "map" || Boolean(mapPlace);
  useEffect(() => {
    if (dialogs.length || (page === "map" && !mapPlace)) return;
    function returnToMap(event: KeyboardEvent) {
      if (
        event.key !== "Escape" ||
        event.defaultPrevented ||
        event.repeat ||
        document.querySelector(blockingLayer) ||
        (event.target instanceof Element &&
          event.target.closest("input,textarea,select,[contenteditable=true]"))
      )
        return;
      event.preventDefault();
      store.navigate("map");
    }
    window.addEventListener("keydown", returnToMap);
    return () => window.removeEventListener("keydown", returnToMap);
  }, [dialogs.length, mapPlace, page, store]);

  useEffect(() => {
    const fromLocation = () => {
      store.setPage(
        pageFromHash(location.hash, WORLD_PAGE_IDS, "map"),
        mapPlaceFromHash(location.hash),
        visitingFromHash(location.hash),
      );
      const panel = document.querySelector("#main-content > .page.active");
      if (panel) panel.scrollTop = 0;
    };
    window.addEventListener("hashchange", fromLocation);
    window.addEventListener("popstate", fromLocation);
    return () => {
      window.removeEventListener("hashchange", fromLocation);
      window.removeEventListener("popstate", fromLocation);
    };
  }, [store]);

  useEffect(() => {
    if (
      !isWorldPageAvailable(
        page,
        (feature) => game.isFeatureUnlocked(feature),
        game.save,
      )
    )
      store.setPage("map");
  }, [page, game, revision, store]);

  useEffect(() => {
    if (dialogs.length || speaking) return;
    const timer = window.setTimeout(() => {
      const league = game.save.blades;
      if (league?.death || league?.awaiting) {
        store.openDialog({ kind: "blade" });
        return;
      }
      if (
        !inWindow &&
        !notices &&
        !game.save.pendingBattle &&
        !game.save.activeExpedition &&
        league?.invite &&
        league.invite !== league.met &&
        game.save.enemies.some((f) => f.id === league.invite && f.alive)
      ) {
        store.openDialog({
          kind: "blade",
          target: league.invite,
          page: "envoy",
        });
        return;
      }
      if (store.presentLandmark()) return;
      if (
        !inWindow &&
        !game.save.pendingBattle &&
        !game.save.activeExpedition &&
        game.save.farewells?.some((entry) => !entry.answer)
      ) {
        if (!notices) store.openDialog({ kind: "farewell" });
        return;
      }
      const { traces, legacy, pendingBattle, activeExpedition } = game.save;
      if (
        legacy.cycle === 1 &&
        traces?.summitDay &&
        !traces.read.finale &&
        !traces.declined &&
        !pendingBattle &&
        !activeExpedition
      ) {
        if (!notices) store.openDialog({ kind: "trace", scene: "finale" });
        return;
      }
      if (campaignStage(game.save) >= 2 && game.pendingNarrativeEvent())
        store.openDialog({ kind: "narrative" });
      else store.presentNextTutorial(WORLD_PAGE_NAV_GROUP[page] === "world");
    }, 500);
    return () => window.clearTimeout(timer);
  }, [
    game,
    revision,
    page,
    inWindow,
    notices,
    speaking,
    dialogs.length,
    store,
  ]);

  if (game.save.blades?.death && !dialogs.some((d) => d.kind === "battle"))
    return (
      <Suspense fallback={<LoadingScreen />}>
        <FinalBlade />
      </Suspense>
    );

  return (
    <div
      className="campaign-layout"
      data-window={inWindow || undefined}
      data-tour={
        (isGuidedTour(game.save.story) &&
          dialogs[dialogs.length - 1]?.kind === "story") ||
        undefined
      }
      onPointerDown={(event) => {
        backgroundPress.current =
          inWindow &&
          !dialogs.length &&
          event.button === 0 &&
          event.target instanceof Element &&
          event.target.matches(mapBackground) &&
          !document.querySelector(blockingLayer)
            ? event.target
            : null;
      }}
      onPointerCancel={() => {
        backgroundPress.current = null;
      }}
      onClick={(event) => {
        const from = backgroundPress.current;
        backgroundPress.current = null;
        if (
          from === event.target &&
          inWindow &&
          !dialogs.length &&
          !event.defaultPrevented &&
          !document.querySelector(blockingLayer)
        )
          store.navigate("map");
      }}
    >
      <Suspense fallback={null}>
        <Terrain active={!inWindow && !dialogs.length} />
      </Suspense>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          const content = document.getElementById("main-content");
          content?.focus({ preventScroll: true });
          content?.scrollIntoView({ block: "start", behavior: "instant" });
        }}
      >
        К содержимому
      </a>
      <Header />
      <main className="game-shell" id="main-content" tabIndex={-1}>
        <Suspense fallback={<LoadingScreen />}>
          <PageRouter page={page} />
        </Suspense>
      </main>
      <DialogStack />
      <Suspense fallback={null}>
        <LootNotifications />
      </Suspense>
      <TournamentReminder />
      <WorldMoments />
      <NotificationDeck />
      <GlossaryProvider />
    </div>
  );
}
