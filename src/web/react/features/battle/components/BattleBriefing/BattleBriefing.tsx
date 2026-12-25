import { lessons, counters } from "../../../../../../gameplay/world/Community";
import type { BattleSessionSnapshot } from "../../../../../../gameplay/combat/AdvancedBattle";
import type { PendingBattleKind } from "../../../../../../gameplay/core/WorldTypes";
import { FightAdvice } from "./FightAdvice";

const stats = [
  ["attack", "Атака"],
  ["defense", "Защита"],
  ["speed", "Скорость"],
  ["crit", "Шанс крита"],
] as const;

export function BattleBriefing({
  snapshot,
  kind,
  practice = false,
  front,
  clash = false,
  details = false,
  wasElite = false,
}: {
  snapshot: BattleSessionSnapshot;
  kind: PendingBattleKind;
  practice?: boolean;
  front?: string;
  clash?: boolean;
  details?: boolean;
  wasElite?: boolean;
}) {
  const tournament = kind === "arena-tournament";
  const elite =
    kind === "crown-league" ||
    kind === "legend-defense" ||
    kind === "legend-hunt";
  return (
    <section className="battle-briefing" aria-label="Перед боем">
      <div>
        <h3>{details ? "Сравнение бойцов" : "Оцените соперника"}</h3>
        {clash && (
          <p>
            {snapshot.hero.id === "hero"
              ? "За вами сражается весь отряд. Берегите здоровье для следующего раунда."
              : "Вы выбыли. Наблюдайте за боем союзников или пропустите схватку."}
          </p>
        )}
        {front && (
          <p>
            {front === "masks"
              ? "Чёрный турнир · Побеждённый покидает сетку. Три победы подряд принесут приз."
              : "Защита школы · Победа откроет набор учеников через три дня."}
          </p>
        )}
        {practice && !front && (
          <p>
            Учебная схватка · 1 день. Без травм, наград и изменений рейтинга.
          </p>
        )}
        {snapshot.hero.preparation && (
          <p>
            План реванша · {snapshot.hero.preparation.coach} ·{" "}
            {snapshot.hero.preparation.counter === "brace"
              ? "Первый удар врага −25%"
              : counters[snapshot.hero.preparation.counter]}
          </p>
        )}
        {[snapshot.hero, snapshot.enemy].map(
          (f) =>
            f.lesson &&
            lessons[f.lesson] && (
              <p key={f.id}>
                {f.name} · {lessons[f.lesson][0]} · {lessons[f.lesson][1]}
              </p>
            ),
        )}
        {details && (
          <p>
            {elite
              ? "Здесь соперник не получает усиление за эпоху. Предел уровня для обоих бойцов и их вещей равен уровню младшего плюс два, но не ниже 35. В таблице учтены все ограничения."
              : "Характеристики уже учитывают экипировку, травмы и ограничения этого боя. Приёмы и классовые эффекты могут изменить исход."}
          </p>
        )}
        {details && !practice && !clash && (
          <p className="battle-stakes">
            {kind === "crown-league"
              ? wasElite
                ? "Вы уже в элите. Победа в финале Лиги гарантирует место в первой шестёрке. С шестого места можно вызвать пятую легенду."
                : "В элиту проходят за 1–15-е место из 30. При вылете в одном раунде решают число побед, затем стартовый посев. Проход без боя не считается победой."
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
        <caption>
          {details
            ? "Характеристики в начале боя"
            : "Характеристики участников"}
        </caption>
        <thead>
          <tr>
            <th scope="col">Показатель</th>
            <th scope="col">
              {snapshot.hero.id === "hero" ? "Герой" : "Союзник"}
            </th>
            <th scope="col">Соперник</th>
          </tr>
        </thead>
        <tbody>
          {details && (
            <tr>
              <th scope="row">Здоровье</th>
              <td>{snapshot.heroBefore.health}</td>
              <td>{snapshot.enemyBefore.health}</td>
            </tr>
          )}
          {stats.map(([key, label]) => (
            <tr key={key}>
              <th scope="row">{label}</th>
              <td>
                {snapshot.heroBefore[key]}
                {key === "crit" ? "%" : ""}
              </td>
              <td>
                {snapshot.enemyBefore[key]}
                {key === "crit" ? "%" : ""}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {details && (
        <FightAdvice
          title="Особенности боя"
          comparison={false}
          heroBefore={snapshot.heroBefore}
          enemyBefore={snapshot.enemyBefore}
          memory={snapshot.enemy.memoryRead}
        />
      )}
    </section>
  );
}
