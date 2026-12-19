import { Company, Courtyard } from "../../shared/ui/Courtyard";
import {
  useEffect,
  useState,
  useSyncExternalStore,
  lazy,
  Suspense,
} from "react";
import { createBrowserStorage } from "../../app/state/BrowserStorage";
import {
  applyAppearance,
  UiPreferencesStore,
  UI_PREFERENCES_KEY,
} from "../../app/state/UiPreferences";
import { Crest, Icon } from "../../shared/ui/Emblem";

const MenuSettings = lazy(() => import("../settings/MenuSettings"));

function MenuControls({ preferences }: { preferences: UiPreferencesStore }) {
  const snapshot = useSyncExternalStore(
    preferences.subscribe,
    preferences.getSnapshot,
    preferences.getSnapshot,
  );
  const { soundMuted } = snapshot;
  useEffect(() => applyAppearance(snapshot), [snapshot]);
  const [fullscreen, setFullscreen] = useState(
    Boolean(document.fullscreenElement),
  );
  const [error, setError] = useState("");
  useEffect(() => {
    const sync = () => setFullscreen(Boolean(document.fullscreenElement));
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === UI_PREFERENCES_KEY) preferences.reload();
    };
    document.addEventListener("fullscreenchange", sync);
    window.addEventListener("storage", onStorage);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      window.removeEventListener("storage", onStorage);
    };
  }, [preferences]);
  const audioLabel = soundMuted ? "Включить звук" : "Выключить звук";
  const screenLabel = fullscreen
    ? "Выйти из полноэкранного режима"
    : "На весь экран";
  return (
    <div className="menu-controls">
      {error && <span role="status">{error}</span>}
      <button
        type="button"
        aria-label={audioLabel}
        title={audioLabel}
        onClick={() => {
          try {
            preferences.update({ soundMuted: !soundMuted });
            setError("");
          } catch {
            setError("Не удалось сохранить настройку звука");
          }
        }}
      >
        <Icon name={soundMuted ? "muted" : "sound"} />
      </button>
      {document.fullscreenEnabled && (
        <button
          type="button"
          aria-label={screenLabel}
          title={screenLabel}
          onClick={async () => {
            try {
              if (document.fullscreenElement) await document.exitFullscreen();
              else await document.documentElement.requestFullscreen();
              setError("");
            } catch {
              setError("Полный экран недоступен");
            }
          }}
        >
          <Icon name={fullscreen ? "exit" : "enter"} />
        </button>
      )}
    </div>
  );
}

const letters: Record<string, string[]> = {
  П: ["11111", "10001", "10001", "10001", "10001", "10001", "10001"],
  Ы: ["100001", "100001", "100001", "111001", "100101", "100101", "111001"],
  Л: ["01111", "01001", "01001", "01001", "01001", "01001", "10001"],
  Ь: ["10000", "10000", "10000", "11110", "10001", "10001", "11110"],
  И: ["10001", "10001", "10011", "10101", "11001", "10001", "10001"],
  К: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  О: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  Р: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Н: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  А: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
};
function TitleLetters() {
  let x = 2;
  const paths = Array.from("ПЫЛЬ И КОРОНА", (symbol) => {
    if (symbol === " ") {
      x += 3;
      return "";
    }
    const rows = letters[symbol];
    const path = rows
      .map((row, y) =>
        Array.from(row, (cell, col) =>
          cell === "1" ? "M" + (x + col) + " " + (y + 2) + "h1v1h-1z" : "",
        ).join(""),
      )
      .join("");
    x += rows[0].length + 1.5;
    return path;
  });
  return (
    <svg
      className="game-title"
      viewBox={"0 0 " + (x + 1) + " 12"}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {paths.map((path, i) => (
        <g key={i}>
          <path
            fill="#243042"
            stroke="#243042"
            strokeWidth="1.55"
            transform="translate(0 1)"
            d={path}
          />
          <path fill="#243042" stroke="#243042" strokeWidth="1.55" d={path} />
          <path fill="#a96c41" transform="translate(0 0.8)" d={path} />
          <path fill={i > 4 ? "#ffcd70" : "#fff7dd"} d={path} />
        </g>
      ))}
    </svg>
  );
}
export function MainMenu({
  hasSave,
  start,
}: {
  hasSave: boolean;
  start: (action: "continue" | "new") => void;
}) {
  const [settings] = useState(
    () => new UiPreferencesStore(createBrowserStorage()),
  );
  const [open, setOpen] = useState(false);
  return (
    <main className="title-scene" id="mode-screen">
      <Courtyard>
        <Company
          featured
          members={[
            "Wizard",
            "Archer",
            "Knight",
            "Monk",
            "Swordsman",
            "Gunsmith",
          ]}
        />
      </Courtyard>
      <MenuControls preferences={settings} />
      <div className="title-menu">
        <h1 className="title-lockup" aria-label="Пыль и Корона">
          <Crest />
          <TitleLetters />
        </h1>
        <nav className="title-actions" aria-label="Главное меню">
          <button
            className={hasSave ? "featured" : ""}
            disabled={!hasSave}
            onClick={() => start("continue")}
          >
            <Icon name="chronicle" size={24} />
            Продолжить игру
          </button>
          <button
            className={!hasSave ? "featured" : ""}
            onClick={() => start("new")}
          >
            <Icon name="duel" size={24} />
            Начать новую игру
          </button>
          <button onClick={() => setOpen(true)}>
            <Icon name="settings" size={24} />
            Настройки
          </button>
        </nav>
      </div>
      {open && (
        <Suspense fallback={<span role="status">Открываем настройки…</span>}>
          <MenuSettings preferences={settings} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </main>
  );
}
