import "./advice.css";
import type { ReactNode } from "react";
import { SKILLS } from "../../../../../../catalogs/WorldCatalog";
import {
  MAX_CRITICAL_CHANCE,
  MEMORY_CRIT_PENALTY,
  MEMORY_HEAL_PENALTY,
  relativeTempoPercent,
} from "../../../../../../gameplay/combat/CombatBalance";
import type { EnemyMemoryCombatRead } from "../../../../../../gameplay/combat/EnemyMemory";
import type {
  BattleTurn,
  CombatantSnapshot,
  RivalryRecord,
} from "../../../../../../gameplay/core/WorldTypes";
import { ENEMY_CLASS_MUTATIONS } from "../../../../../../gameplay/world/EraChallenges";

const percent = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1 });

export function Countermeasures({
  memory,
  skills,
  crit,
}: {
  memory?: EnemyMemoryCombatRead;
  skills: string[];
  crit: number;
}) {
  if (!memory?.strength || !memory.countermeasureIds.length) return null;
  const { countermeasureIds: counters, strength, signatureSkillId } = memory;
  const active = SKILLS.filter((skill) => skills.includes(skill.id));
  const signature = active.find(
    (skill) => skill.id === signatureSkillId && skill.kind !== "heal",
  );
  const effects = [
    signature &&
      counters.includes("signature-parry") &&
      `может частично парировать «${signature.name}»`,
    counters.includes("healing-denial") &&
      active.some((skill) => skill.kind === "heal") &&
      `снижает лечение от навыков на ${percent.format(MEMORY_HEAL_PENALTY * strength * 100)}%`,
    crit > 0 &&
      counters.includes("critical-guard") &&
      `снижает шанс крита с ${crit}% до ${percent.format(Math.max(0, crit - MEMORY_CRIT_PENALTY * strength))}% без учёта бонусов класса`,
    counters.includes("guarded-opening") && "смягчает первые два удара",
    counters.includes("control-discipline") &&
      active.some((skill) => skill.kind === "control") &&
      "сопротивляется ослаблению от контроля",
    counters.includes("execution-watch") &&
      skills.includes("execution") &&
      "прикрывается от добивания",
  ].filter(Boolean);
  return (
    <div className="rival-counters">
      <strong>
        Сходство с изученной тактикой · {Math.round(memory.similarity * 100)}%
      </strong>
      {effects.length ? (
        <>
          <div>Соперник {effects.join(", ")}.</div>
          <div>
            Попробуйте заменить один-два приёма в «Своей сборке». Чем меньше
            сходство, тем слабее противодействие.
          </div>
        </>
      ) : (
        <div>Изученные контрмеры не действуют на выбранные приёмы.</div>
      )}
    </div>
  );
}

export function FightAdvice({
  heroBefore: hero,
  enemyBefore: enemy,
  memory,
  record,
  children,
  comparison = true,
  turns,
  title = "Как подготовиться",
}: {
  heroBefore: CombatantSnapshot;
  enemyBefore: CombatantSnapshot;
  memory?: EnemyMemoryCombatRead;
  record?: RivalryRecord;
  children?: ReactNode;
  comparison?: boolean;
  turns?: BattleTurn[];
  title?: string;
}) {
  const streak = record?.consecutiveLosses;
  const repeated =
    (streak ?? 0) >= 3 ||
    (streak !== 0 &&
      !!record &&
      record.losses >= 3 &&
      record.losses > record.wins);
  const surplus = (hero.critBeforeCap ?? hero.crit) - MAX_CRITICAL_CHANCE;
  const tempo = relativeTempoPercent(hero.speed, enemy.speed);
  const mutation = ENEMY_CLASS_MUTATIONS.find((m) => m.id === enemy.mutationId);
  const lowerHealth = hero.health < enemy.health;
  const lowerAttack = hero.attack < enemy.attack;
  const lowerDefense = hero.defense < enemy.defense;
  const strongest = turns?.reduce<BattleTurn | undefined>(
    (hit, turn) =>
      turn.actorId === enemy.id &&
      turn.targetId === hero.id &&
      turn.damage > (hit?.damage ?? 0)
        ? turn
        : hit,
    undefined,
  );
  return (
    <details className="fight-advice" open={repeated}>
      <summary>
        {title} · {enemy.name}
        {record && (
          <small>
            Победы {record.wins} · Поражения {record.losses}
            {!!streak && streak >= 2 && ` · Поражений подряд ${streak}`}
          </small>
        )}
      </summary>
      <div className="advice-body">
        <div>
          {comparison && (
            <table className="advice-pairs">
              <thead>
                <tr>
                  <th scope="col">На старте</th>
                  <th scope="col">Вы</th>
                  <th scope="col">Враг</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Здоровье</th>
                  <td>{hero.health}</td>
                  <td>{enemy.health}</td>
                </tr>
                <tr>
                  <th scope="row">Атака</th>
                  <td>{hero.attack}</td>
                  <td>{enemy.attack}</td>
                </tr>
                <tr>
                  <th scope="row">Защита</th>
                  <td>{hero.defense}</td>
                  <td>{enemy.defense}</td>
                </tr>
                <tr>
                  <th scope="row">Скорость</th>
                  <td>{hero.speed}</td>
                  <td>{enemy.speed}</td>
                </tr>
                <tr>
                  <th scope="row">Шанс крита</th>
                  <td>{hero.crit}%</td>
                  <td>{enemy.crit}%</td>
                </tr>
              </tbody>
            </table>
          )}
          <div>
            {Math.abs(tempo) < 0.05
              ? "Базовый темп одинаковый."
              : `Без эффектов вы ходите на ${percent.format(Math.abs(tempo))}% ${tempo > 0 ? "чаще" : "реже"}.`}
          </div>
          {surplus > 0 ? (
            <div>
              <strong>
                Крит {hero.critBeforeCap}% → {hero.crit}%.
              </strong>{" "}
              Сверх предела {surplus} п. п. Попробуйте заменить лишний крит на{" "}
              {lowerHealth || lowerDefense ? "здоровье или защиту" : "атаку"}.
            </div>
          ) : lowerAttack && (lowerDefense || lowerHealth) ? (
            "У врага выше атака. Если не успеваете применить навыки, добавьте здоровья или ослабьте его первый удар."
          ) : lowerAttack || (lowerHealth && lowerDefense) ? (
            "Сравните урон своих приёмов и обычного удара в журнале. Попробуйте повысить атаку."
          ) : (
            "Сравните первые ходы в журнале. Попробуйте изменить порядок приёмов в ручном бою."
          )}
        </div>
        {(strongest || mutation || !!memory?.countermeasureIds.length) && (
          <div>
            {strongest && (
              <div className="advice-mutation">
                <strong>Самый сильный удар врага</strong> · {strongest.action} ·
                −{strongest.damage} HP на {strongest.turn}-м ходу.
              </div>
            )}
            {mutation && (
              <div className="advice-mutation">
                <strong>{mutation.name}.</strong> {mutation.description}
              </div>
            )}
            <Countermeasures
              memory={memory}
              skills={hero.skills}
              crit={hero.crit}
            />
          </div>
        )}
        {children}
      </div>
    </details>
  );
}
