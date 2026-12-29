import type { GameSave, LegacyHeroRecord } from "../core/WorldTypes";
import type { FactionId } from "../world/FactionEconomy";
import type { Decision } from "../world/banners/Chronicle";
import type { Opinion } from "./Traces";

export const chapters = [
  ["Наследие", "Чужая подпись", "Рука мастера", "Вторая строка"],
  ["Память", "Счёт до трёх", "Свидетель", "Имена на полях"],
  ["Разлом", "Два рассвета", "Разбитая форма", "Смена караула"],
  ["Истина", "До первого гонга", "Медная жила", "Клятва короля"],
  ["Последняя корона", "Завещание", "Совет живых", "Право на имя"],
] as const;
export type CrownStep = "meeting" | "proof" | "verdict";
export const steps: CrownStep[] = ["meeting", "proof", "verdict"];
export type Verdict = "inscribe" | "shelter";
export type Ending = "commons" | "keeper" | "release";
export const conclusions: Record<Ending, string> = {
  commons: "Книга на площади",
  keeper: "Хранитель колокола",
  release: "Последний удар",
};
export interface CrownLog {
  meeting?: number;
  proof?: number;
  verdict?: number;
  summit?: number;
  witness?: string;
  witnessId?: string;
  choice?: Verdict;
  ending?: Ending;
}
export interface Testament {
  opinion?: Opinion;
  victor?: FactionId;
  pledge?: Decision;
  patron?: FactionId;
  choice?: Verdict;
  ending?: Ending;
  school?: string;
}

const factions: FactionId[] = ["wardens", "free-company", "red-ledger"];
const faction = (id: unknown): id is FactionId =>
  factions.some((f) => f === id);
const choice = (id: unknown) => id === "inscribe" || id === "shelter";
const ending = (id: unknown) =>
  typeof id === "string" &&
  Object.prototype.hasOwnProperty.call(conclusions, id);

export function validTestament(raw: unknown): raw is Testament {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false;
  const t = raw as Testament;
  return (
    (t.opinion === undefined || t.opinion === "none" || faction(t.opinion)) &&
    (t.victor === undefined || faction(t.victor)) &&
    (t.patron === undefined || faction(t.patron)) &&
    (t.pledge === undefined ||
      ["oath", "alliance", "betray"].includes(t.pledge)) &&
    (t.choice === undefined || choice(t.choice)) &&
    (t.ending === undefined || ending(t.ending)) &&
    !(t.choice && t.ending) &&
    (t.school === undefined || typeof t.school === "string")
  );
}
export function validCrown(raw: unknown, cycle: unknown, today: unknown) {
  if (
    !raw ||
    typeof raw !== "object" ||
    Array.isArray(raw) ||
    typeof cycle !== "number" ||
    cycle < 2 ||
    typeof today !== "number"
  )
    return false;
  const c = raw as CrownLog;
  let previous = 1;
  for (const key of steps) {
    const stamp = c[key];
    if (stamp !== undefined) {
      if (!Number.isSafeInteger(stamp) || stamp < previous || stamp > today)
        return false;
      previous = stamp;
    }
  }
  return (
    (!c.proof || !!c.meeting) &&
    (!c.verdict || !!c.proof) &&
    (c.witness === undefined ||
      (!!c.proof && typeof c.witness === "string" && !!c.witness.trim())) &&
    (c.witnessId === undefined ||
      (!!c.witness &&
        typeof c.witnessId === "string" &&
        !!c.witnessId.trim())) &&
    (c.summit === undefined ||
      (Number.isSafeInteger(c.summit) && c.summit > 0 && c.summit <= today)) &&
    (c.verdict
      ? cycle >= 6
        ? ending(c.ending) && c.choice === undefined
        : choice(c.choice) && c.ending === undefined
      : c.choice === undefined && c.ending === undefined)
  );
}

