import { reunion, spokenLine } from "../../../../world/components/FighterStories/ArenaVoices";
import {
  companionStory,
  dreamLine,
  greeting,
  personalLine,
  personalReply,
  roots,
} from "../../../../world/components/FighterStories/Voices";
import { useState, useLayoutEffect, useRef, type ReactNode } from "react";
import { Speakers } from "./Speakers";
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
  tavern?: boolean;
  school?: ReturnType<typeof schools>[number];
  actor?: EnemyProfile;
  services: (anchor?: string) => void;
  close: () => void;
  enter: (id: string) => void;
};
export function Conversation({
  kind,
  tavern,
  school,
  actor,
  services,
  close,
  enter,
}: Props) {
  const { game, navigate, act, openDialog } = useGame();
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
  const [topic, ask] = useState<
    | "past"
    | "tactics"
    | "duel"
    | "bell"
    | "chalk"
    | "boots"
    | "personal"
    | "people"
    | "greeting"
    | "taunt"
    | "promise"
  >();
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
  const say = (
    title: string,
    text: ReactNode,
    choices: ReactNode,
    speaker = persona,
  ) =>
    speaker ? (
      <Speakers
        line={topic ?? news}
        mood={
          (topic === "greeting" &&
            (speaker.relationships?.hero?.affinity ?? 0) > 0) ||
          topic === "bell" ||
          (topic === "past" &&
            speaker.goal === "champion" &&
            !!speaker.tournamentWins)
            ? "laugh"
            : topic === "taunt" ||
                topic === "duel" ||
                (topic === "past" && speaker.goal === "vengeance")
              ? "angry"
              : undefined
        }
        key={tab + speaker.id}
        actor={speaker}
        tab={tab}
        title={title}
        words={text}
      >
        {choices}
      </Speakers>
    ) : (
      <div
        className="conversation-body"
        key={tab + (pupil?.id ?? "")}
        data-talk={tab}
      >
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
            <article
              className="posted"
              key={c.id}
              id={(hunt ? "wanted-" : "orders-") + c.id}
            >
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
    const war = s.banners?.war;
    const available =
      tavern &&
      actor &&
      war &&
      !war.hired &&
      !s.banners?.endings.capital &&
      war.mercenaries.includes(actor.id);
    const rival = actor && hero.rivalries[actor.id];
    const guide =
      actor && actor.id === s.story?.firstGuideId && s.story.placement;
    const remembers = guide && s.traces?.read.roster && s.traces.read.brand;
    if (actor && remembers && (topic === "chalk" || topic === "boots"))
      return say(
        actor.name,
        <p>
          {topic === "chalk"
            ? "Двести лет стражи нет, говоришь? И чего я тогда одеяло вытряхнул… У тебя с сапог белая крошка сыпалась. Я ещё подумал, что ты в каменоломне работал."
            : "У нас мальчишки мелом подошвы натирают, чтобы на досках не скользить. А у тебя крошка в складках, под пряжками. Будто ты шёл по ней по колено."}
        </p>,
        <>
          {topic === "chalk" && <button onClick={() => ask("boots")}>Может, просто мел с арены?</button>}
          <button onClick={() => ask(undefined)}>Ещё один вопрос</button>
        </>,
      );
    if (
      actor &&
      topic &&
      (topic === "personal" ||
        topic === "people" ||
        topic === "greeting" ||
        topic === "taunt" ||
        topic === "promise")
    ) {
      const offer = (choice: "taunt" | "greeting" | "promise") => {
        if (
          act((w) => {
            w.talkToFighter(actor.id, choice);
            return true;
          })
        )
          ask(choice);
      };
      const met = actor.relationships?.hero?.lastTalk === s.worldDay;
      const promised = s.rendezvous?.fighterId === actor.id;
      const words =
        topic === "people"
          ? companionStory(actor, s)
          : topic === "greeting" || topic === "taunt"
            ? personalReply(actor, topic)
            : topic === "promise" || promised
              ? greeting(s, actor)
              : personalLine(actor);
      return say(
        actor.name,
        <p>{words}</p>,
        <>
          {topic !== "people" && (
            <button onClick={() => ask("people")}>
              С кем ты здесь водишься?
            </button>
          )}
          {active(actor) && !met && (
            <>
              <button onClick={() => offer("greeting")}>Подбодрить</button>
              <button onClick={() => offer("taunt")}>Поддеть при всех</button>
            </>
          )}
          {active(actor) && !s.rendezvous && (
            <button onClick={() => offer("promise")}>
              Обещать спарринг до дня {s.worldDay + 3}
            </button>
          )}
          {promised && (
            <button onClick={() => fight((w) => w.beginPractice(actor.id))}>
              Сдержать слово · Спарринг · 1 день
            </button>
          )}
          <button onClick={() => ask(undefined)}>Ещё один вопрос</button>
        </>,
      );
    }
    if (topic && actor) {
      const tactics = {
        Knight:
          "Щит у меня крепкий. А вот бегать за тобой в таком железе тяжело. Попробуй опередить меня и не отдавай первый ход.",
        Swordsman:
          "Первый клинок отвлекает. Второй ищет брешь. Если я уже ранен, не давай мне времени на ответ.",
        Wizard:
          "Все следят за моими руками. Зря. Смотри на запас арканы. Если он почти полон, прибереги защиту.",
        Archer:
          "С первой стрелой я проверяю ветер. Если задержишься на одном месте, следующую выпущу уже без промаха.",
        Monk: "Видишь, как я переношу вес? Ещё миг, и я ударю. Сломай мой ритм, пока я не разогнался.",
        Gunsmith:
          "После выстрела я на миг опускаю ствол. Не лезь сразу. У меня есть вторая рука.",
      };
      const answer =
        topic === "tactics"
          ? tactics[actor.classId]
          : topic === "bell"
            ? s.story?.placement === 1
              ? "Как забыть? Ты едва держался на ногах со сна, а к полудню держал кубок. У писаря от удивления перо сломалось."
              : "Ты тогда чуть не проспал первый бой. С тех пор каждый раз, как бьёт колокол, смотрю, вышел ли ты на песок."
            : topic === "duel" && rival
              ? "Это было на " +
                rival.lastMetDay +
                "-й день. " + (reunion(s, actor) ??
                (rival.wins > rival.losses
                  ? "Чаще на песке оставался я. Только не думай, что снова застанешь меня врасплох."
                  : rival.wins === rival.losses
                    ? "Пока поровну. Хочешь решить, кто из нас лучше, без зрителей?"
                    : "Я побеждал чаще. Попробуй сменить порядок приёмов до новой встречи. Я ведь тоже запоминаю твои удары."))
              : roots(actor) + " " + dreamLine(actor);
      return say(
        actor.name,
        <p>{answer}</p>,
        <>
          <button onClick={() => ask(undefined)}>Ещё один вопрос</button>
          {topic !== "tactics" && (
            <button onClick={() => ask("tactics")}>
              Как пробить твою защиту?
            </button>
          )}
          {active(actor) && (
            <button onClick={() => fight((w) => w.beginPractice(actor.id))}>
              Проверим на спарринге · 1 день
            </button>
          )}
        </>,
      );
    }
    const leaders = s.eliteLeagueMemberIds
      .map((id) => (id === "hero" ? hero : fighters.find((f) => f.id === id)))
      .filter(Boolean);
    const lines = [
      ...(actor
        ? [
            greeting(s, actor) ??
              (actor.mentorId
                ? "Меня учил " +
                  (s.mentors?.find((m) => m.id === actor.mentorId)?.name ??
                    "мастер квартала") +
                  ". Проверишь, чему я научился?"
                : hero.rivalries[actor.id]?.losses
                  ? "Помнишь наш последний бой? Если хочешь реванша, я готов."
                  : actor.arenaIndex > hero.highestArena
                    ? "Загляни на арену «" +
                      ARENAS[actor.arenaIndex]?.name +
                      "», когда получишь допуск. Там умеют держать удар."
                    : "Покажешь свой лучший приём? Давай устроим дружеский бой."),
          ]
        : []),
      ...(s.voices?.news.filter(n => s.worldDay - n.day <= 5).slice(0, 2).map(n =>
        n.winner === actor?.id ? "Вот как глашатай объявил мою победу. «" + n.line + "»" :
        n.loser === actor?.id ? "Писарь всё разболтал. «" + n.line + "»" :
        "Слышал новости? " + n.line) ?? []),
      leaders[0] &&
        "Говорят, сегодня сильнейший в элите — " + leaders[0].name + ".",
      ...s.events
        .filter((e) => e.type !== "system")
        .slice(0, 5)
        .map((e) => "Вот что передают с площади. «" + e.message + "»"),
      "Лавку держат " +
        (factionById(s.factionControl?.shopControllerId)?.name ?? "местные") +
        ". " +
        game.shopController().effect,
    ].filter((line): line is string => !!line);
    return say(
      actor?.name ?? "Трактирщик",
      <p>
        {available && !news
          ? "Казармы под замком, а у меня ещё остался ключ от водостока. Назови знамя, и я проведу отряд через стену."
          : spokenLine(lines[news % lines.length])}
      </p>,
      <>
        {available &&
          (war.side ? (
            <button
              disabled={hero.gold < hero.level * 8}
              onClick={() => {
                if (
                  act((w) => {
                    w.hireMercenary(actor.id);
                    return true;
                  })
                )
                  close();
              }}
            >
              Нанять · {hero.level * 8} ¤ · +4 очка войску
            </button>
          ) : (
            <button
              onClick={() => openDialog({ kind: "banners", front: "capital" })}
            >
              Кто сейчас набирает людей?
            </button>
          ))}
        {s.banners &&
          !s.banners.endings.favor &&
          actor?.id === s.banners.favor.friend && (
            <button
              onClick={() => openDialog({ kind: "banners", front: "favor" })}
            >
              Что за письмо ты мне оставил?
            </button>
          )}
        {s.banners &&
          !s.banners.endings.missing &&
          s.banners.search.ids.length > 0 && (
            <button
              onClick={() => openDialog({ kind: "banners", front: "missing" })}
            >
              Куда пропадают чемпионы?
            </button>
          )}
        <button onClick={() => turn(news + 1)}>Что ещё слышно?</button>
        {actor && (
          <button onClick={() => ask("past")}>
            Что привело тебя на арену?
          </button>
        )}
        {actor && (
          <button onClick={() => ask("personal")}>Поговорить по душам</button>
        )}
        {!!remembers && (
          <button onClick={() => ask("chalk")}>
            Кузнец узнал колокол на заявке. Помнишь ещё что-нибудь о том утре?
          </button>
        )}
        {!!guide && (
          <button onClick={() => ask("bell")}>
            Помнишь то утро в казарме?
          </button>
        )}
        {rival && (
          <button onClick={() => ask("duel")}>
            Помнишь наш последний бой?
          </button>
        )}
        {actor && active(actor) && (
          <button
            onClick={() => openDialog({ kind: "blade", target: actor.id })}
          >
            Вызвать на дуэль · условия
          </button>
        )}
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
              .filter(
                (f) =>
                  f.id === s.rendezvous?.fighterId ||
                  f.arenaIndex <= hero.highestArena,
              )
              .sort(
                (a, b) =>
                  Number(b.id === s.rendezvous?.fighterId) -
                    Number(a.id === s.rendezvous?.fighterId) ||
                  Math.abs(a.level - hero.level) -
                    Math.abs(b.level - hero.level),
              )
          : recent;
    const f =
      pupil ??
      pool.find((f) => f.id === picked) ??
      (tab === "spar"
        ? pool.find((f) => f.id === s.rendezvous?.fighterId)
        : undefined) ??
      pool[0];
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
          : "Сравняем уровни по младшему и сойдёмся в учебном бою. Без травм, наград и изменений рейтинга."}
        {tab === "spar" && s.rendezvous && (
          <p>
            Вы дали слово ·{" "}
            {fighters.find((e) => e.id === s.rendezvous?.fighterId)?.name} ждёт
            до дня {s.rendezvous.until} включительно.
          </p>
        )}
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
      f,
    );
  }
  if (tab === "master" && school && offer) {
    const own = school.id === life?.founded;
    const pupil = school.students.find(f => s.voices?.cups.some(c => c.winner === f.id));
    const prior = school.masterId && s.hero.rivalries[school.masterId];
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
        {!own && <p>{prior && prior.lastWon ? "Ты уже положил меня на песок. Теперь покажи остальным, как." :
          pupil ? "Помнишь, кто унёс кубок? " + pupil.name + " Мой ученик. А ведь начинал у этой самой мишени." :
          school.mentor ? "За моими плечами целая эпоха. Посмотрим, что из неё пригодится тебе." :
          offer === "wall" ? "Слышишь, как звенит щит? Рука затекла. Ослабь хват." :
          offer === "chain" ? "Считай шаги за противника. На третьем он сам подставит бок." :
          "Сомневаешься — пропустишь удар. Инициативу забирают сразу."}</p>}
        <p>{lessons[offer][1]}</p>
        <p>
          {own
            ? "Вы — основатель. Можно отработать приёмы против собственной тени."
            : life?.school === school.id
              ? "Ты уже один из нас. Пора отточить технику."
              : trial
                ? life?.school
                  ? "Победи моего ученика, и я приму тебя в школу. Старые приёмы останутся с тобой."
                  : "Хочешь учиться у меня? Покажи, что справишься с моим учеником."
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
      "Я разузнал условия турнира на арене «" +
        arena.name +
        "». Начало — день " +
        day +
        ".",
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
        ? "Держи ещё один припас от Вольной роты. В глубине он тебе пригодится."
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
