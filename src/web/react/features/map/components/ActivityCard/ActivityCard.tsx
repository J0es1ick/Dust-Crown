import {registeredOwner} from "../../../../../../gameplay/world/Community";
import {FACTION_CONTROL_EFFECTS} from "../../../../../../gameplay/world/LivingWorld";
import { useState, type ReactNode } from "react";
import type {
  ArenaDefinition,
  DungeonDefinition,
} from "../../../../../../gameplay/core/WorldTypes";
import { useGame } from "../../../../app/state/GameContext";
import { useBeginBattle } from "../../../../app/state/useBeginBattle";
import { css, Modal } from "../../../../shared/ui/common";
import { TerritoryArt, factionById } from "../../../../shared/ui/Standards";

interface ActivityCardProps {
  activity: ArenaDefinition | DungeonDefinition;
  index: number;
}

function ActivitySurface({
  activity,
  index,
  children,
  locked,
  reason,
  action,
  meta,
}: ActivityCardProps & {
  children: ReactNode;
  locked: boolean;
  reason: string;
  action: ReactNode;
  meta?: ReactNode;
}) {
  const { game } = useGame();
  const owner = factionById(
    activity.kind === "arena"
      ? registeredOwner(
          game.save,
          activity.id,
          game.registeredTournamentDay(activity.id) ?? game.save.worldDay,
        )
      : game.save.factionControl?.dungeonControllers?.[activity.id],
  );
  return (
    <article
      className={`activity-card ${activity.kind}${locked ? " locked" : ""}`}
      style={css({ "--activity-accent": activity.accent })}
      data-activity-id={activity.id}
    >
      {owner && (
        <div className="activity-banner">
          <TerritoryArt
            id={owner.id}
            variant={index}
            dungeon={activity.kind === "dungeon"}
          />
          <span>{owner.name}</span>
        </div>
      )}
      <div className="activity-head">
        <span className="activity-number">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div>
          <small title={activity.place}>{activity.place}</small>
          {meta}
        </div>
      </div>
      <h3>{activity.name}</h3>
      <p>{activity.description}</p>
      {children}
      <div className="activity-state">{reason}</div>
      {action}
    </article>
  );
}

function TournamentCard({
  arena,
  index,
}: {
  arena: ArenaDefinition;
  index: number;
}) {
  const { game, act, notify } = useGame();
  const begin = useBeginBattle();
  const [showRules, setShowRules] = useState(false);
  const availability = game.availability(arena);
  const registeredDay = game.registeredTournamentDay(arena.id);
  const today = registeredDay === game.save.worldDay;
  const nextDay = registeredDay ?? game.nextTournamentDay(arena.id);
  const owner = registeredOwner(game.save, arena.id, nextDay);
  const controller = factionById(owner) ?? game.factionController(arena.id);
  const sponsor = registeredDay
    ? game.save.community?.signups?.[arena.id]?.banner
    : game.save.community?.banner;
  const rules = game.tournamentRules(arena.id, nextDay);
  const disabled =
    !availability.unlocked || (registeredDay !== undefined && !today);
  const label = !availability.unlocked
    ? "Закрыто"
    : today
      ? "Начать турнир"
      : registeredDay
        ? `Записан на день ${registeredDay}`
        : `Записаться на день ${nextDay}`;

  const start = () => {
    if (today) {
      begin((current) => current.beginTournament(arena.id));
      return;
    }
    const day = act((current) => current.registerTournament(arena.id));
    if (day !== undefined)
      notify({
        eyebrow: "КАЛЕНДАРЬ ТУРНИРОВ",
        title: `Запись на день ${day}`,
        description:
          "Место в сетке закреплено за героем. В день события появится напоминание.",
        symbol: "◇",
        sound: "choice",
      });
  };

  return (
    <>
      <ActivitySurface
        activity={arena}
        index={index}
        locked={!availability.unlocked}
        reason={availability.reason}
        meta={
          <button
            type="button"
            className="tournament-context-link"
            aria-label={`Условия турнира «${arena.name}»`}
            aria-haspopup="dialog"
            onClick={() => setShowRules(true)}
          >
            Условия
          </button>
        }
        action={
          <button
            type="button"
            className="button activity-button"
            disabled={disabled}
            onClick={start}
          >
            {label}
          </button>
        }
      >
        <div className="activity-levels">
          Сетка: {arena.participants} · каждые {arena.tournamentInterval} дн. ·
          приз {arena.rewardGold} ¤
        </div>
      </ActivitySurface>
      {showRules && (
        <Modal
          id={`tournament-rules-${arena.id}`}
          title={`Условия: ${arena.name}`}
          eyebrow={`${arena.place} · день ${nextDay}`}
          onClose={() => setShowRules(false)}
          footer={
            <button
              type="button"
              className="button"
              onClick={() => setShowRules(false)}
            >
              Понятно
            </button>
          }
        >
          <div className="tournament-rules">
            <section>
              <h3>Ареной управляет {controller.name}</h3>
              <p>{FACTION_CONTROL_EFFECTS[controller.id]?.arena}</p>
              <p>
                {owner === "wardens"
                  ? "Лекари снижают риск гибели на 20%."
                  : owner === "red-ledger"
                    ? "Риск гибели выше на 20%."
                    : "Правила чаще поощряют скорость."}
              </p>
              <p>
                Ваше знамя · {factionById(sponsor)?.name ?? "Независимый боец"}
              </p>
            </section>
            {rules.map((rule) => (
              <section key={rule.id}>
                <h3>{rule.name}</h3>
                <p>{rule.description}</p>
              </section>
            ))}
            {rules.length === 0 && (
              <p>Дополнительных ограничений в этом турнире нет.</p>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}

function DungeonCard({
  dungeon,
  index,
}: {
  dungeon: DungeonDefinition;
  index: number;
}) {
  const { game, act, openDialog } = useGame();
  const availability = game.availability(dungeon);
  const active = game.save.activeExpedition?.dungeonId === dungeon.id;
  const busy = Boolean(game.save.activeExpedition) && !active;
  const disabled = (!availability.unlocked && !active) || busy;
  const label = active
    ? "Продолжить поход"
    : busy
      ? "Сначала завершите текущий поход"
      : availability.unlocked
        ? "Начать вылазку"
        : "Закрыто";

  const start = () => {
    if (active || act((current) => current.startExpedition(dungeon.id)))
      openDialog({ kind: "dungeon" });
  };

  return (
    <ActivitySurface
      activity={dungeon}
      index={index}
      locked={!availability.unlocked && !active}
      reason={availability.reason}
      action={
        <button
          type="button"
          className="button activity-button"
          disabled={disabled}
          onClick={start}
        >
          {label}
        </button>
      }
    >
      <div className="activity-levels">
        Уровни врагов: {dungeon.enemyLevel.join("–")}
      </div>
    </ActivitySurface>
  );
}

export function ActivityCard({ activity, index }: ActivityCardProps) {
  return activity.kind === "arena" ? (
    <TournamentCard arena={activity} index={index} />
  ) : (
    <DungeonCard dungeon={activity} index={index} />
  );
}
