import { WorldGame } from "../src/gameplay/core/WorldGame";
import {
  storyBag,
  finds,
  proofs,
} from "../src/gameplay/progression/StoryItems";
import { buildLegacyArchive } from "../src/gameplay/progression/NewGamePlus";
import {
  exportWorldSave,
  parseWorldSave,
} from "../src/gameplay/save/WorldSaveStorage";
import {
  diary,
  legacyNotes,
  looseEnds,
  memory,
  continueWith,
} from "../src/web/react/features/quests/diary";
import { questEntries } from "../src/web/react/features/quests/entries";
import {
  marks,
  comparisons,
} from "../src/web/react/features/traces/inspection";
import {
  questions,
  crownQuestions,
} from "../src/web/react/features/traces/Questions";
import { traces, type Trace } from "../src/gameplay/progression/Traces";
import { steps } from "../src/gameplay/progression/EternalCrown";
import { script } from "../src/web/react/features/traces/Script";
import { linesFor } from "../src/web/react/features/eternal/script";

const initial = WorldGame.create("Зимин", "Knight", 753).save;
const campaign = () => WorldGame.restore(structuredClone(initial));
test("replays respect what was known at the time, including on the same day", () => {
  const s = campaign().save;
  s.traces = {
    read: { mail: 1, roster: 1, scribe: 1, verdict: 1 },
    opinion: "wardens",
  };
  const original = () => script(s, "mail").flat().join(" ");
  const reply = () => script(s, "scribe").flat().join(" ");
  expect(original()).not.toContain("заявке");
  expect(reply()).not.toContain("Ты выбрал мир");
  s.traces.read = { roster: 1, mail: 1, verdict: 1, scribe: 1 };
  expect(original()).toContain("заявке");
  expect(memory(s, "mail")).toContain("заявке");
  expect(reply()).toContain("Ты выбрал мир");
});
test("the first era connects discoveries in either order without rewriting the earlier conversation", () => {
  const s = campaign().save;
  const text = (id: Trace) => script(s, id, "Ивар").flat().join(" ");
  s.traces = {
    read: { mail: 1, roster: 1, portrait: 2, trust: 2, finale: 3, elite: 4 },
  };
  expect(text("roster")).toContain("пластине");
  expect(text("trust")).toContain("портреты в галерее");
  expect(text("portrait")).not.toContain("мишени в школе");
  expect(text("finale")).not.toContain("имя брата");
  s.traces.read = {
    roster: 1,
    mail: 1,
    trust: 2,
    portrait: 2,
    elite: 3,
    finale: 4,
  };
  expect(text("roster")).not.toContain("пластине");
  expect(text("portrait")).toContain("мишени в школе");
  expect(text("finale")).toContain("имя брата");
});

test("the successor remembers the fate of the prior champion's name", () => {
  const s = campaign().save;
  s.legacy.cycle = 2;
  const prior = buildLegacyArchive(s);
  prior.worldRole = "legend";
  s.legacy.archives.push(prior);
  s.legacy.cycle = 3;
  for (const choice of ["inscribe", "shelter"] as const) {
    prior.testament = { choice };
    const text = linesFor(s, "meeting").flat().join(" ");
    expect(text).toContain(
      choice === "inscribe" ? "на полях" : "лист спрятали",
    );
    expect(text).not.toContain("выскоблено");
    const notes = legacyNotes(s);
    expect(notes).toHaveLength(1);
    expect(notes[0].notes.join(" ")).toContain(
      choice === "inscribe" ? "на полях" : "у ученика",
    );
    expect(diary(s)).toEqual([]);
  }
});

