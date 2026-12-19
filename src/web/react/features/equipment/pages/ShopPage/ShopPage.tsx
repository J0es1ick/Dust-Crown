import { Workshop, Rack } from "../../components/Interior/Workshop";
import { useState } from "react";
import { Standard } from "../../../../shared/ui/Standards";
import { useGame } from "../../../../app/state/GameContext";
import { ItemCard } from "../../components/ItemCard/ItemCard";
import { number } from "../../utils/model";
import "../../styles/components.css";

export function ShopSupplies() {
  const { game, act, notify } = useGame();
  if (!game.isFeatureUnlocked("forge")) return null;
  const hero = game.save.hero;
  const price = game.temperingMarkPrice();
  const buy = (quantity: number) => {
    const result = act((world) => world.buyTemperingMarks(quantity));
    if (result)
      notify({
        eyebrow: "ПОКУПКА В ЛАВКЕ",
        title: "Печати закалки куплены",
        description: `Печатей: +${result.quantity}. Потрачено ${number.format(result.cost)} монет.`,
        symbol: "⚒",
        tone: "positive",
        sound: "loot",
        replaceKey: "shop-tempering-marks",
        aggregation: {
          key: "shop-tempering-marks",
          count: result.quantity,
          totals: { cost: result.cost },
          format: (count, totals) => ({
            description: `Печатей: +${count}. Потрачено ${number.format(totals.cost)} монет.`,
          }),
        },
      });
  };
  return (
    <section
      className="seal-case"
      id="shop-supplies"
      aria-labelledby="shop-supplies-title"
    >
      <div className="shop-supplies-copy">
        <h2 id="shop-supplies-title" data-term="marks" tabIndex={0}>
          Печати закалки
        </h2>
      </div>
      <div className="shop-supplies-pricing">
        <dl className="shop-supplies-totals">
          <div>
            <dt>В запасе</dt>
            <dd>
              <strong>{number.format(hero.temperingMarks)}</strong>
            </dd>
          </div>
          <div>
            <dt>За одну печать</dt>
            <dd>
              <strong>{number.format(price)} ¤</strong>
            </dd>
          </div>
        </dl>
        <div className="shop-supplies-actions">
          {[1, 5].map((quantity) => (
            <button
              key={quantity}
              className="button shop-supply-buy"
              type="button"
              disabled={hero.gold < price * quantity}
              onClick={() => buy(quantity)}
            >
              <span>
                {quantity === 1 ? "Купить 1 печать" : "Купить 5 печатей"}
              </span>
              <span className="shop-supply-cost">
                {number.format(price * quantity)} ¤
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ShopPage({ stockOnly = false }: { stockOnly?: boolean } = {}) {
  const { game } = useGame();
  const controller = game.shopController();
  const [picked, pick] = useState<string>();
  const offers = game.save.shopOffers;
  const index = Math.max(
    0,
    offers.findIndex((o) => o.item.id === picked),
  );
  const offer = offers[index];
  return (
    <section className="equipment-page" id="page-shop">
      <Workshop place="shop">
        <div className="merchant-counter">
          {!stockOnly && (
            <aside>
              <div id="shop-intro">
                <strong>ИОНА · ХОЗЯЙКА ЛАВКИ</strong>
                <span>
                  «Выкладка с {game.save.shopDay}-го дня. Сменю товар к дню{" "}
                  {game.save.shopDay + 2}»
                </span>
              </div>
              <details id="shop-controller">
                <summary>
                  <Standard id={controller.id} /> {controller.name} · цены{" "}
                  {Math.round(controller.priceModifier * 100)}%
                </summary>
                <p>
                  {controller.effect} Цена печатей учитывает вашу репутацию.
                </p>
              </details>
              <ShopSupplies />
            </aside>
          )}
          <div className="wares-table">
            <h2 id="shop-stock-heading">Снаряжение на прилавке</h2>
            <div id="shop-grid">
              <Rack
                items={offers.map((o) => o.item)}
                selected={offer?.item.id}
                onSelect={pick}
                shop
              />
              {offer ? (
                <ItemCard
                  key={offer.item.id}
                  item={offer.item}
                  shopIndex={index}
                  sold={offer.sold}
                />
              ) : (
                <p>Поставка ожидается.</p>
              )}
            </div>
          </div>
        </div>
      </Workshop>
    </section>
  );
}
