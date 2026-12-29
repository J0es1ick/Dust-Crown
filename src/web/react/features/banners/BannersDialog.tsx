import { Scene, Dialogue, type Line } from "../traces/Scene";
import { Stage, Local } from "../traces/Stage";
import { rememberedBanner } from "../../../../gameplay/progression/EternalCrown";
import { useState } from "react";
import { useGame } from "../../app/state/GameContext";
import { useBeginBattle } from "../../app/state/useBeginBattle";
import { Modal } from "../../shared/ui/common";
import { Standard } from "../../shared/ui/Standards";
import { FighterArt } from "../equipment/components/Artwork/Artwork";
import {
  places,
  isLocal,
  type PlaceId,
} from "../map/components/MapShortcuts/places";
import {
  enoughTime,
  favorObjective,
  fronts,
  masks,
  open,
  interval,
  sides,
  type Front,
} from "../../../../gameplay/world/banners/Chronicle";
import {
  factionName,
  fighter,
} from "../../../../gameplay/world/banners/Journal";
import {
  sideOf,
  type Choice,
} from "../../../../gameplay/world/banners/Campaign";
import { poison } from "../../../../gameplay/world/banners/Masks";
import { schools } from "../../../../gameplay/world/Community";
import { ARENAS } from "../../../../catalogs/WorldCatalog";
import { labels, missions, story } from "./Stories";
import { Panorama } from "./Panorama";
import "./banners.css";

