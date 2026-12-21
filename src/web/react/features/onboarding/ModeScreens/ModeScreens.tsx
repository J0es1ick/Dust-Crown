import "../styles/threshold.css";
import { AppearanceEditor } from "../../equipment/components/Artwork/AppearanceEditor";
import { Archway, Dust, Seal } from "../NightWatch";
import "../styles/oath.css";
import { useRef, useState, useEffect } from "react";
import { CLASS_DEFINITIONS } from "../../../../../catalogs/WorldCatalog";
import type {
  HeroClass,
  HeroAppearance,
} from "../../../../../gameplay/core/WorldTypes";
import {
  useAppSelector,
  useGameStore,
  useUiPreferences,
} from "../../../app/state/GameContext";
import { Icon, Portrait } from "../../../shared/ui/Emblem";
import { SaveActions } from "../../settings/SaveActions";
const legend = [
  "В Нижнем городе утро начинается с удара колокола.",
  "На первый удар выходят бойцы. На второй писарь вычёркивает имена проигравших.",
  "Но в его книге есть одна строка, которую никто не смеет зачеркнуть.",
];

export function CreationScreen() {
  const store = useGameStore();
  const error = useAppSelector((state) => {
    const last = state.effects[state.effects.length - 1];
    return last?.tone === "negative" ? last.description : null;
  });
  const [name, setName] = useState("");
  const [prologue, setPrologue] = useState(true);
  const [lines, reveal] = useState(1);
  const reduced =
    useUiPreferences().reducedMotion ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const asking = reduced || lines > legend.length;
  useEffect(() => {
    if (!prologue || asking) return;
    const timer = window.setTimeout(
      () => reveal(lines + 1),
      lines === 1 ? 2200 : 3100,
    );
    return () => window.clearTimeout(timer);
  }, [lines, prologue, asking]);
  const [classId, setClassId] = useState<HeroClass>("Knight");
  const [editing, setEditing] = useState(false);
  const [appearance, setAppearance] = useState<HeroAppearance>({
    hairStyle: 0,
    faceStyle: 0,
  });
  const classes = Object.values(CLASS_DEFINITIONS);
  const selected = CLASS_DEFINITIONS[classId];
  const classButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const input = (focus: boolean) => (
    <input
      aria-label="Имя героя"
      required
      minLength={2}
      maxLength={20}
      autoComplete="off"
      autoFocus={focus && window.matchMedia?.("(pointer: fine)").matches}
      placeholder="Введите имя"
      value={name}
      onChange={(event) => setName(event.target.value)}
    />
  );
  if (prologue)
    return (
      <main
        className="first-ink"
        onClick={() => {
          if (!asking) reveal(lines + 1);
        }}
      >
        <div className="ink-script">
          <Seal />
          <div aria-live="polite">
            {legend.map((line, i) => (
              <p
                key={line}
                style={{
                  visibility: asking || i < lines ? "visible" : "hidden",
                }}
              >
                {asking || i < lines ? <span>{line}</span> : line}
              </p>
            ))}
          </div>
          {asking && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (name.trim().length >= 2) setPrologue(false);
              }}
            >
              <h1>Как тебя зовут, герой?</h1>
              {input(true)}
              <button type="submit" disabled={name.trim().length < 2}>
                Это моё имя <span>▸</span>
              </button>
            </form>
          )}
        </div>
        <footer onClick={(e) => e.stopPropagation()}>
          <button onClick={store.mainMenu}>Главное меню</button>
          {!asking && (
            <button autoFocus onClick={() => reveal(legend.length + 1)}>
              К имени ▸
            </button>
          )}
        </footer>
      </main>
    );
  return (
    <main id="hero-oath">
      <div className="oath-hall" aria-hidden="true">
        <Archway />
      </div>
      <Dust />
      <div className="oath-stage class-dossier" aria-label="Облик героя">
        <div className="oath-effigy" key={classId}>
          <Portrait id={classId} full appearance={appearance} />
        </div>
        <div className="oath-inscription">
          <small>{selected.name}</small>
          <strong>{name.trim() || "Безымянный"}</strong>
        </div>
      </div>
      <form
        className="oath-panel"
        onSubmit={(event) => {
          event.preventDefault();
          store.createHero(name, classId, appearance);
        }}
      >
        <div className="oath-folio">
          <header>
            <span>Первая летопись</span>
            <h1>Кем вас запомнит арена?</h1>
          </header>
          {error && (
            <p className="creation-error" role="alert">
              {error}
            </p>
          )}
          <div className="oath-name">
            <label>
              <span>Имя героя</span>
              {input(!name)}
            </label>
            <button
              type="button"
              className="look-creation"
              aria-expanded={editing}
              onClick={() => setEditing(!editing)}
            >
              {editing ? "К классу" : "Внешность"}
            </button>
          </div>
          {editing ? (
            <section className="oath-portrait">
              <h2>Внешность</h2>
              <AppearanceEditor
                classId={classId}
                appearance={appearance}
                onChange={setAppearance}
              />
            </section>
          ) : (
            <>
              <div
                className="oath-classes"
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
                    className={`oath-class${classId === definition.id ? " selected" : ""}`}
                    key={definition.id}
                    onClick={() => setClassId(definition.id)}
                    onKeyDown={(event) => {
                      const offset =
                        event.key === "ArrowRight" || event.key === "ArrowDown"
                          ? 1
                          : event.key === "ArrowLeft" || event.key === "ArrowUp"
                            ? -1
                            : 0;
                      if (
                        !offset &&
                        event.key !== "Home" &&
                        event.key !== "End"
                      )
                        return;
                      event.preventDefault();
                      const next =
                        event.key === "Home"
                          ? 0
                          : event.key === "End"
                            ? classes.length - 1
                            : (index + offset + classes.length) %
                              classes.length;
                      setClassId(classes[next].id);
                      classButtons.current[next]?.focus();
                    }}
                  >
                    <Portrait id={definition.id} />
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
                className="oath-skill"
                aria-live="polite"
                aria-label="Особенности класса"
              >
                <h2>
                  {selected.name} <small> · {selected.epithet}</small>
                </h2>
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
            </>
          )}
          <footer>
            <button type="button" onClick={store.mainMenu}>
              Главное меню
            </button>
            <SaveActions importOnly />
            <button
              className="oath-begin"
              type="submit"
              disabled={name.trim().length < 2}
            >
              Начать путь <Icon name="arrow" size={18} />
            </button>
          </footer>
        </div>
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
