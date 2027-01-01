import type {
  EnemyProfile,
  GameSave,
  PendingBattle,
  PendingTournamentState,
} from "../core/WorldTypes";

interface Ledger {
  champion: string;
  entered?: number;
  defeats?: number;
  firstCup?: number;
}
interface Dispatch {
  day: number;
  arena: string;
  winner: string;
  loser: string;
  line: string;
}
export interface ArenaMemory {
  arenas: Record<string, Ledger>;
  challenges: Record<
    string,
    { wins: number; losses: number; lastWon: boolean }
  >;
  news: Dispatch[];
  cups: Dispatch[];
}

function memory(s: GameSave) {
  return (s.voices ??= {
    arenas: {},
    challenges: {},
    news: [],
    cups: [],
  } as ArenaMemory);
}

export function recordArena(
  s: GameSave,
  arena: string,
  champion: string,
  state?: PendingTournamentState,
) {
  const book = memory(s);
  const page = (book.arenas[arena] ??= { champion });
  page.champion = champion;
  if (!state) return;
  page.entered ??= s.worldDay;
  const won = champion === "hero";
  const defeats = page.defeats ?? 0;
  if (won) page.firstCup ??= s.worldDay;
  page.defeats = won ? 0 : defeats + 1;
  const final = state.matches.find((m) => m.round === state.round && !m.bye);
  if (!final?.secondId) return;
  const loser = final.firstId === champion ? final.secondId : final.firstId;
  const name = (id: string) =>
    id === "hero" ? s.hero.name : s.enemies.find((f) => f.id === id)?.name;
  const first = name(champion),
    second = name(loser);
  if (!first || !second) return;
  const line =
    won && defeats
      ? first +
        " берёт кубок после " +
        defeats +
        " неудач подряд. В финале уступает " +
        second +
        "."
      : "Победитель — " + first + ". Второе место занимает " + second + ".";
  book.cups.unshift({ arena, winner: champion, loser, day: s.worldDay, line });
  book.cups.length = Math.min(book.cups.length, 12);
}

// Read the relationship immediately after rememberBout, before the next pair is resolved.
export function recordPair(
  s: GameSave,
  winner: EnemyProfile,
  loser: EnemyProfile,
  arena: string,
  final: boolean,
) {
  const link = winner.relationships?.[loser.id];
  if (!link) return;
  const a = winner.name,
    b = loser.name;
  let line: string;
  if (link.avenging) {
    line =
      a +
      " берёт верх над " +
      b +
      ". На рукаве победителя вышито имя погибшего товарища — " +
      link.avenging +
      ".";
    delete link.avenging;
  } else if (link.kind === "mentor") {
    line = a + " кланяется после удара. Наставник " + b + " уступает ученику.";
  } else if (
    final &&
    Math.max(
      link.affinity ?? 0,
      loser.relationships?.[winner.id]?.affinity ?? 0,
    ) >= 35
  ) {
    line =
      a +
      " и " +
      b +
      " обнимаются после финала. Кубок один, к столу идут вдвоём.";
  } else if (link.lastMeeting === "rematch" && (link.encounters ?? 0) >= 3) {
    line = a + " берёт реванш. " + b + " уже просит у судьи ещё одну встречу.";
  } else if (link.encounters === 5 && (link.respect ?? 0) >= 25) {
    line =
      "Пятый бой. " +
      a +
      " отдаёт победный венок сопернику. " +
      b +
      " впервые улыбается.";
  } else if (
    final &&
    winner.factionId &&
    loser.factionId &&
    winner.factionId !== loser.factionId
  ) {
    line =
      "Два знамени у барьера. " +
      a +
      " выигрывает финал, а " +
      b +
      " уводит своих, пока дело не дошло до драки.";
  } else return;
  const news = memory(s).news;
  if (
    news.some(
      (n) =>
        s.worldDay - n.day < 4 &&
        ((n.winner === winner.id && n.loser === loser.id) ||
          (n.winner === loser.id && n.loser === winner.id)),
    )
  )
    return;
  news.unshift({
    day: s.worldDay,
    arena,
    winner: winner.id,
    loser: loser.id,
    line,
  });
  news.length = Math.min(news.length, 12);
}

export function challengeKey(p: PendingBattle) {
  if (
    p.kind === "boss" ||
    p.kind === "dungeon" ||
    p.kind === "legacy-champion" ||
    p.context?.encounterType === "future-boss" ||
    (p.kind === "expedition" && p.context?.nodeKind === "boss")
  )
    return "boss/" + p.activityId;
  if (p.kind === "expedition" && p.context?.nodeKind === "alternate-boss")
    return "hidden/" + p.activityId;
}

export function rememberChallenge(s: GameSave, p: PendingBattle, won: boolean) {
  const key = challengeKey(p);
  if (!key) return;
  const record = (memory(s).challenges[key] ??= {
    wins: 0,
    losses: 0,
    lastWon: won,
  });
  record[won ? "wins" : "losses"]++;
  record.lastWon = won;
}

const object = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const number = (v: unknown) =>
  typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const text = (v: unknown) =>
  typeof v === "string" && v.length > 0 && v.length <= 512;
const dispatches = (v: unknown) =>
  Array.isArray(v) &&
  v.length <= 12 &&
  v.every(
    (d) =>
      object(d) &&
      number(d.day) &&
      [d.arena, d.winner, d.loser, d.line].every(text),
  );

export function validArenaMemory(v: unknown) {
  return (
    v === undefined ||
    (object(v) &&
      object(v.arenas) &&
      object(v.challenges) &&
      dispatches(v.news) &&
      dispatches(v.cups) &&
      Object.keys(v.arenas).length <= 7 &&
      Object.values(v.arenas).every(
        (a) =>
          object(a) &&
          text(a.champion) &&
          [a.entered, a.defeats, a.firstCup].every(
            (n) => n === undefined || number(n),
          ),
      ) &&
      Object.keys(v.challenges).length <= 128 &&
      Object.values(v.challenges).every(
        (c) =>
          object(c) &&
          number(c.wins) &&
          number(c.losses) &&
          typeof c.lastWon === "boolean",
      ))
  );
}
