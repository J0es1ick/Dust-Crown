import { useState } from "react";
import { Modal } from "../../../../shared/ui/common";
import type { EquipmentItem } from "../../../../../../gameplay/core/WorldTypes";
import {
  RARITY_LABELS,
  SLOT_LABELS,
} from "../../../../../../catalogs/WorldCatalog";
import { skillById } from "../../../../../../gameplay/core/WorldGame";
import { useGame } from "../../../../app/state/GameContext";
import { EquipmentArt } from "../Artwork/Artwork";
import {
  isCompatible,
  itemName,
  number,
  statShortLabels,
  statsText,
} from "../../utils/model";

export function ItemCard({
  item,
  shopIndex,
  sold = false,
  picker = false,
  pocket = false,
}: {
  item: EquipmentItem;
  shopIndex?: number;
  sold?: boolean;
  picker?: boolean;
  pocket?: boolean;
}) {
  const { game, act, openDialog, notify } = useGame();
  const [expanded, expand] = useState(false);
  const hero = game.save.hero;
  const equipped = hero.equipped[item.slot] === item.id;
  const compatible = isCompatible(item, hero.classId);
  const protectedItem = !game.canSellItem(item);
  const legacy =
    game.isFeatureUnlocked("equipment-legacy") &&
    (item.rarity === "legendary" ||
      item.rarity === "mythic" ||
      item.rarity === "relic");
  const buy = () => {
    const bought = act((world) => world.buy(shopIndex!));
    if (bought)
      notify({
        eyebrow: "НОВАЯ ПОКУПКА",
        title: itemName(bought),
        description: "Снаряжение добавлено в инвентарь.",
        symbol: "◆",
        tone: "positive",
        sound: "loot",
      });
  };
  const description = (!pocket || expanded) && (
    <>
      <div className="item-head">
        <span className="item-slot">
          {SLOT_LABELS[item.slot]}
          {equipped ? " · НАДЕТО" : ""}
        </span>
        <span className="rarity-label" data-term="rarity">
          {RARITY_LABELS[item.rarity]}
        </span>
      </div>

      <EquipmentArt item={item} slot={item.slot} classId={hero.classId} />
      {!pocket && <h3>{itemName(item)}</h3>}
      <small
        data-term={
          legacy ? "relic" : item.enhancement ? "enhancement" : "level"
        }
      >
        Предмет {item.level} уровня
        {item.enhancement ? ` · закалка +${item.enhancement}` : ""}
        {legacy ? ` · наследие ${item.relicTier ?? 0}/3` : ""}
      </small>
      <p className="item-stats">{statsText(item.stats)}</p>
      {item.worldRelicId && (
        <p className="world-relic-mark">
          Высшая редкость · история, имя и сила сохраняются при смене владельца
        </p>
      )}
      {item.affix && (
        <p className="item-affix">
          {item.affix.name}: +{item.affix.value} · {item.affix.description}
        </p>
      )}
      {item.grantedSkillId && (
        <p className="item-skill">
          Навык: {skillById(item.grantedSkillId)?.name ?? "Неизвестный навык"}
        </p>
      )}
      {item.relicProperties?.map((property) => (
        <p
          className="item-relic-property"
          key={`${property.name}-${property.stat}`}
        >
          {property.name}: +{property.value} {statShortLabels[property.stat]} ·{" "}
          {property.description}
        </p>
      ))}
    </>
  );
  return (
    <article
      className={`item-card ${item.rarity}${sold ? " sold" : ""}${equipped ? " equipped" : ""}`}
      data-item-id={item.id}
    >
      {pocket && (
        <button
          className="open-pocket"
          type="button"
          aria-haspopup="dialog"
          aria-expanded={expanded}
          onClick={() => expand(!expanded)}
          aria-label={"Свойства: " + itemName(item)}
        >
          <EquipmentArt item={item} slot={item.slot} classId={hero.classId} />
          <span>{itemName(item).match(/«(.+)»$/)?.[1] ?? itemName(item)}</span>
          <small>
            <span>{RARITY_LABELS[item.rarity]}</span>
            <span>
              {equipped ? "Надето · " : ""}
              {item.level} ур.{item.enhancement ? " +" + item.enhancement : ""}
            </span>
          </small>
        </button>
      )}
      {pocket ? (
        expanded && (
          <Modal
            id="pocket-details"
            title={itemName(item)}
            eyebrow={SLOT_LABELS[item.slot]}
            onClose={() => expand(false)}
          >
            <div className="item-description">{description}</div>
          </Modal>
        )
      ) : (
        <div className="item-description" tabIndex={0}>
          {description}
        </div>
      )}
      <div className="item-controls">
        <button
          className="small-button muted"
          type="button"
          disabled={sold || (equipped && shopIndex === undefined)}
          onClick={() =>
            openDialog({ kind: "comparison", itemId: item.id, shopIndex })
          }
        >
          Сравнить
        </button>
        {shopIndex !== undefined ? (
          <button
            className="button"
            type="button"
            onClick={buy}
            disabled={sold || hero.gold < item.price}
          >
            {sold ? "Продано" : `Купить · ${number.format(item.price)}\u00a0¤`}
          </button>
        ) : (
          <>
            <button
              className="small-button"
              type="button"
              disabled={!equipped && !compatible}
              onClick={() =>
                act((world) =>
                  equipped ? world.unequip(item.slot) : world.equip(item.id),
                )
              }
            >
              {equipped ? "Снять" : compatible ? "Надеть" : "Другой класс"}
            </button>
            {!picker && (
              <button
                className="small-button muted sell-button"
                type="button"
                disabled={equipped || protectedItem}
                title={
                  protectedItem ? "Регалии короны нельзя продать." : undefined
                }
                onClick={() => act((world) => world.sell(item.id))}
              >
                {protectedItem
                  ? "Регалия короны"
                  : `Продать · ${number.format(Math.max(1, Math.round(item.price * 0.45)))}\u00a0¤`}
              </button>
            )}
          </>
        )}
      </div>
    </article>
  );
}
