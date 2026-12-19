import type { Facing } from "../../components/Artwork/useProjection";
import { FIGHTER_SCARS } from "../../../../../../catalogs/WorldExpansionCatalog";
import { Armory } from "./Armory";
import { HeroHistory } from "../../components/HeroHistory/HeroHistory";
import { AppearanceEditor } from "../../components/Artwork/AppearanceEditor";
import { Courtyard } from "../../../../shared/ui/Courtyard";
import { campaignStage } from "../../../../../../gameplay/progression/CampaignProgression";
import { useMemo, useState } from "react";
import {
  CLASS_DEFINITIONS,
  EQUIPMENT_SETS,
  RARITY_LABELS,
  SLOT_LABELS,
} from "../../../../../../catalogs/WorldCatalog";
import { CombatStats } from "../../components/EquipmentShared/CombatStats";
import {
  CLASS_CHANGE_GOLD_COST,
  CLASS_CHANGE_MARK_COST,
} from "../../../../../../gameplay/core/WorldGame";
import type {
  EquipmentSlot,
  HeroClass,
} from "../../../../../../gameplay/core/WorldTypes";
import {
  useGame,
  useUiPreferences,
  useUpdatePreferences,
} from "../../../../app/state/GameContext";
import { Modal, PageHeading } from "../../../../shared/ui/common";
import {
  equipmentItemsForLoadout,
  findBestEquipmentLoadout,
} from "../../../../../../gameplay/equipment/EquipmentLoadout";
import { CharacterArt, EquipmentArt } from "../../components/Artwork/Artwork";

import { itemName, number, statsText } from "../../utils/model";
import { useEquipment } from "../../components/EquipmentShared/EquipmentShared";

type HeroSection = "equipment" | "history";

function sentenceCase(value: string): string {
  return value ? `${value[0].toUpperCase()}${value.slice(1)}` : value;
}

function ClassChangeDialog({ onClose }: { onClose: () => void }) {
  const { game, act, notify, queueLoot } = useGame();
  const hero = game.save.hero;
  const classes = Object.values(CLASS_DEFINITIONS).filter(
    (definition) => definition.id !== hero.classId,
  );
  const mastered = game.save.eraChallengeProgress.masteredClassIds;
  const task = game
    .newGamePlusStatus()
    .requirements.some((r) => r.id === "epoch-goal-many-schools" && !r.met);
  const [selected, setSelected] = useState<HeroClass>(
    () =>
      (task && classes.find((c) => !mastered.includes(c.id))?.id) ||
      classes[0].id,
  );
  const choice =
    classes.find((entry) => entry.id === selected)?.id ?? classes[0].id;
  const preview = useMemo(() => {
    const candidate = { ...hero, classId: choice };
    return equipmentItemsForLoadout(
      candidate,
      findBestEquipmentLoadout(candidate),
    );
  }, [hero, choice]);
  const availability = game.classChangeAvailability();
  const change = () => {
    const previousIds = new Set(hero.inventory.map((item) => item.id));
    const equipmentBefore = { ...hero.equipped };
    const completed = act((world) => {
      world.changeHeroClass(choice);
      return true;
    });
    if (completed) {
      const newItems = game.save.hero.inventory.filter(
        (item) => !previousIds.has(item.id),
      );
      if (newItems.length) queueLoot(newItems, equipmentBefore);
      notify({
        eyebrow: "НОВАЯ СПЕЦИАЛИЗАЦИЯ",
        title: CLASS_DEFINITIONS[choice].name,
        description:
          "Класс изменён. Навыки и подходящее снаряжение собраны заново.",
        symbol: "✦",
        tone: "legendary",
        sound: "reputation",
      });
      onClose();
    }
  };
  return (
    <Modal
      id="class-change-layer"
      className="class-change-layer"
      title="Сменить класс"
      eyebrow="НОВАЯ СПЕЦИАЛИЗАЦИЯ"
      onClose={onClose}
      footer={
        <div className="class-change-dialog-actions">
          <button type="button" className="button" onClick={onClose}>
            Отмена
          </button>
          <button
            className="button primary"
            type="button"
            disabled={!availability.unlocked}
            onClick={change}
          >
            Сменить за {number.format(CLASS_CHANGE_GOLD_COST)} ¤ ·{" "}
            {CLASS_CHANGE_MARK_COST} печ.
          </button>
        </div>
      }
    >
      <div className="class-change-dialog-copy">
        <p>
          Уровень, рейтинг, история и инвентарь сохраняются. Несовместимые
          предметы снимаются, навыки нового класса подбираются заново.
        </p>
        <strong>{availability.reason}</strong>
      </div>
      <div className="class-change-controls">
        <label htmlFor="hero-class-choice">Новый класс</label>
        <select
          id="hero-class-choice"
          value={choice}
          aria-label="Новый класс"
          onChange={(event) => setSelected(event.target.value as HeroClass)}
        >
          {classes.map((definition) => (
            <option key={definition.id} value={definition.id}>
              {definition.name} — {sentenceCase(definition.epithet)}
              {task && mastered.includes(definition.id) ? " · зачтено" : ""}
            </option>
          ))}
        </select>
        <div className="class-exhibition">
          <Courtyard place="academy" />
          <CharacterArt
            className="class-stand"
            classId={choice}
            items={preview}
            marks={hero.scarIds}
            appearance={hero.appearance}
          />
          <span>Из вашего инвентаря · {preview.length} из 6</span>
        </div>
        <article>
          {task && (
            <b>
              {mastered.includes(choice)
                ? "Уже зачтено в «Множестве школ»"
                : !mastered.includes(hero.classId)
                  ? "За текущий класс ещё нет победы. Сохраните печати и выиграйте им бой."
                  : "Победа за этот класс продвинет «Множество школ»"}
            </b>
          )}
          <div>
            <strong>{sentenceCase(CLASS_DEFINITIONS[choice].epithet)}</strong>
            <p>{CLASS_DEFINITIONS[choice].passive}</p>
          </div>
        </article>
      </div>
    </Modal>
  );
}