type Camp = (typeof sides)[number];
function Responses({
  front: k,
  camp,
  visit,
}: {
  front: Front;
  camp: Camp;
  visit: (id: Camp) => void;
}) {
  const { game, act, navigate, store } = useGame();
  const begin = useBeginBattle();
  const s = game.save,
    b = s.banners!,
    { war: w, search: q, cup: c, hall: h, favor } = b;
  const choose = (action: Choice) => act((g) => g.bannerChoice(action));
  function link(id: PlaceId, label = places[id] as string) {
    return (
      <button
        onClick={() => {
          store.clearDialogs();
          if (isLocal(id)) navigate("map", id, true);
          else navigate(id, "quest-stop", true);
        }}
      >
        {label} →
      </button>
    );
  }
  function fight(front: "capital" | "masks" | "school", label: string) {
    return (
      <button
        className="act-standard"
        onClick={() => begin((g) => g.bannerBattle(front))}
      >
        {label} · 1 день
      </button>
    );
  }
  if (!open(s, k)) return null;
  switch (k) {
    case "capital": {
      const id = sideOf(b) ?? camp,
        task = missions[id];
      return (
        <>
          <div className="front-lines">
            {sides.map((side) => (
              <button
                key={side}
                aria-pressed={id === side}
                disabled={!!w.side}
                onClick={() => visit(side)}
              >
                <Standard id={side} />
                <span>{factionName(side)}</span>
                <b>{w.score[side]}</b>
              </button>
            ))}
          </div>
          {!w.side ? (
            <>
              <p>
                <strong>{task.title}.</strong> {task.first}
                {rememberedBanner(s) === camp && (
                  <span className="standard-goal">
                    {" "}
                    {s.legacy.cycle === 1
                      ? "В таверне помнят ваши слова"
                      : "Добровольцы прошлого чемпиона"}{" "}
                    · +2 очка.
                  </span>
                )}
              </p>
              <div className="standard-choices">
                <button className="act-standard" onClick={() => choose(camp)}>
                  Помочь · {task.title}
                </button>
              </div>
            </>
          ) : w.deed && !w.decision ? (
            <div className="standard-choices">
              <button onClick={() => choose("oath")}>
                {task.oath} · 2 печати, +8 реп.
              </button>
              <button onClick={() => choose("alliance")}>
                {task.ally} · общая победа
              </button>
              <button onClick={() => choose("betray")}>
                {task.betray} · {20 * s.hero.level} ¤, −12 реп.
              </button>
            </div>
          ) : (
            <div className="standard-choices">
              {!w.deed &&
                link(
                  id === "wardens"
                    ? "tournaments-section"
                    : id === "free-company"
                      ? "duels-section"
                      : "contracts",
                )}
              {!w.hired && link("contracts", "Наёмники в таверне · +4")}
              {fight(
                k,
                "В бой за рубеж · " + ARENAS[s.hero.highestArena].place,
              )}
            </div>
          )}
        </>
      );
    }
    case "favor":
      return (
        <div className="standard-choices">
          {!favor.accepted ? (
            <button className="act-standard" onClick={() => choose("listen")}>
              Даю слово
            </button>
          ) : !favor.done ? (
            link(
              (
                {
                  duel: "duels-section",
                  dungeon: "dungeons-section",
                  tournament: "tournaments-section",
                } as const
              )[favorObjective(b)],
            )
          ) : (
            <>
              <button onClick={() => choose("return")}>
                Вернуть печать · 2 печати, +4 реп.
              </button>
              <button onClick={() => choose("frame")}>
                Подставить · {s.hero.level * 15} ¤
              </button>
            </>
          )}
        </div>
      );
    case "missing":
      return (
        <>
          <div className="lost-roll">
            {q.ids.map((id) => (
              <span key={id}>
                {s.enemies.find((f) => f.id === id)?.name} · пропал
              </span>
            ))}
          </div>
          <div className="standard-choices">
            {!q.tip ? (
              <button className="act-standard" onClick={() => choose("tip")}>
                Кто видел повозку?
              </button>
            ) : (
              <>
                {q.seal ? (
                  <span>✓ Ведомость найдена</span>
                ) : (
                  link("contracts", "Завершить контракт")
                )}
                {q.route ? (
                  <span>✓ Лаз найден</span>
                ) : (
                  link("dungeons-section", "Пройти данж")
                )}
                {q.seal && q.route && s.worldDay - b.start >= 13 && (
                  <>
                    <button onClick={() => choose("rescue")}>
                      Освободить · 6 пыли
                    </button>
                    <button onClick={() => choose("sell")}>
                      Потребовать выкуп · {s.hero.level * 24} ¤, −6 реп.
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </>
      );
    case "school": {
      if (!h) return null;
      const rival = schools(s).find((d) => d.id === h.rival);
      return (
        <>
          <p>
            Вызов от школы «{rival?.name}» · {rival?.master}
          </p>
          <div className="standard-choices">
            {!h.support ? (
              <>
                <button onClick={() => choose("teach")}>
                  Стать защитником
                </button>
                <button
                  disabled={s.hero.gold < s.hero.level * 10}
                  onClick={() => choose("fund")}
                >
                  Погасить долг · {s.hero.level * 10} ¤, +12% защиты в бою
                </button>
                <button onClick={() => choose("yield")}>
                  Уступить двор · {s.hero.level * 12} ¤
                </button>
              </>
            ) : (
              h.defended === undefined && fight(k, "Отстоять двор")
            )}
            {s.hero.highestArena >= 3 && link("fighters", "К школам")}
          </div>
        </>
      );
    }
    case "masks": {
      const id = c.alive[0],
        late = !enoughTime(s);
      return (
        <>
          <div className="night-draw">
            {c.entrants.map((f, i) => (
              <span
                key={f}
                data-out={i !== 7 && !c.alive.includes(f)}
                data-rival={id === f}
              >
                {i === 7
                  ? "Вы"
                  : c.exposed && c.known === f
                    ? (fighter(s, f)?.name ?? masks[i])
                    : masks[i]}
              </span>
            ))}
          </div>
          <p>
            {poison(s, id)
              ? "Яд на клинке · атака противника +15%."
              : "Оружие проверено."}{" "}
            {late ? "До закрытия арены не хватит дней на все бои." : ""}
          </p>
          <div className="standard-choices">
            {c.known === id && !c.exposed && (
              <button onClick={() => choose("unmask")}>
                Узнать знакомую стойку · сдать судье
              </button>
            )}
            {!late &&
              fight(k, ["Четвертьфинал", "Полуфинал", "Финал"][c.round])}
          </div>
        </>
      );
    }
  }
}

const testimony: Record<Front, [string, string, string, string]> = {
  capital: [
    "Почему стража бросила ворота?",
    "Посыльный принёс три приказа с одной печатью. Один велел стоять до смерти, второй отступить, третий сжечь мост.",
    "Какой приказ выполнили?",
    "Старший сложил все три в шлем. Я видел, как он отнёс его в ратушу. До сих пор не вернулся.",
  ],
  missing: [
    "Ты слышал, как гремят колёса?",
    "У повозки левое колесо скрипит. На повороте к арене скрип пропадает.",
    "Там дорога под гору?",
    "Там поднимают решётку. Из-под земли каждый раз доносятся голоса. Я различил имя человека, которому вчера поставили камень.",
  ],
  favor: [
    "Как отличить настоящую печать?",
    "В детстве мы с братом царапали ей узоры на стекле. Однажды откололся краешек.",
    "Если оттиск верный, чем я смогу помочь?",
    "Поддельщик работал по письму. Он повторил даже нитку, которая в тот день попала в воск. Теперь она есть на каждом приказе.",
  ],
  school: [
    "Что ты охраняешь за этими воротами?",
    "Десять деревянных мечей. На каждом имя ученика. Мой вон тот, с обломанной гардой.",
    "Мечи можно унести.",
    "А черту на косяке? Учитель каждый год отмечал наш рост. Я уже выше него на два пальца. Хочу, чтобы он увидел.",
  ],
  masks: [
    "Зачем под маской завязывать глаза, пока нас ведут сюда?",
    "Чтобы ты не считал ступени. В прошлый раз один умник узнал, под чьим домом мы бьёмся.",
    "И что с ним стало?",
    "Вон его маска на гвозде. Слышишь, как наверху отодвинули стул? Хозяин собирается смотреть.",
  ],
};
export default function BannersDialog({ front }: { front?: Front }) {
  const { game, closeDialog } = useGame();
  const s = game.save,
    b = s.banners!;
  const [k, pick] = useState<Front>(
    () => front ?? fronts.find((f) => open(s, f)) ?? "capital",
  );
  const [line, speak] = useState<number>();
  const [history, show] = useState(false);
  const [camp, visit] = useState<Camp>(
    () => sides.find((side) => side === rememberedBanner(s)) ?? sides[0],
  );
  const scene = story(s, k, camp);
  const active = open(s, k);
  const id = b.war.winner ?? sideOf(b) ?? camp;
  const actor = "actor" in scene ? scene.actor : undefined;
  const day = s.worldDay;
  const latest = b.journal.find((p) => p.front === k && p.day >= b.start);
  if (active && line !== undefined) {
    const [q, a, again, answer] = testimony[k];
    const lines: Line[] = [
      [scene.speaker, scene.detail],
      [s.hero.name, q],
      [scene.speaker, a],
      [s.hero.name, again],
      [scene.speaker, answer],
    ];
    const leave = () => speak(undefined);
    return (
      <Scene id="banner-testimony" title={scene.title} exit={leave}>
        <Stage
          title={scene.title}
          chapter={"Век знамён · " + labels[k]}
          beat={line}
          talking={line % 2 === 1}
          masked={k === "masks"}
          place={
            k === "capital"
              ? "endgame-section"
              : k === "school"
                ? "daily-actions-section"
                : undefined
          }
          background={<Panorama front={k} />}
          actor={
            actor ? (
              <FighterArt
                fighter={actor}
                visitorAction={line % 2===0 ? "talk" : undefined}
                view="visitor"
                masked={
                  k === "masks" && !(b.cup.exposed && actor.id === b.cup.known)
                }
                facing="diagonal"
              />
            ) : (
              <Local kind={scene.speaker} speaking={line % 2 === 0} />
            )
          }
        />
        <Dialogue step={speak} lines={lines} finish={leave} label="К решению" />
      </Scene>
    );
  }
  return (
    <Modal id="standards" title="Век знамён" onClose={closeDialog}>
      <nav aria-label="Истории города">
        {fronts.map((f) => (
          <button
            key={f}
            aria-pressed={f === k}
            onClick={() => {
              pick(f);
              show(false);
            }}
          >
            <i
              data-state={open(s, f) ? "live" : b.endings[f] ? "end" : "soon"}
              aria-hidden="true"
            >
              {b.endings[f] ? "✓" : "◆"}
            </i>
            {labels[f]}
          </button>
        ))}
      </nav>
      <div key={k} className="standards-scroll">
        <div className="standard-stage">
          <Panorama front={k} />
          {(k === "capital" || k === "school") && (
            <div className="rainfall" aria-hidden="true" />
          )}
          {id && k === "capital" && <Standard id={id} />}
          <div className="standard-cast">
            <FighterArt
              fighter={s.hero}
              view="dossier"
              masked={k === "masks" && active}
            />
            {actor && (
              <FighterArt
                fighter={actor}
                view="dossier"
                masked={
                  k === "masks" && !(b.cup.exposed && actor.id === b.cup.known)
                }
              />
            )}
          </div>
        </div>
        <section
          key={String(history)}
          className="standard-script"
          aria-live="polite"
          aria-label={scene.title}
          tabIndex={0}
        >
          <header>
            <h3>{scene.title}</h3>
            <span>{scene.status}</span>
          </header>
          {history ? (
            <ol>
              {b.journal
                .filter((p) => p.front === k)
                .map((p, i) => (
                  <li key={i}>
                    <b>День {p.day}</b> {p.text}
                  </li>
                ))}
            </ol>
          ) : (
            <>
              <p className="standards-line">
                <b>{scene.speaker}</b> {scene.detail}
              </p>
              {scene.goal && <p className="standard-goal">{scene.goal}</p>}
              <Responses front={k} camp={camp} visit={visit} />
              {latest &&
                active &&
                latest.day === day &&
                (k !== "capital" || !!b.war.side) && (
                  <p className="standard-news">{latest.text}</p>
                )}
              {b.endings[k] && (
                <p>Следующий сбор в день {b.start + interval}.</p>
              )}
            </>
          )}
        </section>
      </div>
      <footer>
        <span>
          День {day}
          {active && " / " + scene.due}
        </span>
        {active && !history && (
          <button onClick={() => speak(0)}>Расспросить</button>
        )}
        <button onClick={() => show(!history)} aria-pressed={history}>
          {history ? "К решению" : "Летопись"}
        </button>
      </footer>
    </Modal>
  );
}
