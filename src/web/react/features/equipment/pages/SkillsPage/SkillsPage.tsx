import "./book.css";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  MAX_ACTIVE_SKILLS,
  unlockedSkills,
} from "../../../../../../gameplay/combat/AdvancedBattle";
import { selectActiveSkills } from "../../../../../../gameplay/combat/SkillLoadout";
import {
  EQUIPMENT_SKILLS,
  SKILLS,
} from "../../../../../../catalogs/WorldCatalog";
import type {
  SkillDefinition,
  TacticalStyle,
} from "../../../../../../gameplay/core/WorldTypes";
import { PageHeading } from "../../../../shared/ui/common";
import { useGame } from "../../../../app/state/GameContext";
import { pageSlice } from "../../utils/model";
import {
  Pagination,
  useEquipment,
} from "../../components/EquipmentShared/EquipmentShared";
import { useEquipmentSessionState } from "../../utils/sessionState";
import { Countermeasures } from "../../../battle/components/BattleBriefing/FightAdvice";

const kindNames = {
  attack: "Атака",
  heal: "Лечение",
  buff: "Усиление",
  control: "Контроль",
} as const;
const profileDescriptions: Record<TacticalStyle, string> = {
  aggressive: "Раньше использует добивающие атаки и реже лечится.",
  defensive: "Сохраняет сильные навыки и раньше восстанавливается.",
  control: "Сначала нарушает темп и ослабляет противника.",
  balanced: "Универсальный порядок решений без перекоса.",
};

const runes = {
  attack:
    "M4 20v-3h3v-3H5v-2h3v2h2V11h2V9h2V7h2V5h5v5h-2v2h-2v2h-2v2h-3v2h2v3h-2v-2H9v2H7v2H4z",
  heal: "M4 8h2V6h5v2h3V6h5v2h2v7h-3v3h-3v3h-5v-3H7v-3H4z M11 9v3H8v2h3v3h3v-3h3v-2h-3V9z",
  buff: "M5 6h4V4h7v2h4v10h-2v3h-3v2h-5v-2H7v-3H5z M8 9v6h2v2h2V7h-2v2z",
  control:
    "M3 11h2V9h3V7h9v2h3v2h2v4h-3v2h-3v2H9v-2H6v-2H3z M9 10v6h7v-6z M11 11h3v4h-3z",
};
function SkillCard({
  skill,
  status,
  available,
  active,
  source,
  onToggle,
}: {
  skill: SkillDefinition;
  status: string;
  available: boolean;
  active: boolean;
  source?: string;
  onToggle: () => void;
}) {
  return (
    <article
      className={`skill-node ${skill.kind}${available ? " unlocked" : " locked"}${active ? " selected" : ""}${skill.equipmentOnly ? " gear-skill" : ""}`}
    >
      <svg
        className="skill-rune"
        viewBox="0 0 25 25"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <path fill="currentColor" fillRule="evenodd" d={runes[skill.kind]} />
      </svg>
      <span className="skill-level">{status}</span>
      <h3>{skill.name}</h3>
      <p>
        {skill.description}
        {source ? ` ${source}` : ""}
      </p>
      <div className="skill-meta">
        {kindNames[skill.kind]} · перезарядка {skill.cooldown} х.
      </div>
      {available && (
        <button
          className={`skill-select${active ? " active" : ""}`}
          type="button"
          onClick={onToggle}
        >
          {active ? "Убрать из сборки" : "Добавить в сборку"}
        </button>
      )}
    </article>
  );
}

