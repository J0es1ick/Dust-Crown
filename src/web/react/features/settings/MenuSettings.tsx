import { useState, useSyncExternalStore } from "react";
import type { UiPreferencesStore } from "../../app/state/UiPreferences";
import { Modal } from "../../shared/ui/common";
import { ControlSettings } from "./SettingsPage";

export default function MenuSettings({
  preferences,
  onClose,
}: {
  preferences: UiPreferencesStore;
  onClose: () => void;
}) {
  const values = useSyncExternalStore(
    preferences.subscribe,
    preferences.getSnapshot,
  );
  const [failed, setFailed] = useState(false);
  return (
    <Modal
      id="settings-dialog"
      title="Настройки"
      eyebrow="ПЫЛЬ И КОРОНА"
      onClose={onClose}
      footer={
        <button className="button primary" onClick={onClose}>
          В главное меню
        </button>
      }
    >
      <div className="settings-content">
        {failed && (
          <p role="alert">Настройки действуют только в этой вкладке.</p>
        )}
        <ControlSettings
          preferences={values}
          update={(patch) => {
            try {
              preferences.update(patch);
              setFailed(false);
            } catch {
              setFailed(true);
            }
          }}
        />
      </div>
    </Modal>
  );
}
