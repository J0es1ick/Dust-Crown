import { traceAt, traces } from "../../../../../../gameplay/progression/Traces";
import { useState } from "react";
import { DUNGEONS } from "../../../../../../catalogs/WorldCatalog";
import {
  type DungeonRouteNode,
  visibleDungeonNodes,
} from "../../../../../../gameplay/dungeons/DungeonRoute";
import { normalizeExpeditionStamina } from "../../../../../../gameplay/dungeons/ExpeditionStamina";
import type { WorldGame } from "../../../../../../gameplay/core/WorldGame";
import type {
  EquipmentItem,
  EquipmentSet,
  ExpeditionStepReport,
  PendingBattle,
} from "../../../../../../gameplay/core/WorldTypes";
import { Cavern, CaveChart, type Passage } from "./Cavern";
import { Modal } from "../../../../shared/ui/common";
import { useGame } from "../../../../app/state/GameContext";
import { ExpeditionRewards } from "../../components/ExpeditionRewards/ExpeditionRewards";
import "../../styles/components.css";

const nodeLabels: Record<DungeonRouteNode["kind"], string> = {
  battle: "Бой",
  elite: "Элита",
  cache: "Тайник",
  camp: "Лагерь",
  shrine: "Святилище",
  trap: "Ловушка",
  merchant: "Торговец",
  rival: "Соперник с арены",
  boss: "Хранитель",
  "alternate-boss": "Тайный владыка",
};

function outcomeLabel(node: DungeonRouteNode): string {
  if (node.kind === "camp") return "Восстановление и передышка";
  if (node.kind === "merchant") return "Торговля и лечение";
  if (node.kind === "trap") return "Риск потерять силы и найти тайный след";
  if (node.kind === "shrine") return "Клятва с наградой и ценой";
  return node.rewardMultiplier > 0
    ? `Награда ×${node.rewardMultiplier}`
    : "Развилка маршрута";
}

