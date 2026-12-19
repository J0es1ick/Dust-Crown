import { useGameStore, useUiPreferences } from "../../app/state/GameContext";
import type { UiPreferences } from "../../app/state/UiPreferences";

export function BattleSpeedSelect({
  id,
  descriptionId,
  disabled = false,
}: {
  id?: string;
  descriptionId?: string;
  disabled?: boolean;
}) {
  const store = useGameStore();
  const preferences = useUiPreferences();
  return (
    <SpeedSelect
      id={id}
      descriptionId={descriptionId}
      disabled={disabled}
      value={preferences.battleSpeed}
      onChange={(battleSpeed) => {
        try {
          store.preferences.update({ battleSpeed });
        } catch {
          store.fail(
            new Error(
              "Скорость изменена, но браузер не разрешил сохранить её для следующего запуска.",
            ),
            "Настройка не сохранена",
          );
        }
      }}
    />
  );
}
export function SpeedSelect({
  id,
  descriptionId,
  disabled,
  value,
  onChange,
}: {
  id?: string;
  descriptionId?: string;
  disabled?: boolean;
  value: UiPreferences["battleSpeed"];
  onChange: (value: UiPreferences["battleSpeed"]) => void;
}) {
  return (
    <select
      id={id}
      aria-label={id ? undefined : "Скорость боя"}
      aria-describedby={descriptionId}
      value={value}
      disabled={disabled}
      onChange={(event) =>
        onChange(Number(event.target.value) as UiPreferences["battleSpeed"])
      }
    >
      <option value={900}>Медленно</option>
      <option value={450}>Обычно</option>
      <option value={160}>Быстро</option>
    </select>
  );
}
