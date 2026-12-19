import { FactionCards } from "../../components/FactionCards/FactionCards";
import { ControlBoard } from "../../components/ControlBoard/ControlBoard";
import { BannerContest } from "../../components/ControlBoard/BannerContest";
import { useState } from "react";
import { ARENAS } from "../../../../../../catalogs/WorldCatalog";

import { useGame } from "../../../../app/state/GameContext";
import { campaignStage } from "../../../../../../gameplay/progression/CampaignProgression";

export function ContractsPage({
  action,
  change,
}: {
  action: "factions" | "territory";
  change: (action: string) => void;
}) {
  const { game } = useGame();
  const [contest, setContest] = useState(false);
  const [ledger, show] = useState<"campaign" | "perks" | "control">("campaign");
  return (
    <>
      <div className="ledger-tabs">
        <button onClick={() => change("contracts")}>Доска заказов</button>
        {action === "factions" && (
          <>
            <button
              aria-pressed={ledger === "campaign"}
              onClick={() => show("campaign")}
            >
              Поручения
            </button>
            <button
              aria-pressed={ledger === "perks"}
              onClick={() => show("perks")}
            >
              Привилегии
            </button>
            <button
              aria-pressed={ledger === "control"}
              onClick={() => show("control")}
            >
              Влияние
            </button>
          </>
        )}
        <button onClick={() => change("oath")}>Клятвы</button>
        <button
          onClick={() =>
            change(action === "territory" ? "factions" : "territory")
          }
        >
          {action === "territory" ? "Фракции" : "Владения"}
        </button>
        <button onClick={() => setContest(true)}>Поединок за знамя</button>
      </div>
      {contest && (
        <BannerContest
          arenaId={ARENAS[campaignStage(game.save)].id}
          onClose={() => setContest(false)}
        />
      )}
      {action === "territory" ? (
        <ControlBoard />
      ) : (
        <FactionCards view={ledger} />
      )}
    </>
  );
}
