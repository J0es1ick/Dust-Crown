import { useState, useEffect } from "react";
import { ArenaScene } from "../../../../shared/ui/ArenaScene";
import { Scene, Dialogue, type Line } from "../../../traces/Scene";
import type { Farewell } from "../../../../../../gameplay/core/WorldTypes";
import { acknowledgeLoss } from "../../../../../../gameplay/world/FighterStories";
import { useGame } from "../../../../app/state/GameContext";
import { FighterArt } from "../../../equipment/components/Artwork/Artwork";

import "./farewell.css";

const memory: Record<NonNullable<Farewell["memory"]>["kind"], string> = {
  greeting: "Спасибо, что подбодрил. Я уже собирался уйти.",
  taunt: "Смейся, смейся. В следующий раз посмотрим, кто останется на ногах.",
  promise: "Ловлю на слове. Утром жду тебя во дворе.",
  kept: "Ты всё-таки пришёл. Смотри, я уже расчистил нам место.",
  broken: "Я ждал до темноты. Так и ушёл один.",
  practice: "Давай ещё разок. Только вполсилы, у меня завтра бой.",
  gift: "Ты правда отдаёшь мне эту реликвию? Я её сберегу.",
  lesson: "Покажи ещё раз. Я никак не поймаю этот поворот.",
  mercy: "Почему ты опустил оружие? Ты ведь уже победил.",
  ransom:
    "Держи выкуп. Надеюсь, в следующий раз встретимся при других обстоятельствах.",
  victory: "Слышал, как кричали трибуны? Никогда этого не забуду.",
  defeat: "Сегодня сильнее ты. Завтра всё может перемениться.",
  rematch:
    "Я столько раз прокручивал в голове тот бой. Наконец-то я взял реванш.",
  training: "Переведём дух? И снова за дело.",
  expedition: "Помнишь тот обвал? Я тогда решил, что нам уже не выбраться.",
  friends: "Если тебе понадобится друг, ты знаешь, где меня искать.",
  foes: "Когда встретимся в следующий раз, держи оружие наготове.",
  loss: "Тяжело терять своих. Особенно когда не успел попрощаться.",
  mourning: "Ты отнял у меня друга. Этого я не забуду.",
  tribute: "Хорошо, что ты остался тогда со мной.",
  mentor: "Помнишь мой первый урок? Я до сих пор повторяю этот приём.",
  cup: "Дай подержать кубок ещё минутку.",
  oath: "Вот и наша школа. Хоть бы один ученик пришёл!",
  toast: "За меня? Тогда второй кубок за тебя.",
  challenge: "Вызов принят. Увидимся на арене.",
};
const words = {
  guide:
    "Помню, как ты разбудил меня в казарме. Всё думаю, кто завтра пойдёт будить новичков?",
  student:
    "Твой учебный клинок всё ещё у стены. Утром я по привычке приготовил два.",
  teacher:
    "Сегодня весь двор повторял твой последний приём. Впервые у меня получилось, учитель.",
  friend:
    "Я по привычке заказал две кружки. Хозяин сказал, что так и оставит твоё место у окна.",
  rival:
    "На жеребьёвке я всегда искал твоё имя. За всеми этими боями я так и не спросил, откуда ты родом.",
};

