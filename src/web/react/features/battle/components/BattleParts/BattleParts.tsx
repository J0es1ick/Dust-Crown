import { useEffect, useState } from "react";
import type {
  BattleActionOption,
  BattleRuntimeSnapshot,
} from "../../../../../../gameplay/combat/AdvancedBattle";
import { CLASS_DEFINITIONS } from "../../../../../../catalogs/WorldCatalog";
import { skillById } from "../../../../../../gameplay/core/WorldGame";
import type {
  BattleReport,
  BattleTurn,
  FighterFeatureChange,
  PendingTournamentState,
  TournamentReport,
} from "../../../../../../gameplay/core/WorldTypes";

export function CombatantCard({
  side,
  fighter,
  turn,
}: {
  side: "hero" | "enemy";
  fighter: BattleRuntimeSnapshot;
  turn?: BattleTurn;
}) {
  const [motion, setMotion] = useState("");
  useEffect(() => {
    if (!turn) return;
    setMotion(
      turn.actorId === fighter.id
        ? "acting"
        : turn.targetId === fighter.id && turn.damage > 0
          ? "hit"
          : "",
    );
    const timer = window.setTimeout(() => setMotion(""), 160);
    return () => window.clearTimeout(timer);
  }, [fighter.id, turn]);
  const health = Math.max(0, Math.ceil(fighter.health));
  const lowHealth = health > 0 && health / fighter.maxHealth <= 0.3;
  return (
    <article
      className={`combatant ${side}-combatant ${motion}${lowHealth ? " low-health" : ""}`}
      id={`battle-${side}`}
      tabIndex={0}
      aria-label={side === "hero" ? "Состояние героя" : "Состояние противника"}
    >
      <span className="combatant-role">
        {side === "hero" ? "ВАШ ГЕРОЙ" : "ПРОТИВНИК"}
      </span>
      <h3 title={fighter.name}>{fighter.name}</h3>
      <p className="fighter-class">
        {CLASS_DEFINITIONS[fighter.classId].name} · ур. {fighter.level}
        {fighter.originalLevel ? ` (снижен с ${fighter.originalLevel})` : ""}
      </p>
      <div
        className="battle-health"
        role="progressbar"
        aria-label={`Здоровье: ${fighter.name}`}
        aria-valuemin={0}
        aria-valuemax={fighter.maxHealth}
        aria-valuenow={health}
      >
        <i
          style={{
            width: `${Math.min(100, (health / fighter.maxHealth) * 100)}%`,
          }}
        />
      </div>
      <strong>
        {health} / {fighter.maxHealth} HP
        {lowHealth && (
          <span className="battle-health-warning"> · Мало здоровья</span>
        )}
      </strong>
      <div className="battle-runtime">
        <span title="Классовый ресурс накапливается в бою и срабатывает при заполнении шкалы.">
          {fighter.resource.name}: {fighter.resource.current}/
          {fighter.resource.maximum}
        </span>
        <div
          className="battle-resource-meter"
          role="progressbar"
          aria-label={`${fighter.resource.name}: ${fighter.name}`}
          aria-valuemin={0}
          aria-valuemax={fighter.resource.maximum}
          aria-valuenow={fighter.resource.current}
        >
          <i
            style={{
              width: `${Math.min(100, (100 * fighter.resource.current) / Math.max(1, fighter.resource.maximum))}%`,
            }}
          />
        </div>
        <span
          className={fighter.statuses.length ? "status-list" : "no-status"}
          title={
            fighter.statuses
              .map((status) => `${status.name}: ${status.description}`)
              .join("\n") || "Временных состояний нет."
          }
        >
          {fighter.statuses.length
            ? fighter.statuses
                .map(
                  (status) =>
                    `${status.name}${status.stacks > 1 ? ` ×${status.stacks}` : ""} · ${status.duration} х.`,
                )
                .join(" · ")
            : "Состояния: нет"}
        </span>
      </div>
      {fighter.equipmentResonance && (
        <p
          className="battle-equipment-resonance"
          title={fighter.equipmentResonance.description}
        >
          {fighter.equipmentResonance.setName} · резонанс{" "}
          {fighter.equipmentResonance.stage}
        </p>
      )}
    </article>
  );
}

