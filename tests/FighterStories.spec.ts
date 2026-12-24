import { WorldGame } from "../src/gameplay/core/WorldGame";

import {
  recordNpcEncounter,
  recordNpcAlliance,
} from "../src/gameplay/world/NpcLifeSimulation";
import {
  ambition,
  temperament,
  rememberDeath,
  acknowledgeLoss,
  heroMoment,
  disposition,
  progressDream,
} from "../src/gameplay/world/FighterStories";
import { validateWorldSave } from "../src/gameplay/save/WorldSaveValidation";

import {
  parseWorldSave,
  exportWorldSave,
} from "../src/gameplay/save/WorldSaveStorage";
import { BattleSession } from "../src/gameplay/combat/AdvancedBattle";

function setup() {
  const game = WorldGame.create("Искатель", "Knight", 1717);
  const s = game.save;
  s.hero.highestArena = 4;
  s.hero.level = 27;
  s.unlockedFeatureIds.push("contracts", "equipment-legacy");
  s.hero.factionReputation.wardens = 24;
  return game;
}
function restore(game: WorldGame) {
  return WorldGame.restore(parseWorldSave(exportWorldSave(game.save)));
}
function win(game: WorldGame) {
  const pending = game.currentPendingBattle()!;
  const battle = new BattleSession(pending.session);
  battle.forfeit(pending.enemyId);
  pending.session = battle.snapshot();
  return game.finalizePendingBattle().battle;
}

