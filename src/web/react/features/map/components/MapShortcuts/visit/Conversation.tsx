import { useState, useLayoutEffect, useRef, type ReactNode } from "react";
import { useGame } from "../../../../../app/state/GameContext";
import { isWorldPageAvailable } from "../../../../../app/routing/WorldPageCatalog";
import { useBeginBattle } from "../../../../../app/state/useBeginBattle";
import { Standard, factionById } from "../../../../../shared/ui/Standards";
import {
  ARENAS,
  CLASS_DEFINITIONS,
  DUNGEONS,
} from "../../../../../../../catalogs/WorldCatalog";
import { FACTIONS } from "../../../../../../../catalogs/WorldExpansionCatalog";
import {
  lessons,
  schools,
  counters,
  warrants,
  active,
  housePerk,
} from "../../../../../../../gameplay/world/Community";
import {
  deeds,
  completedDeed,
} from "../../../../../../../gameplay/world/Deeds";
import { schoolMaster } from "../../../../../../../gameplay/world/SchoolMaster";
import type { EnemyProfile } from "../../../../../../../gameplay/core/WorldTypes";
import {
  FighterArt,
  EquipmentArt,
} from "../../../../equipment/components/Artwork/Artwork";
import { lockedReason, places, contractDestinations } from "../places";

