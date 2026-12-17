import { useMemo } from "react";
import { buildLegacySalvageEntries } from "../../../../../../gameplay/equipment/EquipmentLegacy";
import {
  RARITY_LABELS,
  SLOT_LABELS,
} from "../../../../../../catalogs/WorldCatalog";
import { useGame } from "../../../../app/state/GameContext";
import { EquipmentArt } from "../Artwork/Artwork";
import { itemName, statsText } from "../../utils/model";
import { WorkshopShelf } from "../Interior/Workshop";
import { useEquipment } from "../EquipmentShared/EquipmentShared";
import { useEquipmentSessionState } from "../../utils/sessionState";

export function LegacySalvage() {
  const { game, revision, act, notify } = useGame();
  const { hero, equippedIds, byId } = useEquipment();
  const [selected, setSelected] = useEquipmentSessionState<ReadonlySet<string>>(
    game,
    "legacy.salvageSelection",
    () => new Set(),
  );

  const entries = useMemo(
    () =>
      buildLegacySalvageEntries(hero.inventory, equippedIds, (id) => {
        const item = byId.get(id);
        return Boolean(item && game.canSellItem(item));
      }),
    [game, revision, equippedIds, byId],
  );
  const available = entries.filter((entry) => entry.status === "available");
  const selectedEntries = available.filter((entry) =>
    selected.has(entry.item.id),
  );
  const totalDust = selectedEntries.reduce(
    (total, entry) => total + entry.dust,
    0,
  );
  const indexed = new Map(entries.map((entry) => [entry.item.id, entry]));
  const select = (id: string, checked: boolean) =>
    setSelected((previous) => {
      const next = new Set(previous);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  const salvage = (ids: string[], dust: number) => {
    const names =
      ids.length === 1
        ? `«${itemName(byId.get(ids[0])!)}»`
        : `выбранные предметы (${ids.length})`;
    if (
      !window.confirm(
        `Разобрать ${names} без возможности восстановления?\nБудет получено: ${dust} пыли.`,
      )
    )
      return;
    const result = act((world) => world.salvageItems(ids));
    if (result === undefined) return;
    setSelected((previous) => {
      const next = new Set(previous);
      ids.forEach((id) => next.delete(id));
      return next;
    });
    notify({
      eyebrow: "НАСЛЕДИЕ СНАРЯЖЕНИЯ",
      title:
        ids.length === 1 ? "Предмет разобран" : "Выбранные предметы разобраны",
      description: `Разобрано предметов: ${ids.length}.`,
      stats: [`+${result} пыли`],
      symbol: "✦",
      tone: "neutral",
      sound: "forge",
    });
  };
  return (
    <section className="relic-salvage" id="legacy-salvage">
      <div className="altar-heading">
        <h2>Разобрать предметы в пыль</h2>
        <strong>Реликтовая пыль · {hero.relicDust}</strong>
        <span>
          Доступно {available.length} из {entries.length}. Нажмите на вещь для
          осмотра или отметьте несколько для разбора.
        </span>
      </div>
      {entries.length ? (
        <WorkshopShelf
          station="salvage"
          items={entries.map((entry) => entry.item)}
          mark={(item, choice) => {
            const { status } = indexed.get(item.id)!;
            const checked = status === "available" && selected.has(item.id);
            return (
              <div
                key={item.id}
                className={
                  "relic-salvage-card status-" +
                  status +
                  (checked ? " selected" : "")
                }
              >
                {choice}
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={status !== "available"}
                  aria-label={"Выбрать для разбора: " + itemName(item)}
                  onChange={(event) => select(item.id, event.target.checked)}
                />
              </div>
            );
          }}
        >
          {(item) => {
            const { dust, status } = indexed.get(item.id)!;
            return (
              <article className="relic-ready-card">
                <header>
                  <EquipmentArt
                    item={item}
                    slot={item.slot}
                    classId={hero.classId}
                    className="shrine-icon"
                  />
                  <div>
                    <small>
                      {SLOT_LABELS[item.slot]} · {RARITY_LABELS[item.rarity]} ·{" "}
                      {item.level} ур.
                    </small>
                    <h2>{itemName(item)}</h2>
                  </div>
                </header>
                <p>{statsText(item.stats) || "Без базовых характеристик"}</p>
                {status === "available" ? (
                  <button
                    className="ritual-action"
                    type="button"
                    onClick={() => salvage([item.id], dust)}
                  >
                    Разобрать · +{dust} пыли
                  </button>
                ) : (
                  <p>
                    {status === "equipped"
                      ? "Надето. Снимите для разбора · " + dust + " пыли"
                      : "Регалия элиты защищена"}
                  </p>
                )}
                <div className="dust-basin">
                  <svg
                    viewBox="0 0 42 32"
                    shapeRendering="crispEdges"
                    aria-hidden="true"
                  >
                    <path
                      fill="#181530"
                      d="M1 14h40v6h-4v4h-5v3h-7v2h7v3H10v-3h7v-2h-7v-3H5v-4H1z"
                    />
                    <path
                      fill="#a089bb"
                      d="M3 16h36v2H3zm4 4h28v2H7zm5 3h18v2H12zm7 2h4v5h-4z"
                    />
                    <path
                      fill="#3ba89b"
                      d="M6 16v-2h5v-2h6v-2h9v3h6v1h4v2zM18 5l4-5 4 5-4 4z"
                    />
                    <path
                      fill="#a0ffe0"
                      d="M12 14h12v2H12zm0-8h2v3h-2zm9-4v5l-2-2zm8 7h3v2h-3z"
                    />
                  </svg>
                  <span role="status">
                    {selectedEntries.length
                      ? "Выбрано: " +
                        selectedEntries.length +
                        " · +" +
                        totalDust +
                        " пыли"
                      : "Ничего не выбрано"}
                  </span>
                  <button
                    type="button"
                    disabled={!selectedEntries.length}
                    onClick={() => setSelected(new Set())}
                  >
                    Сбросить
                  </button>
                </div>
                <button
                  type="button"
                  className="ritual-action"
                  disabled={!selectedEntries.length}
                  onClick={() =>
                    salvage(
                      selectedEntries.map((entry) => entry.item.id),
                      totalDust,
                    )
                  }
                >
                  Разобрать выбранное
                </button>
              </article>
            );
          }}
        </WorkshopShelf>
      ) : (
        <p>В инвентаре пока нет предметов.</p>
      )}
    </section>
  );
}
