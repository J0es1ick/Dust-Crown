import {
  chapterOf,
  crownAt,
} from "../../../../../../gameplay/progression/EternalCrown";
import { Frontier } from "../../../banners/Frontier";
import "./clues.css";
import { traceAt } from "../../../../../../gameplay/progression/Traces";
import "./realm.css";
import { CharacterArt } from "../../../equipment/components/Artwork/Artwork";
import { equipmentIndex } from "../../../equipment/utils/model";
import { css, Modal } from "../../../../shared/ui/common";
import { useState } from "react";
import { places, lockedReason, isLocal, type PlaceId } from "./places";
import { landmarks } from "./landscape";
import {
  Standard,
  factionById,
  localBanner,
} from "../../../../shared/ui/Standards";
import { campaignMapSectionAvailable } from "../../../../../../gameplay/progression/CampaignProgression";

import {
  ARENAS,
  DUEL_BOSSES,
  DUEL_TIERS,
  DUNGEONS,
} from "../../../../../../catalogs/WorldCatalog";
import type { WorldGame } from "../../../../../../gameplay/core/WorldGame";
import { useGame } from "../../../../app/state/GameContext";

export const MAP_SECTION_IDS = [
  "duels-section",
  "bosses-section",
  "tournaments-section",
  "dungeons-section",
  "endgame-section",
] as const;

export type MapSectionId = (typeof MAP_SECTION_IDS)[number];

export const mapIcons = {
  "duels-section": "duel",
  "bosses-section": "boss",
  "tournaments-section": "leaders",
  "dungeons-section": "cave",
  "endgame-section": "crown",
} as const;
interface MapShortcut {
  id: MapSectionId;
  name: string;
  status: string;
}

function endgameStatus(game: WorldGame): string {
  if (game.registeredCrownLeagueDay() === game.save.worldDay)
    return "Лига сегодня";
  if (game.pendingLegendChallenge()) return "Защитите титул";
  if (game.newGamePlusStatus().unlocked)
    return `Эпоха ${game.save.legacy.cycle + 1} готова`;
  if (game.legendHuntAvailability().unlocked) return "Легенда найдена";
  const registeredDay = game.registeredCrownLeagueDay();
  if (registeredDay) return `Лига: день ${registeredDay}`;
  if (game.crownLeagueRegistrationAvailability().unlocked)
    return `Открыта запись на день ${game.nextCrownLeagueDay()}`;
  return "Для записи выиграйте Королевский турнир";
}

export function mapShortcuts(game: WorldGame): MapShortcut[] {
  const today = game.save.worldDay;
  const tournamentsToday = ARENAS.filter(
    (arena) => game.registeredTournamentDay(arena.id) === today,
  ).length;
  const bosses = DUEL_BOSSES.filter(
    (boss) =>
      !game.save.defeatedBosses.includes(boss.id) &&
      game.availability(boss).unlocked,
  ).length;

  const shortcuts: MapShortcut[] = [
    {
      id: "duels-section",
      name: "Дуэли",
      status: `${DUEL_TIERS.filter((duel) => game.availability(duel).unlocked).length} доступно`,
    },
    {
      id: "bosses-section",
      name: "Боссы",
      status:
        bosses > 0
          ? `${bosses} готовы к бою`
          : DUEL_BOSSES.every((boss) =>
                game.save.defeatedBosses.includes(boss.id),
              )
            ? "Все побеждены"
            : "Нет доступных",
    },
    {
      id: "tournaments-section",
      name: "Турниры",
      status:
        tournamentsToday > 0
          ? `${tournamentsToday} сегодня`
          : `${ARENAS.filter((arena) => game.availability(arena).unlocked).length} открыто`,
    },
    {
      id: "dungeons-section",
      name: "Данжи",
      status: game.save.activeExpedition
        ? "Поход продолжается"
        : `${DUNGEONS.filter((dungeon) => game.availability(dungeon).unlocked).length} доступно`,
    },
    ...(game.isFeatureUnlocked("crown-league")
      ? [
          {
            id: "endgame-section" as const,
            name: "Лига короны",
            status: endgameStatus(game),
          },
        ]
      : []),
  ];
  return shortcuts.filter((shortcut) =>
    campaignMapSectionAvailable(shortcut.id, game.save),
  );
}

