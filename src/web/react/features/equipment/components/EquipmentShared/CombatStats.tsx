import { useMemo } from "react";
import {
  combatantSnapshot,
  heroStatSources,
} from "../../../../../../gameplay/combat/AdvancedBattle";
import {
  combatArmorMultiplier,
  CRITICAL_DAMAGE_MULTIPLIER,
  MAX_CRITICAL_CHANCE,
  MAX_DIRECT_DAMAGE_SHARE,
  relativeTempoPercent,
} from "../../../../../../gameplay/combat/CombatBalance";
import { useGame } from "../../../../app/state/GameContext";
import { isWorldPageAvailable } from "../../../../app/routing/WorldPageCatalog";
import { statKeys, statLabels } from "../../utils/model";

const glyphs = {
  health: "M2 3h4v2h2V3h4v2h2v5h-2v2h-2v2H8v2H6v-2H4v-2H2v-2H0V5h2z",
  attack:
    "M13 1h2v4h-1v2h-2v2h-2v2H8v1h2v2H7v-1H5v2H3v1H1v-3h2v-2h1V9H2V7h3v2h1V7h2V5h2V3h2V1z",
  defense:
    "M6 1h4v1h3v1h2v6h-1v2h-2v2h-2v2H6v-2H4v-2H2V9H1V3h2V2h3zM8 4v8h1v-2h2V8h1V5h-2V4z",
  speed: "M8 1h6l-4 6h4L4 16l2-6H2z",
  crit: "M7 0h2v3h3v2h-2v1H6V5H4V3h3zM0 7h3V5h2v6H3V9H0zm11-2h2v2h3v2h-3v2h-2zM7 7h2v2H7zM4 11h2v-1h4v1h2v2H9v3H7v-3H4z",
};

export function CombatStats() {
  const { game, revision, navigate } = useGame();
  const { stats, sources, reforgeable } = useMemo(() => {
    const hero = game.save.hero;
    return {
      stats: combatantSnapshot(hero),
      sources: heroStatSources(hero),
      reforgeable: hero.inventory.reduce(
        (sum, item) =>
          hero.equipped[item.slot] === item.id &&
          statKeys.some((key) => item.stats[key] === undefined)
            ? sum + (item.stats.crit ?? 0)
            : sum,
        0,
      ),
    };
  }, [game, revision]);
  const { maxHealth, attack, defense, speed, crit, equipmentScore } = stats;
  const total = stats.critBeforeCap ?? crit;
  const excess = total - MAX_CRITICAL_CHANCE;
  const armor = Math.round(100 * (1 - combatArmorMultiplier(defense)));
  const tempo = relativeTempoPercent(speed + 10, speed);
  const values = {
    health: maxHealth,
    attack,
    defense,
    speed,
    crit: crit + "%",
  };
  const hints = {
    health: `При нуле здоровья бой проигран. Один прямой удар обычно снимает не больше ${MAX_DIRECT_DAMAGE_SHARE * 100}% запаса, сейчас это ${Math.round(maxHealth * MAX_DIRECT_DAMAGE_SHARE)} HP. Кровотечение и горение действуют отдельно.`,
    attack:
      "От неё зависит сила обычного удара и атакующих приёмов. Защита цели снижает урон, а затяжной бой его повышает.",
    defense: `Броня поглощает около ${armor}% прямого урона до пробития. Если враг пробивает броню или накладывает кровотечение, пригодится запас здоровья.`,
    speed: `Ещё 10 ед. ускорят ваши ходы на ${tempo.toLocaleString("ru-RU", { maximumFractionDigits: 2 })}%. Чем выше скорость, тем меньше прибавка к темпу. Первый ход зависит и от удачи.`,
    crit: `Критический удар усиливает основной урон на ${Math.round((CRITICAL_DAMAGE_MULTIPLIER - 1) * 100)}%. Предел шанса — ${MAX_CRITICAL_CHANCE}%. Соперник может снизить уже ограниченный шанс.`,
  };
  return (
    <div className="combat-stats">
      {statKeys.map((key) => (
        <details key={key}>
          <summary>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className={"stat-" + key}
              shapeRendering="crispEdges"
            >
              <path d={glyphs[key]} fillRule="evenodd" />
            </svg>
            {statLabels[key]}
            <b>{values[key]}</b>
          </summary>
          <dl>
            <div>
              <dt>Класс и уровень</dt>
              <dd>{Math.round(sources.base[key])}</dd>
            </div>
            {Boolean(sources.equipment[key]) && (
              <div>
                <dt>Вещи и реликвии</dt>
                <dd>+{sources.equipment[key]}</dd>
              </div>
            )}
            {Boolean(sources.sets[key]) && (
              <div>
                <dt>Комплекты</dt>
                <dd>+{sources.sets[key]}</dd>
              </div>
            )}
            {Boolean(sources.features[key]) && (
              <div>
                <dt>Черты, шрамы и травмы</dt>
                <dd>
                  {(sources.features[key] ?? 0) > 0 ? "+" : ""}
                  {sources.features[key]}
                </dd>
              </div>
            )}
          </dl>
          <p>{hints[key]}</p>
        </details>
      ))}
      {excess > 0 && (
        <div className="stat-surplus">
          <strong>Крит сверх предела · {excess} п. п.</strong>
          <span>
            Набрано {total}%. При замене до {excess} процентных пунктов на
            другие свойства базовый шанс останется {crit}%.
          </span>
          {reforgeable > 0 &&
            isWorldPageAvailable(
              "forge",
              (id) => game.isFeatureUnlocked(id),
              game.save,
            ) && (
              <>
                <span>
                  На заменяемые свойства приходится {reforgeable} п. п. крита.
                  В кузнице каждое свойство меняется целиком.
                </span>
                <button
                  type="button"
                  className="small-button"
                  onClick={() => navigate("forge", "forge-grid")}
                >
                  Открыть кузницу
                </button>
              </>
            )}
        </div>
      )}
      <details>
        <summary>
          Сила вещей<b>{equipmentScore}</b>
        </summary>
        <p>
          Оценка свойств, навыков и комплектов учитывает даже лишний крит. При
          примерке смотрите на итоговые характеристики и бонусы набора.
        </p>
      </details>
    </div>
  );
}