const categorySymbols = {
  basic: "M13 1h2v3L7 12l1 1-1 1-2-2-3 3-1-1 3-3-2-2 1-1 2 2z",
  attack: "M9 0h4L9 6h5L3 16l3-7H2z",
  heal: "M6 1h4v5h5v4h-5v5H6v-5H1V6h5z",
  control: "M6 1h4v3h3v2h2v4h-2v2h-3v3H6v-3H3v-2H1V6h2V4h3zm0 5v4h4V6z",
  buff: "M2 3h4V1h4v2h4v7h-2v2h-2v2H6v-2H4v-2H2z",
};
const skillSymbols: Record<string, string> = {
  "relic-aegis":
    "M2 3h4V1h4v2h4v7h-2v2h-2v2H6v-2H4v-2H2zM7 4v2H4v2h3v3h2V8h3V6H9V4z",
  "relic-blood-pact":
    "M7 1h2v3h2v2h2v3h1v3h-2v2H4v-2H2V9h1V6h2V4h2zM5 8v3h2V8z",
  "oath-strike": "M7 0h2v2h1v8h3v2H9v2h1v2H6v-2h1v-2H3v-2h3V2h1z",
  riposte: "M0 6h3V4h6V2h2v2h2v2h2v2h-2v2h-2V8H9V6H4v2H2v4h5v2H2v-2H0z",
  "shield-bash": categorySymbols.buff,
  "double-cut": "M0 12 10 1h4L2 14H0zm5 2L15 4v5L9 15H5z",
  "cross-cut": "M1 0h3l4 5 5-5h2v3l-5 5 5 5v2h-3l-4-5-5 5H1v-3l5-4-5-5z",
  "quick-shot": "M1 0h4l8 8-8 8H1l8-8zm-1 5h3l3 3-3 3H0l3-3z",
  "split-arrow": "M1 0h6v2H5l3 4 3-4H9V0h6v6h-2V4l-4 5v7H7V9L3 4v2H1z",
  "snap-shot":
    "M6 0h4v3h3v3h3v4h-3v3h-3v3H6v-3H3v-3H0V6h3V3h3zM5 5v6h6V5zm2 2h2v2H7z",
  ember: "M9 0v3h2v3h2v3h2v4h-3v2H4v-2H2V6h2v3h2V4h2V0zM7 10v3h3v-3z",
  "falling-star": "M7 1h2l2 5h5l-4 4 1 5-5-3-5 3 1-5-4-4h5z",
  palm: "M1 4h2v4h1V1h2v6h1V0h2v7h1V2h2v8h1V7h2v5h-2v2h-2v2H4v-3H1z",
};

