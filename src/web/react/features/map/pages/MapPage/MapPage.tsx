import {
  campaignStage,
  CAMPAIGN_STAGES,
} from "../../../../../../gameplay/progression/CampaignProgression";
import { ARENAS } from "../../../../../../catalogs/WorldCatalog";
import { useGame } from "../../../../app/state/GameContext";
import { KingdomMap } from "../../components/MapOverview/MapOverview";
import "../../styles/components.css";

export function MapPage() {
  const { game } = useGame();
  const stage = campaignStage(game.save);
  return (
    <div className="react-map-page campaign-map" data-stage={stage}>
      <div className="realm-heading">
        <h1 aria-label="Карта окрестностей">{CAMPAIGN_STAGES[stage].title}</h1>
        <span>
          Арена {stage + 1} из {ARENAS.length}
        </span>
      </div>
      <KingdomMap />
    </div>
  );
}