function HeroClassSummary({ onChange }: { onChange: () => void }) {
  const { game } = useGame();
  const { hero } = useEquipment();
  const definition = CLASS_DEFINITIONS[hero.classId];
  const availability = game.classChangeAvailability();

  return (
    <section className="hero-class-summary paper-panel" id="class-change-panel">
      <div className="hero-class-identity">
        <strong>{hero.name}</strong>
        <span>
          {definition.name} · уровень {hero.level}
        </span>
      </div>
      {campaignStage(game.save) >= 3 && (
        <div className="hero-class-action">
          <button type="button" className="button" onClick={onChange}>
            ⇄ Сменить класс
          </button>
          <small>
            {availability.unlocked
              ? `Смен класса: ${hero.classChanges}`
              : availability.reason}
          </small>
        </div>
      )}
    </section>
  );
}

const bearings: readonly [Facing, string][] = [
  ["front", "Спереди"],
  ["quarterRight", "Три четверти вправо"],
  ["right", "Профиль вправо"],
  ["rearRight", "Сзади в три четверти вправо"],
  ["back", "Сзади"],
  ["rearLeft", "Сзади в три четверти влево"],
  ["side", "Профиль влево"],
  ["diagonal", "Три четверти влево"],
];

export function HeroPage({ section = "equipment" }: { section?: HeroSection }) {
  const { hideHelmet } = useUiPreferences();
  const update = useUpdatePreferences();
  const { game, act, openDialog } = useGame();
  const { hero, equipped, byId } = useEquipment();
  const [angle, setAngle] = useState(0);
  const [walking, walk] = useState(false);
  const [facing, viewName] = bearings[angle];
  const turn = (step: -1 | 1) =>
    setAngle((current) => (current + step + bearings.length) % bearings.length);
  const [inspect, inspectMarks] = useState(false);
  const [hideWeapons, setHideWeapons] = useState(false);
  const mountName =
    hero.classId === "Swordsman"
      ? "ножны"
      : hero.classId === "Gunsmith"
        ? "кобуры"
        : "оружие";
  const [classChangeOpen, setClassChangeOpen] = useState(false);
  const features = game.fighterFeatures(hero);
  if (section === "history")
    return (
      <section className="page active equipment-page" id="page-hero">
        <HeroHistory />
      </section>
    );
  return (
    <section className="page active equipment-page armory" id="page-hero">
      <PageHeading eyebrow="Оружейная" title="Ваш герой">
        <button
          type="button"
          className="plain-button"
          onClick={() =>
            document.getElementById("worn-designs")?.scrollIntoView()
          }
        >
          Снаряжение
        </button>
        <button
          type="button"
          className="plain-button"
          onClick={() =>
            document.getElementById("visual-stats")?.scrollIntoView()
          }
        >
          В бою
        </button>
        <button
          type="button"
          className="plain-button"
          onClick={() =>
            document.getElementById("appearance")?.scrollIntoView()
          }
        >
          Внешность
        </button>
      </PageHeading>
      {classChangeOpen && (
        <ClassChangeDialog onClose={() => setClassChangeOpen(false)} />
      )}
      <div className="hero-visual-layout">
        <section className="character-showcase">
          <Armory />
          <div className="helmet-toggle">
            {hero.scarIds.length > 0 && (
              <button
                className="inspect-scars"
                type="button"
                aria-pressed={inspect}
                onClick={() => inspectMarks(!inspect)}
              >
                {inspect ? "В броне" : "Осмотр"}
              </button>
            )}
            <label>
              <input
                type="checkbox"
                checked={hideHelmet}
                onChange={(event) =>
                  update({ hideHelmet: event.target.checked })
                }
              />
              Скрыть шлем
            </label>
            {!inspect &&
              equipped.some(
                (item) => item.slot === "weapon" || item.slot === "offhand",
              ) && (
                <button
                  type="button"
                  className="hide-weapons"
                  aria-pressed={hideWeapons}
                  onClick={() => setHideWeapons(!hideWeapons)}
                >
                  {hideWeapons ? "Показать" : "Скрыть"} {mountName}
                </button>
              )}
          </div>
          <CharacterArt
            id="paper-doll"
            className={walking ? "paper-doll is-walking" : undefined}
            facing={facing}
            classId={hero.classId}
            items={
              inspect
                ? []
                : hideWeapons
                  ? equipped.filter(
                      (item) =>
                        item.slot !== "weapon" && item.slot !== "offhand",
                    )
                  : equipped
            }
            marks={hero.scarIds}
            appearance={hero.appearance}
          />
          <div className="figure-actions">
            <div className="turntable" role="group" aria-label="Ракурс героя">
              <button
                type="button"
                aria-label="Повернуть влево"
                title="Повернуть влево"
                onClick={() => turn(-1)}
              >
                <span className="turn-arrow" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-pressed={facing === "front"}
                onClick={() => setAngle(0)}
              >
                Спереди
              </button>
              <button
                type="button"
                aria-label="Повернуть вправо"
                title="Повернуть вправо"
                onClick={() => turn(1)}
              >
                <span className="turn-arrow" aria-hidden="true" />
              </button>
              <span className="turn-status" role="status">
                {viewName}
              </span>
            </div>
            <button
              type="button"
              className="walk-preview"
              aria-pressed={walking}
              onClick={() => walk(!walking)}
            >
              Ходьба
            </button>
          </div>
        </section>
        <HeroClassSummary onChange={() => setClassChangeOpen(true)} />
        <section className="worn-designs" id="worn-designs">
          <h2>Надетые предметы</h2>
          <p>Выберите ячейку, чтобы примерить другую вещь.</p>
          {(
            [
              "head",
              "chest",
              "hands",
              "feet",
              "weapon",
              "offhand",
            ] as EquipmentSlot[]
          ).map((slot) => {
            const item = byId.get(hero.equipped[slot] ?? "");
            const setName = item?.setId
              ? EQUIPMENT_SETS.find((set) => set.id === item.setId)?.name
              : undefined;
            return (
              <article
                key={slot}
                data-slot={slot}
                className={`worn-item ${item?.rarity ?? "empty"}`}
              >
                <button
                  type="button"
                  className="worn-item-choice"
                  aria-label={`Выбрать предмет: ${SLOT_LABELS[slot]}`}
                  onClick={() => openDialog({ kind: "equipment", slot })}
                >
                  {item ? (
                    <EquipmentArt
                      item={item}
                      slot={slot}
                      classId={hero.classId}
                      className="gear-swatch equipment-art"
                    />
                  ) : (
                    <span className="gear-swatch empty-slot" />
                  )}
                  <span>
                    <small>{SLOT_LABELS[slot]}</small>
                    <strong>
                      {item ? itemName(item) : "Ничего не надето"}
                    </strong>
                    <span className="worn-item-description">
                      {item
                        ? `${RARITY_LABELS[item.rarity]} · ${statsText(item.stats)}${setName ? ` · комплект ${setName}` : ""}`
                        : "Слот не даёт характеристик."}
                    </span>
                  </span>
                </button>
                {item && (
                  <button
                    type="button"
                    className="small-button unequip-inline"
                    aria-label={`Снять: ${SLOT_LABELS[slot]}`}
                    onClick={(event) => {
                      act((world) => world.unequip(slot));
                      event.currentTarget.parentElement
                        ?.querySelector<HTMLButtonElement>(".worn-item-choice")
                        ?.focus();
                    }}
                  >
                    Снять
                  </button>
                )}
              </article>
            );
          })}
        </section>
        <aside className="paper-panel visual-stats" id="visual-stats">
          <div>
            <p className="eyebrow">ОБРАЗ В БОЮ</p>
            <h2>{sentenceCase(CLASS_DEFINITIONS[hero.classId].epithet)}</h2>
            <CombatStats />
            <p className="passive">{CLASS_DEFINITIONS[hero.classId].passive}</p>
          </div>
          <div className="fighter-feature-list">
            <strong>Черты и последствия</strong>
            {features.map((feature) => (
              <div key={feature.id}>
                <small>{feature.kind}</small>
                <b>{feature.name}</b>
                <span>{feature.description}</span>
                {statsText(feature.stats) && (
                  <em className="feature-stat-line">
                    {statsText(feature.stats)}
                  </em>
                )}
              </div>
            ))}
            {hero.injuries.map((injury) => (
              <div className="injury" key={injury.id}>
                <small>ТРАВМА · {injury.remainingDays} ДН.</small>
                <b>{injury.name}</b>
                <span>{injury.description}</span>
                <em className="feature-stat-line">{statsText(injury.stats)}</em>
              </div>
            ))}
            {!features.length && !hero.injuries.length && (
              <p>Постоянных черт и травм пока нет.</p>
            )}
          </div>
          <div className="appearance-editor" id="appearance">
            <strong>Внешность</strong>{" "}
            {hero.scarIds.length > 0 && (
              <div className="scar-register">
                {FIGHTER_SCARS.filter((s) => hero.scarIds.includes(s.id)).map(
                  (s) => (
                    <div key={s.id}>
                      <svg
                        viewBox="0 0 16 16"
                        shapeRendering="crispEdges"
                        aria-hidden="true"
                      >
                        <path
                          fill="#d58c60"
                          d="M4 1h8v2h2v3h1v7h-3v2H3v-2H1V6h1V3h2z"
                        />
                        <path fill="#ffcca0" d="M4 3h7v2h2v7H3V5h1z" />
                        <path
                          fill="#903d37"
                          d={
                            s.id === "scar-brow"
                              ? "M3 7h9v2H3zm6-4h2v3H9v2H7v4H5V9h2V6h2z"
                              : s.id === "scar-ribs"
                                ? "M3 5h8v1H3zm1 3h7v1H4zm2 3h5v1H6z"
                                : s.id === "scar-shoulder"
                                  ? "M4 4h3v2h3V4h2v2h-2v3h2v2h-2V9H7v3H5V9h2V6H4z"
                                  : "M4 11V9h2V7h2V5h3v2H9v2H7v2z"
                          }
                        />
                      </svg>
                      {s.name}
                    </div>
                  ),
                )}
              </div>
            )}
            <AppearanceEditor
              classId={hero.classId}
              marks={hero.scarIds}
              appearance={hero.appearance}
              onChange={(appearance) =>
                act((world) => {
                  world.save.hero.appearance = appearance;
                })
              }
            />
          </div>
        </aside>
      </div>
    </section>
  );
}
