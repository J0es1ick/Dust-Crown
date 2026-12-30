import type { GameSave } from "../core/WorldTypes";

export const traces = {
  roster: "Вчерашняя заявка",
  mail: "Кираса в осыпи",
  brand: "Клеймо колокола",
  wardens: "Договор о мире",
  "free-company": "Цена переправы",
  "red-ledger": "Две книги",
  verdict: "Спор у стойки",
  master: "Старый знакомый",
  trust: "Урок без оружия",
  portrait: "Галерея чемпионов",
  engraving: "Старая гравировка",
  iona: "Знакомая работа",
  "iron-widow": "Кольца вдовы",
  "red-abbot": "Пепел храма",
  clockmaker: "Третий удар",
  "nameless-duke": "Цена имени",
  register: "Книга чемпионов",
  scribe: "Королевский писарь",
  door: "Запертая дверь",
  elite: "Вторая строка",
  finale: "Строка, которую нельзя зачеркнуть",
};
export type Trace = keyof typeof traces;
export type StopId = Trace | "archive";
export const factions = ["wardens", "free-company", "red-ledger"] as const;
export type Opinion = (typeof factions)[number] | "none";
export const bosses = [
  "iron-widow",
  "red-abbot",
  "clockmaker",
  "nameless-duke",
] as const;
export const archiveStops = ["register", "scribe", "door"] as const;
export interface TraceLog {
  read: Partial<Record<Trace, number>>;
  school?: string;
  relicId?: string;
  opinion?: Opinion;
  summitDay?: number;
  declined?: boolean;
  names?: Partial<Record<Trace, string>>;
  paused?: Partial<
    Record<Trace, { line: number; speaker?: string; source?: string }>
  >;
  lesson?: "pupil" | "rival";
  label?: { item: string; origin: string };
}

// Two finds can share a day. The log appends each entry once, in reading order.
export function knewBefore(
  log: TraceLog | undefined,
  earlier: Trace,
  later: Trace,
) {
  const read = log?.read;
  if (!read?.[earlier]) return false;
  if (!read[later]) return true;
  if (read[earlier] !== read[later]) return read[earlier] < read[later];
  const order = Object.keys(read);
  return order.indexOf(earlier) < order.indexOf(later);
}

const isTrace = (id: string) =>
  Object.prototype.hasOwnProperty.call(traces, id);
const day = (v: unknown) =>
  typeof v === "number" && Number.isSafeInteger(v) && v > 0;
const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const name = (v: unknown) => typeof v === "string" && v.length > 0;
export function isTraceLog(v: unknown) {
  return (
    record(v) &&
    record(v.read) &&
    Object.entries(v.read).every(([k, n]) => isTrace(k) && day(n)) &&
    (v.summitDay === undefined || day(v.summitDay)) &&
    (v.declined === undefined || typeof v.declined === "boolean") &&
    (v.school === undefined || name(v.school)) &&
    (v.relicId === undefined || name(v.relicId)) &&
    (v.lesson === undefined || v.lesson === "pupil" || v.lesson === "rival") &&
    (v.label === undefined ||
      (record(v.label) && name(v.label.item) && name(v.label.origin))) &&
    (v.paused === undefined ||
      (record(v.paused) &&
        Object.entries(v.paused).every(
          ([key, mark]) =>
            isTrace(key) &&
            record(mark) &&
            day(mark.line) &&
            (mark.speaker === undefined || name(mark.speaker)) &&
            (mark.source === undefined || name(mark.source)),
        ))) &&
    (v.opinion === undefined ||
      v.opinion === "none" ||
      factions.some((f) => f === v.opinion)) &&
    (v.names === undefined ||
      (record(v.names) &&
        Object.entries(v.names).every(([k, n]) => isTrace(k) && name(n))))
  );
}
export function archiveOpen(s: GameSave) {
  return s.legacy.cycle === 1 && s.hero.arenaWins[5] > 0;
}
export function traceRelic(s: GameSave) {
  if (s.traces?.relicId)
    return s.worldRelics?.find((r) => r.id === s.traces?.relicId);
  return (
    s.worldRelics?.find((r) => r.currentOwnerId === "hero") ??
    s.worldRelics?.find((r) => r.status === "shop")
  );
}
export function canRead(s: GameSave, id: StopId, school?: string) {
  if (s.legacy.cycle !== 1) return false;
  const h = s.hero,
    stage = h.highestArena,
    read = s.traces?.read;
  switch (id) {
    case "roster":
      return (
        !!s.story?.placement ||
        h.tournamentMatchWins + h.tournamentMatchLosses > 0 ||
        stage > 0
      );
    case "mail":
      return (
        stage >= 1 &&
        (!!s.activeExpedition ||
          h.dungeonWins + h.dungeonLosses > 0 ||
          Object.values(s.dungeonClears).some((n) => n > 0))
      );
    case "brand":
      return !!read?.mail;
    case "wardens":
    case "free-company":
    case "red-ledger":
      return stage >= 2;
    case "verdict":
      return factions.every((f) => !!read?.[f]);
    case "master":
      return stage >= 3 && !!school && school !== s.community?.founded;
    case "trust":
      return (
        !!read?.master &&
        !!school &&
        s.traces?.school === school &&
        (s.community?.school === school ||
          s.community?.defeated.includes(school) === true)
      );
    case "portrait":
      return stage >= 4 && (!!s.activeExpedition || !!read?.mail);
    case "engraving":
      return stage >= 4 && !!read?.portrait;
    case "iona":
      return !!traceRelic(s);
    case "register":
    case "scribe":
    case "archive":
      return archiveOpen(s);
    case "door":
      return archiveOpen(s) && !!read?.register && !!read?.scribe;
    case "elite":
      return (
        s.eliteLeagueMemberIds.indexOf("hero") > 0 &&
        s.eliteLeagueMemberIds.length >= 2
      );
    case "finale":
      return !!s.traces?.summitDay || s.eliteLeagueMemberIds[0] === "hero";
    default:
      return s.defeatedBosses.includes(id);
  }
}
export function recordSummit(s: GameSave) {
  if (s.eliteLeagueMemberIds[0] !== "hero") return;
  if (s.legacy.cycle >= 6) (s.eternal ??= {}).summit ??= s.worldDay;
  if (s.legacy.cycle === 1)
    (s.traces ??= { read: {} }).summitDay ??= s.worldDay;
}
function source(s: GameSave, id: Trace, school?: string) {
  if (id === "iona") return traceRelic(s)?.id;
  if (id === "master" || id === "trust") return school;
}