export function DungeonDialog() {
  const { game, act, notify, closeDialog, openDialog, queueLoot } = useGame();
  const [result, setResult] = useState<ExpeditionStepReport | null>(null);
  const [loot, setLoot] = useState<{
    items: EquipmentItem[];
    equipped: EquipmentSet;
  } | null>(null);
  const [message, setMessage] = useState("");
  const [chartOpen, setChartOpen] = useState(false);
  const [chosen, select] = useState<string>();
  const expedition = game.save.activeExpedition;
  const clue = traceAt(game.save, "dungeons-section");
  const dungeon = DUNGEONS.find((entry) => entry.id === expedition?.dungeonId);

  const advance = (
    action: (world: WorldGame) => PendingBattle | ExpeditionStepReport,
  ) => {
    const inventoryBefore = new Set(
      game.save.hero.inventory.map((item) => item.id),
    );
    const equipped = { ...game.save.hero.equipped };
    const applied = act((world) => {
      const step = action(world);
      const changes = "version" in step ? [] : world.consumeFeatureChanges();
      return { step, changes };
    });
    if (!applied) return;
    select(undefined);
    const { step, changes } = applied;
    changes.forEach((change) =>
      notify({
        eyebrow: `${change.fighterName} · ${change.kind}`,
        title: change.name,
        description: change.description,
        symbol: "✦",
        tone:
          change.kind === "Травма" || change.kind === "Адаптация"
            ? "negative"
            : "positive",
      }),
    );
    if ("version" in step) {
      closeDialog();
      openDialog({ kind: "battle" });
      return;
    }
    setMessage(step.message);
    if (step.completed || step.retreated) {
      setLoot({
        items: game.save.hero.inventory.filter(
          (item) => !inventoryBefore.has(item.id),
        ),
        equipped,
      });
      setResult(step);
    }
  };

  const closeRewards = () => {
    closeDialog();
    if (loot?.items.length) queueLoot(loot.items, loot.equipped);
  };

  if (result)
    return (
      <ExpeditionRewards
        result={result}
        items={loot?.items ?? result.rewards?.items ?? []}
        onClose={closeRewards}
      />
    );
  if (!expedition)
    return (
      <Modal id="dungeon-layer" title="Поход завершён" onClose={closeDialog}>
        <p>Активной экспедиции сейчас нет.</p>
        <button className="button" onClick={closeDialog}>
          Продолжить игру
        </button>
      </Modal>
    );

  const shrineChoices = game.expeditionShrineChoices();
  const merchantOptions = game.expeditionMerchantOptions();
  const route = game.expeditionRoute();
  const stamina = Math.round(normalizeExpeditionStamina(expedition.health));
  const visitedTitles = route
    ? (expedition.visitedNodeIds ?? [])
        .map((id) => route.nodes.find((node) => node.id === id)?.title)
        .filter(Boolean)
    : expedition.path;
  const paths: Passage[] = shrineChoices.length
    ? shrineChoices.map((choice) => ({
        id: choice.id,
        kind: "shrine",
        label: choice.name,
        title: "Святилище · до конца похода",
        detail: choice.description,
        danger: "Цена: " + choice.cost,
        effect: choice.benefit,
        enter: () =>
          advance((world) => world.resolveExpeditionShrine(choice.id)),
      }))
    : merchantOptions.length
      ? merchantOptions.map((option) => ({
          id: option.id,
          kind: option.id,
          label: option.name,
          title:
            "Торговец · " + expedition.accumulatedGold + " ¤ в кошеле похода",
          detail: option.description,
          danger: "",
          effect: option.price
            ? option.price + " найденных монет"
            : "Бесплатно",
          disabled: expedition.accumulatedGold < option.price,
          enter: () =>
            advance((world) => world.resolveExpeditionMerchant(option.id)),
        }))
      : route
        ? game.reachableExpeditionNodes().map((node) => ({
            id: node.id,
            kind: node.kind,
            label: nodeLabels[node.kind],
            title: node.title,
            detail: node.description,
            danger: node.danger ? "Опасность " + node.danger + "/5" : "Без боя",
            effect: outcomeLabel(node),
            enter: () => advance((world) => world.beginExpeditionNode(node.id)),
          }))
        : game.expeditionChoices().map((choice) => ({
            id: choice.id,
            kind:
              choice.id === "rest"
                ? "camp"
                : choice.id === "risk"
                  ? "elite"
                  : "battle",
            label: choice.name,
            title: choice.name,
            detail: choice.description,
            danger: "Риск: " + choice.danger,
            effect: choice.reward,
            enter: () =>
              advance((world) => world.beginExpeditionChoice(choice.id)),
          }));
  return (
    <Modal
      id="dungeon-layer"
      className="cavern-dialog"
      dismissible={false}
      title={dungeon?.name ?? "Путь в глубину"}
      onClose={closeDialog}
    >
      <section id="expedition-board" data-dungeon={expedition.dungeonId}>
        <header className="cave-hud">
          <div className="cave-stats">
            <span>
              Этап{" "}
              <b>
                {Math.min(expedition.stage + 1, expedition.maxStages)}/
                {expedition.maxStages}
              </b>
            </span>
            <span
              className="cave-stamina"
              title="Бои и ловушки отнимают силы. Лагерь и лечение их восстанавливают."
            >
              Силы <b>{stamina}%</b>
              <meter
                aria-label="Оставшийся запас сил"
                min={0}
                low={25}
                high={50}
                optimum={100}
                max={100}
                value={stamina}
              />
            </span>
            <span>
              Монеты <b>{expedition.accumulatedGold}</b>
            </span>
            <span>
              Опыт <b>{expedition.accumulatedExperience}</b>
            </span>
            <span>
              Трофеи <b>{expedition.loot.length}</b>
            </span>
            {expedition.supplies !== undefined && (
              <span>
                Припасы{" "}
                <b>
                  {expedition.supplies}/
                  {expedition.maxSupplies ?? expedition.supplies}
                </b>
              </span>
            )}
          </div>
        </header>
        {route && chartOpen ? (
          <CaveChart
            chosen={chosen}
            nodes={visibleDungeonNodes(
              route,
              game.dungeonDiscovery(route.dungeonId),
            )}
            visited={expedition.visitedNodeIds ?? []}
            labels={nodeLabels}
            effect={outcomeLabel}
            reachable={game.reachableExpeditionNodes()}
          />
        ) : (
          <Cavern
            chosen={chosen}
            select={select}
            key={paths.map((p) => p.id).join("/")}
            paths={paths}
            action={
              shrineChoices.length
                ? "Принять клятву"
                : merchantOptions.length
                  ? "Купить"
                  : route
                    ? "Идти сюда"
                    : "Выбрать путь"
            }
          />
        )}
        <footer className="cave-log">
          {route && (
            <button
              type="button"
              className="route-toggle"
              aria-pressed={chartOpen}
              onClick={() => setChartOpen(!chartOpen)}
            >
              {chartOpen ? "В пещеру" : "Схема"}
            </button>
          )}
          <span role="status">
            {!chartOpen && !chosen && !message && clue && clue!=="archive" ? (
              <button onClick={()=>openDialog({kind:"trace", scene:clue})}>Осмотреть · {traces[clue]}</button>
            ) : chartOpen ? (
              "Выберите знак на схеме, чтобы изучить проход."
            ) : message ? (
              <b>{message}</b>
            ) : visitedTitles.length ? (
              visitedTitles.join(" → ")
            ) : (
              "Выберите проход, чтобы узнать, что вас ждёт."
            )}
          </span>
          <button
            type="button"
            className="expedition-retreat"
            aria-label="Отступить и сохранить часть найденного"
            onClick={() => {
              if (
                window.confirm(
                  "Завершить поход сейчас? Герой сохранит 55% награды и половину найденных предметов.",
                )
              )
                advance((world) => world.retreatExpedition());
            }}
          >
            Отступить
          </button>
        </footer>
      </section>
    </Modal>
  );
}
