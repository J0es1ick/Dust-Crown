import { useEffect } from "react";
import {
  CreationScreen,
  SaveRecovery,
} from "../../features/onboarding/ModeScreens/ModeScreens";
import { LoadingScreen } from "../LoadingScreen/LoadingScreen";
import { WorldShell } from "../WorldShell/WorldShell";
import { useAppSelector, useGameStore } from "../state/GameContext";

export function ApplicationRouter({ newGame }: { newGame: boolean }) {
  const store = useGameStore();
  const mode = useAppSelector((state) => state.mode);
  const error = useAppSelector((state) => state.error);

  useEffect(() => {
    const timer = window.setTimeout(() => store.initialize(newGame), 0);
    const saveOnLeave = () => store.flush();
    const saveWhenHidden = () => {
      if (document.visibilityState === "hidden") store.flush();
    };
    window.addEventListener("pagehide", saveOnLeave);
    document.addEventListener("visibilitychange", saveWhenHidden);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", saveOnLeave);
      document.removeEventListener("visibilitychange", saveWhenHidden);
    };
  }, [store, newGame]);

  if (mode === "loading") return <LoadingScreen full />;
  if (mode === "creation") return <CreationScreen />;
  if (mode === "error" || mode === "conflict")
    return (
      <SaveRecovery
        error={error ?? "Неизвестная ошибка чтения."}
        conflict={mode === "conflict"}
      />
    );
  return (
    <WorldShell
      key={`${store.game!.save.hero.createdAt}-${store.game!.save.legacy.cycle}`}
    />
  );
}