export function testament(s: GameSave): Testament | undefined {
  const war = s.banners?.war;
  const school = s.mentors?.find(
    (m) => m.dynastyId === s.community?.founded && !!s.community?.founded,
  );
  const record: Testament = {
    opinion: s.traces?.opinion,
    victor: war?.winner,
    pledge: war?.decision,
    patron: war?.decision === "betray" ? war.partner : war?.side,
    choice: s.eternal?.choice,
    ending: s.eternal?.ending,
    school: school?.schoolName,
  };
  return Object.values(record).some((value) => value !== undefined)
    ? record
    : undefined;
}
export function predecessor(s: GameSave) {
  const cycle = s.legacy.cycle;
  if (cycle < 2) return;
  return s.legacy.archives.find((a) => a.cycle === cycle - 1);
}
export function lastEnding(s: GameSave) {
  return s.legacy.archives.find((a) => a.testament?.ending)?.testament?.ending;
}
// A public record preserves the previous camp's support for one generation.
export function rememberedBanner(s: GameSave) {
  if (s.legacy.cycle === 1) return s.traces?.opinion;
  const t = predecessor(s)?.testament;
  if (t?.choice === "shelter" || t?.ending === "release") return;
  return t?.patron ?? t?.opinion;
}
export function witnessOf(s: GameSave, prev: LegacyHeroRecord) {
  if (s.eternal?.proof)
    return s.enemies.find((e) => e.id === s.eternal?.witnessId);
  return s.enemies.find(
    (e) =>
      e.alive &&
      !e.missing &&
      !e.retiredDay &&
      e.carriedFromCycle !== undefined &&
      prev.rememberedByIds?.includes(e.id),
  );
}
export function chapterOf(s: GameSave) {
  const prev = predecessor(s);
  if (!prev || lastEnding(s)) return;
  const index = Math.min(s.legacy.cycle - 2, chapters.length - 1);
  const [name, meeting, proof, verdict] = chapters[index];
  const school =
    prev.worldRole === "mentor" ||
    prev.worldRole === "faction-founder" ||
    !!prev.testament?.school;
  const proofPlaces = [
    school ? "fighters" : "tournaments-section",
    "contracts",
    "forge",
    "dungeons-section",
    "chronicle",
  ] as const;
  const proofPlace = proofPlaces[index];
  const locations = {
    meeting: "daily-actions-section",
    proof: proofPlace,
    verdict: "chronicle",
  } as const;
  const labels = { meeting, proof, verdict };
  const step = steps.find((k) => !s.eternal?.[k]);
  const final = index === 4;
  let need = "";
  if (step === "proof") {
    if (proofPlace === "fighters" && s.hero.highestArena < 3)
      need = "Доберитесь до Красного зала, чтобы открылись школы.";
    else if (proofPlace === "contracts" && s.hero.highestArena < 2)
      need = "Откройте таверну на Медном берегу.";
    else if (
      proofPlace === "tournaments-section" &&
      !s.hero.arenaWins.some((n) => n > 0)
    )
      need = "Выиграйте турнир на любой арене.";
    else if (proofPlace === "forge" && s.hero.highestArena < 1)
      need = "Откройте кузницу на Каменной дороге.";
    else if (
      proofPlace === "dungeons-section" &&
      !s.hero.dungeonWins &&
      !Object.values(s.dungeonClears).some((n) => n > 0)
    )
      need = "Пройдите любой данж и принесите осколок колокола.";
    else if (final && !s.hero.arenaWins[5])
      need = "Победите в Королевском турнире, чтобы созвать совет.";
  }
  if (step === "verdict") {
    if (final && !s.eternal?.summit && s.eliteLeagueMemberIds[0] !== "hero")
      need = "Займите первое место в элите. Писарь откроет последнюю страницу.";
    else if (!s.hero.arenaWins[5])
      need = "Выиграйте Королевский турнир, чтобы войти в архив.";
  }
  if (step && s.activeExpedition)
    need = "Завершите экспедицию, чтобы вернуться к расследованию.";
  if (step && s.pendingBattle)
    need = "Завершите текущий бой, чтобы продолжить расследование.";
  return { prev, name, labels, locations, step, need, final };
}
export function crownAt(ch: ReturnType<typeof chapterOf>, place: string) {
  return ch?.step && !ch.need && ch.locations[ch.step] === place
    ? ch.step
    : undefined;
}

export function finishCrown(
  s: GameSave,
  step: CrownStep,
  answer?: Verdict | Ending,
) {
  const ch = chapterOf(s);
  if (!ch || step !== ch.step || ch.need) return false;
  if (
    step === "verdict"
      ? !(ch.final ? ending(answer) : choice(answer))
      : answer !== undefined
  )
    return false;
  const log: CrownLog = (s.eternal ??= {});
  if (step === "proof") {
    if (s.legacy.cycle === 3) {
      const witness = witnessOf(s, ch.prev);
      log.witness = witness?.name;
      log.witnessId = witness?.id;
    }
    if (ch.prev.testament?.choice === "shelter") s.hero.temperingMarks += 2;
  }
  log[step] = s.worldDay;
  if (answer === "inscribe" || answer === "shelter") log.choice = answer;
  else if (answer) log.ending = answer;
  return true;
}
