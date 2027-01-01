import { Callout, Speaker } from "./Rostrum";
import { boutVoices, spectators } from "../../../world/components/FighterStories/ArenaVoices";
import { ArenaVista, Grandstand } from "./Grandstand";
import { Panorama } from "../../../banners/Panorama";
import "../../../banners/panorama.css";
import { gear, support } from "../../../../../../gameplay/duels/Pact";
import "./duels.css";
import { Challenge, BattleRemark, openingWords } from "./BattleSpeech";
import { Battlefront, ClashLedger } from "./Battlefront";
import { CaveBackground } from "../DungeonDialog/CaveBackground";
import { Icon } from "../../../../shared/ui/Emblem";
import { ArenaScene } from "../../../../shared/ui/ArenaScene";
import {
  Standard,
  factionById,
  arenaSetting,
} from "../../../../shared/ui/Standards";
import {
  BossFigure,
  opponentCostume,
} from "../../../equipment/components/Artwork/BossFigure";
import { FighterArt } from "../../../equipment/components/Artwork/Artwork";
import { useCallback, useEffect, useRef, useState } from "react";
import { TOURNAMENT_RULES } from "../../../../../../catalogs/WorldExpansionCatalog";
import type { BattleAction } from "../../../../../../gameplay/combat/AdvancedBattle";
import { combatPressure } from "../../../../../../gameplay/combat/CombatBalance";
import type {
  ExpeditionStepReport,
  TournamentReport,
} from "../../../../../../gameplay/core/WorldTypes";
import { gameAudio } from "../../../../app/audio/GameAudio";
import { useGame, useUiPreferences } from "../../../../app/state/GameContext";
import {
  Modal,
  PagedList,
  useDialogActive,
} from "../../../../shared/ui/common";
import {
  BattlePlayback,
  battleTurnSummary,
  battleTurnLogLine,
} from "../../utils/BattlePlayback";
import {
  BattleAnalysis,
  BattleSkillList,
  CombatantCard,
  FeatureChanges,
  TournamentBracket,
} from "../../components/BattleParts/BattleParts";
import { ExpeditionRewards } from "../../components/ExpeditionRewards/ExpeditionRewards";
import { BattleBriefing } from "../../components/BattleBriefing/BattleBriefing";
import { FightAdvice } from "../../components/BattleBriefing/FightAdvice";
import { BattleSpeedSelect } from "../../../settings/BattleSpeedSelect";
import "../../styles/components.css";
import "../../styles/arena-hud.css";

function resultTitle(heroWon: boolean, tournament?: TournamentReport) {
  if (!tournament) return heroWon ? "Победа" : "Поражение";
  if (tournament.heroWon) return "Вы — чемпион турнира";
  const result =
    tournament.eliteQualification === "passed"
      ? "Вы вошли в элиту"
      : tournament.eliteQualification === "missed"
        ? "Вне первой пятнадцатки"
        : "Турнир завершён";
  return `${result} · место ${tournament.heroPlacement}`;
}