function Vigil({
  item,
  more,
  done,
}: {
  item: Farewell;
  more: boolean;
  done: () => void;
}) {
  const { game, act } = useGame();
  const s = game.save,
    hero = s.hero;
  const [lit, light] = useState(false);
  const witness = s.enemies.find((e) => e.id === item.witnessId && e.alive);
  const fallen = s.enemies.find((e) => e.id === item.id);
  const killer = item.byHero
    ? hero
    : s.enemies.find((e) =>
        item.killerId
          ? e.id === item.killerId
          : e.name === item.killer && e.id !== item.id,
      );
  const [flash, show] = useState(
    () =>
      !!fallen &&
      !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => show(false), 2500);
    return () => window.clearTimeout(timer);
  }, [flash]);
  const lines: Line[] = [
    [
      witness?.name ?? hero.name,
      item.byHero
        ? witness
          ? "Ты нанёс последний удар. Зачем ты пришёл сюда?"
          : "Последний удар нанёс я. Прости, что не остановился."
        : "В тот день победил " +
          item.killer.replace(/\.$/, "") +
          ". А мы остались без тебя.",
    ],
  ];
  if (item.memory)
    lines.push([
      item.name + " · День " + item.memory.day,
      memory[item.memory.kind],
    ]);
  const record = hero.rivalries[item.id];
  if (record?.firstMetDay && record.firstMetDay < item.day) {
    const finals = (record.finalWins ?? 0) + (record.finalLosses ?? 0);
    lines.push([hero.name, "Наш первый бой был в день " + record.firstMetDay + ". " +
      (finals ? "В финалах мы сходились столько раз — " + finals + ". Я помню, как мы ждали гонга." :
      "Я вёл счёт. " + record.wins + " в мою пользу, " + record.losses + " в твою. Сегодня зачеркнул обе цифры.")]);
  }
  lines.push([hero.name, words[item.role]]);
  const teacher = s.mentors?.find(m => m.studentIds.includes(item.id));
  const master = teacher && s.enemies.find(f => f.id === teacher.fighterId && f.alive && !f.missing);
  if (master && master.id !== witness?.id && master.id !== item.killerId)
    lines.push([master.name, "Завтра оставлю место в первом ряду пустым. Ученики поймут."]);
  if (witness)
    lines.push([
      witness.name,
      item.byHero
        ? "Прощать тебя я не готов. Если хочешь почтить его память, вот огонь."
        : "Подержи огонь, ладно? Здесь ветер с реки.",
    ]);
  function answer(kind: "leave" | "honor") {
    act((w) => acknowledgeLoss(w.save, item.id, kind));
    if (!more) done();
  }
  return (
    <Scene
      id="farewell-scene"
      title={"Прощание · " + item.name}
      exit={() => answer(lit ? "honor" : "leave")}
    >
      <div className="vigil" data-lit={lit || undefined}>
        <div className="vigil-art">
          <Cemetery />
          <div className="rainfall" aria-hidden="true"/>
          <div className="vigil-stone">
            <svg viewBox="0 0 48 52" shapeRendering="crispEdges">
              <path
                fill="#181727"
                d="M2 50v-7h4v-5h3V10h3V6h4V3h5V1h6v2h5v3h4v4h3v28h3v5h4v7z"
              />
              <path
                fill="#c5988d"
                d="M11 38V11h3V7h3V5h5V3h4v2h5v2h3v4h3v27zm-3 2h32v3H8zm-4 5h40v3H4z"
              />
              <path
                fill="#746274"
                d="M11 38V12h3V9h3V7h5V5h3v2h5v2h3v3h2v26zM8 41h29v2H8zm-4 5h37v2H4z"
              />
              <path
                fill="#413549"
                d="M23 10h2v3h3v2h-3v6h-2v-6h-3v-2h3zM15 25h18v1H15zM18 28h12v1H18zM20 31h8v1h-8z"
              />
              <path fill="#b35046" d="M8 47h3v2H8zm5-1h4v3h-4zm4 3h4v2h-4z" />
              <path fill="#ffe5ae" d="M37 41h3v7h-3z" />
              <path
                className="vigil-flame"
                fill="#ffdc72"
                d="M37 40v-4h1v-3h1v2h1v2h1v3z"
              />
            </svg>
          </div>
          <FighterArt fighter={hero} view="visitor" facing="rearRight" />
          {witness && (
            <FighterArt fighter={witness} view="visitor" facing="rearLeft" />
          )}
          {fallen && (
            <div className="vigil-echo">
              <FighterArt fighter={fallen} view="dossier" />
            </div>
          )}
        </div>
        {flash && fallen && (
          <div className="vigil-flash">
            <ArenaScene
              ending="death"
              speed={800}
              left={killer?.classId ?? fallen.classId}
              right={fallen.classId}
              actor={
                killer ? <FighterArt fighter={killer} view="arena" /> : <span />
              }
              opponent={<FighterArt fighter={fallen} view="arena" />}
            />
          </div>
        )}
        <div className="vigil-title">
          <small>День {item.day} · Прощание</small>
          {item.name}
        </div>
        {lit ? (
          <Dialogue
            key="light"
            lines={[
              [
                witness?.name ?? hero.name,
                witness
                  ? "Горит. Иди, я ещё немного постою."
                  : "До рассвета хватит. Прощай.",
              ],
            ]}
            finish={() => answer("honor")}
            label={more ? "К следующей могиле" : "Вернуться"}
          />
        ) : (
          <Dialogue
            step={() => show(false)}
            lines={lines}
            backLabel="Уйти"
            back={() => answer("leave")}
            finish={() => light(true)}
            choice={
              <button className="next" onClick={() => light(true)}>
                Зажечь свечу
              </button>
            }
          />
        )}
      </div>
    </Scene>
  );
}
export default function FarewellDialog() {
  const { game, closeDialog } = useGame();
  const entries = game.save.farewells?.filter((f) => !f.answer) ?? [];
  const item = entries[0];
  return item ? (
    <Vigil
      key={item.id}
      item={item}
      more={entries.length > 1}
      done={closeDialog}
    />
  ) : null;
}

