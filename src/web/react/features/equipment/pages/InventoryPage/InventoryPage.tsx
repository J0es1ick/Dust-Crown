import { useMemo } from "react";
import { describeSetProgress } from "../../../../../../gameplay/combat/AdvancedBattle";
import {
  EQUIPMENT_SETS,
  RARITY_LABELS,
  SLOT_LABELS,
} from "../../../../../../catalogs/WorldCatalog";
import type { Rarity } from "../../../../../../gameplay/core/WorldTypes";
import { useGame } from "../../../../app/state/GameContext";
import { PageHeading } from "../../../../shared/ui/common";
import { EquipmentArt } from "../../components/Artwork/Artwork";
import { ItemCard } from "../../components/ItemCard/ItemCard";
import {
  equipmentSlots,
  filteredInventory,
  itemName,
  pageSlice,
  statsText,
  type InventoryFilters,
} from "../../utils/model";
import {
  GearActions,
  HeroStats,
  Pagination,
  useEquipment,
} from "../../components/EquipmentShared/EquipmentShared";
import { useEquipmentSessionState } from "../../utils/sessionState";

const initialFilters: InventoryFilters = {
  slot: "all",
  set: "all",
  rarity: "all",
  order: "newest",
};

export function InventoryPage() {
  const { game, revision, act, openDialog, navigate } = useGame();
  const { hero, byId, equipped } = useEquipment();
  const [filters, setFilters] = useEquipmentSessionState<InventoryFilters>(
    game,
    "inventory.filters",
    initialFilters,
  );
  const [page, setPage] = useEquipmentSessionState(game, "inventory.page", 0);
  const items = useMemo(
    () => filteredInventory(hero.inventory, filters),
    [game, revision, filters],
  );
  const shown = pageSlice(items, page, 24);
  const bonuses = useMemo(() => describeSetProgress(equipped), [equipped]);
  const sellQuote = useMemo(() => game.sellUnequippedQuote(), [game, revision]);
  const filter = (next: Partial<InventoryFilters>) => {
    setFilters((current) => ({ ...current, ...next }));
    setPage(0);
  };
  const sellUnused = () => {
    if (
      !window.confirm(
        `Продать ${sellQuote.count} неиспользуемых предметов за ${sellQuote.value.toLocaleString("ru-RU")} ¤? Надетые и защищённые вещи останутся у героя.`,
      )
    )
      return;
    act((world) => world.sellUnequipped());
  };
  return (
    <section className="page active equipment-page" id="page-arsenal">
      <PageHeading eyebrow="СНАРЯЖЕНИЕ ГЕРОЯ" title="Инвентарь">
        <p>
          Сравнивайте характеристики и выбирайте вещи перед следующей
          активностью.
        </p>
      </PageHeading>
      <button
        className="plain-button inventory-jump"
        type="button"
        onClick={() => navigate("arsenal", "inventory-equipped")}
      >
        Надетое снаряжение и автоподбор ↓
      </button>
      <div className="arsenal-layout">
        <section
          className="paper-panel equipment-panel"
          id="inventory-equipped"
        >
          <h2>Надето</h2>
          <button
            className="plain-button inventory-jump"
            type="button"
            onClick={() => navigate("arsenal", "inventory-items")}
          >
            ↑ Вернуться к предметам
          </button>
          <GearActions compact id="inventory-gear-actions" />
          <div className="equipment-grid" id="equipment-grid">
            {equipmentSlots.map((slot) => {
              const item = byId.get(hero.equipped[slot] ?? "");
              return (
                <button
                  type="button"
                  key={slot}
                  className={`equipment-slot ${item?.rarity ?? "empty"}`}
                  aria-label={`Выбрать предмет: ${SLOT_LABELS[slot]}`}
                  onClick={() => openDialog({ kind: "equipment", slot })}
                >
                  {item && (
                    <EquipmentArt
                      slot={slot}
                      item={item}
                      classId={hero.classId}
                    />
                  )}
                  <small>{SLOT_LABELS[slot]}</small>
                  <strong>{item ? itemName(item) : "Пусто"}</strong>
                  {item && <span>{statsText(item.stats)}</span>}
                </button>
              );
            })}
          </div>
          <div id="set-bonuses">
            <h3>Активные комплекты</h3>
            {bonuses.length ? (
              bonuses.map((set) => (
                <p className="set-progress" key={set.name}>
                  {set.name}: {set.count} ч. {set.active.join(" · ")}
                </p>
              ))
            ) : (
              <p className="empty-copy">
                Две части одного комплекта открывают первый бонус.
              </p>
            )}
          </div>
        </section>
        <section className="paper-panel inventory-panel" id="inventory-items">
          <header className="inventory-heading">
            <div className="inventory-title">
              <p className="eyebrow">СОДЕРЖИМОЕ РЮКЗАКА</p>
              <h2>Предметы</h2>
              <small id="inventory-result-count" aria-live="polite">
                {shown.total
                  ? `${shown.current * 24 + 1}–${shown.current * 24 + shown.items.length}`
                  : "0"}{" "}
                из {shown.total}
              </small>
            </div>
            <button
              className="plain-button inventory-sell-all"
              id="inventory-sell-unequipped"
              type="button"
              disabled={!sellQuote.count}
              onClick={sellUnused}
            >
              <span>
                {sellQuote.count
                  ? `Продать неиспользуемое · ${sellQuote.count}`
                  : "Нет неиспользуемых вещей"}
              </span>
              <small>
                {sellQuote.count
                  ? `${sellQuote.value.toLocaleString("ru-RU")} ¤ · реликвии останутся`
                  : "Надетое, регалии и реликвии защищены"}
              </small>
            </button>
          </header>
          <div className="inventory-filter-stack">
            <div className="quick-search">
              <input
                aria-label="Поиск по названию предмета"
                placeholder="Найти предмет"
                type="search"
                value={filters.query ?? ""}
                onChange={(event) => filter({ query: event.target.value })}
              />
              <button
                type="button"
                className="plain-button"
                onClick={() => {
                  setFilters(initialFilters);
                  setPage(0);
                }}
                disabled={
                  !filters.query &&
                  filters.slot === "all" &&
                  filters.set === "all" &&
                  filters.rarity === "all" &&
                  filters.order === "newest"
                }
              >
                Сбросить
              </button>
            </div>
            <div className="filter-row" id="inventory-filters">
              {(["all", ...equipmentSlots] as const).map((slot) => (
                <button
                  type="button"
                  key={slot}
                  className={filters.slot === slot ? "active" : ""}
                  aria-pressed={filters.slot === slot}
                  onClick={() => filter({ slot })}
                >
                  {slot === "all" ? "Все" : SLOT_LABELS[slot]}
                </button>
              ))}
            </div>
            <label>
              <span data-term="set">Комплект</span>
              <select
                id="inventory-set-filter"
                value={filters.set}
                onChange={(event) => filter({ set: event.target.value })}
              >
                <option value="all">Все комплекты</option>
                <option value="none">Без комплекта</option>
                {EQUIPMENT_SETS.map((set) => (
                  <option key={set.id} value={set.id}>
                    {set.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span data-term="rarity">Редкость</span>
              <select
                id="inventory-rarity-filter"
                value={filters.rarity}
                onChange={(event) =>
                  filter({ rarity: event.target.value as Rarity | "all" })
                }
              >
                <option value="all">Все редкости</option>
                {Object.entries(RARITY_LABELS).map(([rarity, label]) => (
                  <option key={rarity} value={rarity}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Новизна
              <select
                id="inventory-sort"
                value={filters.order}
                onChange={(event) =>
                  filter({
                    order: event.target.value as InventoryFilters["order"],
                  })
                }
              >
                <option value="newest">Сначала новые</option>
                <option value="oldest">Сначала старые</option>
              </select>
            </label>
          </div>
          <Pagination {...shown} onChange={setPage} />
          <div className="item-grid" id="inventory-grid">
            {shown.items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
            {!items.length && (
              <p className="empty-copy">По выбранным фильтрам предметов нет.</p>
            )}
          </div>
          <Pagination {...shown} onChange={setPage} />
        </section>
        <HeroStats />
      </div>
    </section>
  );
}
