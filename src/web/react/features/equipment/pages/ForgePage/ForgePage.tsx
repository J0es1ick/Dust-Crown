import { Workshop, WorkshopShelf } from "../../components/Interior/Workshop";
import { useMemo, useState, type CSSProperties } from "react";
import {
  RARITY_LABELS,
  SLOT_LABELS,
} from "../../../../../../catalogs/WorldCatalog";
import { factionModifier } from "../../../../../../gameplay/world/FactionSystem";
import {
  reforgeCost,
  reforgeRange,
} from "../../../../../../gameplay/equipment/LootProgression";
import { combatantSnapshot } from "../../../../../../gameplay/combat/AdvancedBattle";
import { MAX_CRITICAL_CHANCE } from "../../../../../../gameplay/combat/CombatBalance";
import type {
  EquipmentItem,
  Stats,
} from "../../../../../../gameplay/core/WorldTypes";
import { LazyDetails } from "../../../../shared/ui/common";
import { useGame } from "../../../../app/state/GameContext";
import { EquipmentArt } from "../../components/Artwork/Artwork";
import {
  itemName,
  number,
  rarityColors,
  statKeys,
  statLabels,
  statsText,
} from "../../utils/model";
import { useEquipment } from "../../components/EquipmentShared/EquipmentShared";

function ReforgeForm({
  item,
  critTotal,
}: {
  item: EquipmentItem;
  critTotal?: number;
}) {
  const { game, act, notify } = useGame();
  const sources = statKeys.filter((stat) => item.stats[stat] !== undefined);
  const [selectedSource, setSource] = useState<keyof Stats>(
    sources[0] ?? "attack",
  );
  const source = sources.includes(selectedSource) ? selectedSource : sources[0];
  const targets = statKeys.filter(
    (stat) => stat === source || item.stats[stat] === undefined,
  );
  const [selectedTarget, setTarget] = useState<keyof Stats>(source ?? "attack");
  const target = targets.includes(selectedTarget) ? selectedTarget : source;
  const range = reforgeRange(item, target);
  const remaining =
    critTotal === undefined
      ? undefined
      : critTotal - (source === "crit" ? (item.stats.crit ?? 0) : 0);
  const attempts = game.save.reforgeAttempts[item.id] ?? 0;
  const cost = reforgeCost(item, attempts);
  const discount = Math.min(
    0.75,
    factionModifier(game.save.hero.factionReputation, "forgeDiscount"),
  );
  const gold = Math.max(0, Math.round(cost.gold * (1 - discount)));
  const reforge = () => {
    if (!source || !target) return;
    const result = act((world) =>
      world.reforgeItem(item.id, { sourceStat: source, targetStat: target }),
    );
    if (!result) return;
    setSource(result.targetStat as keyof Stats);
    setTarget(result.targetStat as keyof Stats);
    notify({
      eyebrow: "ПЕРЕКОВКА",
      title: itemName(item),
      description: `${statLabels[result.sourceStat as keyof Stats]} ${result.previousValue} → ${statLabels[result.targetStat as keyof Stats]} ${result.nextValue}.`,
      stats: [
        `Сила предмета ${result.powerDelta >= 0 ? "+" : ""}${result.powerDelta}`,
      ],
      symbol: "⚒",
      tone: result.powerDelta >= 0 ? "positive" : "neutral",
      sound: "forge",
    });
  };
  return (
    <div className="reforge-control-body">
      <label>
        Что заменить
        <select
          value={source}
          onChange={(event) => setSource(event.target.value as keyof Stats)}
        >
          {sources.map((stat) => (
            <option key={stat} value={stat}>
              {statLabels[stat]} +{item.stats[stat]}
            </option>
          ))}
        </select>
      </label>
      <label>
        Во что перековать
        <select
          value={target}
          onChange={(event) => setTarget(event.target.value as keyof Stats)}
        >
          {targets.map((stat) => (
            <option key={stat} value={stat}>
              {statLabels[stat]}
              {stat === source ? " — перебросить значение" : ""}
            </option>
          ))}
        </select>
      </label>
      <div className="reforge-preview" aria-live="polite">
        <strong>
          {statLabels[target]} от +{range.min} до +{range.max}
        </strong>
        {remaining !== undefined &&
          (source === "crit" || target === "crit") && (
            <span>
              {target === "crit"
                ? remaining >= MAX_CRITICAL_CHANCE
                  ? "Крит уже на пределе даже без этого свойства. Выберите другую характеристику."
                  : `До предела крита без этого свойства не хватает ${MAX_CRITICAL_CHANCE - remaining} п. п.`
                : `Шанс крита героя после замены — ${Math.min(MAX_CRITICAL_CHANCE, Math.max(0, remaining))}%.`}
            </span>
          )}
      </div>
      <p className="reforge-price">
        {number.format(gold)} ¤ · {cost.temperingMarks} печ. · попытка{" "}
        {attempts + 1}
      </p>
      <button
        type="button"
        className="plain-button"
        disabled={
          !source ||
          !target ||
          game.save.hero.gold < gold ||
          game.save.hero.temperingMarks < cost.temperingMarks
        }
        onClick={reforge}
      >
        Перековать
      </button>
    </div>
  );
}

