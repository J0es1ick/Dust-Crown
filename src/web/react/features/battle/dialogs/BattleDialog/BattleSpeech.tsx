import { useEffect, useRef, useState } from "react";
import type { BattlePlayback } from "../../utils/BattlePlayback";
import type {
  BattleTurn,
  PendingBattle,
} from "../../../../../../gameplay/core/WorldTypes";
import "./speech.css";

type Exchange = readonly [string, string];
const challenges: Record<string, Exchange> = {
  "iron-widow": [
    "Эти кольца носила стража Первого короля. Муж просил вернуть их семьям. Никого не осталось.",
    "На кольцах ещё можно прочесть имена?",
  ],
  "red-abbot": [
    "Я сжёг первую книгу, чтобы кончились бои. Наутро писарь принёс новую.",
    "Я пришёл за ответом. Дай его в бою.",
  ],
  clockmaker: [
    "Я отлил для короля три колокола. Два звонят каждое утро. На третий у меня отняли глаза.",
    "Кто звонит в третий?",
  ],
  "nameless-duke": [
    "Сколько раз мы уже стояли здесь друг напротив друга?",
    "Я вижу тебя впервые.",
  ],
  cellar: [
    "Видишь зарубки на стене? В прошлый раз вода поднялась до самой верхней. Бежать уже поздно.",
    "Тогда придётся пробиться через тебя.",
  ],
  catacombs: [
    "Тише. Под этими плитами спят мои братья. Им давно пора сменить караул.",
    "Пусть спят. Мы быстро.",
  ],
  forge: [
    "Когда погаснет горн, двери закроются. У тебя осталась одна горсть угля.",
    "Мне хватит и одной искры.",
  ],
  archive: [
    "Твоё имя уже в книге. Осталось вписать день смерти.",
    "Оставь строку пустой.",
  ],
  vault: [
    "Из этой сокровищницы ничего не выносят. Даже своих мертвецов.",
    "Тогда сегодня у тебя будет много работы.",
  ],
};

export function openingWords(
  kind: PendingBattle["kind"],
  id: string,
  context: PendingBattle["context"],
): Exchange | undefined {
  if (context?.encounterType === "future-boss")
    return [
      "На арене моё имя ещё помнят? Или уже нашли себе другого кумира?",
      "Я пришёл узнать, о чём они до сих пор спорят.",
    ];
  if (kind === "legacy-champion")
    return [
      "Здесь заканчивался мой путь. Покажи, что будет дальше.",
      "Я продолжу его по-своему.",
    ];
  if (kind === "boss")
    return (
      challenges[id] ?? [
        "Последний шанс отступить. За этой чертой пощады не будет.",
        "Я готов.",
      ]
    );
  if (kind !== "expedition" && kind !== "dungeon") return;
  if (context?.nodeKind === "rival" || context?.persistentEnemyId)
    return [
      "Узнаёшь меня? На этот раз между нами нет ни судьи, ни зрителей.",
      "Зато не придётся ждать гонга.",
    ];
  if (context?.nodeKind === "alternate-boss")
    return [
      "Нашёл обход? Все тропы здесь всё равно ведут ко мне.",
      "Тогда я выбрал верную.",
    ];
  if (kind === "dungeon" || context?.nodeKind === "boss")
    return (
      challenges[id] ?? [
        "Твои спутники остались позади. Дальше иду только я.",
        "Проверим.",
      ]
    );
  if (context?.nodeKind === "elite")
    return [
      "Дозор я уже сменил. Можешь не ждать, что я устану.",
      "Я и не собирался ждать.",
    ];
  switch (id) {
    case "cellar":
      return [
        "Стой! Где лодка? У причала было двое наших.",
        "Вплавь добрался. А твоих я не видел.",
      ];
    case "catacombs":
      return [
        "Тоже идёшь на звон? Значит, за наградой. Я пришёл первым.",
        "Тогда почему до сих пор здесь?",
      ];
    case "forge":
      return [
        "Горн загудит — крика никто не услышит.",
        "Давай обойдёмся без крика.",
      ];
    case "archive":
      return [
        "Писарь заплатил мне за то, чтобы ты не нашёл эту страницу.",
        "Теперь я хотя бы знаю, что искать.",
      ];
    case "vault":
      return [
        "Половину золота мне. Или всё, если ты откажешься.",
        "Сначала попробуй его взять.",
      ];
    default:
      return [
        "Стой. Кто показал тебе этот проход?",
        "Те, кто не сумел меня остановить.",
      ];
  }
}

