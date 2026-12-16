import { Workshop, WorkshopShelf } from "../../components/Interior/Workshop";
import type { EquipmentItem } from "../../../../../../gameplay/core/WorldTypes";
import {
  RELIC_PATHS,
  RELIC_TIER_THRESHOLDS,
} from "../../../../../../catalogs/WorldExpansionCatalog";
import {
  RARITY_LABELS,
  SLOT_LABELS,
} from "../../../../../../catalogs/WorldCatalog";
import { sortLegacyPathCandidates } from "../../../../../../gameplay/equipment/EquipmentLegacy";
import { PageHeading, LazyDetails } from "../../../../shared/ui/common";
import { useGame } from "../../../../app/state/GameContext";
import { EquipmentArt } from "../../components/Artwork/Artwork";
import { LegacySalvage } from "../../components/LegacySalvage/LegacySalvage";
import { LootTarget } from "../../components/LootTarget/LootTarget";
import { RelicGifts } from "../../components/RelicGifts/RelicGifts";
import { itemName, statsText } from "../../utils/model";
import {
  EquipmentSectionTabs,
  useEquipment,
} from "../../components/EquipmentShared/EquipmentShared";
import { useEquipmentSessionState } from "../../utils/sessionState";

type LegacySection = "paths" | "salvage" | "gifts";

function RelicPanel({ item }: { item: EquipmentItem }) {
  const { act, notify } = useGame();
  const { hero, equippedIds } = useEquipment();
  const tier = item.relicTier ?? 0;
  const renown = item.relicRenown ?? 0;
  const next = RELIC_TIER_THRESHOLDS[tier + 1];
  const chosen = RELIC_PATHS.find((p) => p.id === item.relicPath);
  return (
    <article className="relic-ready-card" data-relic-ready-item-id={item.id}>
      <header>
        <EquipmentArt
          item={item}
          slot={item.slot}
          classId={hero.classId}
          className="shrine-icon"
        />
        <div>
          <small>
            {equippedIds.has(item.id) && "Надето · "}
            {SLOT_LABELS[item.slot]} · {RARITY_LABELS[item.rarity]} ·{" "}
            {item.level} ур.
          </small>
          <h2>{itemName(item)}</h2>
        </div>
      </header>
      <div className="shrine-level">
        <span>Ступень {tier}/3</span>
        <span>
          Известность {renown}
          {next ? " / " + next : " · максимум"}
        </span>
        <progress
          aria-label="Известность"
          max={next ?? 1}
          value={next ? renown : 1}
        />
      </div>
      {chosen ? (
        <div className="resonance">
          {chosen.name} · {statsText(chosen.stats)}
        </div>
      ) : (
        <>
          <p>
            {tier < 1
              ? "Откройте первую ступень, сражаясь в этой вещи."
              : hero.relicDust < 8
                ? "Для выбора пути не хватает пыли · " + (8 - hero.relicDust)
                : "Выберите постоянный путь за 8 ед. пыли."}
          </p>
          <div className="shrine-paths">
            {RELIC_PATHS.map((path) => (
              <button
                type="button"
                key={path.id}
                disabled={tier < 1 || hero.relicDust < 8}
                onClick={() => {
                  const result = act((world) =>
                    world.awakenRelic(item.id, path.id),
                  );
                  if (result)
                    notify({
                      eyebrow: "ПРОБУЖДЕНИЕ РЕЛИКВИИ",
                      title: path.name,
                      description: path.description,
                      stats: statsText(path.stats).split(" · ").filter(Boolean),
                      symbol: "✦",
                      tone: "legendary",
                      sound: "loot",
                      duration: 2800,
                    });
                }}
              >
                <span>{path.name}</span>
                <small>{statsText(path.stats)}</small>
              </button>
            ))}
          </div>
        </>
      )}
      {item.relicProperties?.map((property, index) => (
        <p key={index}>
          {property.name} +{property.value} · {property.description}
        </p>
      ))}
      {!!item.relicHistory?.length && (
        <LazyDetails summary="История предмета" className="relic-history">
          {() => (
            <ul>
              {item.relicHistory!.map((event, index) => (
                <li key={index}>{event}</li>
              ))}
            </ul>
          )}
        </LazyDetails>
      )}
    </article>
  );
}

export function LegacyPage() {
  const { game } = useGame();
  const { hero, equippedIds } = useEquipment();
  const [section, setSection] = useEquipmentSessionState<LegacySection>(
    game,
    "legacy.section",
    "paths",
  );
  const relics = sortLegacyPathCandidates(
    hero.inventory.filter(
      (item) =>
        item.rarity === "legendary" ||
        item.rarity === "mythic" ||
        item.rarity === "relic",
    ),
    equippedIds,
  );
  if (!game.isFeatureUnlocked("equipment-legacy"))
    return (
      <section className="page active equipment-page" id="page-legacy">
        <PageHeading eyebrow="ПОЗДНЕЕ РАЗВИТИЕ" title="Наследие" />
        <p className="empty-copy">
          Наследие снаряжения откроется по мере прохождения арен.
        </p>
      </section>
    );
  return (
    <section className="page active equipment-page" id="page-legacy">
      <Workshop place="legacy">
        <section className="legacy-workspace" id="relic-workshop">
          <EquipmentSectionTabs
            label="Инструменты наследия"
            value={section}
            onChange={setSection}
            items={[
              {
                id: "paths",
                label: "Развивать",
                description: "Известность, пути и история предметов",
              },
              {
                id: "salvage",
                label: "Разобрать",
                description: "Получить пыль из ненужных вещей",
              },
              {
                id: "gifts",
                label: "Передать",
                description: "Отдать мировую реликвию бойцу",
              },
            ]}
          />
          {section === "paths" && (
            <>
              <div className="altar-heading">
                <h2>Предметы помнят победы</h2>
                <strong id="legacy-relic-dust">
                  <svg
                    viewBox="0 0 16 20"
                    aria-hidden="true"
                    shapeRendering="crispEdges"
                  >
                    <path fill="#40ccac" d="M8 0l8 10-8 10L0 10Z" />
                    <path fill="#adffe2" d="M8 2v14l-6-6Z" />
                  </svg>
                  Реликтовая пыль · {hero.relicDust}
                </strong>
                <span>
                  Легендарные, мифические и реликтовые вещи копят известность в
                  боях, пока надеты. С первой ступени путь можно выбрать один
                  раз за 8 ед. пыли.
                </span>
              </div>
              {relics.length ? (
                <WorkshopShelf station="legacy" items={relics}>
                  {(item) => <RelicPanel key={item.id} item={item} />}
                </WorkshopShelf>
              ) : (
                <p>Здесь появятся легендарные, мифические и реликтовые вещи.</p>
              )}
            </>
          )}
          {section === "salvage" && (
            <section className="legacy-tool-panel paper-panel">
              <LegacySalvage />
            </section>
          )}
          {section === "gifts" && (
            <section className="legacy-tool-panel paper-panel">
              <RelicGifts />
            </section>
          )}
        </section>
        <LootTarget />
      </Workshop>
    </section>
  );
}
