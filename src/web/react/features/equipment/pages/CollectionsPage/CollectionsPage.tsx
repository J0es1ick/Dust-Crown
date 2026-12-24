import { useState, useRef, useMemo } from "react";
import type {
  EquipmentSetDefinition,
  HeroClass,
  ItemTemplate,
  Rarity,
} from "../../../../../../gameplay/core/WorldTypes";
import {
  RARITY_ORDER,
  RARITY_LABELS,
  CLASS_DEFINITIONS,
  EQUIPMENT_SETS,
  ITEM_TEMPLATES,
  SLOT_LABELS,
} from "../../../../../../catalogs/WorldCatalog";
import { PageHeading } from "../../../../shared/ui/common";
import { useGame } from "../../../../app/state/GameContext";
import { spriteImage } from "../../artwork/CharacterIllustration";
import { equipmentIconMarkup } from "../../components/Artwork/SmallArt";
import { dollState } from "../../components/Artwork/Artwork";
import { itemTemplates, pageSlice, rarityColors } from "../../utils/model";
import { Pagination } from "../../components/EquipmentShared/EquipmentShared";
import { useEquipmentSessionState } from "../../utils/sessionState";
import "./gallery.css";

export function CollectionsPage() {
  const { game } = useGame();
  const [page, setPage] = useEquipmentSessionState(game, "collections.page", 0);
  const [classOnly, setClassOnly] = useEquipmentSessionState(
    game,
    "collections.classOnly",
    false,
  );
  const [search, setSearch] = useEquipmentSessionState(
    game,
    "collections.search",
    "",
  );
  const [detail, open] = useState<EquipmentSetDefinition>();
  const lastStand = useRef<string>("");
  const focus = (id: string) =>
    window.requestAnimationFrame?.(() => document.getElementById(id)?.focus());
  const found = new Set(game.save.discoveredItems);
  const known = game.save.discoveredRarities ?? {};
  const hero = game.save.hero;
  const percent = Math.round(
    (ITEM_TEMPLATES.filter((t) => found.has(t.id)).length /
      ITEM_TEMPLATES.length) *
      100,
  );
  const query = search.trim().toLocaleLowerCase("ru");
  const sets = EQUIPMENT_SETS.filter(
    (set) =>
      (!classOnly ||
        set.classes === "all" ||
        set.classes.includes(hero.classId)) &&
      (!query ||
        set.name.toLocaleLowerCase("ru").includes(query) ||
        set.pieces.some((id) =>
          itemTemplates.get(id)?.name.toLocaleLowerCase("ru").includes(query),
        )),
  );
  const shown = pageSlice(sets, page, 8);
  const pieces = (set: EquipmentSetDefinition) =>
    set.pieces.flatMap((id) => {
      const template = itemTemplates.get(id);
      return template &&
        (!template.exclusiveToBoss ||
          template.slot !== "weapon" ||
          template.allowedClasses.includes(hero.classId))
        ? [
            {
              template,
              found: found.has(id),
              tiers: RARITY_ORDER.filter((tier) => known[id]?.includes(tier)),
            },
          ]
        : [];
    });
  const close = () => {
    open(undefined);
    focus(lastStand.current);
  };
  return (
    <section className="page active equipment-page" id="page-collections">
      <PageHeading eyebrow="ЗАЛ ДОСПЕХОВ" title="Коллекции и комплекты">
        <div id="collection-overview">
          <strong>
            {ITEM_TEMPLATES.filter((t) => found.has(t.id)).length} /{" "}
            {ITEM_TEMPLATES.length} · {percent}% каталога
          </strong>
          <progress aria-label="Найдено предметов" max={100} value={percent} />
        </div>
      </PageHeading>
      {detail ? (
        <Exhibit
          set={detail}
          pieces={pieces(detail)}
          close={close}
          hero={hero.classId}
        />
      ) : (
        <>
          <div className="collection-filters filter-row">
            <label>
              Найти комплект
              <input
                type="search"
                placeholder="Комплект или предмет"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(0);
                }}
              />
            </label>
            <label className="auto-equip-toggle">
              <input
                type="checkbox"
                checked={classOnly}
                onChange={(event) => {
                  setClassOnly(event.target.checked);
                  setPage(0);
                }}
              />{" "}
              Только для моего класса
            </label>
          </div>
          <Pagination {...shown} onChange={setPage} />
          <div id="sets-list">
            {shown.items.map((set) => {
              const parts = pieces(set);
              const count = parts.filter((p) => p.found).length;
              return (
                <button
                  type="button"
                  className="museum-bay"
                  key={set.id}
                  id={"stand-" + set.id}
                  onClick={(event) => {
                    lastStand.current = event.currentTarget.id;
                    open(set);
                    focus("gallery-return");
                  }}
                >
                  <Stand pieces={parts} hero={hero.classId} />
                  <strong>{set.name}</strong>
                  <span>
                    {count} / {parts.length} ·{" "}
                    {count === parts.length ? "Собрано" : "Осмотреть"}
                  </span>
                </button>
              );
            })}
          </div>
          {!sets.length && (
            <p className="empty-copy">
              Комплекты по выбранным условиям не найдены.
            </p>
          )}
          <Pagination {...shown} onChange={setPage} />
        </>
      )}
    </section>
  );
}