// A new teacher, witness or relic starts its own exchange.
export function resumeTrace(
  s: GameSave,
  id: Trace,
  school?: string,
  speaker?: string,
) {
  const mark = s.traces?.paused?.[id];
  return mark &&
    mark.speaker === speaker &&
    mark.source === source(s, id, school)
    ? mark.line
    : 0;
}

export function deferTrace(
  s: GameSave,
  id: Trace,
  line: number,
  school?: string,
  speaker?: string,
) {
  if (s.traces?.read[id] || !canRead(s, id, school)) return;
  const log: TraceLog = (s.traces ??= { read: {} });
  if (id === "finale") {
    log.summitDay ??= s.worldDay;
    log.declined = true;
  }
  if (line > 0)
    (log.paused ??= {})[id] = { line, speaker, source: source(s, id, school) };
  else delete log.paused?.[id];
}

export function relicLabel(s: GameSave) {
  if (s.traces?.label) return s.traces.label;
  const relic = traceRelic(s);
  if (!relic) return;
  const owner = relic.formerOwners.find((n) => n !== s.hero.name);
  return {
    item: relic.item.relicName || relic.item.name,
    origin: owner
      ? "Вот чьё имя у меня в книге — " +
        owner +
        ". Гляди, под оправой до сих пор моя метка."
      : "У меня сохранилась запись. " + (relic.history[0] || "Вот, взгляни."),
  };
}

export function completeTrace(
  s: GameSave,
  id: Trace,
  school?: string,
  speaker?: string,
  opinion?: Opinion,
) {
  if (
    !canRead(s, id, school) ||
    s.traces?.read[id] ||
    (id === "verdict" && !opinion)
  )
    return false;
  const log: TraceLog = (s.traces ??= { read: {} });
  log.read[id] = s.worldDay;
  delete log.paused?.[id];
  if (id === "finale") delete log.declined;
  if (id === "master") log.school = school;
  if (id === "trust")
    log.lesson = s.community?.school === school ? "pupil" : "rival";
  if (id === "iona") {
    log.relicId = traceRelic(s)?.id;
    log.label = relicLabel(s);
  }
  if (id === "verdict") log.opinion = opinion;
  if (speaker) (log.names ??= {})[id] = speaker;
  return true;
}
export function traceAt(
  s: GameSave,
  place: string,
  school?: string,
): StopId | undefined {
  if (s.legacy.cycle !== 1) return;
  function next(...ids: Trace[]) {
    return ids.find((id) => !s.traces?.read[id] && canRead(s, id, school));
  }
  switch (place) {
    case "tournaments-section":
      return next("roster");
    case "dungeons-section":
      return next("mail", "portrait");
    case "forge":
      return next("brand");
    case "contracts":
      return next(...factions, "verdict");
    case "fighters":
      return next("master", "trust");
    case "legacy":
      return next("engraving");
    case "shop":
      return next("iona");
    case "bosses-section":
      return next(...bosses);
    case "chronicle":
      if (archiveOpen(s)) return "archive";
      break;
    case "endgame-section":
      return next("finale", "elite");
  }
}