export function MapShortcuts({ destination }: { destination?: PlaceId }) {
  const { game, navigate, openDialog } = useGame();

  const [locked, setLocked] = useState<PlaceId>();
  const info = locked && lockedReason(game, locked);
  const labels = mapShortcuts(game);
  const chapter = chapterOf(game.save);
  const hero = game.save.hero;

  return (
    <nav className="realm-map" aria-label="Быстрый доступ к активностям">
      {(Object.keys(places) as PlaceId[]).map((id) => {
        const [x, y, mx, my] = landmarks[id];
        const reason = lockedReason(game, id);
        const status = labels.find((s) => s.id === id)?.status;
        const title = places[id];
        const banner = !reason ? localBanner(game.save, id) : undefined;
        const owner = factionById(banner)?.name;
        const trace = !reason && traceAt(game.save, id);
        const eternal = !reason && crownAt(chapter, id);
        return (
          <button
            type="button"
            className={"realm-pin" + (reason ? " sealed" : "")}
            key={id}
            data-destination={(!reason && id === destination) || undefined}
            data-place={id}
            style={css({
              "--land-x": x + "%",
              "--land-y": y + "%",
              "--tall-x": mx + "%",
              "--tall-y": my + "%",
            })}
            aria-description={[
              owner,
              eternal && "Вечная корона",
              trace &&
                (trace === "archive" ? "Королевский архив" : "Следы прошлого"),
            ]
              .filter(Boolean)
              .join(" · ")}
            aria-label={[
              id === "contracts" ? "Таверна · Контракты" : title,
              reason ? "Закрыто" : status,
            ]
              .filter(Boolean)
              .join(" ")}
            title={
              reason ??
              (id === destination
                ? ["Ближайшая цель", title, status].filter(Boolean).join(" · ")
                : [status ?? title, owner].filter(Boolean).join(" · "))
            }
            onClick={() =>
              reason
                ? setLocked(id)
                : isLocal(id)
                  ? navigate("map", id, true)
                  : navigate(id, undefined, true)
            }
          >
            {(trace || eternal) && (
              <i aria-hidden="true" className="trace-sigil" />
            )}
            {banner && <Standard id={banner} className="map-standard" />}
            {!reason && id === destination && (
              <div className="map-guide" aria-hidden="true">
                <CharacterArt
                  className="map-traveller"
                  view="map"
                  classId={hero.classId}
                  appearance={hero.appearance}
                  marks={hero.scarIds}
                  items={equipmentIndex(hero).equipped}
                />
              </div>
            )}
            <span aria-hidden="true">
              {reason && (
                <svg
                  viewBox="0 0 12 14"
                  width="11"
                  height="13"
                  fill="currentColor"
                >
                  <path
                    d="M2 6V2h2V0h4v2h2v4h2v8H0V6zm2 0h4V2H4zm1 3v3h2V9z"
                    fillRule="evenodd"
                  />
                </svg>
              )}
              {title}
            </span>
          </button>
        );
      })}
      <button
        className="old-ferry"
        title="Старая переправа"
        aria-label="Старая переправа"
        onClick={() => openDialog({ kind: "crossing" })}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
          <path
            fill="#392135"
            d="M6 0h4v2h2v2h2v5h2v4h-5v2H5v-2H0V9h2V4h2V2h2z"
          />
          <path
            fill="#eba447"
            d="M7 1h2v2h2v2h1v5h2v2H2v-2h2V5h1V3h2zM6 13h4v1H6z"
          />
          <path fill="#fff3a7" d="M6 4h3v2H7v3H5V6h1zM2 10h11v1H2z" />
        </svg>
      </button>
      <Frontier />
      {locked && info && (
        <Modal
          id="place-locked"
          title={places[locked]}
          eyebrow="МЕСТО ЗАКРЫТО"
          onClose={() => setLocked(undefined)}
          footer={
            <button
              className="button primary"
              onClick={() => setLocked(undefined)}
            >
              Понятно
            </button>
          }
        >
          <p>{info}</p>
        </Modal>
      )}
    </nav>
  );
}
