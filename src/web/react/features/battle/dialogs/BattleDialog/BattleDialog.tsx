import { Icon } from "../../../../shared/ui/Emblem";
import { ArenaScene } from "../../../../shared/ui/ArenaScene";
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
  const {
    game,
    act,
    checkpoint,
    notify,
    openDialog,
    closeDialog,
    queueLoot,
    store,
  } = useGame();
  const [playback] = useState(() => new BattlePlayback(game));
  const [tick, setTick] = useState(0);
  const initialTurn = useRef(playback.turn);
  const preferences = useUiPreferences();
  const speed = preferences.battleSpeed;
  const manual = game.save.hero.combatMode === "manual";
  const [paused, setPaused] = useState(
    () =>
      !store.preferences.getSnapshot().autoStartBattle ||
      playback.snapshot.turns.length > 0,
  );
  const [drawer, setDrawer] = useState<"info" | "log" | "bracket" | null>(null);
  const drawerButton = useRef<HTMLButtonElement | null>(null);
  const drawerClose = useRef<HTMLButtonElement>(null);
  const skipped = useRef(false);
  const [finishing, setFinishing] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [showRewards, setShowRewards] = useState(false);
  const alive = useRef(true);
  const busy = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const announced = useRef(new Set<string>());
  const stageElement = useRef<HTMLDivElement>(null);
  const resultElement = useRef<HTMLElement>(null);
  const report = playback.report;
  const snapshot = playback.snapshot;
  const completion = playback.completion;
  const result = completion?.result;
  const tournament =
    result && "matches" in result ? (result as TournamentReport) : undefined;
  const expedition =
    result && "completed" in result
      ? (result as ExpeditionStepReport)
      : undefined;
  const turn = playback.turn;
  const heroTurn = snapshot.nextActorId === "hero";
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
    const result = resultElement.current;
    viewport.scrollTo({
      top:
        completion && result
          ? viewport.scrollTop +
            result.getBoundingClientRect().top -
            viewport.getBoundingClientRect().top
          : 0,
      behavior: "instant",
    });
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
    gameAudio.battleStart(
      report.activity.kind === "dungeon" || report.activity.kind === "boss",
    );
  }, [playback.id]);

  const finalize = useCallback(() => {
    if (playback.completion) return;
    setFinishing(false);
    const finalized = act(() => playback.finalize());
    if (!finalized) return;
    if (!announced.current.has(playback.id)) {
      announced.current.add(playback.id);
      const completedTournament =
        finalized.result && "matches" in finalized.result
          ? finalized.result
          : undefined;
      const qualified = completedTournament?.eliteQualification === "passed";
      const success = finalized.battle.heroWon || qualified;
      const title = resultTitle(finalized.battle.heroWon, completedTournament);
      gameAudio.battleResult(finalized.battle.heroWon);
      notify({
        eyebrow: finalized.battle.activity.name,
        variant: success ? "victory" : "defeat",
        title,
        description: `${finalized.battle.enemyBefore.name} ${finalized.battle.heroWon ? "побеждён" : "оказался сильнее"}.`,
        symbol: finalized.battle.heroWon ? "♛" : qualified ? "✦" : "×",
        tone: success ? "positive" : "negative",
        duration: 2200,
      });
      playback.featureChanges.forEach((change) => {
        if (change.kind === "Адаптация") store.queueTutorial("adaptation");
        notify({
          eyebrow: `${change.fighterName} · ${change.kind}`,
          title: change.name,
          description: change.description,
          stats: Object.entries(change.stats)
            .filter(([, value]) => Boolean(value))
            .map(
              ([stat, value]) =>
                `${Number(value) > 0 ? "+" : ""}${value} ${({ health: "HP", attack: "ATK", defense: "DEF", speed: "SPD", crit: "CRIT" } as Record<string, string>)[stat] ?? stat}`,
            ),
          symbol:
            change.kind === "Травма" ? "✕" : change.kind === "Шрам" ? "⌁" : "✦",
          tone:
            change.kind === "Травма" || change.kind === "Адаптация"
              ? "negative"
              : "positive",
          duration: 2500,
        });
      });
    }
    setTick((value) => value + 1);
  }, [act, notify, playback, store]);

  const step = useCallback(
    (action?: BattleAction) => {
      if (busy.current || playback.finished || playback.completion) return;
      try {
        const next = playback.step(action);
        if (!next) return;
        gameAudio.battleTurn(
          next,
          next.actorId === "hero"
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
    if (!active || completion || skipping) return;
    if (playback.finished) {
      if (
        finishing &&
        !preferences.reducedMotion &&
        !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      ) {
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
    completion,
    skipping,
    finishing,
    preferences.reducedMotion,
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
      while (!playback.finished && turns < 4000 && !abort.signal.aborted) {
        for (
          let batch = 0;
          batch < 24 && !playback.finished && turns < 4000;
          batch += 1
        ) {
          playback.step();
          turns += 1;
        }
        if (playback.finished) break;
        setTick((value) => value + 1);
        await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
      }
      if (abort.signal.aborted) return;
      if (!playback.finished)
        throw new Error("Бой не завершился в допустимое число ходов.");
      finalize();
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
      playback.nextRound();
      setPaused(!preferences.autoStartBattle);
      setTick((value) => value + 1);
      return;
    }
    if (expedition && (expedition.completed || expedition.retreated)) {
      setShowRewards(true);
      return;
    }
    const loot = playback.takeLoot();
    closeDialog();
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
  const title = resultTitle(report.heroWon, tournament);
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
      {round || tournament ? tool("bracket", "Сетка", "leaders") : null}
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
      eyebrow={round ? "Раунд " + round : report.activity.place}
      onClose={finish}
      footer={
        completion ? (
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
              <b>
                {paused
                  ? snapshot.turns.length
                    ? "Бой на паузе"
                    : "Готовы к бою?"
                  : manual && heroTurn && !finishing
                    ? "Ваш ход · выберите приём"
                    : turn
                      ? `${turn.actorName}: ${turn.action}`
                      : "Бойцы выходят на арену"}
              </b>
              <p>
                {skipping
                  ? "Рассчитываем оставшиеся ходы…"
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
                  setPaused((value) => !value);
                }}
              >
                <i
                  className={paused ? "play-glyph" : "pause-glyph"}
                  aria-hidden="true"
                />
                {paused
                  ? snapshot.turns.length
                    ? "Продолжить бой"
                    : "Начать бой"
                  : "Пауза"}
              </button>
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
                {skipping ? "Расчёт…" : "Пропустить бой"}
              </button>
            </div>
          </div>
        )
      }
    >
      {tools}
      <div inert={!!drawer} className="battle-stage" ref={stageElement}>
        <CombatantCard
          side="hero"
          fighter={snapshot.hero}
          turn={
            initialTurn.current === turn || skipped.current ? undefined : turn
          }
        />
        <ArenaScene
          left={snapshot.hero.classId}
          right={snapshot.enemy.classId}
          speed={speed}
          place={
            playback.kind === "expedition"
              ? "caves"
              : playback.kind === "crown-league"
                ? "palace"
                : report.activity.kind === "duel"
                  ? "training"
                  : "arena"
          }
          action={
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
          actor={<FighterArt fighter={game.save.hero} view="arena" />}
          opponent={<FighterArt fighter={playback.enemy} view="arena" />}
        />
        <CombatantCard
          side="enemy"
          fighter={snapshot.enemy}
          turn={
            initialTurn.current === turn || skipped.current ? undefined : turn
          }
        />
        {!completion && paused && !turn && !drawer && (
          <BattleBriefing snapshot={snapshot} kind={playback.kind} />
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
          {drawer === "bracket" && (
            <TournamentBracket
              pending={playback.tournament}
              completed={tournament}
              nameForId={nameForId}
            />
          )}
          {drawer === "info" && (
            <>
              <BattleBriefing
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
          className={`battle-result ${report.heroWon || tournament?.eliteQualification === "passed" ? "battle-victory" : "battle-defeat"}`}
          id="battle-result"
          inert={!!drawer}
          tabIndex={0}
          aria-label="Итоги боя"
          ref={resultElement}
        >
          <div>
            <h3>{title}</h3>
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
            {playback.awaitingNextRound ? (
              <p>
                Раунд {round} пройден. Следующий соперник —{" "}
                {completion.pendingBattle?.enemy.name}
              </p>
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
            {report.analysis?.decidingEffect && (
              <p className="battle-verdict">
                Решающий фактор: {report.analysis.decidingEffect}
              </p>
            )}
            <BattleAnalysis report={report} />
            <FeatureChanges changes={playback.featureChanges} />
          </div>
        </section>
      )}
    </Modal>
  );
}
