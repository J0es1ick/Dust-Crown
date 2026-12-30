import { bladeSets } from "../../../../../../catalogs/BladeSets";
import { Inscription, NextDuelReward } from "./Hall";
import { signature, arts } from "../../../../../../gameplay/duels/Arts";
import { track, fates } from "../../../../../../gameplay/duels/Masters";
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
      <h3>{duel.id === "sparring" ? "Вольный поединок" : duel.name}</h3>
      <p>{duel.description}</p>
      {availability.unlocked && <NextDuelReward />}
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
  const { game, act } = useGame();
  const begin = useBeginBattle();
  const availability = game.availability(boss);
  const costume = opponentCostume("boss", boss.id, undefined);
  const fate = game.save.blades?.fates?.[boss.id];
  const quest = track(game.save, boss);
  const art = arts[signature[boss.id]];
  const defeated = game.save.defeatedBosses.includes(boss.id);
  const recover = defeated && !fate && !game.save.blades?.awaiting;

  return (
    <article
      className={`activity-card boss${availability.unlocked || recover ? "" : " locked"}${defeated && !recover ? " defeated" : ""}`}
      style={css({ "--activity-accent": boss.accent })}
    >
      <div className="activity-head">
        {defeated ? "ПОБЕЖДЁН" : "УНИКАЛЬНАЯ ПОБЕДА"}
      </div>
      {costume && <BossFigure {...costume} classId={boss.classId} />}
      <h3>{boss.name}</h3>
      <p>{boss.description}</p>
      <div className="activity-levels">
        Уровень {boss.level} · {art[0]}
      </div>
      <div className="activity-state">{availability.reason}</div>
      <p>{art[1]}</p>
      <p>
        {recover
          ? "Дом хранит доспех и технику за прежнюю победу. Оружие уже было вручено."
          : defeated
            ? "Исход · " + (fate ? fates[fate] : "победа")
            : "Комплект «" +
              bladeSets.find((set) => set.id === boss.id)?.name +
              "» · пять частей за победу. Потребуйте оружие для шестой."}
      </p>
      {!defeated && (
        <details>
          <summary>След мастера</summary>
          <p>
            Рейтинг {quest.need} · уровень {quest.level} · {quest.hall}
          </p>
          {quest.steps.map((step) => (
            <p key={step[2]}>
              {game.save.blades?.clues?.includes(step[2]) ? "✓ " : "◇ "}
              {step[1]} · {step[2]}
            </p>
          ))}
        </details>
      )}
      <button
        type="button"
        className="button activity-button"
        disabled={!recover && (!availability.unlocked || defeated)}
        onClick={
          recover
            ? () => act((w) => w.recoverMasterArmor(boss.id))
            : () => begin((current) => current.beginBoss(boss.id))
        }
      >
        {recover
          ? "Получить доспех и технику"
          : defeated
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
  const { game, openDialog } = useGame();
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
        copy="Узнайте, где искать мастера. Победа откроет его технику, а затем вы решите его судьбу."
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
      copy={`В лиге побед ${hero.blade?.wins ?? 0} · поражений ${hero.blade?.losses ?? 0}. Мировой рейтинг от этих боёв не меняется.`}
      className="duel-section"
    >
      <Inscription />
      <div className="blade-bar">
        <button onClick={() => openDialog({ kind: "blade" })}>
          Выбрать соперника
        </button>
        <button onClick={() => openDialog({ kind: "blade", page: "arts" })}>
          Техники · {hero.arts?.length ?? 0}/2
        </button>
        <button onClick={() => openDialog({ kind: "blade", page: "stake" })}>
          Стол ставок
        </button>
        {game.save.blades?.invite && (
          <button
            onClick={() =>
              openDialog({
                kind: "blade",
                target: game.save.blades?.invite,
                page: "envoy",
              })
            }
          >
            Две вершины
          </button>
        )}
      </div>
      {tiers.length > 1 && (
        <nav aria-label="Ступень дуэли" className="duel-tiers">
          {tiers.map((duel, i) => (
            <button
              type="button"
              key={duel.id}
              aria-pressed={i === index}
              onClick={() => pick(i)}
            >
              <span>{["I", "II", "III", "IV"][i]}</span>{" "}
              {duel.id === "sparring" ? "Вольный поединок" : duel.name}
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