export function Challenge({
  lines,
  reply,
}: {
  lines: Exchange;
  reply: boolean;
}) {
  return (
    <span
      key={String(reply)}
      className="battle-words"
      data-from={reply ? "hero" : "enemy"}
    >
      {lines[reply ? 1 : 0]}
    </span>
  );
}

const voices: Record<string, string[]> = {
  Knight: ["Попробуй обойти мой щит!", "И это всё? Держу!"],
  Archer: ["Ещё шаг. Вот так…", "Вижу брешь!"],
  Monk: ["Слышу каждый вдох.", "Плечи выдают удар."],
  Wizard: ["Уже чувствуешь жар?", "Начертил последний знак!"],
  Swordsman: ["Следи за вторым клинком!", "Слишком открываешься!"],
  Gunsmith: ["Не успеешь сблизиться!", "Остался ещё один заряд."],
};
function remark(p: BattlePlayback, turn: BattleTurn) {
  const theirs = turn.actorId === p.snapshot.enemy.id;
  const pick = (lines: string[]) =>
    lines[
      (p.enemy.name.charCodeAt(0) +
        turn.turn +
        p.enemy.name.length +
        (p.snapshot.turns[0]?.damage ?? 0)) %
        lines.length
    ];
  if (!theirs)
    return turn.critical
      ? pick(["Хороший удар!", "Как ты это сделал?!", "А ты умеешь удивлять…"])
      : undefined;
  if (
    turn.turn <= 3 &&
    !p.snapshot.turns.some(
      (t) => t.turn < turn.turn && t.actorId === turn.actorId,
    )
  ) {
    if (p.report.activity.id === "nameless-duke") return "Ты всегда так говоришь.";
    const link = p.enemy.relationships?.hero;
    if (p.context?.front === "masks")
      return pick([
        "Смотри на клинок, не на маску!",
        "Судья ничего не видел.",
        "Узнаёшь эту стойку?",
      ]);
    if (p.context?.front === "school")
      return pick([
        "Этот двор будет нашим!",
        "У вас остался один ученик.",
        "За честь школы!",
      ]);
    if (p.context?.practice && link?.lastMeeting === "promise")
      return "Ты пришёл! Как обещал.";
    if (link?.lastMeeting === "mourning") return "За моего друга!";
    if (link?.lastMeeting === "broken") return "Сегодня ты всё-таки явился!";
    if (link?.lastMeeting === "kept") return "Как тогда, во дворе!";
    if (link?.lastMeeting === "mercy") return "Тогда ты меня пощадил…";
    if (link?.lastMeeting === "ransom") return "Верни моё золото!";
    if ((link?.affinity ?? 0) <= -20)
      return (link?.respect ?? 0) >= 30
        ? "Достойный враг. К бою!"
        : "Теперь ты мне ответишь!";
    if ((link?.affinity ?? 0) >= 35)
      return pick(["Держись, дружище!", "После боя зайдём в таверну?"]);
    if (link?.lastBoutWon === false) return "Мой черёд брать реванш!";
    if (link?.lastBoutWon === true) return "Опять тот же приём?";
  }
  if (turn.healing > 0) return "Рано меня хоронить.";
  if (turn.critical)
    return pick(["Вот где у тебя брешь!", "Попался!", "Почувствовал?"]);
  if (turn.turn <= 3 || turn.turn % 5 === 0) {
    if (p.context?.front === "masks") return "Рано снимать маску!";
    if (p.context?.front === "school") return "Учитель смотрит!";
    if (p.context?.practice) return "Ещё раз. Не спеши!";
    if (p.kind === "boss" || p.context?.nodeKind === "boss")
      return pick([
        "Ты зашёл слишком далеко!",
        "Всё ещё стоишь?",
        "Тебя здесь и забудут.",
      ]);
    return pick(voices[p.enemy.classId] ?? ["Берегись!"]);
  }
}

export function BattleRemark({
  playback,
  turn,
}: {
  playback: BattlePlayback;
  turn?: BattleTurn;
}) {
  const [words, speak] = useState<string>();
  const until = useRef(0);
  useEffect(() => {
    if (!turn || Date.now() < until.current) return;
    const line = remark(playback, turn);
    if (!line) return;
    until.current = Date.now() + 4200;
    speak(line);
  }, [turn, playback]);
  useEffect(() => {
    if (!words) return;
    const timer = window.setTimeout(() => speak(undefined), 2100);
    return () => window.clearTimeout(timer);
  }, [words]);
  return words ? (
    <span className="battle-words battle-remark" data-from="enemy">
      {words}
    </span>
  ) : null;
}