export function BattleSkillList({
  side,
  fighter,
  actions,
  active,
  turn,
  onUse,
}: {
  side: "hero" | "enemy";
  fighter: BattleRuntimeSnapshot;
  actions: BattleActionOption[];
  active: boolean;
  turn?: BattleTurn;
  onUse?: (id: string) => void;
}) {
  const options = new Map(actions.map((action) => [action.id, action]));
  return (
    <div data-fighter={side}>
      <strong>{side === "hero" ? "Навыки героя" : "Навыки противника"}</strong>
      <div>
        {["basic", ...fighter.skills].map((id) => {
          const skill = skillById(id);
          const option = options.get(id);
          const remaining = option?.cooldown ?? fighter.cooldowns[id] ?? 0;
          const label = id === "basic" ? "Обычная атака" : (skill?.name ?? id);
          const used =
            turn?.actorId === fighter.id && (turn.skillId ?? "basic") === id;
          const available = active && (option?.available ?? remaining === 0);
          const title = [
            skill?.description ?? "Обычная атака без перезарядки.",
            skill ? `Перезарядка: ${skill.cooldown} х.` : "",
            option?.reason ?? "",
          ]
            .filter(Boolean)
            .join(" ");
          const kind = skill?.kind ?? "basic";
          const symbol = skillSymbols[id] ?? categorySymbols[kind];
          const content = (
            <>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                width="18"
                height="18"
                shapeRendering="crispEdges"
              >
                <path fill="currentColor" fillRule="evenodd" d={symbol} />
              </svg>
              <span>{label}</span>
              {remaining > 0 && <small>{remaining} х.</small>}
            </>
          );
          return onUse ? (
            <button
              key={id}
              type="button"
              data-skill-id={id}
              className={`battle-skill ${skill?.kind ?? "basic"}${used ? " used" : ""}${available ? " ready" : ""}`}
              data-recommended={(available && option?.recommended) || undefined}
              disabled={!available}
              title={title}
              onClick={() => onUse(id)}
            >
              {content}
            </button>
          ) : (
            <span
              key={id}
              data-skill-id={id}
              className={`battle-skill ${skill?.kind ?? "basic"}${used ? " used" : ""}`}
              title={title}
            >
              {content}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function TournamentBracket({
  pending,
  completed,
  nameForId,
}: {
  pending?: PendingTournamentState;
  completed?: TournamentReport;
  nameForId: (id: string | undefined) => string;
}) {
  if (!pending && !completed) return null;
  const participants =
    completed?.participantCount ?? pending!.participantIds.length;
  const resolvedMatches =
    pending?.matches.map((match) => ({
      ...match,
      firstName: nameForId(match.firstId),
      secondName: match.bye ? "Свободный проход" : nameForId(match.secondId),
      winnerName: nameForId(match.winnerId),
      pending: false,
      live: false,
    })) ?? [];
  const matches =
    completed?.matches ??
    (pending
      ? [
          ...resolvedMatches.filter((match) => match.round < pending.round),
          ...pending.pairs.map(([firstId, secondId], index) => {
            const resolved = resolvedMatches.find(
              (match) =>
                match.round === pending.round && match.match === index + 1,
            );
            return (
              resolved ?? {
                round: pending.round,
                match: index + 1,
                firstName: nameForId(firstId),
                secondName: secondId ? nameForId(secondId) : "Свободный проход",
                winnerName: "",
                heroInvolved: firstId === "hero" || secondId === "hero",
                bye: !secondId,
                pending: true,
                live: index === pending.pairIndex,
              }
            );
          }),
        ]
      : []);
  const completedCount =
    completed?.matches.length ??
    resolvedMatches.filter((match) => !match.bye).length;
  return (
    <section
      className="tournament-panel"
      id="tournament-panel"
      aria-label="Турнирная сетка"
    >
      <header>
        <span>
          {participants} УЧАСТНИКОВ · {completedCount} ЗАВЕРШЕНО
        </span>
        <strong>
          {completed
            ? `МЕСТО ГЕРОЯ: ${completed.heroPlacement}`
            : `РАУНД ${pending!.round} · БОЙ ГЕРОЯ ${pending!.heroBattles.length + 1}`}
        </strong>
      </header>
      <div
        className="bracket-strip"
        tabIndex={0}
        aria-label="Результаты матчей"
      >
        {matches.map((match) => (
          <article
            key={`${match.round}-${match.match}`}
            className={`${match.heroInvolved ? "hero-match" : ""}${"live" in match && match.live ? " live-match" : ""}${"pending" in match && match.pending ? " pending-match" : ""}`}
          >
            <small>
              РАУНД {match.round} · БОЙ {match.match}
            </small>
            <span>
              {match.firstName} × {match.secondName}
            </span>
            <strong>
              {"live" in match && match.live
                ? "Идёт сейчас"
                : "pending" in match && match.pending
                  ? match.bye
                    ? `→ ${match.firstName}`
                    : "Схватка этого раунда"
                  : `→ ${match.winnerName}`}
            </strong>
          </article>
        ))}
      </div>
    </section>
  );
}

export function BattleAnalysis({ report }: { report: BattleReport }) {
  const analysis = report.analysis;
  if (!analysis) return null;
  return (
    <details className="battle-analysis">
      <summary>
        Разбор боя · {analysis.duration} х. · {analysis.actionCount} действий
      </summary>
      {analysis.decidingEffect && (
        <p className="battle-analysis-summary">
          Решающий фактор: {analysis.decidingEffect}
        </p>
      )}
      <div className="battle-analysis-fighters">
        {analysis.fighters.map((fighter) => (
          <article key={fighter.fighterId}>
            <strong>{fighter.fighterName}</strong>
            <span>
              {fighter.totalDamage} урона · {fighter.totalHealing} лечения ·
              критов: {fighter.criticalHits}
            </span>
            <p>
              Чаще всего:{" "}
              {skillById(fighter.mostUsedSkillId ?? "")?.name ??
                "обычная атака"}
              {fighter.decisiveSkillId
                ? ` · решающий приём: ${skillById(fighter.decisiveSkillId)?.name ?? fighter.decisiveSkillId}`
                : ""}
              .
            </p>
            {(fighter.statusComboIds.length > 0 ||
              fighter.resourceTriggers.length > 0) && (
              <small>
                {[
                  fighter.statusComboIds.length
                    ? `Комбинации: ${fighter.statusComboIds.join(", ")}`
                    : "",
                  fighter.resourceTriggers.length
                    ? `Ресурс: ${fighter.resourceTriggers.join(", ")}`
                    : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </small>
            )}
          </article>
        ))}
      </div>
      {analysis.highlights.length > 0 && (
        <ul className="battle-analysis-highlights">
          {analysis.highlights.map((highlight, index) => (
            <li key={index}>{highlight}</li>
          ))}
        </ul>
      )}
      {analysis.adaptationReason && (
        <p className="battle-analysis-adaptation">
          {analysis.adaptationReason}
        </p>
      )}
    </details>
  );
}

const statLabels: Record<string, string> = {
  health: "HP",
  attack: "ATK",
  defense: "DEF",
  speed: "SPD",
  crit: "CRIT",
};

export function FeatureChanges({
  changes,
}: {
  changes: FighterFeatureChange[];
}) {
  if (!changes.length) return null;
  return (
    <section className="battle-feature-changes">
      <h4>
        {changes.length === 1 ? "Бой оставил след" : "Бой изменил участников"}
      </h4>
      <div>
        {changes.map((change, index) => (
          <article
            key={`${change.fighterName}-${change.name}-${index}`}
            className={`battle-feature-change${change.kind === "Травма" || change.kind === "Адаптация" ? " negative" : ""}${change.kind === "Адаптация" ? " adaptation" : ""}`}
          >
            <small>
              {change.fighterName} · {change.kind}
            </small>
            <strong>{change.name}</strong>
            <p>{change.description}</p>
            <div className="battle-feature-stats">
              {Object.entries(change.stats)
                .filter(([, value]) => Boolean(value))
                .map(([stat, value]) => (
                  <span
                    key={stat}
                    className={Number(value) > 0 ? "positive" : "negative"}
                  >
                    {Number(value) > 0 ? "+" : ""}
                    {value} {statLabels[stat]}
                  </span>
                ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