function ForgeCard({
  item,
  equipped,
  critTotal,
  reforge,
}: {
  reforge?: boolean;
  item: EquipmentItem;
  equipped: boolean;
  critTotal: number;
}) {
  const { game, act, notify } = useGame();
  const enhancement = item.enhancement ?? 0;
  const unusedCrit = equipped
    ? Math.min(item.stats.crit ?? 0, critTotal - MAX_CRITICAL_CHANCE)
    : 0;
  const replacement = statKeys.find(
    (stat) => stat !== "crit" && item.stats[stat] === undefined,
  );
  const cost = game.upgradeCostFor(item);
  const improve = () => {
    const upgraded = act((world) => world.upgradeItem(item.id));
    if (upgraded)
      notify({
        eyebrow: "КУЗНИЦА",
        title: `${itemName(upgraded)} · закалка +${upgraded.enhancement}`,
        description: "Характеристики предмета повышены навсегда.",
        symbol: "⚒",
        tone: "positive",
        sound: "forge",
      });
  };
  return (
    <article
      className={`forge-card paper-panel ${item.rarity}${equipped ? " equipped" : ""}`}
      data-item-id={item.id}
      style={{ "--rarity-color": rarityColors[item.rarity] } as CSSProperties}
    >
      <EquipmentArt
        item={item}
        slot={item.slot}
        classId={game.save.hero.classId}
        className="forge-art equipment-art"
      />
      <div className="forge-card-copy">
        <small>
          {equipped ? "НАДЕТО · " : ""}
          {SLOT_LABELS[item.slot]} · {RARITY_LABELS[item.rarity]}
        </small>
        <h3>{itemName(item)}</h3>
        <p>
          {item.level} ур. · закалка +{enhancement}/5
        </p>
        <p className="item-stats">{statsText(item.stats)}</p>
        {unusedCrit > 0 && (
          <p className="forge-surplus">
            {unusedCrit === item.stats.crit && replacement
              ? `Можно перековать +${unusedCrit} к криту в «${statLabels[replacement]}». Шанс крита останется ${MAX_CRITICAL_CHANCE}%.`
              : unusedCrit === item.stats.crit
                ? "Крит уже на пределе. Увеличение этого свойства не даст прибавки."
                : `Из +${item.stats.crit} к криту ${unusedCrit} п. п. сверх предела. При замене шанс снизится.`}
          </p>
        )}
      </div>
      <div className="forge-card-actions">
        <button
          className="button"
          type="button"
          disabled={enhancement >= 5 || game.save.hero.temperingMarks < cost}
          onClick={improve}
        >
          {enhancement >= 5
            ? "Максимальная закалка"
            : `Улучшить · ${cost} печ.`}
        </button>
      </div>
      <LazyDetails
        open={reforge}
        className="reforge-control"
        summary="Перековать одно свойство"
      >
        {() => (
          <ReforgeForm
            item={item}
            critTotal={equipped ? critTotal : undefined}
          />
        )}
      </LazyDetails>
    </article>
  );
}

export function ForgePage({ reforge = false }: { reforge?: boolean } = {}) {
  const { game, revision } = useGame();
  const { hero, byId, equippedIds } = useEquipment();
  const critTotal = useMemo(
    () => combatantSnapshot(hero).critBeforeCap ?? 0,
    [game, revision],
  );
  const itemIds = hero.inventory.map((item) => item.id).join("|");
  const wornIds = [...equippedIds].sort().join("|");
  const orderedIds = useMemo(
    () =>
      [...hero.inventory]
        .sort(
          (first, second) =>
            Number(equippedIds.has(second.id)) -
              Number(equippedIds.has(first.id)) ||
            (second.enhancement ?? 0) - (first.enhancement ?? 0) ||
            second.level - first.level,
        )
        .map((item) => item.id),
    [game, itemIds, wornIds],
  );
  const ordered = orderedIds.flatMap((id) =>
    byId.has(id) ? [byId.get(id)!] : [],
  );
  return (
    <section className="equipment-page" id="page-forge">
      <Workshop place="forge">
        <div className="forge-summary">
          <strong id="forge-marks">
            {number.format(hero.temperingMarks)} печатей
          </strong>
          <span>
            Выберите вещь для закалки или перековки. Надетые вещи идут первыми.
            Предел закалки +5.
          </span>
        </div>
        {ordered.length ? (
          <WorkshopShelf station="forge" items={ordered}>
            {(item) => (
              <ForgeCard
                key={item.id}
                item={item}
                equipped={equippedIds.has(item.id)}
                reforge={reforge}
                critTotal={critTotal}
              />
            )}
          </WorkshopShelf>
        ) : (
          <p>В инвентаре нет предметов для закалки.</p>
        )}
      </Workshop>
    </section>
  );
}