type Piece = { template: ItemTemplate; found: boolean; tiers: Rarity[] };
type Choices = Record<string, Rarity>;
function tierFor(piece: Piece, choices: Choices) {
  return choices[piece.template.id] ?? piece.tiers[piece.tiers.length - 1];
}

function DisplayItem({
  piece,
  hero,
  choices,
}: {
  piece: Piece;
  hero: HeroClass;
  choices: Choices;
}) {
  const { template } = piece;
  const rarity = tierFor(piece, choices);
  const art = useMemo(() => {
    const state = dollState(
      { ...template, templateId: template.id, rarity: rarity ?? "common" },
      hero,
    );
    return spriteImage(equipmentIconMarkup(template.slot, hero, state));
  }, [template, rarity, hero]);
  return (
    <img
      alt=""
      data-slot={template.slot}
      className={!piece.found ? "absent" : !rarity ? "unknown" : ""}
      src={art}
      decoding="async"
      draggable={false}
    />
  );
}

function Stand({
  pieces,
  hero,
  choices = {},
}: {
  pieces: Piece[];
  hero: HeroClass;
  choices?: Choices;
}) {
  return (
    <span className="armour-stand" aria-hidden="true">
      <svg viewBox="0 0 96 94" shapeRendering="crispEdges">
        <path fill="#302430" d="M7 86h82v7H7zM11 84h74v2H11z" />
        <path fill="#ae6942" d="M9 86h78v2H9zm5-3h68v2H14z" />
        <path
          fill="#734334"
          d="M12 89h72v2H12zM42 13h12v10h-3v6h12v3h5v15h-5V36h-7v14h-5v30h10v3H35v-3h10V50h-5V36h-7v11h-5V32h5v-3h12v-6h-3z"
        />
        <path fill="#ac7046" d="M43 14h10v6H43zm3 8h2v58h-2zM30 33h36v2H30z" />
        <path
          fill="#ffc16d"
          d="M7 8h2v70H7zm80 0h2v70h-2zM5 6h6v4H5zm80 0h6v4h-6zM36 8V6h8v2zm16 0V6h8v2zm-6-4h4v6h-4z"
        />
        <path
          fill="#be854d"
          d="M3 11h10v2H3zm80 0h10v2H83zM3 75h10v4H3zm80 0h10v4H83z"
        />
      </svg>
      {pieces.map((piece) => (
        <DisplayItem
          key={piece.template.id}
          piece={piece}
          hero={hero}
          choices={choices}
        />
      ))}
    </span>
  );
}

function Exhibit({
  set,
  pieces,
  hero,
  close,
}: {
  set: EquipmentSetDefinition;
  pieces: Piece[];
  hero: HeroClass;
  close: () => void;
}) {
  const [choices, choose] = useState<Choices>({});
  const count = pieces.filter((p) => p.found).length;
  return (
    <section className="museum-detail">
      <div>
        <button
          type="button"
          id="gallery-return"
          className="plain-button"
          onClick={close}
        >
          ← К стендам
        </button>
        <div className="museum-bay">
          <Stand pieces={pieces} hero={hero} choices={choices} />
        </div>
        <h2>
          {set.name} · {count}/{pieces.length}
        </h2>
        <p>
          {set.classes === "all"
            ? "Все классы"
            : set.classes.map((c) => CLASS_DEFINITIONS[c].name).join(", ")}{" "}
          · {set.description}
        </p>
        <p>{set.purpose}</p>
        <h3>Бонусы за надетые части</h3>
        {set.bonuses.map((b) => (
          <p key={b.pieces}>
            <b>{b.pieces} ч.</b> · {b.description}
          </p>
        ))}
      </div>
      <div>
        <h2>История находок</h2>
        <p>
          Меняйте редкость на стенде. Найденные варианты остаются здесь даже
          после продажи вещи.
        </p>
        {pieces.map((piece) => {
          const { id, slot, name } = piece.template;
          return (
            <div key={id} className="museum-part">
              <DisplayItem piece={piece} choices={choices} hero={hero} />
              <div>
                <small>
                  {SLOT_LABELS[slot]} · {piece.found ? "Найдено" : "Не найдено"}
                </small>
                <h3>{name}</h3>
                {piece.found && !piece.tiers.length && (
                  <small>Редкость в старой летописи не записана</small>
                )}
                <div className="gem-row">
                  {piece.tiers.map((tier) => (
                    <button
                      type="button"
                      key={tier}
                      aria-label={name + " · " + RARITY_LABELS[tier]}
                      aria-pressed={tierFor(piece, choices) === tier}
                      onClick={() => choose({ ...choices, [id]: tier })}
                    >
                      <i style={{ background: rarityColors[tier] }} />
                      {RARITY_LABELS[tier]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