function Cemetery() {
  return (
    <svg
      className="vigil-sky"
      viewBox="0 0 480 180"
      preserveAspectRatio="xMidYMax slice"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="last-dusk" x2="0" y2="1">
          <stop stopColor="#221d39" />
          <stop offset=".48" stopColor="#804964" />
          <stop offset=".74" stopColor="#ee946d" />
          <stop offset="1" stopColor="#ffc17a" />
        </linearGradient>
        <g id="cypress">
          <path
            fill="#302b41"
            d="M-2 0v-8h-6v-11h2v-12h2v-7h2v-8h3v7h2v7h2v11h2v13H1v8z"
          />
          <path fill="#493549" d="M2-10v-14H0v-7h3v8h2v13z" />
        </g>
        <g id="grave">
          <path fill="#191a2d" d="M-7 0v-2h2v-13h2v-2h6v2h2v13h2v2z" />
          <path fill="#4a3c51" d="M-4-3v-11h2v-2h4v2h1v11z" />
          <path fill="#332b43" d="M-2-10h4v1h-4zm0 2h3v1h-3z" />
        </g>
      </defs>
      <path fill="url(#last-dusk)" d="M0 0h480v180H0z" />
      {Array.from({ length: 64 }, (_, i) => (
        <path
          key={i}
          fill="#e0b5ac"
          opacity={i % 3 === 0 ? 1 : 0.45}
          d={"M" + ((i * 197) % 480) + " " + ((i * 43) % 84) + "h1v1h-1z"}
        />
      ))}
      <path
        fill="#ffda91"
        d="M259 77h11v2h4v3h3v4h2v11h-2v4h-3v3h-4v2h-11v-2h-4v-3h-3v-4h-2V86h2v-4h3v-3h4z"
      />
      <path
        fill="#dd886f"
        d="M159 86h26v-4h25v3h9v2h38v2h-98zm105 9h30v-4h7v-2h37v3h18v5h-92z"
      />
      <path
        fill="#855064"
        d="M0 100h130v-8h24v4h16v6h28v6h28v4h18v-3h16v-3h17v-6h8v-4h20v7h48v-5h27v6h100v76H0z"
      />
      {Array.from({ length: 33 }, (_, i) => (
        <path
          key={i}
          transform={"translate(" + i * 15 + " " + (112 + ((i * 7) % 11)) + ")"}
          fill="#5a4058"
          d="M0 2h2v-2h3v-2h5v2h3v2h3v25H0zM1 0v-5h2v5z"
        />
      ))}
      <path
        fill="#3c314a"
        d="M0 131h141v-15h8v-6h7v-4h5V78h3v-7h3V59h2v12h3v7h3v32h9v5h8v15h288v50H0z"
      />
      <path fill="#eda576" d="M165 87h2v9h-2zm5 0h2v9h-2zm-6 28h3v6h-3z" />
      {[
        31, 41, 98, 105, 125, 141, 189, 201, 286, 304, 308, 358, 378, 390, 418,
      ].map((x, i) => (
        <use
          key={x}
          href="#cypress"
          transform={
            "translate(" + x + " 141) scale(" + (0.72 + (i % 4) * 0.23) + ")"
          }
        />
      ))}
      <path fill="#292438" d="M0 134h480v46H0z" />
      <path fill="#3b3045" d="M0 147h480v33H0z" />
      {Array.from({ length: 42 }, (_, i) => (
        <path
          key={i}
          fill="#584056"
          d={
            "M" +
            ((i * 73) % 480) +
            " " +
            (147 + ((i * 11) % 32)) +
            "h14v1h-14z"
          }
        />
      ))}
      {[
        14, 48, 70, 89, 108, 136, 157, 179, 198, 219, 264, 282, 296, 329, 353,
        377, 392, 413, 432, 456,
      ].map((x, i) => (
        <use
          key={x}
          href="#grave"
          transform={
            "translate(" +
            x +
            " " +
            (146 + ((i * 7) % 12)) +
            ") scale(" +
            (0.6 + (i % 3) * 0.23) +
            ")"
          }
        />
      ))}
      <path
        fill="#201e31"
        d="M0 174h91v-5h47v4h33v4h96v-2h65v-4h86v3h62v6H0z"
      />
      {[52, 113, 333, 417].map((x, i) => (
        <use
          key={x}
          href="#grave"
          transform={
            "translate(" + x + " 177) scale(" + (1.3 + (i % 2) * 0.5) + ")"
          }
        />
      ))}
    </svg>
  );
}
