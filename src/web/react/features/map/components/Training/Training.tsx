import { useGame } from "../../../../app/state/GameContext";

export function Training({ yard = false }: { yard?: boolean }) {
  const { game, act, notify, navigate } = useGame();
  const cap = game.trainingLevelCap();
  const blocked = game.save.hero.level >= cap;

  const { hero } = game.save;
  const mentors = yard ? game.factionMentors() : [];
  const train = (mentor?: string) => {
    const result = act((current) =>
      mentor ? current.trainWithFactionMentor(mentor) : current.train(),
    );
    if (!result) return;
    notify({
      eyebrow: "ТРЕНИРОВОЧНЫЙ ДЕНЬ",
      title: result.title,
      description: `Получено ${result.experience} опыта${result.levelsGained ? ` и ${result.levelsGained} ур.` : ""}.`,
      symbol: "⚔",
      tone: "positive",
      sound: "training",
      duration: 1700,
      aggregation: {
        key: "training",
        count: 1,
        totals: { experience: result.experience, levels: result.levelsGained },
        format: (count, totals) => ({
          eyebrow: "СЕРИЯ ТРЕНИРОВОК",
          title: `${count} тренировочных дней завершено`,
          description: `Всего получено ${totals.experience ?? 0} опыта${totals.levels ? ` и ${totals.levels} ур.` : ""}.`,
        }),
      },
    });
  };

  const skipDay = () => {
    act((current) => current.skipTrainingDay());
    notify({
      eyebrow: "ТРЕНИРОВОЧНЫЙ ДЕНЬ",
      title: "День пропущен",
      description: "Вы пропустили тренировочный день.",
      symbol: "⚔",
      tone: "neutral",
      sound: "training",
      duration: 1700,
    });
  };

  return (
    <section
      className={yard ? "training-yard" : "training-strip"}
      id="daily-actions-section"
    >
      <div>
        <span>{yard ? "ПЛОЩАДКА" : "БЫСТРОЕ ДЕЙСТВИЕ"} · 1 ДЕНЬ</span>
        <h2>Тренировка</h2>
      </div>
      {yard && (
        <div className="yard-progress">
          <div>
            <strong>Уровень {hero.level}</strong>
            <span>Предел тренировок · {cap}</span>
          </div>
          <progress
            aria-label="Опыт до следующего уровня"
            value={hero.experience}
            max={hero.experienceToNextLevel}
          />
          <small>
            {hero.experience} / {hero.experienceToNextLevel} опыта
          </small>
        </div>
      )}
      {yard && mentors.length > 0 && !blocked && (
        <div className="yard-copy">
          {mentors.map((mentor) => (
            <button
              type="button"
              className="plain-button"
              key={mentor.factionId}
              onClick={() => train(mentor.factionId)}
            >
              {mentor.name} · +
              {Math.round(100 * (mentor.experienceMultiplier - 1))}% опыта
            </button>
          ))}
        </div>
      )}
      <p>
        {blocked
          ? game.trainingLimitReason()
          : `Безопасный опыт до ${cap} уровня без риска поражения.`}
      </p>
      <div className="yard-actions">
        {yard && blocked ? (
          <button
            className="button primary"
            onClick={() => navigate("map", "tournaments-section")}
          >
            К турнирам
          </button>
        ) : (
          <button
            type="button"
            className="button"
            id="training-btn"
            disabled={blocked}
            onClick={() => train()}
          >
            {blocked ? "Достигнут предел" : "Тренироваться"}
          </button>
        )}
        <button className="button" onClick={skipDay}>
          {"Пропустить день"}
        </button>
      </div>
    </section>
  );
}
