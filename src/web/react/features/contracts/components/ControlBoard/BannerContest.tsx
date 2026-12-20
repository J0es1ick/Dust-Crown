import { useState } from "react";
import {
  ARENAS,
  CLASS_DEFINITIONS,
} from "../../../../../../catalogs/WorldCatalog";
import { FACTIONS } from "../../../../../../catalogs/WorldExpansionCatalog";
import {
  arenaContest,
  CONTEST_INFLUENCE,
} from "../../../../../../gameplay/world/ArenaContest";
import { useGame } from "../../../../app/state/GameContext";
import { Modal } from "../../../../shared/ui/common";
import {
  Standard,
  factionById,
  arenaSetting,
} from "../../../../shared/ui/Standards";
import { Courtyard } from "../../../../shared/ui/Courtyard";
import { FighterArt } from "../../../equipment/components/Artwork/Artwork";
import "./banner-contest.css";

export function BannerContest({
  arenaId,
  onClose,
}: {
  arenaId: string;
  onClose: () => void;
}) {
  const { game, act, openDialog } = useGame();
  const {
    hero,
    factionControl,
    worldDay,
    worldSeason,
    pendingEliteChallengeId,
    activeExpedition,
    pendingBattle,
  } = game.save;
  const [district, select] = useState(arenaId);
  const owner = factionById(factionControl?.arenaControllers[district]);
  const [side, pick] = useState(
    () =>
      game.save.community?.faction ??
      game.save.activeContract?.factionId ??
      owner?.id ??
      FACTIONS[0].id,
  );
  const contest = arenaContest(game.save, district, side);
  const points = factionControl?.arenaInfluence[district] ?? {};
  const shift =
    (factionControl?.lastShiftDay ?? worldDay) +
    (worldSeason?.ruleId === "faction-war" ? 4 : 7);
  const reason = pendingBattle
    ? "Сначала завершите бой"
    : pendingEliteChallengeId
      ? "Сначала защитите титул"
      : activeExpedition
        ? "Завершите поход"
        : !contest
          ? "Нет соперника"
          : undefined;
  const fight = () => {
    const pending = act((world) => world.beginArenaContest(district, side), {
      deferFeatureUnlocks: true,
    });
    if (pending) {
      onClose();
      openDialog({ kind: "battle" });
    }
  };
  return (
    <Modal
      id="banner-contest"
      title="Битва за знамя"
      eyebrow={"ДЕНЬ " + worldDay + " · ОДИН ДЕНЬ НА БОЙ"}
      onClose={onClose}
      footer={
        <button className="button primary" disabled={!!reason} onClick={fight}>
          {reason ?? "В бой за " + CONTEST_INFLUENCE + " влияния"}
        </button>
      }
    >
      <div className="banner-brief">
        <label>
          Арена
          <select
            value={district}
            onChange={(event) => select(event.target.value)}
          >
            {ARENAS.slice(0, hero.highestArena + 1).map((arena) => (
              <option key={arena.id} value={arena.id}>
                {arena.name}
              </option>
            ))}
          </select>
        </label>
        <div role="group" aria-label="За какую фракцию сражаться">
          {FACTIONS.map((f) => (
            <button
              type="button"
              key={f.id}
              onClick={() => pick(f.id)}
              aria-pressed={side === f.id}
            >
              <Standard id={f.id} />
              <strong>{f.name}</strong>
              <small>
                {points[f.id] ?? 0} влияния
                {f.id === owner?.id ? " · Владелец" : ""}
              </small>
            </button>
          ))}
        </div>
        {contest && (
          <div className="standard-field">
            <Courtyard place={arenaSetting(contest.arena.id)} />
            {[hero, contest.opponent].map((fighter, i) => (
              <div className="standard-fighter" key={fighter.id}>
                <Standard id={i === 0 ? side : contest.defender.id} />
                <FighterArt fighter={fighter} view="visitor" />
                <span>
                  {fighter.name} · {CLASS_DEFINITIONS[fighter.classId].name} ·
                  ур. {Math.min(fighter.level, contest.cap)}
                </span>
              </div>
            ))}
          </div>
        )}
        {contest && (
          <p>
            <b>{contest.side.name}</b> против фракции «{contest.defender.name}».
            <strong>
              {" "}
              {contest.size} на {contest.size} · арена до {contest.cap} ур.
            </strong>
            <br />В строю {contest.homeCount} против {contest.awayCount},
            включая вас.
            {contest.homeCount !== contest.awayCount &&
              " Состав большей стороны определяет жребий."}{" "}
            Победители сохраняют здоровье и сражаются до последнего отряда. Если
            вы выбыли, бой продолжают союзники. Гибели нет.
          </p>
        )}
        {!contest && (
          <p>
            На арене нет свободных бойцов других фракций. Выберите другую
            сторону или арену.
          </p>
        )}
        <p>
          Проверка контроля — день {shift}. Для захвата нужно лидировать и
          опередить владельца минимум на 4 очка. Учитываются арены, где за этот
          срок проходил турнир.
        </p>
      </div>
    </Modal>
  );
}
