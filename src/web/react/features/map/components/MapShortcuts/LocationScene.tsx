import { useMemo, useState, type ReactNode } from "react";
import { useGame } from "../../../../app/state/GameContext";
import { Courtyard } from "../../../../shared/ui/Courtyard";
import { Icon } from "../../../../shared/ui/Emblem";
import {
  Standard,
  factionById,
  localBanner,
  localDungeon,
} from "../../../../shared/ui/Standards";
import {
  ARENAS,
  CLASS_DEFINITIONS,
} from "../../../../../../catalogs/WorldCatalog";
import {
  CharacterArt,
  FighterArt,
} from "../../../equipment/components/Artwork/Artwork";
import { equipmentIndex } from "../../../equipment/utils/model";
import {
  contractDestinations,
  presentFighters,
  places,
  type PlaceId,
} from "./places";
import { RoadSigns } from "./RoadSigns";
import "./realm.css";

const backgrounds = {
  "duels-section": "yard",
  "tournaments-section": "arena",
  "daily-actions-section": "training",
  "dungeons-section": "caves",
  "bosses-section": "ruins",
  "endgame-section": "palace",
  chronicle: "hall",
  fighters: "academy",
  forge: "forge",
  shop: "shop",
  contracts: "guild",
  legacy: "shrine",
} as const;

export function LocationScene({
  place,
  title,
  scene,
  children,
}: {
  place: PlaceId;
  title?: string;
  scene?: ReactNode;
  children?: ReactNode;
}) {
  const { game, revision, navigate } = useGame();
  const [start, setStart] = useState(0);
  const [selected, setSelected] = useState<string>();
  const visitors = useMemo(
    () => (place === "shop" ? [] : presentFighters(game.save, place)),
    [game, place, revision],
  );
  const banner = localBanner(game.save, place);
  const faction = factionById(banner);
  const groupSize = place === "forge" || place === "legacy" ? 1 : 3;
  const offset = start >= visitors.length ? 0 : start;
  const visible = visitors.slice(offset, offset + groupSize);
  const focus = visible.find((f) => f.id === selected);
  const { hero, activeContract } = game.save;
  const equipped = focus ? equipmentIndex(focus).equipped : [];
  return (
    <>
      <RoadSigns place={place} />
      <section
        className={"location-scene" + (children ? " played-scene" : "")}
        data-room={place}
        aria-label={"Локация · " + places[place]}
      >
        <div className="location-bar">
          <button
            className="plain-button"
            type="button"
            onClick={() => navigate("map")}
          >
            <Icon name="back" size={16} /> На карту
          </button>
          {title ? (
            <h1 className="location-sign">{title}</h1>
          ) : (
            <strong className="location-sign">{places[place]}</strong>
          )}
          {place !== "shop" && (
            <span>
              {visitors.length
                ? "Бойцы рядом · " + visitors.length
                : "Пока здесь только вы"}
            </span>
          )}
          {visitors.length > groupSize && (
            <div className="location-pages">
              <button
                type="button"
                aria-label="Предыдущие бойцы"
                disabled={!offset}
                onClick={() => setStart(offset - groupSize)}
              >
                ‹
              </button>
              <small>
                {groupSize === 1
                  ? `${offset + 1}/${visitors.length}`
                  : `${offset + 1}–${offset + visible.length}`}
              </small>
              <button
                type="button"
                aria-label="Следующие бойцы"
                disabled={offset + groupSize >= visitors.length}
                onClick={() => setStart(offset + groupSize)}
              >
                ›
              </button>
            </div>
          )}
        </div>
        <div className="place-stage">
          {scene ?? <Courtyard place={backgrounds[place]} />}
          {banner && !scene && (
            <div className="place-standards" data-owner={banner}>
              <Standard id={banner} />
              <Standard id={banner} />
            </div>
          )}
          {place === "contracts" && !banner && (
            <div className="guild-standards">
              {["wardens", "free-company", "red-ledger"].map((id) => (
                <Standard key={id} id={id} />
              ))}
            </div>
          )}
          <div className="place-company">
            <button
              type="button"
              className="place-visitor place-me"
              aria-label="Ваш герой"
              onClick={() => navigate("hero")}
            >
              <CharacterArt
                key={place}
                className="place-sprite"
                classId={hero.classId}
                marks={hero.scarIds}
                appearance={hero.appearance}
                items={equipmentIndex(hero).equipped}
              />
              <span>
                {game.save.eliteLeagueMemberIds[0] === "hero" && (
                  <Standard id="crown" />
                )}
                Вы
              </span>
            </button>
            {visible.map((f) => (
              <button
                type="button"
                className="place-visitor"
                key={f.id}
                title={f.name}
                aria-pressed={focus === f}
                onClick={() => setSelected(focus === f ? undefined : f.id)}
              >
                <FighterArt view="visitor" fighter={f} />
                <span>
                  {game.save.eliteLeagueMemberIds[0] === f.id ? (
                    <Standard id="crown" />
                  ) : (
                    f.factionId && <Standard id={f.factionId} />
                  )}
                  {f.name}
                </span>
              </button>
            ))}
          </div>
        </div>
        {faction && !scene && (
          <div className="place-owner">
            <Standard id={faction.id} />
            <span>
              {place === "shop"
                ? "Поставки"
                : place === "contracts"
                  ? "Ваш заказчик"
                  : place === "dungeons-section"
                    ? localDungeon(game.save)?.name
                    : ARENAS[hero.highestArena].place}{" "}
              · <strong>{faction.name}</strong>
            </span>
            {place === "shop" && <span>{game.shopController().effect}</span>}
          </div>
        )}
        {activeContract &&
          contractDestinations[activeContract.objective] === place && (
            <button
              type="button"
              className="contract-trail"
              onClick={() => navigate("contracts", "active-contract")}
            >
              <Standard id={activeContract.factionId} />
              <span>
                Контракт «{activeContract.title}» · {activeContract.progress}/
                {activeContract.target}
              </span>
              <small>До дня {activeContract.expiresDay} →</small>
            </button>
          )}
        {focus && (
          <div className="visitor-info" role="status">
            <strong>
              {focus.name} · {CLASS_DEFINITIONS[focus.classId].name}, ур.{" "}
              {focus.level}
            </strong>
            <span>
              {ARENAS[focus.arenaIndex]?.name} · {focus.wins} побед ·{" "}
              {factionById(focus.factionId)?.name ?? "Без фракции"}
            </span>
            <span>
              {equipped.map((item) => item.name).join(" · ") ||
                "Без снаряжения"}
            </span>
            {focus.lastActivity && (
              <span>
                День {focus.lastActivity.day} · {focus.lastActivity.description}
              </span>
            )}
          </div>
        )}
        {children}
      </section>
    </>
  );
}
