import type { BattleSessionSnapshot } from "../../../../../../gameplay/combat/AdvancedBattle";
import type { PendingBattleKind } from "../../../../../../gameplay/core/WorldTypes";

const stats = [
  ["attack", "Атака"],
  ["defense", "Защита"],
  ["speed", "Скорость"],
  ["crit", "Шанс крита"],
] as const;

export function BattleBriefing({
  snapshot,
  kind,
  details = false,
}: {
  snapshot: BattleSessionSnapshot;
  kind: PendingBattleKind;
  details?: boolean;
}) {
  const tournament = kind === "arena-tournament";
  return (
    <section className="battle-briefing" aria-label="Перед боем">
      <div>
        <h3>{details ? "Сравнение бойцов" : "Оцените соперника"}</h3>
        {details && (
          <p>
            Характеристики уже учитывают экипировку, травмы и ограничения этого
            боя. Приёмы и классовые эффекты могут изменить исход.
          </p>
        )}
        {details && (
          <p className="battle-stakes">
            {kind === "crown-league"
              ? "В элиту проходят за 1–15-е место из 30. При вылете в одном раунде решают число побед, затем стартовый посев. Проход без боя не считается победой."
              : tournament
                ? "Поражение завершит участие в сетке. Один турнир занимает один день мира."
                : kind === "expedition"
                  ? "Полученные ранения повлияют на следующие узлы. Поражение завершит поход с частью собранных наград."
                  : kind === "legend-defense"
                    ? "На кону место в элите: поражение отдаст его претенденту."
                    : kind === "legend-hunt"
                      ? "Победа поднимет героя в элите. Поражение оставит текущую позицию."
                      : "Бой продвинет день мира. Поражение может оставить травму. Экипировка героя сохранится."}
          </p>
        )}
      </div>
      <table className="battle-comparison">
        <caption>Характеристики участников</caption>
        <thead>
          <tr>
            <th scope="col">Показатель</th>
            <th scope="col">Герой</th>
            <th scope="col">Соперник</th>
          </tr>
        </thead>
        <tbody>
          {stats.map(([key, label]) => (
            <tr key={key}>
              <th scope="row">{label}</th>
              <td>
                {snapshot.hero[key]}
                {key === "crit" ? "%" : ""}
              </td>
              <td>
                {snapshot.enemy[key]}
                {key === "crit" ? "%" : ""}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
