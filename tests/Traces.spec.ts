import { WorldGame } from "../src/gameplay/core/WorldGame";
import { validateWorldSave } from "../src/gameplay/save/WorldSaveValidation";
import {
  exportWorldSave,
  parseWorldSave,
} from "../src/gameplay/save/WorldSaveStorage";
import {
  archiveOpen,
  canRead,
  traceAt,
  completeTrace,
  factions,
  bosses,
  recordSummit,
} from "../src/gameplay/progression/Traces";
import { biography, markItem } from "../src/gameplay/equipment/ItemAnnals";
import { createWorldRelicRecord } from "../src/gameplay/world/LivingWorld";
import { script } from "../src/web/react/features/traces/Script";

function fresh() {
  return WorldGame.create("Искатель", "Knight", 1717).save;
}
test("a first chronicle can be investigated late, with independent clues and durable choices", () => {
  const s = fresh();
  expect(s.traces).toBeUndefined();
  expect(traceAt(s, "tournaments-section")).toBeUndefined();
  s.hero.tournamentMatchLosses++;
  expect(traceAt(s, "tournaments-section")).toBe("roster");
  expect(completeTrace(s, "roster", undefined, "Леон")).toBe(true);
  expect(completeTrace(s, "roster")).toBe(false);
  s.hero.highestArena = 4;
  expect(traceAt(s, "dungeons-section")).toBeUndefined();
  expect(completeTrace(s, "brand")).toBe(false);
  s.hero.dungeonWins++;
  for (const id of ["mail", "brand", "portrait", "engraving"] as const)
    expect(completeTrace(s, id)).toBe(true);
  expect(completeTrace(s, "verdict", undefined, undefined, "none")).toBe(false);
  for (const id of factions) {
    expect(traceAt(s, "contracts")).toBe(id);
    expect(completeTrace(s, id)).toBe(true);
  }
  expect(completeTrace(s, "verdict", undefined, undefined, "red-ledger")).toBe(
    true,
  );
  const school = "hall-wardens";
  expect(completeTrace(s, "master", school, "Ян")).toBe(true);
  expect(completeTrace(s, "trust", school)).toBe(false);
  s.community = { school, learned: [], defeated: [], defended: [] };
  expect(completeTrace(s, "trust", "hall-red-ledger")).toBe(false);
  expect(completeTrace(s, "trust", school)).toBe(true);
  const copy = WorldGame.restore(parseWorldSave(exportWorldSave(s))).save;
  expect(copy.traces).toEqual(s.traces);
  expect(traceAt(copy, "contracts")).toBeUndefined();
  expect(script(copy, "scribe").flat().join(" ")).toContain("черновики");
});
test("boss stories and archive require real wins, the last page requires the summit", () => {
  const s = fresh();
  s.hero.highestArena = 5;
  expect(archiveOpen(s)).toBe(false);
  for (const id of bosses) {
    expect(completeTrace(s, id)).toBe(false);
    s.defeatedBosses.push(id);
    expect(traceAt(s, "bosses-section")).toBe(id);
    expect(completeTrace(s, id)).toBe(true);
  }
  s.hero.arenaWins[5] = 1;
  expect(traceAt(s, "chronicle")).toBe("archive");
  expect(completeTrace(s, "door")).toBe(false);
  expect(completeTrace(s, "scribe")).toBe(true);
  expect(completeTrace(s, "register")).toBe(true);
  expect(completeTrace(s, "door")).toBe(true);
  s.eliteLeagueMemberIds = [s.enemies[0].id, "hero"];
  recordSummit(s);
  expect(canRead(s, "finale")).toBe(false);
  s.eliteLeagueMemberIds.reverse();
  recordSummit(s);
  s.worldDay += 2;
  s.eliteLeagueMemberIds.reverse();
  expect(completeTrace(s, "finale")).toBe(true);
  expect(s.traces?.summitDay).toBe(1);
  expect(completeTrace(s, "finale")).toBe(false);
  s.legacy.cycle = 2;
  expect(archiveOpen(s)).toBe(false);
  expect(traceAt(s, "tournaments-section")).toBeUndefined();
  expect(canRead(s, "finale")).toBe(false);
});
test("a true biography follows the item through awakening without raising mechanical legacy", () => {
  const s = fresh(),
    item = s.hero.inventory[0];
  item.rarity = "legendary";
  markItem(s, item, "Куплен в лавке");
  markItem(s, item, "Куплен в лавке");
  const record = createWorldRelicRecord("r", item, "hero", s.hero.name, 4);
  s.worldRelics = [record];
  const before = record.history.slice();
  for (let i = 5; i < 40; i++) {
    s.worldDay = i;
    markItem(s, item, "В кузнице");
  }
  expect(record.item.annals).toHaveLength(24);
  expect(record.item.annals?.[0].detail).toBe("Куплен в лавке");
  expect(record.history).toEqual(before);
  expect(traceAt(s, "shop")).toBe("iona");
  record.history.push("Эпоха 2: Переход", "День 3 · Найден");
  const book = biography(record, 2);
  expect(book[0].day).toBe(1);
  expect(book[1].day).toBe(4);
  expect(book[book.length - 1]).toEqual({ cycle: 2, day: 3, detail: "Найден" });
});
test("old saves need no migration and malformed narrative fields are rejected", () => {
  const s = fresh();
  expect(validateWorldSave(s).valid).toBe(true);
  for (const traces of [
    { read: { ghost: 2 } },
    { read: { roster: -1 } },
    { read: {}, summitDay: false },
    { read: {}, opinion: "x" },
  ])
    expect(validateWorldSave({ ...s, traces }).valid).toBe(false);
  s.hero.inventory[0].annals = [{ cycle: 0, day: 1, detail: "x" }];
  expect(validateWorldSave(s).valid).toBe(false);
});
