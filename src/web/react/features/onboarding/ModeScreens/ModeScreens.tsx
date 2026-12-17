import "../styles/threshold.css";
import { AppearanceEditor } from "../../equipment/components/Artwork/AppearanceEditor";
import { Scenery, Courtyard } from "../../../shared/ui/Courtyard";
import { useRef, useState } from "react";
import { CLASS_DEFINITIONS } from "../../../../../catalogs/WorldCatalog";
import type {
  HeroClass,
  HeroAppearance,
} from "../../../../../gameplay/core/WorldTypes";
import { useAppSelector, useGameStore } from "../../../app/state/GameContext";
import { Icon, Portrait } from "../../../shared/ui/Emblem";
import { SaveActions } from "../../settings/SaveActions";
import { ModeChoice } from "../ModeChoice/ModeChoice";

export function ModeScreen() {
  const store = useGameStore();
  return (
    <ModeChoice
      preferences={store.preferences}
      hasSave={store.hasSavedGame()}
      onChoose={(mode) => store.chooseMode(mode)}
    />
  );
}

export function CreationScreen() {
  const store = useGameStore();
  const error = useAppSelector((state) => {
    const last = state.effects[state.effects.length - 1];
    return last?.tone === "negative" ? last.description : null;
  });
  const [name, setName] = useState("");
  const [classId, setClassId] = useState<HeroClass>("Knight");
  const [editing, setEditing] = useState(false);
  const [appearance, setAppearance] = useState<HeroAppearance>({
    hairStyle: 0,
    faceStyle: 0,
  });
  const classes = Object.values(CLASS_DEFINITIONS);
  const selected = CLASS_DEFINITIONS[classId];
  const classButtons = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <main className="creation-screen" id="creation-screen">
      <Courtyard place="academy" />
      <form
        className="creation-paper guild-register"
        onSubmit={(event) => {
          event.preventDefault();
          store.createHero(name, classId, appearance);
        }}
      >
        <p className="eyebrow">НОВАЯ ЛЕТОПИСЬ</p>
        <h1>Кем вас запомнит арена?</h1>

        {error && (
          <p className="creation-error" role="alert">
            {error}
          </p>
        )}
        <div className="identity-fields">
          <label className="name-field">
            Имя героя
            <input
              autoFocus={window.matchMedia?.("(pointer: fine)").matches}
              required
              minLength={2}
              maxLength={20}
              autoComplete="off"
              placeholder="Введите имя"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>

          <button
            type="button"
            className="look-creation"
            aria-expanded={editing}
            onClick={() => setEditing(!editing)}
          >
            Внешность
          </button>
          {editing && (
            <AppearanceEditor
              classId={classId}
              appearance={appearance}
              onChange={setAppearance}
            />
          )}
        </div>
        <div
          className="class-choice"
          role="radiogroup"
          aria-label="Класс героя"
        >
          {classes.map((definition, index) => (
            <button
              type="button"
              role="radio"
              aria-checked={classId === definition.id}
              tabIndex={classId === definition.id ? 0 : -1}
              ref={(button) => {
                classButtons.current[index] = button;
              }}
              className={`class-option${classId === definition.id ? " selected" : ""}`}
              key={definition.id}
              onClick={() => setClassId(definition.id)}
              onKeyDown={(event) => {
                const offset =
                  event.key === "ArrowRight" || event.key === "ArrowDown"
                    ? 1
                    : event.key === "ArrowLeft" || event.key === "ArrowUp"
                      ? -1
                      : 0;
                if (!offset && event.key !== "Home" && event.key !== "End")
                  return;
                event.preventDefault();
                const next =
                  event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? classes.length - 1
                      : (index + offset + classes.length) % classes.length;
                setClassId(classes[next].id);
                classButtons.current[next]?.focus();
              }}
            >
              <Portrait
                id={definition.id}
                full
                appearance={classId === definition.id ? appearance : undefined}
              />
              <span className="class-copy">
                <strong>{definition.name}</strong>
              </span>
              {classId === definition.id && (
                <i>
                  <Icon name="check" size={14} />
                </i>
              )}
            </button>
          ))}
        </div>
        <section
          className="class-dossier"
          aria-live="polite"
          aria-label="Особенности класса"
        >
          <div className="dossier-picture" key={classId}>
            <Scenery place="academy" />
            <Portrait id={classId} full appearance={appearance} />
          </div>
          <div className="dossier-heading">
            <small>{selected.epithet}</small>
            <h2>{selected.name}</h2>
          </div>
          <p>{selected.passive}</p>
          <dl aria-label="Стартовые характеристики">
            {[
              ["Здоровье", selected.startingStats.health],
              ["Атака", selected.startingStats.attack],
              ["Защита", selected.startingStats.defense],
              ["Скорость", selected.startingStats.speed],
              ["Крит", selected.startingStats.crit + "%"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <footer className="creation-footer">
          <button
            type="button"
            className="plain-button"
            onClick={store.exitMode}
          >
            <Icon name="back" size={17} />К выбору режима
          </button>
          <button
            className="button primary"
            type="submit"
            disabled={name.trim().length < 2}
          >
            Начать путь <Icon name="arrow" size={18} />
          </button>
        </footer>
      </form>
    </main>
  );
}

export function SaveRecovery({
  error,
  conflict = false,
}: {
  error: string;
  conflict?: boolean;
}) {
  return (
    <main className="save-recovery-screen">
      <section className="save-recovery-card">
        <p className="eyebrow">
          {conflict ? "ИГРА ПРИОСТАНОВЛЕНА" : "СОХРАНЕНИЕ НЕ ПРОЧИТАНО"}
        </p>
        <h1>
          {conflict
            ? "Сохранение обновлено в другой вкладке"
            : "Летопись требует восстановления"}
        </h1>
        <p role="alert">{error}</p>
        <p>
          {conflict
            ? "Более свежая летопись защищена от перезаписи. Текущий прогресс этой вкладки можно скачать перед обновлением страницы."
            : "Ваши данные не удалены. Можно повторить чтение, восстановить резервную копию или загрузить экспортированный файл."}
        </p>
        <button className="button primary" onClick={() => location.reload()}>
          {conflict ? "Загрузить актуальную летопись" : "Попробовать снова"}
        </button>
        <SaveActions readOnly={conflict} />
      </section>
    </main>
  );
}
