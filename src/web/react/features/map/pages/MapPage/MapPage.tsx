import {
  campaignStage,
  CAMPAIGN_STAGES,
} from "../../../../../../gameplay/progression/CampaignProgression";
import { LocationScene } from "../../components/MapShortcuts/LocationScene";
import {
  isPlace,
  isLocal,
  lockedReason,
  places,
} from "../../components/MapShortcuts/places";
import { ARENAS, DUNGEONS } from "../../../../../../catalogs/WorldCatalog";
import { useAppSelector, useGame } from "../../../../app/state/GameContext";

import { ActivityCard } from "../../components/ActivityCard/ActivityCard";
import { DuelSection } from "../../components/DuelSection/DuelSection";
import {
  HeroSummaryCard,
  KingdomMap,
} from "../../components/MapOverview/MapOverview";

import { RouteSection } from "../../components/RouteSection/RouteSection";
import { Training } from "../../components/Training/Training";

import { EndgameSection } from "../../components/EndgameSection/EndgameSection";
import { NewChronicleStatus } from "../../components/NewChronicleStatus/NewChronicleStatus";
import "../../styles/components.css";

export function MapPage() {
  const { game } = useGame();
  const stage = campaignStage(game.save);
  const requested = useAppSelector((state) => state.mapPlace);
  const activeSection =
    isPlace(requested) && isLocal(requested) && !lockedReason(game, requested)
      ? requested
      : undefined;
  const activity = !activeSection ? null : activeSection ===
    "daily-actions-section" ? (
    <Training yard />
  ) : activeSection === "duels-section" ? (
    <DuelSection view="duels" />
  ) : activeSection === "bosses-section" ? (
    <DuelSection view="bosses" />
  ) : activeSection === "tournaments-section" ? (
    <RouteSection
      id="tournaments-section"
      title="Календарь турниров"
      copy="Запишитесь заранее и займите место в сетке минимум из восьми бойцов."
    >
      <div className="activity-route arena-route" id="arena-route">
        {ARENAS.map(
          (arena, index) =>
            index <= stage && (
              <ActivityCard key={arena.id} activity={arena} index={index} />
            ),
        )}
      </div>
    </RouteSection>
  ) : activeSection === "dungeons-section" ? (
    <RouteSection
      id="dungeons-section"
      title="Данжи"
      copy="Открываются уровнем, днями мира и продвижением по аренам."
      className="dungeons-section"
    >
      <div className="activity-route dungeon-route" id="dungeon-route">
        {DUNGEONS.map(
          (dungeon, index) =>
            dungeon.requiredArena <= stage && (
              <ActivityCard key={dungeon.id} activity={dungeon} index={index} />
            ),
        )}
      </div>
    </RouteSection>
  ) : (
    <RouteSection
      id="endgame-section"
      title="Борьба за Корону"
      copy="Высшая лига, легендарные соперники и переход к следующей эпохе."
      className="endgame-section"
    >
      <EndgameSection />
    </RouteSection>
  );

  return (
    <div className="react-map-page campaign-map" data-stage={stage}>
      {activeSection ? (
        <div key={activeSection} className="realm-visit">
          <h1 className="realm-heading">{places[activeSection]}</h1>
          <LocationScene place={activeSection}>
            {activeSection === "duels-section" ? activity : null}
          </LocationScene>
          <div id="map-activity-panel">
            {activeSection !== "duels-section" && activity}
            {activeSection !== "daily-actions-section" && (
              <details className="campaign-training">
                <summary>Подготовка и ожидание турнира</summary>
                <Training />
              </details>
            )}
            {activeSection === "endgame-section" && <NewChronicleStatus />}
            {stage >= 3 && (
              <details className="realm-stats">
                <summary>Сводка героя</summary>
                <HeroSummaryCard />
              </details>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="realm-heading">
            <h1 aria-label="Карта окрестностей">
              {CAMPAIGN_STAGES[stage].title}
            </h1>
            <span>
              Арена {stage + 1} из {ARENAS.length}
            </span>
          </div>
          <KingdomMap />
        </>
      )}
    </div>
  );
}
