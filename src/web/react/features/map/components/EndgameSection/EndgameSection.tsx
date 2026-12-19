import { ENDGAME_ACTIVITIES } from "../../../../../../catalogs/WorldCatalog";
import { CrownSeasonOverview } from "../CrownSeasonOverview/CrownSeasonOverview";
import {
  EndgameActivityCard,
  LegendAdvice,
  LegendDefenseCard,
} from "../EliteChallenges/EliteChallenges";
import { useGame } from "../../../../app/state/GameContext";
import { useBeginBattle } from "../../../../app/state/useBeginBattle";

export function LegacyChampionActions() {
  const { game, navigate } = useGame();
  const begin = useBeginBattle();
  const archiveCount = game.save.legacy.archives.length;
  if (!archiveCount) return null;
  const legacy = game.legacyChampionAvailability();

  return (
    <section className="endgame-legacy-actions paper-panel">
      <div>
        <p className="eyebrow">ГЕРОИ ПРОШЛЫХ ЭПОХ</p>
        <h3>След прежних летописей</h3>
        <p>
          Архив хранит завершённые судьбы, а достойного чемпиона прошлого можно
          снова встретить в бою.
        </p>
      </div>
      <div>
        <button
          type="button"
          className="button"
          onClick={() => navigate("history", "epoch-history-view")}
        >
          Архив эпох · {archiveCount}
        </button>
        <button
          type="button"
          className="button primary"
          disabled={!legacy.unlocked}
          title={legacy.reason}
          onClick={() => begin((current) => current.beginLegacyChampion())}
        >
          {legacy.unlocked ? "Вызвать героя прошлого" : "Вызов пока закрыт"}
        </button>
      </div>
    </section>
  );
}

export function EndgameSection({
  view = "all",
}: {
  view?: "all" | "league" | "challenges";
}) {
  const { game } = useGame();
  const target = game.currentLegendTarget();
  const challenger = game.pendingLegendChallenge();
  return (
    <>
      <div className="activity-route endgame-route" id="endgame-route">
        {view === "all" && <CrownSeasonOverview />}
        {ENDGAME_ACTIVITIES.filter(
          (a) =>
            view === "all" || (a.id === "crown-league") === (view === "league"),
        ).map((activity) => (
          <EndgameActivityCard key={activity.id} activity={activity} />
        ))}
        {view === "league" && <CrownSeasonOverview />}
        {view !== "league" && <LegendDefenseCard />}
        {view !== "league" && target && (
          <LegendAdvice key={target.id} enemy={target} />
        )}
        {view !== "league" && challenger && challenger.id !== target?.id && (
          <LegendAdvice key={challenger.id} enemy={challenger} />
        )}
      </div>
      {view === "all" && <LegacyChampionActions />}
    </>
  );
}