describe("Faces of the Lower City", () => {
  it("plays out friendships, rivalries and personal goals while the hero is away", () => {
    const game = setup(),
      s = game.save;
    const before = s.enemies.map((f) => [
      f.id,
      temperament(f),
      ambition(f).title,
    ]);
    expect(game.simulateElapsed(s.lastSimulatedAt + 600001 * 9)).toBe(9);
    const links = s.enemies.flatMap((f) =>
      Object.values(f.relationships ?? {}),
    );
    expect(
      links.some((l) => l.kind === "ally" && (l.affinity ?? 0) >= 35),
    ).toBe(true);
    expect(
      links.some((l) => l.kind === "rival" && (l.encounters ?? 0) > 1),
    ).toBe(true);
    expect(s.enemies.some((f) => f.ambitionDay)).toBe(true);
    const after = restore(game).save;
    for (const f of after.enemies) {
      expect(f.memories?.length ?? 0).toBeLessThanOrEqual(8);
      const was = before.find((line) => line[0] === f.id);
      if (was) expect([f.id, temperament(f), ambition(f).title]).toEqual(was);
    }
  });
  it("records both perspectives of the same bouts once, even after a joint training", () => {
    const s = setup().save,
      [a, b] = s.enemies;
    recordNpcEncounter(s.npcLife!, a, b, { kind: "arena", day: 1 });
    recordNpcAlliance(s.npcLife!, a, b, 2, 6, "training");
    recordNpcEncounter(s.npcLife!, b, a, { kind: "tournament", day: 3 });
    for (const [x, y] of [
      [a, b],
      [b, a],
    ])
      expect(x.relationships?.[y.id]).toMatchObject({
        encounters: 2,
        outcomeBalance: 0,
      });
    expect(b.memories?.[0].kind).toBe("rematch");
    recordNpcEncounter(s.npcLife!, b, a, { kind: "tournament", day: 4 });
    expect(b.relationships?.[a.id].lastMeeting).toBe("victory");
  });
  it("keeps a promise through a pending practice and advances the friendship", () => {
    const game = setup(),
      id = game.save.enemies[0].id;
    game.talkToFighter(id, "greeting");
    expect(() => game.talkToFighter(id, "taunt")).toThrow();
    game.talkToFighter(id, "promise");
    expect(() => game.talkToFighter(id, "promise")).toThrow();
    game.beginPractice(id);
    const loaded = restore(game);
    win(loaded);
    expect(loaded.save.rendezvous).toBeUndefined();
    const f = loaded.save.enemies.find((e) => e.id === id)!;
    expect(disposition(f.relationships?.hero)).toBe("Друг");
    expect(f.memories?.some((m) => m.kind === "kept")).toBe(true);
  });
  it("leaves the full promised day available and records a missed meeting once", () => {
    const game = setup(),
      s = game.save,
      f = s.enemies[0];
    game.talkToFighter(f.id, "promise");
    game.simulateElapsed(s.lastSimulatedAt + 600001 * 3);
    expect(s.rendezvous?.until).toBe(s.worldDay);
    game.simulateElapsed(s.lastSimulatedAt + 600001 * 2);
    expect(s.rendezvous).toBeUndefined();
    expect(f.memories?.filter((m) => m.kind === "broken")).toHaveLength(1);
    expect(f.relationships?.hero?.affinity).toBeLessThan(0);
  });
  it("lets a surviving friend mourn, seek revenge and remember a tribute once", () => {
    const game = setup(),
      s = game.save,
      [a, b, killer] = s.enemies;
    heroMoment(s, a, "gift");
    for (let d = 1; d <= 4; d++) recordNpcAlliance(s.npcLife!, a, b, d);
    a.alive = false;
    rememberDeath(s, a, killer);
    expect(b.relationships?.[killer.id].kind).toBe("rival");
    expect(
      b.memories?.some((m) => m.name === a.name && m.kind === "loss"),
    ).toBe(true);
    const save = restore(game).save;
    expect(save.farewells?.[0]).toMatchObject({
      name: a.name,
      witness: b.name,
      killerId: killer.id,
      role: "friend",
    });
    expect(acknowledgeLoss(save, a.id, "honor")).toBe(true);
    expect(acknowledgeLoss(save, a.id, "honor")).toBe(false);
    expect(
      save.enemies.find((f) => f.id === b.id)?.relationships?.hero?.lastMeeting,
    ).toBe("tribute");
  });
  it("preserves respect independently of anger and completes each ambition once", () => {
    const s = setup().save,
      [f] = s.enemies;
    heroMoment(s, f, "practice");
    heroMoment(s, f, "taunt");
    expect(f.relationships?.hero?.respect).toBeGreaterThan(0);
    expect(f.relationships?.hero?.affinity).toBeLessThan(0);
    const dream = ambition(f);
    for (let i = 0; i < 8; i++) progressDream(f, dream.kind, 1 + i);
    expect(f.ambitionProgress).toBe(dream.count);
    expect(
      f.history.filter((line) => line.includes("Сбылась мечта")),
    ).toHaveLength(1);
    expect(
      validateWorldSave({ ...s, rendezvous: { until: "tomorrow" } }).valid,
    ).toBe(false);
    f.relationships!.hero.affinity = 500;
    expect(validateWorldSave(s).valid).toBe(false);
  });

  it("uses a single named rival for a pending event and keeps other fighters out of it", () => {
    const game = setup(),
      s = game.save,
      [a, b] = s.enemies;
    s.pendingNarrativeEventId = "champions-table";
    s.narrativeRivalId = a.id;
    game.resolveNarrativeChoice("toast");
    expect(a.relationships?.hero?.lastMeeting).toBe("toast");
    expect(b.relationships?.hero).toBeUndefined();
    expect(s.narrativeRivalId).toBeUndefined();
    s.pendingNarrativeEventId = "rival-mercy";
    s.narrativeRivalId = b.id;
    game.resolveNarrativeChoice("claim");
    expect(b.relationships?.hero?.lastMeeting).toBe("ransom");
    expect(a.relationships?.hero?.lastMeeting).toBe("toast");
  });
  it("restores past duels without fabricating memories and keeps hero ties in a crowded roster", () => {
    const game = setup(),
      [fighter] = game.save.enemies;
    game.save.hero.rivalries[fighter.id] = {
      enemyId: fighter.id,
      classId: fighter.classId,
      name: fighter.name,
      wins: 4,
      losses: 1,
      killed: false,
      lastMetDay: 1,
    };
    const s = restore(game).save;
    const f = s.enemies.find((c) => c.id === fighter.id)!;
    expect(f.relationships?.hero).toMatchObject({
      encounters: 5,
      outcomeBalance: -3,
    });
    expect(f.memories).toBeUndefined();
    for (const c of s.enemies.filter((c) => c !== f).slice(0, 35))
      recordNpcEncounter(s.npcLife!, f, c, { kind: "arena", day: 1 });
    expect(Object.keys(f.relationships!)).toHaveLength(24);
    expect(f.relationships?.hero?.encounters).toBe(5);
    expect(f.memories?.length).toBeLessThanOrEqual(8);
  });
  it("distinguishes the hero from a namesake and cancels appointments after a death", () => {
    const game = setup(),
      s = game.save,
      [a, b] = s.enemies;
    b.name = s.hero.name;
    game.talkToFighter(a.id, "promise");
    for (let i = 0; i < 4; i++) recordNpcAlliance(s.npcLife!, a, b, 1);
    heroMoment(s, a, "gift");
    a.alive = false;
    rememberDeath(s, a, s.hero);
    expect(s.rendezvous).toBeUndefined();
    expect(s.farewells?.[0].memory?.fighterId).toBe("hero");
    expect(b.relationships?.hero?.lastMeeting).toBe("mourning");
    expect(b.relationships?.hero?.affinity).toBeLessThanOrEqual(-50);
  });
});
