import {
  useEffect,
  useState,
  useLayoutEffect,
  useId,
  useRef,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  STATUS_COMBINATION_DEFINITIONS,
  type StatusCombinationId,
} from "../../../../../../gameplay/combat/CombatEffects";
import { Icon } from "../../../../shared/ui/Emblem";
import "./inspection.css";
import { Bracket } from "../../../../shared/ui/Bracket";
import { pendingOpeningRound } from "../../../../../../gameplay/tournaments/TournamentBracket";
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
      aria-label={
        side === "hero"
          ? fighter.id === "hero"
            ? "Состояние героя"
            : "Состояние союзника"
          : "Состояние противника"
      }
    >
      <span className="combatant-role">
        {side === "hero"
          ? fighter.id === "hero"
            ? "ВАШ ГЕРОЙ"
            : "СОЮЗНИК"
          : "ПРОТИВНИК"}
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

function SkillHint({
  label,
  description,
  cooldown,
  remaining,
  reason,
  interactive,
  children,
}: {
  label: string;
  description: string;
  cooldown: number;
  remaining: number;
  reason?: string;
  interactive: boolean;
  children: (id?: string) => ReactNode;
}) {
  const anchor = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const id = useId();
  const [open, show] = useState(false);
  useLayoutEffect(() => {
    if (!open || !anchor.current || !tip.current) return;
    const target = anchor.current;
    const popup = tip.current;
    function position() {
      const box = target.getBoundingClientRect();
      const left = Math.max(
        10,
        Math.min(
          innerWidth - popup.offsetWidth - 10,
          box.left + (box.width - popup.offsetWidth) / 2,
        ),
      );
      const above = box.top - popup.offsetHeight - 10;
      popup.style.left = left + "px";
      popup.style.top =
        Math.max(
          8,
          above >= 8
            ? above
            : Math.min(innerHeight - popup.offsetHeight - 8, box.bottom + 10),
        ) + "px";
    }
    function dismiss() {
      show(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        dismiss();
      }
    }
    function outside(event: Event) {
      if (!target.contains(event.target as Node)) dismiss();
    }
    position();
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(position);
    observer?.observe(popup);
    window.addEventListener("resize", position);
    document.addEventListener("keydown", escape, true);
    document.addEventListener("scroll", position, true);
    document.addEventListener("pointerdown", outside, true);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", position);
      document.removeEventListener("keydown", escape, true);
      document.removeEventListener("scroll", position, true);
      document.removeEventListener("pointerdown", outside, true);
    };
  }, [open]);
  return (
    <span
      className="skill-anchor"
      ref={anchor}
      tabIndex={interactive ? undefined : 0}
      aria-describedby={!interactive && open ? id : undefined}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") show(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") show(false);
      }}
      onPointerUp={(event) => {
        if (event.pointerType === "touch" && !interactive) show(true);
      }}
      onFocus={() => show(true)}
      onBlur={() => show(false)}
      onClick={() => show(!interactive)}
    >
      {children(open ? id : undefined)}
      {open &&
        createPortal(
          <div role="tooltip" className="skill-hint" id={id} ref={tip}>
            <strong>{label}</strong>
            <p>{description}</p>
            <div>
              {cooldown
                ? "Перезарядка · " + cooldown + " х."
                : "Без перезарядки"}
            </div>
            {(remaining > 0 || reason) && (
              <small>
                {remaining > 0 ? "Осталось ходов · " + remaining : reason}
              </small>
            )}
          </div>,
          document.body,
        )}
    </span>
  );
}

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
      <strong>
        {side === "hero"
          ? fighter.id === "hero"
            ? "Навыки героя"
            : "Навыки союзника"
          : "Навыки противника"}
      </strong>
      <div>
        {["basic", ...fighter.skills].map((id) => {
          const skill = skillById(id);
          const option = options.get(id);
          const remaining = option?.cooldown ?? fighter.cooldowns[id] ?? 0;
          const label = id === "basic" ? "Обычная атака" : (skill?.name ?? id);
          const used =
            turn?.actorId === fighter.id && (turn.skillId ?? "basic") === id;
          const available = active && (option?.available ?? remaining === 0);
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
          return (
            <SkillHint
              key={id}
              label={label}
              description={skill?.description ?? "Обычная атака оружием героя."}
              cooldown={skill?.cooldown ?? 0}
              remaining={remaining}
              reason={option?.reason}
              interactive={Boolean(onUse && available)}
            >
              {(hint) =>
                onUse ? (
                  <button
                    type="button"
                    data-skill-id={id}
                    className={`battle-skill ${skill?.kind ?? "basic"}${used ? " used" : ""}${available ? " ready" : ""}`}
                    data-recommended={
                      (available && option?.recommended) || undefined
                    }
                    disabled={!available}
                    aria-describedby={hint}
                    onClick={() => onUse(id)}
                  >
                    {content}
                  </button>
                ) : (
                  <span
                    key={id}
                    data-skill-id={id}
                    className={`battle-skill ${skill?.kind ?? "basic"}${used ? " used" : ""}`}
                  >
                    {content}
                  </span>
                )
              }
            </SkillHint>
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
  if (!pending) return null;
  const selection = pending.kind === "crown" && !pending.wasElite;
  const summary = completed
    ? `Место героя · ${completed.heroPlacement}`
    : `Раунд ${pending.round} · Бой героя ${pending.heroBattles.length + 1}`;
  const qualification = completed
    ? completed.eliteQualification === "passed"
      ? "В элите"
      : "Вне топ-15"
    : `Посев №${pending.initialSeeds.indexOf("hero") + 1} · Цель — топ-15`;
  const entrant = (id: string) => ({
    name: nameForId(id),
    hero: id === "hero",
  });
  const opening =
    pending.round === 1
      ? pending.pairs
      : pendingOpeningRound(pending.initialSeeds);
  return (
    <Bracket
      opening={opening.map(([a, b]) =>
        b ? [entrant(a), entrant(b)] : [entrant(a)],
      )}
      results={pending.matches
        .filter((match) => !match.bye)
        .map((match) => ({
          round: match.round,
          match: match.match,
          winner: match.firstId === match.winnerId ? 0 : 1,
        }))}
      current={
        completed
          ? undefined
          : { round: pending.round, match: pending.pairIndex + 1 }
      }
      summary={selection ? `${summary} · ${qualification}` : summary}
    />
  );
}

export function BattleAnalysis({ report }: { report: BattleReport }) {
  const analysis = report.analysis;
  if (!analysis) return null;
  const fighters = analysis.fighters;
  const metrics = [
    ["totalDamage", "Урон"],
    ["totalHealing", "Лечение"],
    ["criticalHits", "Криты"],
  ] as const;
  return (
    <details
      className="battle-analysis"
      onToggle={({ currentTarget }) => {
        if (currentTarget.open)
          currentTarget.scrollIntoView?.({
            block: "start",
            behavior: "instant",
          });
      }}
    >
      <summary>
        <Icon name="chronicle" size={23} />
        <span>Разбор боя</span>
        <small>
          {analysis.duration} х. · {analysis.actionCount} действий
        </small>
      </summary>
      <div className="scorecard">
        <div className="duel-ledger">
          {fighters.map((fighter) => (
            <article
              key={fighter.fighterId}
              data-winner={fighter.fighterId === report.winnerId}
            >
              <header>
                <span>
                  {fighter.fighterId === report.winnerId ? (
                    <Icon name="crown" size={22} />
                  ) : (
                    <Icon name="duel" size={22} />
                  )}
                </span>
                <strong>{fighter.fighterName}</strong>
              </header>
              <dl>
                {metrics.map(([key, label]) => {
                  const peak = Math.max(1, ...fighters.map((f) => f[key]));
                  return (
                    <div key={key}>
                      <dt>{label}</dt>
                      <dd>{fighter[key]}</dd>
                      <i aria-hidden="true">
                        <i
                          style={{ width: (100 * fighter[key]) / peak + "%" }}
                        />
                      </i>
                    </div>
                  );
                })}
              </dl>
              <div className="duel-moves">
                <small>Частый приём</small>
                <b>
                  {skillById(fighter.mostUsedSkillId ?? "")?.name ??
                    "Обычная атака"}
                </b>
                {fighter.decisiveSkillId && (
                  <>
                    <small>Решающий приём</small>
                    <b>
                      {skillById(fighter.decisiveSkillId)?.name ??
                        fighter.decisiveSkillId}
                    </b>
                  </>
                )}
                {fighter.statusComboIds.length > 0 && (
                  <>
                    <small>Комбинации</small>
                    <b>
                      {fighter.statusComboIds
                        .map(
                          (id) =>
                            STATUS_COMBINATION_DEFINITIONS[
                              id as StatusCombinationId
                            ]?.name ?? id,
                        )
                        .join(", ")}
                    </b>
                  </>
                )}
                {fighter.resourceTriggers.length > 0 && (
                  <>
                    <small>Ресурс класса</small>
                    <b>{fighter.resourceTriggers.join(", ")}</b>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
        {!report.heroWon &&
          report.turns[report.turns.length - 1]?.action !== "Сдача" &&
          analysis.decidingEffect && (
            <p className="deciding-move">
              <strong>Последний ход</strong> {analysis.decidingEffect}
            </p>
          )}
        {analysis.highlights.length > 0 && (
          <ul>
            {analysis.highlights.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        )}
        {analysis.adaptationReason && (
          <p className="adaptation-note">{analysis.adaptationReason}</p>
        )}
      </div>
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
