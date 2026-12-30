import { WorldGame } from "../src/gameplay/core/WorldGame";
import {
  canRead,
  completeTrace,
  deferTrace,
  factions,
  recordSummit,
  resumeTrace,
  traces,
  type Trace,
} from "../src/gameplay/progression/Traces";
import {
  exportWorldSave,
  parseWorldSave,
} from "../src/gameplay/save/WorldSaveStorage";
import { storyBag } from "../src/gameplay/progression/StoryItems";
import {
  cast,
  script,
  verdictLines,
} from "../src/web/react/features/traces/Script";
import { questEntries } from "../src/web/react/features/quests/entries";
import { exchange } from "../src/web/react/features/onboarding/Stories";
import { closeUp } from "../src/web/react/features/traces/CloseUp";

const start = WorldGame.create("Илья", "Knight", 2314).save;
const game = () => WorldGame.restore(structuredClone(start));

test.each(Object.keys(traces) as Trace[])(
  "the %s storyboard has a reachable cue with or without a witness",
  (id) => {
    for (const voice of [undefined, "Свен"]) {
      const lines = script(start, id, voice);
      const shots = lines.map((_, line) => closeUp(id, line, voice));
      expect(shots.some(Boolean)).toBe(true);
      if (id === "finale") {
        expect(shots).toContain("dawn");
        expect(shots[shots.length - 1]).toBe("name");
      }
      if (id === "roster") {
        const index = shots.indexOf("writ");
        expect(lines[index][1]).toContain("колокол");
      }
    }
  },
);

test("an interrupted investigation survives export, remains active and grants nothing until finished", () => {
  const s = game().save;
  s.hero.highestArena = 1;
  s.hero.tournamentMatchLosses = 1;
  deferTrace(s, "roster", 4, undefined, "Свен");
  const restored = WorldGame.restore(parseWorldSave(exportWorldSave(s)));
  const copy = restored.save;
  expect(resumeTrace(copy, "roster", undefined, "Свен")).toBe(4);
  expect(resumeTrace(copy, "roster")).toBe(0);
  expect(
    questEntries(restored).find((e) => e.id === "story-roster"),
  ).toMatchObject({
    chapter: "active",
    next: expect.stringContaining("отложен"),
  });
  expect(storyBag(copy)).toHaveLength(0);
  expect(completeTrace(copy, "roster")).toBe(true);
  expect(storyBag(copy)).toHaveLength(1);
  deferTrace(copy, "roster", 2);
  expect(resumeTrace(copy, "roster")).toBe(0);
  expect(copy.worldDay).toBe(s.worldDay);
});

test("the first witness cannot be impersonated by his successor", () => {
  const s = game().save;
  const [first, next] = s.enemies;
  s.story = {
    stage: 0,
    line: 0,
    royal: false,
    guideId: next.id,
    firstGuideId: first.id,
  };
  expect(cast(s, "roster")).toBe(first);
  first.missing = true;
  expect(cast(s, "roster")).toBeUndefined();
  expect(script(s, "roster").flat().join(" ")).not.toContain(
    "заступил на караул",
  );
  s.hero.highestArena = 1;
  expect(exchange(s, "road").map(([by]) => by)).toEqual([
    "guide",
    "hero",
    "guide",
  ]);
});

test.each([...factions, "none" as const])(
  "the tavern verdict %s has a reply, persists and cannot be overwritten",
  (opinion) => {
    const s = game().save;
    s.hero.highestArena = 2;
    for (const id of factions) expect(completeTrace(s, id)).toBe(true);
    expect(completeTrace(s, "verdict", undefined, undefined, opinion)).toBe(
      true,
    );
    expect(completeTrace(s, "verdict", undefined, undefined, "none")).toBe(
      false,
    );
    const loaded = parseWorldSave(exportWorldSave(s));
    expect(loaded.traces?.opinion).toBe(opinion);
    expect(verdictLines[opinion][1].length).toBeGreaterThan(30);
    expect(script(loaded, "scribe").flat().join(" ")).toContain(
      {
        wardens: "Ты выбрал мир",
        "red-ledger": "черновики",
        "free-company": "мост",
        none: "промолчал",
      }[opinion],
    );
  },
);

test("a defeated school recalls the challenger even after enrolment", () => {
  const s = game().save;
  s.hero.highestArena = 3;
  const hall = "hall-wardens";
  deferTrace(s, "master", 2, hall, "Ян");
  expect(resumeTrace(s, "master", "hall-red-ledger", "Ян")).toBe(0);
  completeTrace(s, "master", hall, "Ян");
  s.community = { learned: [], defeated: [hall], defended: [] };
  expect(completeTrace(s, "trust", hall, "Ян")).toBe(true);
  s.community.school = hall;
  expect(script(s, "trust", "Ян")[0][1]).toContain("одолел");
});

test("summit does not require the investigation and can be resumed after losing first place", () => {
  const s = game().save;
  s.eliteLeagueMemberIds = ["hero", s.enemies[0].id];
  recordSummit(s);
  deferTrace(s, "finale", 7);
  s.eliteLeagueMemberIds.reverse();
  expect(canRead(s, "finale")).toBe(true);
  expect(resumeTrace(s, "finale")).toBe(7);
  const original = script(s, "finale");
  expect(original.flat().join(" ")).not.toMatch(
    /заявке|ручка|имя брата|застёжке/i,
  );
  expect(original[original.length - 1][1]).toBe(
    "Потому что однажды ты сам попросил меня об этом.",
  );
  completeTrace(s, "finale");
  expect(s.traces?.declined).toBeUndefined();
  for (const id of [
    "door",
    "elite",
    "roster",
    "engraving",
    "mail",
    "clockmaker",
  ] as Trace[])
    s.traces!.read[id] = s.worldDay;
  expect(script(s, "finale")).toEqual(original);
});
