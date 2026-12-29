import { storyBag } from "../../../../../../gameplay/progression/StoryItems";
import { StoryPocket } from "./StoryPocket";
import "./pack.css";
import { useMemo, useState } from "react";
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

function SatchelFlap() {
  return (
    <div className="satchel-flap" aria-hidden="true">
      <svg
        viewBox="0 0 180 43"
        shapeRendering="crispEdges"
        preserveAspectRatio="none"
      >
        <path
          fill="#281923"
          d="M66 18V7h4V3h5V1h30v2h5v4h4v11h-7V9h-5V7H78v2h-5v9Z"
        />
        <path
          fill="#a56439"
          d="M68 16V8h4V4h4V3h28v1h4v4h4v8h-3V8h-5V5H76v3h-5v8Z"
        />
        <path fill="#2c1923" d="M0 39V20h4v-5h7v-4h158v4h7v5h4v19z" />
        <path fill="#734132" d="M2 42V21h4v-4h6v-4h156v4h6v4h4v21z" />
        <path
          fill="#40242a"
          d="M4 23h172v6h-6v5h-22v3h-32v3H64v-3H32v-3H10v-5H4z"
        />
        <path
          fill="#9d5632"
          d="M5 22h3v-4h5v-4h154v4h5v4h3v5h-7v4h-22v3h-31v3H65v-3H34v-3H12v-4H5z"
        />
        <path fill="#d58c49" d="M8 21h5v-4h154v4H13v3H8z" />
        <path
          stroke="#f2bc6c"
          strokeDasharray="2 2"
          fill="none"
          d="M9 25h6v4h22v3h30v3h46v-3h30v-3h22v-4h6"
        />
        {[28, 140].map((x) => (
          <g key={x} transform={"translate(" + x + " 11)"}>
            <path fill="#301b21" d="M0 0h12v28H9v3H3v-3H0z" />
            <path fill="#673225" d="M2 1h8v26H8v2H4v-2H2z" />
            <path
              fill="#eab451"
              fillRule="evenodd"
              d="M-1 9h14v11H-1zM1 11v7h10v-7zM5 14h2v4H5zM5 23h2v2H5z"
            />
            <path fill="#ffdc8a" d="M-1 9h14v2H-1z" />
          </g>
        ))}
        <path
          fill="#4a2824"
          d="M80 24h6v-3h8v3h6v7h-4v3h-3v2h-6v-2h-3v-3h-4z"
        />
        <path
          fill="#f3bd61"
          d="M82 25h4v2h2v-4h4v4h2v-2h4v4h-2v2H84v-2h-2zm5 7h6v2h-6z"
        />
      </svg>
    </div>
  );
}
export function InventoryPage() {
  const { game, revision, act, openDialog, navigate } = useGame();
  const { hero, byId, equipped } = useEquipment();
  const [story, setStory] = useState(false);
  const collection = useMemo(() => storyBag(game.save), [game, revision]);
  const [filters, setFilters] = useEquipmentSessionState<InventoryFilters>(
    game,
    "inventory.filters",
    initialFilters,
  );
  const [page, setPage] = useEquipmentSessionState(game, "inventory.page", 0);
  const activeFilters = [
    filters.slot !== "all",
    filters.set !== "all",
    filters.rarity !== "all",
    filters.order !== "newest",
  ].filter(Boolean).length;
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
      <PageHeading eyebrow="СНАРЯЖЕНИЕ ГЕРОЯ" title="Инвентарь" />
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
        <section className="inventory-panel satchel" id="inventory-items">
          <SatchelFlap />
          <div
            className="pocket-tabs"
            role="group"
            aria-label="Отделения рюкзака"
          >
            <button
              type="button"
              aria-pressed={!story}
              onClick={() => setStory(false)}
            >
              Снаряжение
            </button>
            <button
              type="button"
              aria-pressed={story}
              onClick={() => setStory(true)}
            >
              Сюжетные предметы <span>{collection.length}</span>
            </button>
          </div>
          {story ? (
            <StoryPocket items={collection} />
          ) : (
            <>
              <header className="inventory-heading">
                <div className="inventory-title">
                  <p className="eyebrow">ПОХОДНЫЙ РЮКЗАК</p>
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
                <details className="pack-filters">
                  <summary>
                    Фильтры и сортировка
                    {activeFilters ? " · " + activeFilters : ""}
                  </summary>
                  <div className="pack-filter-options">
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
                        onChange={(event) =>
                          filter({ set: event.target.value })
                        }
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
                          filter({
                            rarity: event.target.value as Rarity | "all",
                          })
                        }
                      >
                        <option value="all">Все редкости</option>
                        {Object.entries(RARITY_LABELS).map(
                          ([rarity, label]) => (
                            <option key={rarity} value={rarity}>
                              {label}
                            </option>
                          ),
                        )}
                      </select>
                    </label>
                    <label>
                      Новизна
                      <select
                        id="inventory-sort"
                        value={filters.order}
                        onChange={(event) =>
                          filter({
                            order: event.target
                              .value as InventoryFilters["order"],
                          })
                        }
                      >
                        <option value="newest">Сначала новые</option>
                        <option value="oldest">Сначала старые</option>
                      </select>
                    </label>
                  </div>
                </details>
              </div>
              <Pagination {...shown} onChange={setPage} />
              <div className="item-grid" id="inventory-grid">
                {shown.items.map((item) => (
                  <ItemCard key={item.id} item={item} pocket />
                ))}
                {!items.length && (
                  <p className="empty-copy">
                    По выбранным фильтрам предметов нет.
                  </p>
                )}
              </div>
              <Pagination {...shown} onChange={setPage} />
            </>
          )}
        </section>
        <HeroStats />
      </div>
    </section>
  );
}