type Props = {
  kind: string;
  school?: ReturnType<typeof schools>[number];
  actor?: EnemyProfile;
  services: (anchor?: string) => void;
  close: () => void;
  enter: (id: string) => void;
};
export function Conversation({
  kind,
  school,
  actor,
  services,
  close,
  enter,
}: Props) {
  const { game, navigate, act } = useGame();
  const begin = useBeginBattle();
  const s = game.save,
    hero = s.hero,
    life = s.community;
  const [tab, go] = useState(kind);
  const [leaving, confirmLeave] = useState(false);
  const [trace, inspect] = useState<string>();
  const [name, rename] = useState("");
  const [crest, seal] = useState("shield");
  const [picked, pick] = useState("");
  const [pupilId, selectPupil] = useState<string>();
  const roster = useRef<HTMLDivElement>(null);
  const position = useRef<{ index: number; scroll: number } | undefined>(
    undefined,
  );
  const pupil = school?.students.find((p) => p.id === pupilId);
  useLayoutEffect(() => {
    const grid = roster.current;
    const prev = position.current;
    if (grid && prev && !pupil) {
      const area = grid.closest(".conversation-body");
      if (area) area.scrollTop = prev.scroll;
      grid
        .querySelectorAll("button")
        [prev.index]?.focus({ preventScroll: true });
      position.current = undefined;
    }
  }, [pupil, tab]);
  const [news, turn] = useState(0);
  const fighters = s.enemies.filter(active);
  const fights = Object.values(hero.rivalries).sort(
    (a, b) => b.lastMetDay - a.lastMetDay,
  );
  const contract = s.activeContract;
  const able = game.isFeatureUnlocked("contracts");
  const rep = hero.factionReputation;
  const trial = school?.students
    .slice()
    .sort(
      (a, b) => Math.abs(hero.level - a.level) - Math.abs(hero.level - b.level),
    )[0];
  const offer = school?.lesson;
  const persona =
    tab === "master" && school
      ? schoolMaster(s, school)
      : tab === "rumours" || tab === "guide" || tab === "scout"
        ? actor
        : undefined;
  const say = (title: string, text: ReactNode, choices: ReactNode) => (
    <div
      className="conversation-body"
      key={tab + (pupil?.id ?? "")}
      data-talk={tab}
    >
      {persona && (
        <aside>
          <FighterArt fighter={persona} view="visitor" />
        </aside>
      )}
      <div>
        <h2>{title}</h2>
        <div className="talk-line">{text}</div>
        <div className="talk-options">{choices}</div>
      </div>
    </div>
  );
  function run(fn: (world: typeof game) => unknown, message: string) {
    if (
      act(
        (world) => {
          fn(world);
          return true;
        },
        { notify: message },
      )
    )
      close();
  }
  function fight(fn: Parameters<typeof begin>[0]) {
    close();
    begin(fn);
  }
  const availablePage = (dest: "relics" | "collections" | "career") =>
    isWorldPageAvailable(dest, (id) => game.isFeatureUnlocked(id), s);
  const factions = able && (
    <button onClick={() => go("oath")}>Чьи здесь знамёна?</button>
  );
  const mission = contract && (
    <button
      onClick={() =>
        contract.fighterId
          ? fight((w) => w.beginWarrant())
          : navigate("map", contractDestinations[contract.objective])
      }
    >
      {contract.fighterId
        ? "Выследить"
        : "Перейти · " + places[contractDestinations[contract.objective]]}
    </button>
  );
  if (tab === "contracts" || tab === "wanted") {
    if (!able)
      return say(
        "Глашатай",
        lockedReason(game, "contracts") ?? "Дождитесь открытия контрактов.",
        <button onClick={close}>Ясно</button>,
      );
    const hunt = tab === "wanted";
    const offers = hunt ? warrants(s) : s.contractOffers;
    return say(
      hunt ? "Печать розыска" : "Поручения фракций",
      contract ? (
        <>
          <span id="active-contract">
            {contract.title} · до дня {contract.expiresDay} ·{" "}
            {contract.progress} / {contract.target}
          </span>
          <br />
          {contract.description}
        </>
      ) : hunt ? (
        "Указ действует до конца недели. Засчитывается только бой по следу. Если цель пропадёт, поручение снимут без штрафа."
      ) : (
        "Выберите заказ. Честь даёт на 50% больше репутации, выгода — на 35% больше монет."
      ),
      <>
        {mission}
        {!contract && !offers.length && (
          <p>Все следы остыли. Загляните на следующей неделе.</p>
        )}
        {!contract &&
          offers.map((c) => (
            <article className="posted" key={c.id}>
              <strong>
                <Standard id={c.factionId} />
                {c.title}
              </strong>
              <p>
                {factionById(c.factionId)?.name} · до дня {c.expiresDay}{" "}
                {c.fighterId &&
                  " · ур. " + fighters.find((f) => f.id === c.fighterId)?.level}
              </p>
              <p>
                {c.description} · цель {c.target}
              </p>
              <small>
                {c.rewardGold} ¤ · {c.rewardExperience} опыта · +
                {c.rewardReputation} доверия
              </small>
              <div>
                {(["honor", "profit"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() =>
                      run(
                        (w) => w.acceptContract(c.id, mode),
                        "Принято · " + c.title,
                      )
                    }
                  >
                    {mode === "honor" ? "За честь" : "За выгоду"}
                  </button>
                ))}
              </div>
            </article>
          ))}
        {contract &&
          (leaving ? (
            <>
              <p>Потеряете 2 очка репутации фракции.</p>
              <button
                onClick={() =>
                  run((w) => w.abandonContract(), "Контракт закрыт")
                }
              >
                Подтвердить отказ
              </button>
              <button onClick={() => confirmLeave(false)}>
                Оставить контракт
              </button>
            </>
          ) : (
            <button onClick={() => confirmLeave(true)}>
              Отказаться от контракта
            </button>
          ))}
        <button onClick={() => services("factions")}>Награды и влияние</button>
        {factions}
      </>,
    );
  }
  if (tab === "oath") {
    const perks = [
      "После официального турнира травмы проходят на день быстрее.",
      "В каждом походе дополнительный припас.",
      "За успешный розыск платят на 25% больше.",
    ];
    return say(
      "Посланники",
      able
        ? "Вступить можно при доверии 8. Смена или уход отнимет 5 доверия прежней фракции. Знамя выбирается до записи в турнир."
        : lockedReason(game, "contracts"),
      <>
        {able &&
          FACTIONS.map((f, i) => (
            <article key={f.id} className="posted">
              <strong>
                <Standard id={f.id} />
                {f.name} · {rep[f.id] ?? 0}
              </strong>
              <p>{perks[i]}</p>
              <button
                disabled={life?.faction !== f.id && !(rep[f.id] >= 8)}
                onClick={() =>
                  run(
                    (w) =>
                      w.swearOath(life?.faction === f.id ? undefined : f.id),
                    "Клятва изменена",
                  )
                }
              >
                {life?.faction === f.id
                  ? "Покинуть · −5"
                  : rep[f.id] >= 8
                    ? "Дать клятву"
                    : "Нужно доверие 8"}
              </button>
            </article>
          ))}
        {able && (
          <button onClick={() => services("territory")}>
            Борьба за территории
          </button>
        )}
      </>,
    );
  }
  if (tab === "banner") {
    const available = FACTIONS.filter(
      (f) => f.id === life?.faction || f.id === contract?.factionId,
    );
    return say(
      "Знаменосец",
      <>
        <p>Победа усилит выбранную фракцию. Знамя закрепляется при записи.</p>
        {!available.length && (
          <p>
            Для выбора знамени дайте клятву или возьмите контракт в таверне.
          </p>
        )}
        <details className="guest-kit">
          <summary>Риск на арене</summary>Смотрители снижают риск гибели на 20%,
          Красная книга повышает на 20%.
        </details>
      </>,
      <>
        <button onClick={() => run((w) => w.chooseBanner(), "Без знамени")}>
          Без знамени {!available.some((f) => f.id === life?.banner) && "✓"}
        </button>
        {available.map((f) => (
          <button
            key={f.id}
            onClick={() => run((w) => w.chooseBanner(f.id), f.name)}
          >
            {f.name} {life?.banner === f.id && "✓"}
          </button>
        ))}
        {able ? factions : <p>{lockedReason(game, "contracts")}</p>}
        <button onClick={() => services("calendar")}>Календарь</button>
      </>,
    );
  }
  if (tab === "rumours") {
    const leaders = s.eliteLeagueMemberIds
      .map((id) => (id === "hero" ? hero : fighters.find((f) => f.id === id)))
      .filter(Boolean);
    const lines = [
      ...(actor
        ? [
            actor.history[actor.history.length - 1],
            "За мной " +
              actor.wins +
              " побед. " +
              (actor.mentorId
                ? "Меня обучал " +
                  (s.mentors?.find((m) => m.id === actor.mentorId)?.name ??
                    "мастер квартала") +
                  "."
                : "Зайди на площадку, если хочешь проверить мою стойку."),
          ]
        : []),
      leaders[0] &&
        "Говорят, сегодня сильнейший в элите — " + leaders[0].name + ".",
      ...s.events
        .filter((e) => e.type !== "system")
        .slice(0, 5)
        .map((e) => "День " + e.day + " · " + e.message),
      "Лавку держат " +
        (factionById(s.factionControl?.shopControllerId)?.name ?? "местные") +
        ". " +
        game.shopController().effect,
    ].filter(Boolean);
    return say(
      actor?.name ?? "Трактирщик",
      <>
        {actor && (
          <div className="guest-profile">
            {actor.factionId && <Standard id={actor.factionId} />}
            <span>
              {CLASS_DEFINITIONS[actor.classId].name} · ур. {actor.level} ·{" "}
              {actor.wins} побед
            </span>
          </div>
        )}
        <p>{lines[news % lines.length]}</p>
        {actor && (
          <details className="guest-kit">
            <summary>О бойце</summary>
            {ARENAS[actor.arenaIndex]?.name} ·{" "}
            {factionById(actor.factionId)?.name ?? "Без фракции"}
            <div className="gear-strip">
              {actor.equipment
                .filter((item) => actor.equipped[item.slot] === item.id)
                .map((item) => (
                  <span
                    title={item.name}
                    aria-label={item.name}
                    role="img"
                    key={item.id}
                  >
                    <EquipmentArt
                      item={item}
                      slot={item.slot}
                      classId={actor.classId}
                    />
                  </span>
                ))}
            </div>
            {actor.lastActivity && (
              <p>
                День {actor.lastActivity.day} · {actor.lastActivity.description}
              </p>
            )}
          </details>
        )}
      </>,
      <>
        <button onClick={() => turn(news + 1)}>Что ещё слышно?</button>
        {actor && active(actor) && (
          <button onClick={() => fight((w) => w.beginPractice(actor.id))}>
            Предложить спарринг · 1 день
          </button>
        )}
        {school && (
          <button onClick={() => go("students")}>Ваши соученики</button>
        )}
        {able && !school && (
          <button onClick={() => go("wanted")}>Кого ищут?</button>
        )}
      </>,
    );
  }
  if (tab === "students" && !pupil && school) {
    return say(
      school.name,
      school.students.length
        ? "Действующих учеников · " + school.students.length
        : "В школе пока нет действующих учеников.",
      <>
        <div className="pupil-roster" ref={roster}>
          {school.students.map((f, i) => (
            <button
              type="button"
              key={f.id}
              onClick={(e) => {
                const area = e.currentTarget.closest(".conversation-body");
                position.current = { index: i, scroll: area?.scrollTop ?? 0 };
                if (area) area.scrollTop = 0;
                selectPupil(f.id);
              }}
            >
              <FighterArt fighter={f} />
              <strong>{f.name}</strong>
              <small>Ур. {f.level}</small>
            </button>
          ))}
        </div>
        <button onClick={() => go("master")}>К наставнику</button>
      </>,
    );
  }
  if (
    tab === "spar" ||
    tab === "rivals" ||
    tab === "rematch" ||
    tab === "students"
  ) {
    const rematch = tab === "rematch";
    const recent = fights
      .filter((r) => !rematch || r.losses)
      .map((r) => fighters.find((f) => f.id === r.enemyId))
      .filter((f): f is EnemyProfile => !!f);
    const pool =
      tab === "students"
        ? (school?.students ?? [])
        : tab === "spar"
          ? fighters
              .filter((f) => f.arenaIndex <= hero.highestArena)
              .sort(
                (a, b) =>
                  Math.abs(a.level - hero.level) -
                  Math.abs(b.level - hero.level),
              )
          : recent;
    const f = pupil ?? pool.find((f) => f.id === picked) ?? pool[0];
    const record = f && hero.rivalries[f.id];
    const memory = f && game.enemyMemoryPreview(f.id);
    const prep = hero.preparation;
    return say(
      rematch
        ? "Разбор поражений"
        : tab === "students"
          ? "Воспитанники"
          : "Учебная схватка",
      <>
        {rematch
          ? "Отработаем ответ на один приём. Подготовка заменяет предыдущую и действует до следующего настоящего боя с этим соперником."
          : "Бой на меньшем из ваших уровней. Без травм, наград и изменений рейтинга."}
        {prep && (
          <p>
            План · {prep.coach} против{" "}
            {fighters.find((e) => e.id === prep.enemyId)?.name ??
              "выбывшего бойца"}{" "}
            · {prep.counter === "brace" ? "защита" : counters[prep.counter]}
          </p>
        )}
      </>,
      f ? (
        <>
          {pupil ? (
            <button
              className="pupil-back"
              onClick={() => {
                selectPupil(undefined);
                go("students");
              }}
            >
              ← Все ученики
            </button>
          ) : (
            <select
              aria-label="Соперник"
              value={f.id}
              onChange={(e) => pick(e.target.value)}
            >
              {pool.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} · {e.level} ур.
                </option>
              ))}
            </select>
          )}
          <div className="spar-target">
            <FighterArt fighter={f} view="visitor" />
            <span>
              {f.name} · {CLASS_DEFINITIONS[f.classId].name} · ур. {f.level}
              <br />
              Ваши встречи · побед {record?.wins ?? 0} · поражений{" "}
              {record?.losses ?? 0}
              <br />
              {f.lesson && lessons[f.lesson][0]}
            </span>
          </div>
          {pupil && rematch && (
            <button onClick={() => go("students")}>К ученику</button>
          )}
          {rematch ? (
            <>
              <button
                onClick={() =>
                  run(
                    (w) => w.prepareRematch(f.id, "brace"),
                    "Стойка отработана",
                  )
                }
              >
                Первый удар врага −25% · день
              </button>
              {memory?.countermeasureIds.map((id) => (
                <button
                  key={id}
                  onClick={() =>
                    run((w) => w.prepareRematch(f.id, id), "Ответ отработан")
                  }
                >
                  {counters[id]} · 1 день
                </button>
              ))}
            </>
          ) : (
            <button onClick={() => fight((w) => w.beginPractice(f.id))}>
              Спарринг · 1 день
            </button>
          )}
          {tab === "students" && life?.founded === school?.id && (
            <button
              onClick={() =>
                run((w) => w.instructStudent(f.id), "Ученик перенял ваш опыт")
              }
            >
              Дать урок · 1 день
            </button>
          )}
          {record?.losses > 0 && !rematch && (
            <button
              onClick={() => {
                pick(f.id);
                go("rematch");
              }}
            >
              Подготовить реванш
            </button>
          )}
        </>
      ) : (
        <p>
          {rematch
            ? "Пока нет поражений от действующих бойцов."
            : "Здесь пока никого нет."}
        </p>
      ),
    );
  }
  if (tab === "master" && school && offer) {
    const own = school.id === life?.founded;
    return say(
      own
        ? "Ваша школа"
        : "Наставник · " +
            (persona
              ? CLASS_DEFINITIONS[persona.classId].name +
                " " +
                persona.level +
                " ур."
              : school.master),
      <>
        <strong>
          {lessons[offer][0]}
          {school.prestige > 0 && " · престиж " + school.prestige}
        </strong>
        <p>{lessons[offer][1]}</p>
        <p>
          {own
            ? "Вы — основатель. Можно отработать приёмы против собственной тени."
            : life?.school === school.id
              ? "Вы в нашей школе."
              : trial
                ? life?.school
                  ? "Победите ученика, чтобы сменить школу. Изученное сохранится."
                  : "Для вступления победите ученика."
                : "Действующих учеников нет."}
        </p>
      </>,
      <>
        {!own && trial && life?.school !== school.id && (
          <button
            onClick={() => fight((w) => w.beginPractice(trial.id, school.id))}
          >
            Вступить · бой с {trial.name} · день
          </button>
        )}
        {!own && trial && life?.school !== school.id && (
          <button
            disabled={life?.defeated.includes(school.id)}
            onClick={() =>
              fight((w) => w.beginPractice(trial.id, school.id, true))
            }
          >
            {life?.defeated.includes(school.id)
              ? "Вызов выигран"
              : "Бросить вызов · день" +
                (life?.founded ? " · +5 престижа вашей школе" : "")}
          </button>
        )}
        <button onClick={() => fight((w) => w.beginMentorPractice(school.id))}>
          {own ? "Бой с тенью" : "Спарринг с наставником"} · 1 день
        </button>
        <small className="practice-hint">
          Уровень младшего бойца. Без травм, наград и изменений рейтинга.
        </small>
        {fights.some((r) => r.losses) && (
          <button onClick={() => go("rematch")}>Помогите с реваншем</button>
        )}
      </>,
    );
  }
  if (tab === "lessons")
    return say(
      "Традиции",
      "Действует одна традиция. Её можно сменить между боями.",
      <>
        {life?.learned.map((id) => (
          <button
            key={id}
            onClick={() => run((w) => w.selectLesson(id), lessons[id][0])}
          >
            {hero.lesson === id ? "✓ " : ""}
            {lessons[id][0]} · {lessons[id][1]}
          </button>
        ))}
        {hero.lesson && (
          <button
            onClick={() => run((w) => w.selectLesson(), "Обычная стойка")}
          >
            Обычная стойка
          </button>
        )}
        {school && <button onClick={() => go("master")}>К наставнику</button>}
      </>,
    );
  if (tab === "found") {
    const candidates = fighters.filter((f) => !f.mentorId);
    const can = game.heroEliteRank() && !life?.founded;
    const mine = life?.founded ?? life?.school;
    return say(
      "Старейшина",
      "Войдите в элиту, чтобы основать свой двор. Первый ученик станет преемником. Переданная ему реликвия может пережить смену эпохи.",
      <>
        {mine && (
          <button onClick={() => enter(mine)}>Войти в свою школу</button>
        )}
        {can && (
          <>
            <input
              placeholder="Название школы"
              aria-label="Название школы"
              maxLength={28}
              value={name}
              onChange={(e) => rename(e.target.value)}
            />
            <select
              aria-label="Герб"
              value={crest}
              onChange={(e) => seal(e.target.value)}
            >
              <option value="shield">Бирюзовый щит</option>
              <option value="sun">Золотое солнце</option>
              <option value="blade">Пурпурный клинок</option>
            </select>
            <select
              aria-label="Ученик"
              value={picked}
              onChange={(e) => pick(e.target.value)}
            >
              <option value="">Первый ученик</option>
              {candidates.map((f) => (
                <option value={f.id} key={f.id}>
                  {f.name} · {f.level} ур.
                </option>
              ))}
            </select>
            <button
              disabled={!picked || !name.trim()}
              onClick={() =>
                run(
                  (w) => w.establishSchool(name, crest, picked),
                  "Школа основана",
                )
              }
            >
              Открыть двери
            </button>
          </>
        )}
        <button onClick={() => go("lessons")}>Мои традиции</button>
        <button onClick={() => services("archives")}>Архив школ</button>
      </>,
    );
  }
  if (tab === "deeds")
    return say(
      "Подвиги эпохи",
      completedDeed(s)
        ? "Засчитано · " + completedDeed(s)
        : "Первый подвиг принесёт дополнительную печать при смене эпохи. Достаточно любого одного.",
      <>
        <div className="deed-records">
          {deeds(s).map((d) => (
            <label key={d.title}>
              {d.title} · {d.count}/{d.total}
              <progress value={d.count} max={d.total} />
            </label>
          ))}
        </div>
        {availablePage("career") && (
          <button onClick={() => navigate("career")}>Карьера героя</button>
        )}
      </>,
    );
  if (tab === "lost") {
    const relics = s.worldRelics ?? [];
    const selected =
      relics.find((r) => r.id === trace) ??
      relics.find((r) => r.status === "lost") ??
      relics[0];
    return say(
      "Следы реликвий",
      selected ? (
        <div className="relic-case">
          <div className="relic-traces">
            {relics.map((r) => (
              <button
                key={r.id}
                type="button"
                aria-label={r.item.name}
                aria-pressed={r === selected}
                title={r.item.name}
                onClick={() => inspect(r.id)}
              >
                <EquipmentArt
                  item={r.item}
                  classId={hero.classId}
                  slot={r.item.slot}
                />
              </button>
            ))}
          </div>
          <strong>{selected.item.name}</strong>
          <p>
            {selected.status === "lost"
              ? "След ведёт в «" +
                DUNGEONS[selected.createdDay % DUNGEONS.length].name +
                "». Пройдите до конца с уровня " +
                Math.max(1, selected.item.level - 3) +
                "."
              : "Владелец · " + (selected.currentOwnerName ?? "Лавка")}
          </p>
          <details>
            <summary>Как действует память вещи</summary>Память крови усиливает
            удар по ослабевшей цели, триумфа — первый боевой приём, пути —
            смягчает первый удар. Срабатывает одна память за бой.
          </details>
        </div>
      ) : (
        "Слухов пока нет."
      ),
      <>
        {selected?.status === "lost" &&
          !lockedReason(game, "dungeons-section") && (
            <button onClick={() => navigate("map", "dungeons-section")}>
              К подземельям
            </button>
          )}
        {able && <button onClick={() => go("wanted")}>Проверить розыск</button>}
        {availablePage("relics") && (
          <button onClick={() => navigate("relics")}>История реликвий</button>
        )}
      </>,
    );
  }
  if (tab === "scout") {
    const arena = ARENAS[hero.highestArena];
    const day =
      game.registeredTournamentDay(arena.id) ??
      game.nextTournamentDay(arena.id);
    return say(
      "Разведка",
      arena.name + " · день " + day,
      <>
        {game.tournamentRules(arena.id, day).map((r) => (
          <p key={r.id}>
            {r.name} · {r.description}
          </p>
        ))}
        <button onClick={() => go("spar")}>Пробный спарринг</button>
        <button onClick={() => services("calendar")}>К записям</button>
      </>,
    );
  }
  if (tab === "supply")
    return say(
      "Поставки",
      <>
        <div className="guest-profile">
          <Standard id={game.shopController().id} />
          {game.shopController().name} · цены{" "}
          {Math.round(game.shopController().priceModifier * 100)}%
        </div>
        <p>Следующая поставка · день {s.shopDay + 2}</p>
        <p>
          {game.shopController().effect} Цена печатей учитывает вашу репутацию.
        </p>
      </>,
      <>
        {factions}
        <button onClick={() => services()}>К Ионе</button>
      </>,
    );
  if (tab === "guide")
    return say(
      "Проводник",
      housePerk(s, "free-company")
        ? "Вольная рота добавила припас в дорогу."
        : "Вольная рота выдаёт своим бойцам дополнительный припас.",
      <>
        {factions}
        <button onClick={() => go("lost")}>Где искать реликвии?</button>
        <button onClick={() => services()}>В поход</button>
      </>,
    );
  return say(
    "Коллекции",
    "Зал откроется после второй арены.",
    <button onClick={close}>Ясно</button>,
  );
}