export function BattleDialog() {
  const active = useDialogActive();
  const { game, act, checkpoint, openDialog, closeDialog, queueLoot, store } =
    useGame();
  const [playback] = useState(() => new BattlePlayback(game));
  // Capture before settlement mutates the standings, the rival and the bracket.
  const cast = () => {
    const voices = boutVoices(game.save, playback.bout);
    return {voices, crowd: spectators(game.save, playback.bout, voices)};
  };
  const [{voices, crowd}, setCast] = useState(cast);
  const [dismissed, dismiss] = useState(!!playback.turn);
  const nextBout = () => {
    playback.nextRound();
    setCast(cast());
    dismiss(false);
  };
  const [tick, setTick] = useState(0);
  const initialTurn = useRef(playback.turn);
  const preferences = useUiPreferences();
  const speed = preferences.battleSpeed;
  const field = playback.clash;
  const night = playback.context?.front === "masks";
  const spectator = field && playback.snapshot.hero.id !== "hero";
  const manual = !spectator && game.save.hero.combatMode === "manual";
  const [paused, setPaused] = useState(
    () =>
      (game.save.story?.chapter !== "cup" &&
        !store.preferences.getSnapshot().autoStartBattle &&
        !field?.rounds.length) ||
      playback.snapshot.turns.length > 0,
  );
  const [drawer, setDrawer] = useState<"info" | "log" | "bracket" | null>(null);
  const drawerButton = useRef<HTMLButtonElement | null>(null);
  const drawerClose = useRef<HTMLButtonElement>(null);
  const skipped = useRef(false);
  const [finishingMove, setFinishing] = useState(false);
  const [entering, setEntering] = useState<"left" | "right">();
  const leaving =
    field && playback.awaitingNextRound
      ? playback.report.heroWon
        ? "right"
        : "left"
      : undefined;
  const finishing = finishingMove || !!leaving || !!entering;
  const reduced =
    preferences.reducedMotion ||
    !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const transitionMs = speed === 160 ? 180 : 320;
  const [skipping, setSkipping] = useState(false);
  const [showRewards, setShowRewards] = useState(false);
  const alive = useRef(true);
  const busy = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const stageElement = useRef<HTMLDivElement>(null);
  const [startedAsLeader] = useState(() => game.heroEliteRank() === 1);
  const [schoolsAtStart, setSchoolsAtStart] = useState(() => {
    const goal = game
      .newGamePlusStatus()
      .requirements.find((r) => r.id === "epoch-goal-many-schools");
    return goal && !goal.met
      ? game.save.eraChallengeProgress.masteredClassIds.length
      : undefined;
  });
  const schoolsNow = game.save.eraChallengeProgress.masteredClassIds.length;
  const report = playback.report;
  const costume = opponentCostume(
    playback.kind,
    report.activity.id,
    playback.context,
  );
  const snapshot = playback.snapshot;
  const completion = leaving ? undefined : playback.completion;
  const crowned =
    !!completion && !startedAsLeader && game.heroEliteRank() === 1;
  const ending = !completion
    ? undefined
    : crowned
      ? "coronation"
      : !report.heroWon
        ? "defeat"
        : report.enemyDied
          ? "death"
          : "victory";
  const home =
    report.activity.kind === "arena"
      ? game.save.factionControl?.arenaControllers[report.activity.id]
      : report.activity.kind === "dungeon"
        ? game.save.factionControl?.dungeonControllers?.[report.activity.id]
        : undefined;
  const leftBanner = playback.context?.contestFactionId ?? home;
  const rightBanner = playback.context?.contestOpponentId ?? home;
  const contestArena = playback.context?.contestArenaId;
  const [contestOwner] = useState(() =>
    typeof contestArena === "string"
      ? game.save.factionControl?.arenaControllers[contestArena]
      : undefined,
  );
  const owner =
    report.contest &&
    factionById(
      game.save.factionControl?.arenaControllers[report.contest.arenaId],
    );
  const result = completion?.result;
  const tournament =
    result && "matches" in result ? (result as TournamentReport) : undefined;
  const expedition =
    result && "completed" in result
      ? (result as ExpeditionStepReport)
      : undefined;
  const turn = playback.turn;
  const reply = playback.context?.answeredChallenge === true;
  const challenge =
    !turn &&
    !playback.finished &&
    !completion &&
    !playback.context?.heardChallenge
      ? voices.challenge ?? openingWords(playback.kind, report.activity.id, playback.context)
      : undefined;
  const call = !dismissed && !playback.finished && !completion && !challenge && !drawer && !skipping && voices.entrance;
  const openingCeremony = !!call && voices.debut;
  const reaction = report.heroWon ? voices.win : voices.loss;
  const heard = reaction && (!reaction.id || !(report.enemyDied || playback.pact?.form === "mortal"));
  const supporter = report.enemyDied && playback.tournament
    ? {speaker:"С трибун", line:"Глашатай опускает свиток. На этот раз трибуны молчат.", id:undefined}
    : report.heroWon ? voices.stands : voices.consolation;
  const present = supporter && (!supporter.id || game.save.enemies.some(f => f.id === supporter.id && f.alive && !f.missing));
  useEffect(() => {
    if (!active || !call) return;
    const handle = window.setTimeout(() => dismiss(true), voices.debut ? 4200 : 2800);
    return () => window.clearTimeout(handle);
  }, [active, call, voices.debut]);
  const speak = (line: "answeredChallenge" | "heardChallenge") => {
    const saved = act((w) => {
      const pending = w.currentPendingBattle();
      if (!pending) return false;
      (pending.context ??= {})[line] = true;
      return true;
    });
    if (saved && line === "heardChallenge") setPaused(false);
  };
  const heroTurn = snapshot.nextActorId === "hero";
  const pact = playback.pact;
  const predict =
    (snapshot.hero.arts?.includes("read") || pact?.assist === "teacher") &&
    !heroTurn &&
    !playback.finished
      ? playback.session.availableActions().find((a) => a.recommended)?.name
      : undefined;
  const standing =
    pact?.form === "series"
      ? "До двух побед · " + pact.wins + " : " + pact.losses
      : pact?.form === "blood"
        ? "До первой крови · 75% HP"
        : undefined;
  const pressure = combatPressure(
    snapshot.hero.actionsTaken ?? snapshot.hero.attackCounter,
    snapshot.enemy.actionsTaken ?? snapshot.enemy.attackCounter,
  );
  const actions =
    !completion && !finishing && heroTurn
      ? playback.session.availableActions()
      : [];
  const recommendation = actions.find((action) => action.recommended);

  useEffect(() => {
    if (!drawer || !active) return;
    drawerClose.current?.focus({ preventScroll: true });
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawer(null);
        drawerButton.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [drawer, active]);

  useEffect(() => {
    if (!active || showRewards) return;
    const viewport =
      stageElement.current?.closest<HTMLElement>(".react-modal-body");
    if (!viewport) return;
    viewport.scrollTo({ top: 0, behavior: "instant" });
  }, [active, completion, playback.id, showRewards]);

  useEffect(() => {
    alive.current = true;
    document.body.classList.add("battle-open");
    return () => {
      alive.current = false;
      controller.current?.abort();
      document.body.classList.remove("battle-open");
    };
  }, []);

  useEffect(() => {
    if (playback.clash?.rounds.length) return;
    gameAudio.battleStart(
      report.activity.kind === "dungeon" || report.activity.kind === "boss",
    );
  }, [playback.id]);

  const finalize = useCallback(() => {
    if (playback.completion) return;
    setFinishing(false);
    const finalized = act(() => playback.finalize());
    if (!finalized) return;
    const continues = !!playback.clash && playback.awaitingNextRound;
    if (!continues)
      gameAudio.battleResult(
        finalized.battle.contest
          ? finalized.battle.contest.factionId ===
              playback.context?.contestFactionId
          : finalized.battle.heroWon,
      );
    if (playback.featureChanges.some((change) => change.kind === "Адаптация"))
      store.queueTutorial("adaptation");
    setTick((value) => value + 1);
    return continues;
  }, [act, playback, store]);

  useEffect(() => {
    if (!active || skipping || (!leaving && !entering)) return;
    const advance = () => {
      if (leaving && playback.awaitingNextRound) {
        playback.nextRound();
        setPaused(false);
        setEntering(reduced ? undefined : leaving);
        setTick((value) => value + 1);
      } else {
        setEntering(undefined);
      }
    };
    if (reduced) {
      advance();
      return;
    }
    const timer = window.setTimeout(advance, transitionMs);
    return () => window.clearTimeout(timer);
  }, [active, skipping, leaving, entering, playback, reduced, transitionMs]);

  const step = useCallback(
    (action?: BattleAction) => {
      if (busy.current || playback.finished || playback.completion) return;
      try {
        const next = playback.step(action);
        if (!next) return;
        gameAudio.battleTurn(
          next,
          next.actorId === playback.snapshot.hero.id
            ? playback.report.heroBefore.classId
            : playback.report.enemyBefore.classId,
        );
        if (playback.finished) setFinishing(true);
        checkpoint();
        setTick((value) => value + 1);
      } catch (error) {
        store.fail(error);
      }
    },
    [playback, checkpoint, store],
  );

  useEffect(() => {
    if (!active || challenge || completion || skipping || leaving || entering || openingCeremony)
      return;
    if (playback.finished) {
      if (finishing && !reduced) {
        const timer = window.setTimeout(finalize, Math.min(speed, 880));
        return () => window.clearTimeout(timer);
      }
      finalize();
      return;
    }
    if (paused) return;
    if (manual && heroTurn) return;
    const timer = window.setTimeout(() => step(), speed);
    return () => window.clearTimeout(timer);
  }, [
    active,
    tick,
    challenge,
    openingCeremony,
    completion,
    skipping,
    finishing,
    reduced,
    leaving,
    entering,
    manual,
    paused,
    heroTurn,
    speed,
    playback,
    finalize,
    step,
  ]);

  const skip = async () => {
    if (busy.current || playback.completion) return;
    skipped.current = true;
    setDrawer(null);
    busy.current = true;
    setSkipping(true);
    const abort = new AbortController();
    controller.current = abort;
    try {
      if (!playback.finished) {
        await new Promise<void>((resolve) => window.setTimeout(resolve, 16));
      }
      let turns = 0;
      while (!abort.signal.aborted) {
        for (let batch = 0; batch < 24 && !playback.finished; batch++) {
          if (++turns > 4000)
            throw new Error("Бой не завершился в допустимое число ходов.");
          playback.step();
        }
        if (playback.finished) {
          if (!finalize()) break;
          playback.nextRound();
          turns = 0;
        }
        setTick((value) => value + 1);
        await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
      }
    } catch (error) {
      store.fail(error);
    } finally {
      busy.current = false;
      if (alive.current) {
        setSkipping(false);
        setTick((value) => value + 1);
      }
    }
  };

  const finish = () => {
    if (!completion) return;
    setDrawer(null);
    skipped.current = false;
    if (playback.awaitingNextRound) {
      nextBout();
      if (schoolsAtStart !== undefined) setSchoolsAtStart(schoolsNow);
      setPaused(
        game.save.story?.chapter !== "cup" && !preferences.autoStartBattle,
      );
      setTick((value) => value + 1);
      return;
    }
    if (expedition && (expedition.completed || expedition.retreated)) {
      setShowRewards(true);
      return;
    }
    const loot = playback.takeLoot();
    closeDialog();
    store.presentLandmark();
    if (game.save.activeExpedition) openDialog({ kind: "dungeon" });
    if (loot) queueLoot(loot.items, loot.equipmentBefore);
  };

  if (showRewards && expedition)
    return (
      <ExpeditionRewards
        result={expedition}
        items={playback.acquiredLoot().items}
        onClose={() => {
          const loot = playback.takeLoot();
          closeDialog();
          if (loot) queueLoot(loot.items, loot.equipmentBefore);
        }}
      />
    );

  const rewards = tournament?.rewards ?? report.rewards;
  const rules = TOURNAMENT_RULES.filter((rule) =>
    report.ruleIds?.includes(rule.id),
  );
  const nameForId = (id?: string) =>
    !id
      ? "—"
      : id === "hero"
        ? game.save.hero.name
        : (game.save.enemies.find((enemy) => enemy.id === id)?.name ??
          (id === snapshot.enemy.id
            ? snapshot.enemy.name
            : "Участник турнира"));
  const teamWon = report.contest
    ? report.contest.factionId === leftBanner
    : report.heroWon;
  const title = field
    ? teamWon
      ? "Победа отряда"
      : "Отряд разбит"
    : crowned
      ? "Вы заняли первое место в элите!"
      : resultTitle(report.heroWon, tournament);
  function actionLabel() {
    if (leaving === "right") return "Соперник выбыл";
    if (leaving === "left")
      return spectator ? "Союзник выбыл" : "Вы выбыли из боя";
    if (entering && field) return "Раунд " + (field.rounds.length + 1);
    if (paused)
      return turn || field?.rounds.length ? "Бой на паузе" : "Готовы к бою?";
    if (manual && heroTurn && !finishing) return "Ваш ход · выберите приём";
    return turn
      ? turn.actorName + ": " + turn.action
      : "Бойцы выходят на арену";
  }
  const round = playback.battleRound;
  const tool = (
    panel: NonNullable<typeof drawer>,
    label: string,
    icon: "leaders" | "chronicle" | "help",
  ) => (
    <button
      type="button"
      disabled={skipping || finishing}
      aria-expanded={drawer === panel}
      onClick={(event) => {
        drawerButton.current = event.currentTarget;
        if (!completion) setPaused(true);
        setDrawer(drawer === panel ? null : panel);
      }}
    >
      <Icon name={icon} size={16} />
      {label}
    </button>
  );
  const tools = (
    <nav className="battle-tools" aria-label="Сведения о бое">
      {tool("info", rules.length ? "Правила" : "Бойцы", "help")}
      {tool("log", "Журнал", "chronicle")}
      {field
        ? tool("bracket", "Отряды", "leaders")
        : round || tournament
          ? tool("bracket", "Сетка", "leaders")
          : null}
      {!completion && (
        <button
          type="button"
          aria-label="Настройки боя"
          title="Настройки боя"
          disabled={skipping || finishing}
          onClick={() => {
            setPaused(true);
            setDrawer(null);
            openDialog({ kind: "settings" });
          }}
        >
          <Icon name="settings" size={19} />
        </button>
      )}
    </nav>
  );
  return (
    <Modal
      id="battle-overlay"
      className={"react-battle-dialog" + (completion ? " settled" : "")}
      dismissible={false}
      title={report.activity.name}
      eyebrow={
        field
          ? "Раунд " +
            (field.rounds.length + 1) +
            " · " +
            field.left.length +
            " на " +
            field.right.length
          : round
            ? "Раунд " + round
            : report.activity.place
      }
      onClose={finish}
      footer={
        challenge ? (
          <div className="challenge-actions" inert={!!drawer}>
            <span className="battle-script" aria-live="polite">
              {reply ? snapshot.hero.name : playback.enemy.name} говорит.{" "}
              {challenge[reply ? 1 : 0]}
            </span>
            {!reply && (
              <button
                className="button"
                onClick={() => speak("answeredChallenge")}
              >
                Ответить
              </button>
            )}
            <button
              className="button primary"
              onClick={() => speak("heardChallenge")}
            >
              Начать бой
            </button>
          </div>
        ) : completion ? (
          <>
            <span className="battle-finished">{title}</span>
            <button
              className="button primary"
              disabled={!!drawer}
              id="close-battle"
              type="button"
              onClick={finish}
            >
              {playback.awaitingNextRound
                ? "Следующий бой"
                : expedition?.completed || expedition?.retreated
                  ? "Посмотреть итоги похода"
                  : game.save.activeExpedition
                    ? "Продолжить поход"
                    : "Продолжить игру"}
            </button>
          </>
        ) : (
          <div
            inert={!!drawer}
            className="battle-deck"
            data-mode={manual ? "manual" : "auto"}
          >
            <div
              className="battle-action"
              tabIndex={0}
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              <span>ХОД {turn?.turn ?? 0}</span>
              <b>{actionLabel()}</b>
              <p>
                {skipping
                  ? "Рассчитываем оставшиеся ходы…"
                  : spectator
                    ? "Вы выбыли. За ваше знамя сражается " +
                      snapshot.hero.name +
                      "."
                    : manual && heroTurn && !paused && recommendation
                      ? "Совет тактики · " + recommendation.name
                      : paused && !turn
                        ? manual
                          ? "Вы сами выбираете приём на каждом ходу героя."
                          : "Автобой выберет приёмы по вашей тактике."
                        : turn
                          ? battleTurnSummary(turn)
                          : ""}
              </p>
            </div>
            <div className="battle-skills" id="battle-skills">
              <BattleSkillList
                side="hero"
                fighter={snapshot.hero}
                actions={actions}
                turn={turn}
                active={
                  manual && heroTurn && !paused && !skipping && !finishing
                }
                onUse={
                  manual
                    ? (id) =>
                        step(
                          id === "basic"
                            ? { type: "basic" }
                            : { type: "skill", skillId: id },
                        )
                    : undefined
                }
              />
            </div>
            <div className="battle-controls">
              <button
                className="button primary"
                type="button"
                disabled={skipping || finishing}
                onClick={() => {
                  setDrawer(null);
                  dismiss(true);
                  setPaused((value) => !value);
                }}
              >
                <i
                  className={paused ? "play-glyph" : "pause-glyph"}
                  aria-hidden="true"
                />
                {paused
                  ? snapshot.turns.length || field?.rounds.length
                    ? "Продолжить бой"
                    : "Начать бой"
                  : "Пауза"}
              </button>
              {!spectator && (
                <button
                  className="plain-button"
                  type="button"
                  aria-label={manual ? "Включить автобой" : "Управлять вручную"}
                  title={
                    manual ? "Сейчас вы выбираете приёмы" : "Автобой включён"
                  }
                  disabled={skipping || finishing}
                  onClick={() => {
                    setDrawer(null);
                    act((world) =>
                      world.setCombatMode(manual ? "auto" : "manual"),
                    );
                    setPaused(false);
                  }}
                >
                  <Icon name="duel" size={17} />
                  {manual ? "Включить автобой" : "Управлять вручную"}
                </button>
              )}
              <label>
                <span>Скорость боя</span>
                <BattleSpeedSelect disabled={skipping || finishing} />
              </label>
              <button
                className="plain-button"
                id="skip-battle"
                type="button"
                disabled={skipping || finishing}
                onClick={() => void skip()}
              >
                <Icon name="arrow" size={17} />
                {skipping
                  ? "Расчёт…"
                  : field
                    ? "Пропустить битву"
                    : "Пропустить бой"}
              </button>
            </div>
          </div>
        )
      }
    >
      {tools}
      <div
        inert={!!drawer}
        className="battle-stage"
        ref={stageElement}
        data-leaving={leaving}
        data-entering={entering}
        style={{ "--handoff": transitionMs + "ms" } as React.CSSProperties}
      >
        {!completion && !challenge && !drawer && (
          <>
            {(predict || standing) && (
              <div className="bout-tip">
                {standing}
                {predict && <div>Следующий ход · {predict}</div>}
              </div>
            )}
            {pact &&
              [pact.second, pact.otherSecond].map((id, i) => {
                const f = id && game.save.enemies.find((w) => w.id === id);
                const role = i ? pact.otherAssist : pact.assist;
                return f && role ? (
                  <aside
                    className={"bout-second " + (i ? "away" : "home")}
                    key={id}
                    title={f.name + " · " + support[role][1]}
                  >
                    <FighterArt fighter={f} view="visitor" />
                    <span>{support[role][0]}</span>
                  </aside>
                ) : null;
              })}
          </>
        )}
        <CombatantCard
          side="hero"
          fighter={snapshot.hero}
          turn={
            initialTurn.current === turn || skipped.current ? undefined : turn
          }
        />
        <ArenaScene
          outdoors={!night&&report.activity.kind!=="dungeon"}
          speech={
            !drawer &&
            challenge && <Challenge lines={challenge} reply={reply} />
          }
          opponentRemark={
            !completion &&
            !call &&
            !drawer &&
            !challenge &&
            !skipping &&
            !finishing &&
            !paused && (
              <BattleRemark
                key={playback.id}
                cry={voices.cry}
                playback={playback}
                turn={turn === initialTurn.current ? undefined : turn}
              />
            )
          }
          backdrop={
            night ? (
              <Panorama front="masks" />
            ) : playback.context?.front === "school" ? (
              <Panorama front="school" />
            ) : field ? (
              <Battlefront
                field={field}
                fighters={game.save.enemies}
                paused={paused || !!completion}
              />
            ) : report.activity.kind === "dungeon" ? (
              <CaveBackground
                dungeon={report.activity.id}
                stage={game.save.activeExpedition?.stage ?? 0}
              />
            ) : playback.bout.tournament ? (
              <ArenaVista arena={playback.bout.tournament.activityId} />
            ) : undefined
          }
          left={snapshot.hero.classId}
          ending={ending}
          banners={
            <>
              <Grandstand
                crowd={crowd}
                arena={playback.bout.tournament?.activityId}
                official={voices.entrance?.speaker === "Глашатай"}
                speaking={!!call && call.speaker === "Глашатай"}
                reaction={completion ? report.enemyDied || pact?.form === "mortal" ? "silent" : report.heroWon ? "cheer" : "bow" : undefined}
              />
              {typeof leftBanner === "string" && (
                <Standard id={leftBanner} className="field-banner west" />
              )}
              {typeof rightBanner === "string" && (
                <Standard id={rightBanner} className="field-banner east" />
              )}

              {crowned && <div className="royal-sunrise" />}
            </>
          }
          right={snapshot.enemy.classId}
          speed={speed}
          place={
            typeof contestArena === "string"
              ? arenaSetting(contestArena)
              : playback.kind === "crown-league" ||
                  playback.kind.startsWith("legend-")
                ? "palace"
                : report.activity.kind === "arena"
                  ? arenaSetting(report.activity.id)
                : report.activity.kind === "duel"
                  ? "training"
                  : "arena"
          }
          action={
            !completion &&
            !leaving &&
            turn &&
            turn !== initialTurn.current &&
            !skipping &&
            !skipped.current
              ? {
                  turn: turn.turn,
                  from: turn.actorId === snapshot.hero.id ? "left" : "right",
                  damage: turn.damage,
                  skillId: turn.skillId,
                  critical: turn.critical,
                  healing: turn.healing,
                }
              : undefined
          }
          actor={
            <FighterArt
              masked={night}
              fighter={
                spectator
                  ? game.save.enemies.find((f) => f.id === snapshot.hero.id)!
                  : gear(game.save.hero, pact?.form ?? "ranked")
              }
              view="arena"
            />
          }
          opponent={
            costume ? (
              <BossFigure {...costume} arena classId={snapshot.enemy.classId} />
            ) : (
              <FighterArt
                fighter={playback.enemy}
                view="arena"
                masked={night}
              />
            )
          }
        />
        <CombatantCard
          side="enemy"
          fighter={snapshot.enemy}
          turn={
            initialTurn.current === turn || skipped.current ? undefined : turn
          }
        />
        {call && <Callout voice={call} save={game.save} skip={() => dismiss(true)} />}
        {!completion &&
          !challenge &&
          !call &&
          paused &&
          !turn &&
          !drawer &&
          !skipping &&
          !field?.rounds.length && (
            <BattleBriefing
              clash={!!field}
              practice={playback.context?.practice === true}
              front={
                typeof playback.context?.front === "string"
                  ? playback.context.front
                  : undefined
              }
              snapshot={snapshot}
              kind={playback.kind}
            />
          )}
        {!completion && pressure.damageMultiplier > 1 && (
          <div className="pressure-chip">
            Затяжной бой · урон ×{pressure.damageMultiplier.toFixed(1)}
          </div>
        )}
      </div>
      {drawer && (
        <aside
          className="battle-drawer"
          data-panel={drawer}
          tabIndex={0}
          aria-label="Сведения о сражении"
        >
          <header>
            <h3>
              {drawer === "info"
                ? "Участники и правила"
                : drawer === "log"
                  ? "Журнал боя"
                  : field
                    ? "Отряды и раунды"
                    : "Турнирная сетка"}
            </h3>
            <button
              ref={drawerClose}
              type="button"
              aria-label="Закрыть сведения"
              onClick={() => {
                setDrawer(null);
                drawerButton.current?.focus({ preventScroll: true });
              }}
            >
              ×
            </button>
          </header>
          {drawer === "bracket" && field && (
            <ClashLedger
              field={field}
              rounds={report.clashRounds}
              name={nameForId}
            />
          )}
          {drawer === "bracket" && !field && (
            <TournamentBracket
              pending={playback.tournament}
              completed={tournament}
              nameForId={nameForId}
            />
          )}
          {drawer === "info" && (
            <>
              <BattleBriefing
                clash={!!field}
                practice={playback.context?.practice === true}
                front={
                  typeof playback.context?.front === "string"
                    ? playback.context.front
                    : undefined
                }
                snapshot={snapshot}
                kind={playback.kind}
                wasElite={playback.tournament?.wasElite}
                details
              />
              {rules.length > 0 && (
                <div className="battle-rules" aria-label="Правила боя">
                  {rules.map((rule) => (
                    <span key={rule.id}>
                      <b>{rule.name}</b> {rule.description}
                    </span>
                  ))}
                </div>
              )}
              {!completion && pressure.damageMultiplier > 1 && (
                <p className="battle-pressure">
                  <strong>Затяжной бой</strong> · урон ×
                  {pressure.damageMultiplier.toFixed(1)} · восстановление{" "}
                  {Math.round(pressure.healingMultiplier * 100)}%
                  <span>
                    Чем дольше сражаются оба бойца, тем сильнее удары и слабее
                    лечение.
                  </span>
                </p>
              )}

              <div className="battle-skills">
                <BattleSkillList
                  side="hero"
                  fighter={snapshot.hero}
                  actions={actions}
                  turn={turn}
                  active={false}
                />
                <BattleSkillList
                  side="enemy"
                  fighter={snapshot.enemy}
                  actions={[]}
                  turn={turn}
                  active={false}
                />
              </div>
              {[snapshot.hero, snapshot.enemy].map((fighter) => (
                <section className="battle-effects" key={fighter.id}>
                  <strong>{fighter.name}</strong>
                  {fighter.equipmentResonance && (
                    <p>
                      {fighter.equipmentResonance.setName} ·{" "}
                      {fighter.equipmentResonance.description}
                    </p>
                  )}
                  {fighter.statuses.map((status) => (
                    <p key={status.id}>
                      {status.name} · {status.duration} х. ·{" "}
                      {status.description}
                    </p>
                  ))}
                  {!fighter.statuses.length && <p>Временных эффектов нет.</p>}
                </section>
              ))}
              {!completion && (
                <p className="battle-settings-note">
                  {preferences.autoStartBattle
                    ? "Автозапуск включён."
                    : "Автозапуск можно включить в настройках боя."}
                </p>
              )}
              {manual && heroTurn && !completion && recommendation && (
                <p className="battle-recommendation">
                  <strong>Совет тактики · {recommendation.name}. </strong>
                  {recommendation.reason}
                </p>
              )}
            </>
          )}
          {drawer === "log" && voices.entrance && (
            <Speaker voice={voices.entrance} save={game.save} />
          )}
          {drawer === "log" &&
            (snapshot.turns.length ? (
              <div className="react-battle-log-details">
                <PagedList
                  items={[...snapshot.turns].reverse()}
                  className="battle-log"
                  pageSize={100}
                  getKey={(entry) => `${entry.turn}-${entry.actorId}`}
                  render={(entry) => (
                    <p className={entry.critical ? "critical" : ""}>
                      {battleTurnLogLine(entry)}
                    </p>
                  )}
                />
              </div>
            ) : (
              <p className="battle-settings-note">
                Здесь появятся записи после первого хода.
              </p>
            ))}
        </aside>
      )}
      {completion && (
        <section
          className={`battle-result ${teamWon || tournament?.eliteQualification === "passed" ? "battle-victory" : "battle-defeat"}`}
          id="battle-result"
          inert={!!drawer}
          tabIndex={0}
          aria-label="Итоги боя"
        >
          <div>
            <h3 aria-live="polite">{title}</h3>
            {heard && <Speaker voice={reaction} save={game.save} />}
            {present && <Speaker voice={supporter} save={game.save} />}
            {report.bladeNews && (
              <p className="bout-news">{report.bladeNews}</p>
            )}
            {playback.context?.practice === true &&
              result &&
              "description" in result && <p>{result.description}</p>}
            {schoolsAtStart !== undefined && schoolsNow > schoolsAtStart && (
              <p>
                ✓ Множество школ · {schoolsNow}/3. Победа новым классом
                засчитана.
              </p>
            )}
            {report.contest && (
              <div className="flag-outcome">
                <Standard id={report.contest.factionId} />
                <div>
                  <strong>{factionById(report.contest.factionId)?.name}</strong>{" "}
                  · +{report.contest.influence} влияния ·{" "}
                  {report.activity.place}
                  {owner && (
                    <div>
                      {owner.id === contestOwner
                        ? "Контроль сохраняет"
                        : "Новый владелец"}{" "}
                      — {owner.name}
                    </div>
                  )}
                </div>
              </div>
            )}
            {tournament?.eliteQualification === "passed" && (
              <p>
                Квалификация пройдена. Ваше место в элите — №
                {game.heroEliteRank()}.
              </p>
            )}
            {tournament?.eliteQualification === "missed" && (
              <p>
                Для входа в элиту нужно занять место с 1-го по 15-е. Можно
                повторить попытку в следующей Лиге.
              </p>
            )}
            {field && report.clashRounds && (
              <p>
                Осталось бойцов ·{" "}
                {report.clashRounds[report.clashRounds.length - 1]?.left.length}{" "}
                против{" "}
                {
                  report.clashRounds[report.clashRounds.length - 1]?.right
                    .length
                }{" "}
                · Раунд {report.clashRounds.length}
              </p>
            )}
            {playback.awaitingNextRound ? (
              pact?.form === "series" ? (
                <div className="bout-break">
                  <span>Тактика на следующий поединок</span>
                  {game.save.hero.tacticalProfiles.map((p) => (
                    <button
                      key={p.id}
                      aria-pressed={
                        game.save.hero.activeTacticalProfileId === p.id
                      }
                      onClick={() => act((w) => w.setTacticalProfile(p.id))}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              ) : (
                <p>
                  Раунд {round} пройден. Следующий соперник —{" "}
                  {completion.pendingBattle?.enemy.name}
                </p>
              )
            ) : (
              <dl className="battle-reward-strip">
                <div>
                  <dt>Опыт</dt>
                  <dd>+{rewards.experience}</dd>
                </div>
                <div>
                  <dt>Монеты</dt>
                  <dd>+{rewards.gold}</dd>
                </div>
                {!!rewards.temperingMarks && (
                  <div>
                    <dt>Печати закалки</dt>
                    <dd>+{rewards.temperingMarks}</dd>
                  </div>
                )}
                {!!rewards.levelsGained && (
                  <div className="battle-level-up">
                    <dt>Новые уровни</dt>
                    <dd>+{rewards.levelsGained}</dd>
                  </div>
                )}
              </dl>
            )}
            {rewards.item && <p>Добыча: {rewards.item.name}</p>}
            {rewards.unlockedSkills.length > 0 && (
              <p>
                Открыты навыки:{" "}
                {rewards.unlockedSkills.map((skill) => skill.name).join(", ")}
              </p>
            )}
            {report.enemyDied && (
              <p>Противник погиб и больше не появится в живом мире.</p>
            )}
            {tournament && <p>Чемпион: {tournament.championName}</p>}
            {!spectator &&
            !report.heroWon &&
            report.turns[report.turns.length - 1]?.action !== "Сдача" ? (
              <FightAdvice
                title="Что изменить к реваншу"
                turns={report.turns}
                heroBefore={report.heroBefore}
                enemyBefore={report.enemyBefore}
                memory={snapshot.enemy.memoryRead}
                record={game.save.hero.rivalries[report.enemyBefore.id]}
              />
            ) : (
              report.analysis?.decidingEffect && (
                <p className="battle-verdict">
                  Последний ход · {report.analysis.decidingEffect}
                </p>
              )
            )}
            <BattleAnalysis report={report} />
            <FeatureChanges changes={playback.featureChanges} />
          </div>
        </section>
      )}
    </Modal>
  );
}
