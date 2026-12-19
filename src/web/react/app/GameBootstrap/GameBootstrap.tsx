import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { LoadingScreen } from "../LoadingScreen/LoadingScreen";
import { MainMenu } from "../../features/onboarding/MainMenu";
import { hasCampaign } from "../state/StorageKeys";

const GameApplication = lazy(() => import("./GameApplication"));

class RuntimeBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <main className="mode-screen">
          <section className="mode-paper">
            <h1>Не удалось загрузить игру</h1>
            <p role="alert">
              Проверьте соединение и обновите страницу. Сохранение не удалено.
            </p>
            <button
              className="button primary"
              onClick={() => location.reload()}
            >
              Повторить загрузку
            </button>
          </section>
        </main>
      );
    return this.props.children;
  }
}

function campaignAvailable() {
  try {
    return hasCampaign(localStorage);
  } catch {
    return true;
  }
}

export function GameBootstrap() {
  const [action, start] = useState<"new" | "continue" | null>(() =>
    location.hash.startsWith("#/") ? "continue" : null,
  );
  const [hasSave, refresh] = useState(campaignAvailable);
  useEffect(() => {
    const sync = () => refresh(campaignAvailable());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const menu = () => {
    history.replaceState(null, "", location.pathname + location.search);
    refresh(campaignAvailable());
    start(null);
  };
  return (
    <RuntimeBoundary>
      {action ? (
        <Suspense fallback={<LoadingScreen full />}>
          <GameApplication action={action} onMenu={menu} />
        </Suspense>
      ) : (
        <MainMenu hasSave={hasSave} start={start} />
      )}
    </RuntimeBoundary>
  );
}
