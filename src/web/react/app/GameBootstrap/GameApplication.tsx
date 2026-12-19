import { useEffect, useState } from "react";
import { App, AppErrorBoundary } from "../App";
import { GameStore } from "../state/GameStore";
import { GameProvider } from "../state/GameContext";
import { createBrowserStorage } from "../state/BrowserStorage";
import { CampaignSession } from "./CampaignSession";

type Startup = { action: "new" | "continue"; onMenu: () => void };
function GameRuntime({ action, onMenu }: Startup) {
  const [store] = useState(
    () =>
      new GameStore(
        createBrowserStorage(),
        () =>
          new Worker(
            new URL(
              "../../../../gameplay/save/WorldSaveWorker",
              import.meta.url,
            ),
            { type: "module" },
          ),
        onMenu,
      ),
  );
  useEffect(() => () => store.dispose(), [store]);
  return (
    <GameProvider store={store}>
      <AppErrorBoundary store={store}>
        <App newGame={action === "new"} />
      </AppErrorBoundary>
    </GameProvider>
  );
}

export default function GameApplication(props: Startup) {
  return (
    <CampaignSession>
      <GameRuntime {...props} />
    </CampaignSession>
  );
}
