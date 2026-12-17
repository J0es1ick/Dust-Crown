import { useMemo, useState } from "react";
import { CLASS_DEFINITIONS } from "../../../../../../catalogs/WorldCatalog";
import type { EquipmentItem } from "../../../../../../gameplay/core/WorldTypes";
import { WorkshopShelf } from "../Interior/Workshop";
import { useGame } from "../../../../app/state/GameContext";
import { EquipmentArt, FighterArt } from "../Artwork/Artwork";
import { itemName, statsText } from "../../utils/model";
import { useEquipment } from "../EquipmentShared/EquipmentShared";

function RelicGiftForm({ item }: { item: EquipmentItem }) {
  const { game, revision, act, notify } = useGame();
  const recipients = useMemo(
    () => game.relicRecipients(item.id),
    [game, revision, item.id],
  );
  const [selected, setSelected] = useState("");
  const recipient =
    recipients.find((fighter) => fighter.id === selected) ?? recipients[0];
  const give = () => {
    if (
      !recipient ||
      !window.confirm(
        `Передать «${itemName(item)}» бойцу ${recipient.name}? Предмет уйдёт из вашего инвентаря. Вернуть подарок кнопкой отмены нельзя.`,
      )
    )
      return;
    const result = act((world) => {
      world.giftRelic(item.id, recipient.id);
      return true;
    });
    if (result)
      notify({
        eyebrow: "МИРОВАЯ РЕЛИКВИЯ",
        title: "Новый владелец",
        description: `${recipient.name} получил предмет «${itemName(item)}».`,
        symbol: "✦",
        tone: "legendary",
        duration: 3000,
      });
  };
  return (
    <article className="relic-ready-card">
      <header>
        <EquipmentArt
          item={item}
          slot={item.slot}
          classId={game.save.hero.classId}
          className="shrine-icon"
        />
        <div>
          <small>Мировая реликвия · {item.level} ур.</small>
          <h2>{itemName(item)}</h2>
        </div>
      </header>
      <p>{statsText(item.stats)}</p>
      {recipient ? (
        <>
          <div className="gift-recipient">
            <FighterArt fighter={recipient} view="dossier" />
            <div>
              <small>Новый владелец</small>
              <h2>{recipient.name}</h2>
              <p>
                {CLASS_DEFINITIONS[recipient.classId].name} · {recipient.level}{" "}
                ур.
              </p>
            </div>
          </div>
          <select
            aria-label={`Получатель реликвии ${itemName(item)}`}
            value={recipient?.id ?? ""}
            onChange={(event) => setSelected(event.target.value)}
          >
            {recipients.map((fighter) => (
              <option key={fighter.id} value={fighter.id}>
                {fighter.name} · {CLASS_DEFINITIONS[fighter.classId].name} · ур.{" "}
                {fighter.level}
              </option>
            ))}
          </select>
          <button className="ritual-action" type="button" onClick={give}>
            Передать реликвию
          </button>
        </>
      ) : (
        <p>Нет живых бойцов, которым подходит эта реликвия.</p>
      )}
    </article>
  );
}

export function RelicGifts() {
  const { hero, equippedIds } = useEquipment();
  const items = hero.inventory.filter(
    (item) => item.worldRelicId && !equippedIds.has(item.id),
  );
  return (
    <section>
      <div className="altar-heading">
        <h2>Передать реликвию в мир</h2>
        <strong>Доступно · {items.length}</strong>
        <span>
          Подарок навсегда покинет рюкзак. Его история продолжится у нового
          владельца.
        </span>
      </div>
      {items.length ? (
        <WorkshopShelf station="gifts" items={items}>
          {(item) => <RelicGiftForm key={item.id} item={item} />}
        </WorkshopShelf>
      ) : (
        <div className="empty-votive">
          <svg
            viewBox="0 0 64 48"
            shapeRendering="crispEdges"
            aria-hidden="true"
          >
            <path fill="#20192c" d="M1 47v-6h5v-5h7v-8h38v8h7v5h5v6z" />
            <path fill="#83749f" d="M3 43h58v3H3zm6-5h46v3H9zm6-8h34v3H15z" />
            <path fill="#4a3e68" d="M18 34h28v3H18z" />
            <path fill="#9075ac" d="M24 13l8-12 8 12-8 12z" />
            <path fill="#282239" d="M26 13l6-9 6 9-6 9z" />
            <path fill="#ffda91" d="M9 29h3v8H9zm43 0h3v8h-3zM27 33h10v2H27z" />
            <path fill="#ff9953" d="M9 27v-3l2-4 1 7zm43 0 1-7 2 4v3z" />
          </svg>
          <div>
            <strong>Алтарь пуст</strong>
            <p>
              Пока нет ненадетых мировых реликвий для передачи. Снимите реликвию
              или пробудите подходящий предмет.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