test("the diary handles a late roster, a missing guide and an unresolved clue without changing a save", () => {
  const game = campaign();
  const s = game.save;
  s.hero.highestArena = 2;
  s.worldDay = 9;
  s.traces = { read: { mail: 2 } };
  expect(looseEnds(s)).toEqual(["Кому принадлежала кираса из осыпи?"]);
  expect(continueWith(questEntries(game))?.place).toBe("tournaments-section");
  expect(questions(s, "roster")).toEqual([]);
  expect(questions(s, "brand").length).toBe(1);
  s.traces.read.roster = 7;
  const before = JSON.stringify(s);
  expect(questions(s, "brand")).toHaveLength(2);
  expect(questions(s, "scribe").flat().join(" ")).not.toMatch(
    /Часовщик|застёжку/,
  );
  expect(diary(s).map((page) => page.day)).toEqual([7, 2]);
  expect(memory(s, "mail")).not.toContain("заявке");
  expect(JSON.stringify(s)).toEqual(before);
  s.traces.read.brand = 8;
  expect(looseEnds(s)).toHaveLength(1);
  s.traces.read.finale = 9;
  expect(looseEnds(s)).not.toContain("Кто вписал меня в сетку до пробуждения?");
  expect(questions(s, "scribe").flat().join(" ")).not.toContain("Кто вписал");
});

test("questions, observations and comparison links are gated by real evidence", () => {
  const s = campaign().save;
  s.traces = { read: { roster: 1 } };
  const writ = storyBag(s)[0];
  const notes = () =>
    marks(s, writ)
      .map((m) => m[3])
      .join(" ");
  expect(comparisons("writ", [writ])).toEqual([]);
  expect(notes()).not.toContain("Кузнец");
  expect(notes()).not.toContain("писаря");
  s.traces.read.mail = 1;
  expect(comparisons("plate", storyBag(s))[0].other).toEqual(writ);
  s.traces.read.brand = 1;
  s.traces.read.clockmaker = 1;
  expect(notes()).toContain("Кузнец");
  expect(questions(s, "scribe").flat().join(" ")).toContain("Часовщик");
  expect(notes()).not.toContain("писаря");
  s.traces.read.scribe = 1;
  expect(notes()).toContain("писаря");
});

test("all scenes and seventeen exhibits have readable, well-positioned notes across epochs", () => {
  const s = campaign().save;
  s.traces = { read: {} };
  for (const id of Object.keys(traces) as Trace[]) {
    s.traces.read[id] = 1;
    expect(memory(s, id)).toBeTruthy();
  }
  expect(storyBag(s)).toHaveLength(Object.keys(finds).length);
  for (let cycle = 2; cycle <= 6; cycle++) {
    const archive = buildLegacyArchive(s);
    s.legacy.archives.push(archive);
    s.legacy.cycle = cycle;
    s.hero.name = "Наследник " + cycle;
    s.traces = undefined;
    s.eternal = {
      meeting: 1,
      proof: 1,
      verdict: 1,
      ...(cycle === 6
        ? { ending: "release" as const }
        : { choice: "shelter" as const }),
    };
    for (const step of steps)
      expect(crownQuestions(s, step)[0][1].length).toBeGreaterThan(10);
    expect(
      diary(s)
        .slice(0, 3)
        .map((p) => p.crown),
    ).toEqual(["verdict", "proof", "meeting"]);
  }
  const bag = storyBag(s);
  expect(bag.length).toBe(Object.keys(finds).length + proofs.length);
  for (const item of bag) {
    const points = marks(s, item);
    expect(points.length).toBeGreaterThanOrEqual(2);
    for (const [x, y, , observation] of points) {
      expect(Math.min(x, y, 48 - x, 48 - y)).toBeGreaterThan(4);
      expect(observation).toBeTruthy();
    }
  }
  expect(diary(s).find((p) => p.item === "writ")).toMatchObject({
    cycle: 1,
    owner: "Зимин",
  });
  expect(diary(s).find((p) => p.item === "writ")?.replay).toBeUndefined();
  expect(diary(s)[0].text).toContain("Последний удар");
});

test("diary restores recorded names and the player's answer on reload", () => {
  const s = campaign().save;
  s.traces = {
    read: { wardens: 1, "free-company": 1, "red-ledger": 1, verdict: 1 },
    names: { wardens: "Альд" },
    opinion: "wardens",
  };
  const restored = parseWorldSave(exportWorldSave(s));
  expect(diary(restored)).toEqual(diary(s));
  expect(diary(restored)[0].text).toContain("за мир");
  expect(diary(restored)[3].title).toContain("Альд");
});