export function SkillsPage() {
  const { game, revision, act } = useGame();
  const [leaf, setLeaf] = useState<"tactics" | "skills">("tactics");
  const { hero, equipped } = useEquipment();
  const [classPage, setClassPage] = useEquipmentSessionState(
    game,
    "skills.classPage",
    0,
  );
  const [gearPage, setGearPage] = useEquipmentSessionState(
    game,
    "skills.gearPage",
    0,
  );
  const availableSkills = useMemo(
    () =>
      unlockedSkills(
        hero.classId,
        hero.level,
        equipped,
        hero.legacySkillId ? [hero.legacySkillId] : [],
      ),
    [game, revision, equipped],
  );
  const availableIds = new Set(availableSkills.map((skill) => skill.id));
  const profile = game.activeTacticalProfile();
  const build = useMemo(
    () => selectActiveSkills(hero, availableSkills, profile),
    [game, revision, availableSkills, profile],
  );
  const activeIds = new Set(build.map((skill) => skill.id));
  const opponent = game.currentLegendTarget();
  const preview = useMemo(
    () => opponent && game.previewLegendBattle(opponent),
    [game, opponent, revision],
  );
  const relevant = useMemo(
    () =>
      SKILLS.filter(
        (skill) =>
          !skill.equipmentOnly &&
          (skill.classes === "all" ||
            skill.classes.includes(hero.classId) ||
            skill.id === hero.legacySkillId),
      ).sort((first, second) => first.unlockLevel - second.unlockLevel),
    [hero.classId, hero.legacySkillId],
  );
  const equipmentSkills = useMemo(
    () =>
      EQUIPMENT_SKILLS.filter(
        (skill) =>
          skill.classes === "all" || skill.classes.includes(hero.classId),
      ),
    [hero.classId],
  );
  const ownedSkills = useMemo(() => {
    const result = new Map<string, string>();
    hero.inventory.forEach((item) => {
      if (item.grantedSkillId && !result.has(item.grantedSkillId))
        result.set(item.grantedSkillId, item.name);
    });
    return result;
  }, [game, revision]);
  const activeSources = new Map(
    equipped
      .filter((item) => item.grantedSkillId)
      .map((item) => [item.grantedSkillId!, item.name]),
  );
  const toggleSkill = (id: string) =>
    act((world) => {
      const next = new Set(build.map((skill) => skill.id));
      if (next.has(id)) next.delete(id);
      else {
        if (next.size >= MAX_ACTIVE_SKILLS)
          throw new Error(
            `Можно выбрать не больше ${MAX_ACTIVE_SKILLS} навыков.`,
          );
        next.add(id);
      }
      world.setAutoSelectSkills(false);
      world.setSelectedSkills([...next]);
    });
  const [chapter, setChapter] = useEquipmentSessionState(
    game,
    "skills.chapter",
    "class",
  );
  const classShown = pageSlice(relevant, classPage, 4);
  const gearShown = pageSlice(equipmentSkills, gearPage, 4);
  const gear = chapter === "gear";
  const folio = useRef<HTMLElement>(null);
  const pageKey = chapter + (gear ? gearPage : classPage);
  useLayoutEffect(() => {
    if (folio.current) folio.current.scrollTop = 0;
  }, [pageKey]);
  return (
    <section className="page active equipment-page" id="page-skills">
      <PageHeading eyebrow="ТАКТИКА И ПРИЁМЫ" title="Книга навыков">
        <p>
          Выберите до четырёх активных приёмов или доверьте сборку герою.
          Реликтовые навыки доступны с подходящей экипировкой.
        </p>
      </PageHeading>
      <div className="book-switch" role="group" aria-label="Страницы книги">
        <button
          type="button"
          aria-pressed={leaf === "tactics"}
          onClick={() => setLeaf("tactics")}
        >
          Тактика
        </button>
        <button
          type="button"
          aria-pressed={leaf === "skills"}
          onClick={() => setLeaf("skills")}
        >
          Приёмы
        </button>
      </div>
      <div className="grimoire" data-leaf={leaf}>
        <section
          className="skill-tactics"
          id="skill-tactics"
          aria-label="Тактика и сборка"
          tabIndex={0}
        >
          <header className="skill-build-overview">
            <p className="eyebrow">АКТИВНАЯ СБОРКА</p>
            <h2>
              {hero.autoSelectSkills
                ? "Приёмы подобраны под стиль боя"
                : `${build.length} из ${MAX_ACTIVE_SKILLS} навыков выбрано`}
            </h2>
            <div className="active-skill-chips" aria-label="Активные навыки">
              {build.length ? (
                build.map((skill) => <span key={skill.id}>{skill.name}</span>)
              ) : (
                <span className="empty">Выберите доступные приёмы ниже</span>
              )}
            </div>
          </header>
          {preview?.memory?.strength &&
          preview.memory.countermeasureIds.length > 0 ? (
            <aside className="book-rival" aria-live="polite">
              <h3>Охота на легенд · {preview.enemyBefore.name}</h3>
              <Countermeasures
                crit={preview.heroBefore.crit}
                memory={preview.memory}
                skills={preview.heroBefore.skills}
              />
            </aside>
          ) : null}
          <div className="skill-decision-grid">
            <section className="skill-decision-card">
              <span className="tactic-label">Подбор навыков</span>
              <div className="tactic-mode-buttons">
                <button
                  type="button"
                  className={hero.autoSelectSkills ? "active" : ""}
                  aria-pressed={hero.autoSelectSkills}
                  onClick={() =>
                    act((world) => world.setAutoSelectSkills(true))
                  }
                >
                  Автоподбор
                </button>
                <button
                  type="button"
                  className={!hero.autoSelectSkills ? "active" : ""}
                  aria-pressed={!hero.autoSelectSkills}
                  onClick={() =>
                    act((world) => world.setAutoSelectSkills(false))
                  }
                >
                  Своя сборка
                </button>
              </div>
              <small>
                {hero.autoSelectSkills
                  ? "Автоподбор учитывает стиль боя. Если соперник изучил ваши приёмы, выберите другие вручную."
                  : "Можно выбрать до четырёх приёмов и оставить автобой."}
              </small>
            </section>
            <section className="skill-decision-card">
              <span className="tactic-label">Ведение боя</span>
              <div className="tactic-mode-buttons">
                {(["auto", "manual"] as const).map((mode) => (
                  <button
                    type="button"
                    key={mode}
                    className={hero.combatMode === mode ? "active" : ""}
                    aria-pressed={hero.combatMode === mode}
                    onClick={() => act((world) => world.setCombatMode(mode))}
                  >
                    {mode === "auto" ? "Автобой" : "Вручную"}
                  </button>
                ))}
              </div>
              <small>
                {hero.combatMode === "auto"
                  ? "Решения принимаются без остановки боя."
                  : "Вы выбираете приём на каждом ходу героя."}
              </small>
            </section>
            <label className="skill-decision-card tactical-profile-picker">
              <span
                className="tactic-label"
                data-term="tacticalStyle"
                tabIndex={0}
              >
                Стиль боя
              </span>
              <select
                value={hero.activeTacticalProfileId}
                onChange={(event) =>
                  act((world) => world.setTacticalProfile(event.target.value))
                }
              >
                {hero.tacticalProfiles.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.name}
                  </option>
                ))}
              </select>
              <small>{profileDescriptions[profile.style]}</small>
            </label>
          </div>
          <div
            className="tactical-rule-grid"
            aria-label="Правила выбранного стиля"
          >
            <div>
              <span>Лечение</span>
              <strong>
                ниже {Math.round(profile.healThreshold * 100)}% HP
              </strong>
            </div>
            <div>
              <span>Добивание</span>
              <strong>
                ниже {Math.round(profile.finisherThreshold * 100)}% HP врага
              </strong>
            </div>
            <div>
              <span>Сильные приёмы</span>
              <strong>
                {profile.preserveStrongSkills ? "беречь к моменту" : "сразу"}
              </strong>
            </div>
            <div>
              <span>Первый приоритет</span>
              <strong>
                {profile.breakGuardFirst
                  ? "сломать защиту"
                  : profile.prioritizeControl
                    ? "ослабить врага"
                    : "лучший ход"}
              </strong>
            </div>
          </div>
        </section>
        <section className="folio" ref={folio}>
          <div className="bookmarks" id="book-index">
            <button
              type="button"
              aria-pressed={!gear}
              onClick={() => setChapter("class")}
            >
              Приёмы класса
            </button>
            <button
              type="button"
              aria-pressed={gear}
              onClick={() => setChapter("gear")}
            >
              Реликтовые
            </button>
          </div>
          <div
            className="leaf"
            key={pageKey}
            role="region"
            aria-label={
              gear ? "Список реликтовых приёмов" : "Список приёмов класса"
            }
            tabIndex={0}
          >
            {!gear ? (
              <div className="skill-road" id="skill-road">
                {classShown.items.map((skill) => (
                  <SkillCard
                    key={skill.id}
                    skill={skill}
                    available={availableIds.has(skill.id)}
                    active={activeIds.has(skill.id)}
                    status={
                      skill.id === hero.legacySkillId
                        ? "НАСЛЕДИЕ ПРОШЛОЙ ЭПОХИ"
                        : availableIds.has(skill.id)
                          ? `УР. ${skill.unlockLevel} · ОТКРЫТО`
                          : `ОТКРОЕТСЯ НА УР. ${skill.unlockLevel}`
                    }
                    onToggle={() => toggleSkill(skill.id)}
                  />
                ))}
              </div>
            ) : (
              <div
                className="skill-road equipment-skill-book"
                id="equipment-skill-book"
              >
                {gearShown.items.map((skill) => {
                  const source = activeSources.get(skill.id);
                  const owned = ownedSkills.get(skill.id);
                  const remembered =
                    game.save.legacy.discoveredSkillIds.includes(skill.id);
                  const status = source
                    ? "АКТИВЕН ОТ ЭКИПИРОВКИ"
                    : owned
                      ? "ЕСТЬ В ИНВЕНТАРЕ"
                      : remembered
                        ? "ЗАПИСАН В ЛЕТОПИСИ"
                        : "ЕЩЁ НЕ НАЙДЕН";
                  const sourceText = source
                    ? `Источник: ${source}.`
                    : owned
                      ? `Найден на: ${owned}. Наденьте предмет для активации.`
                      : remembered
                        ? "Найден в прежней эпохе. Для применения требуется подходящий предмет."
                        : "Ищите на легендарных и мифических предметах.";
                  return (
                    <SkillCard
                      key={skill.id}
                      skill={skill}
                      status={status}
                      available={Boolean(source)}
                      active={activeIds.has(skill.id)}
                      source={sourceText}
                      onToggle={() => toggleSkill(skill.id)}
                    />
                  );
                })}
              </div>
            )}
          </div>
          <Pagination
            {...(gear ? gearShown : classShown)}
            onChange={gear ? setGearPage : setClassPage}
          />
        </section>
      </div>
    </section>
  );
}
