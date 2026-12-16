import {
  BossFigure,
  opponentCostume,
} from "../../../equipment/components/Artwork/BossFigure";
import { useEquipmentSessionState } from "../../../equipment/utils/sessionState";
import "./duels.css";
import {
  DUEL_BOSSES,
  DUEL_TIERS,
} from "../../../../../../catalogs/WorldCatalog";
import type {
  BossDefinition,
  DuelDefinition,
} from "../../../../../../gameplay/core/WorldTypes";
import { css } from "../../../../shared/ui/common";
import { useGame } from "../../../../app/state/GameContext";
import { useBeginBattle } from "../../../../app/state/useBeginBattle";
import { RouteSection } from "../RouteSection/RouteSection";

function DuelCard({ duel, index }: { duel: DuelDefinition; index: number }) {
  const { game } = useGame();
  const begin = useBeginBattle();
  const availability = game.availability(duel);

  return (
    <article
      className={`activity-card duel${availability.unlocked ? "" : " locked"}`}
      style={css({ "--activity-accent": duel.accent })}
    >
      <div className="activity-head">
        СТУПЕНЬ {String(index + 1).padStart(2, "0")}
      </div>
      <h3>{duel.name}</h3>
      <p>{duel.description}</p>
      <div className="activity-state">{availability.reason}</div>
      <button
        type="button"
        className="button activity-button"
        disabled={!availability.unlocked}
        onClick={() => begin((current) => current.beginDuel(duel.id))}
      >
        {availability.unlocked ? "Начать дуэль" : "Закрыто"}
      </button>
    </article>
  );
}

function BossCard({ boss }: { boss: BossDefinition }) {
  const { game } = useGame();
  const begin = useBeginBattle();
  const availability = game.availability(boss);
  const costume = opponentCostume("boss", boss.id, undefined);
  const defeated = game.save.defeatedBosses.includes(boss.id);

  return (
    <article
      className={`activity-card boss${availability.unlocked ? "" : " locked"}${defeated ? " defeated" : ""}`}
      style={css({ "--activity-accent": boss.accent })}
    >
      <div className="activity-head">
        {defeated ? "ПОБЕЖДЁН" : "УНИКАЛЬНАЯ ПОБЕДА"}
      </div>
      {costume && <BossFigure {...costume} classId={boss.classId} />}
      <h3>{boss.name}</h3>
      <p>{boss.description}</p>
      <div className="activity-levels">
        Уровень {boss.level} · уникальная добыча
      </div>
      <div className="activity-state">{availability.reason}</div>
      <button
        type="button"
        className="button activity-button"
        disabled={!availability.unlocked || defeated}
        onClick={() => begin((current) => current.beginBoss(boss.id))}
      >
        {defeated
          ? "История завершена"
          : availability.unlocked
            ? "Вызвать на бой"
            : "Закрыто"}
      </button>
    </article>
  );
}

export function DuelSection({
  view = "all",
}: {
  view?: "all" | "duels" | "bosses";
}) {
  const { game } = useGame();
  const hero = game.save.hero;
  const tiers = DUEL_TIERS.filter(
    (duel) => duel.requiredArena <= hero.highestArena,
  );
  const [picked, pick] = useEquipmentSessionState(game, "duel.tier", 0);
  const index = Math.min(picked, tiers.length - 1);

  if (view === "bosses")
    return (
      <RouteSection
        id="bosses-section"
        title="Особые противники"
        copy="Одноразовые испытания с собственными условиями доступа и уникальной добычей."
        className="duel-section boss-section"
      >
        <div className="activity-route boss-route" id="boss-route">
          {DUEL_BOSSES.filter(
            (boss) => boss.requiredArena <= hero.highestArena,
          ).map((boss) => (
            <BossCard key={boss.id} boss={boss} />
          ))}
        </div>
      </RouteSection>
    );

  return (
    <RouteSection
      id="duels-section"
      title="Дуэльный круг"
      copy={`Победы ${hero.duelWins} · поражения ${hero.duelLosses}. Мировой рейтинг от этих боёв не меняется.`}
      className="duel-section"
    >
      {tiers.length > 1 && (
        <nav aria-label="Ступень дуэли" className="duel-tiers">
          {tiers.map((duel, i) => (
            <button
              type="button"
              key={duel.id}
              aria-pressed={i === index}
              onClick={() => pick(i)}
            >
              <span>{["I", "II", "III", "IV"][i]}</span> {duel.name}
              {!game.availability(duel).unlocked && " · закрыто"}
            </button>
          ))}
        </nav>
      )}
      <div className="activity-route duel-route" id="duel-route">
        <DuelCard duel={tiers[index]} index={index} key={tiers[index].id} />
      </div>
      {view === "all" && (
        <>
          <h3 className="boss-heading" id="bosses-section">
            Особые противники
          </h3>
          <div className="activity-route boss-route" id="boss-route">
            {DUEL_BOSSES.filter(
              (boss) => boss.requiredArena <= hero.highestArena,
            ).map((boss) => (
              <BossCard key={boss.id} boss={boss} />
            ))}
          </div>
        </>
      )}
    </RouteSection>
  );
}
