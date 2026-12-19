import { useMemo } from "react";
import { CLASS_DEFINITIONS } from "../../../../../../catalogs/WorldCatalog";
import type {
  EndgameActivityDefinition,
  EnemyProfile,
} from "../../../../../../gameplay/core/WorldTypes";
import { FightAdvice } from "../../../battle/components/BattleBriefing/FightAdvice";
import { isWorldPageAvailable } from "../../../../app/routing/WorldPageCatalog";
import { css } from "../../../../shared/ui/common";
import { useGame } from "../../../../app/state/GameContext";
import { useBeginBattle } from "../../../../app/state/useBeginBattle";

export function LegendAdvice({ enemy }: { enemy: EnemyProfile }) {
  const { game, revision, navigate } = useGame();
  const preview = useMemo(
    () => game.previewLegendBattle(enemy),
    [game, revision, enemy],
  );
  return (
    <FightAdvice {...preview} record={game.save.hero.rivalries[enemy.id]}>
      <div className="advice-links">
        <button
          type="button"
          className="small-button"
          onClick={() => navigate("hero", "visual-stats")}
        >
          Характеристики
        </button>
        {isWorldPageAvailable(
          "skills",
          (id) => game.isFeatureUnlocked(id),
          game.save,
        ) && (
          <button
            type="button"
            className="small-button"
            onClick={() => navigate("skills")}
          >
            Навыки
          </button>
        )}
        {isWorldPageAvailable(
          "forge",
          (id) => game.isFeatureUnlocked(id),
          game.save,
        ) && (
          <button
            type="button"
            className="small-button"
            onClick={() => navigate("forge", "forge-grid")}
          >
            Кузница
          </button>
        )}
      </div>
    </FightAdvice>
  );
}

function AutomaticDefenseOption() {
  const { game, act } = useGame();
  const rank = game.heroEliteRank();
  if (!rank || rank > 5) return null;

  return (
    <>
      <label className="tactic-toggle elite-auto-defense">
        <input
          type="checkbox"
          checked={game.save.hero.autoResolveLegendChallenges}
          onChange={(event) =>
            act((current) =>
              current.setAutoResolveLegendChallenges(event.target.checked),
            )
          }
        />
        Автоматически рассчитывать защиту титула
      </label>
      <small className="auto-defense-note">
        При смене дня, в том числе в ваше отсутствие, герой сражается за место
        по вашей тактике. Без автозащиты вызов ждёт вашего решения.
      </small>
    </>
  );
}

export function EndgameActivityCard({
  activity,
}: {
  activity: EndgameActivityDefinition;
}) {
  const { game, act, notify } = useGame();
  const begin = useBeginBattle();
  const availability = game.availability(activity);
  const crown = activity.id === "crown-league";
  const registeredDay = crown ? game.registeredCrownLeagueDay() : undefined;
  const registration = crown
    ? game.crownLeagueRegistrationAvailability()
    : undefined;
  const canAct = availability.unlocked || Boolean(registration?.unlocked);
  const rank = game.heroEliteRank();
  const hero = game.save.hero;
  const label = !crown
    ? availability.unlocked
      ? "Бросить следующий вызов"
      : "Закрыто"
    : availability.unlocked
      ? "Начать турнир на 30 бойцов"
      : registeredDay && registeredDay > game.save.worldDay
        ? `Записан на день ${registeredDay}`
        : registration?.unlocked
          ? `Записаться на день ${game.nextCrownLeagueDay()}`
          : "Закрыто";
  const rules = crown
    ? game.tournamentRules(
        "crown-league",
        registeredDay ?? game.nextCrownLeagueDay(),
      )
    : [];

  const start = () => {
    if (crown && !availability.unlocked) {
      const day = act((current) => current.registerCrownLeague());
      if (day !== undefined)
        notify({
          eyebrow: "ЭЛИТНЫЙ ОТБОР",
          title: `Лига короны · день ${day}`,
          description: `Лига проходит каждые ${game.crownLeagueInterval()} дн. Место в сетке закреплено за героем.`,
          symbol: "♛",
          tone: "legendary",
          sound: "reputation",
        });
      return;
    }
    begin((current) =>
      crown ? current.beginCrownLeague() : current.beginLegendHunt(),
    );
  };

  return (
    <article
      className={`activity-card endgame${canAct || registeredDay ? "" : " locked"}${registeredDay ? " registered" : ""}`}
      style={css({ "--activity-accent": activity.accent })}
      data-activity-id={activity.id}
    >
      <div className="activity-head">
        {crown
          ? game.crownLeagueTier().name.toUpperCase()
          : "ПОСЛЕДОВАТЕЛЬНЫЙ ВЫЗОВ"}
      </div>
      <h3>{activity.name}</h3>
      <p>{activity.description}</p>
      {crown && rank && rank > 6 && (
        <p>
          Победа в Лиге поднимет вас как минимум на шестое место и откроет охоту
          на легенд.
        </p>
      )}
      <div className="activity-levels">
        {crown
          ? `${rank ? `место #${rank}` : "квалификация"} · ${hero.crownLeagueWins} побед в лиге`
          : `${hero.legendHuntWins} побед в охоте · ${hero.legendDefenses} защит титула`}
      </div>
      <div className="activity-state">{availability.reason}</div>
      {rules.length > 0 && (
        <div
          className="activity-rules"
          title={rules
            .map((rule) => `${rule.name}: ${rule.description}`)
            .join("\n")}
        >
          {rules.map((rule) => rule.name).join(" · ")}
        </div>
      )}
      {!crown && <AutomaticDefenseOption />}
      <button
        type="button"
        className="button activity-button"
        disabled={!canAct}
        onClick={start}
      >
        {label}
      </button>
    </article>
  );
}

export function LegendDefenseCard() {
  const { game } = useGame();
  const begin = useBeginBattle();
  const challenger = game.pendingLegendChallenge();
  if (!challenger) return null;

  return (
    <article
      className="activity-card endgame elite-defense"
      style={css({ "--activity-accent": "#9c5044" })}
    >
      <div className="activity-head">ВЫЗОВ ВАШЕМУ ТИТУЛУ</div>
      <h3>{challenger.name}</h3>
      <p>
        Боец элиты пытается занять ваше место. При поражении вы поменяетесь
        позициями.
      </p>
      <div className="activity-levels">
        {CLASS_DEFINITIONS[challenger.classId].name} · уровень{" "}
        {challenger.level}
      </div>
      <div className="activity-state">
        {game.save.hero.autoResolveLegendChallenges
          ? "При выборе другого занятия защита будет рассчитана автоматически до смены дня."
          : "Смена дня заблокирована до защиты титула или включения авторасчёта."}
      </div>
      <button
        type="button"
        className="button activity-button"
        onClick={() => begin((current) => current.beginLegendDefense(true))}
      >
        Защитить титул
      </button>
    </article>
  );
}
