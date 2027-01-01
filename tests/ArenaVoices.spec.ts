import { WorldGame } from "../src/gameplay/core/WorldGame";
import { BattleSession } from "../src/gameplay/combat/AdvancedBattle";
import { validateWorldSave } from "../src/gameplay/save/WorldSaveValidation";
import { ARENAS, DUEL_BOSSES } from "../src/catalogs/WorldCatalog";
import { track } from "../src/gameplay/duels/Masters";
import {
  recordPair,
  rememberChallenge,
} from "../src/gameplay/world/ArenaMemory";
import {
  heroMoment,
  rememberDeath,
} from "../src/gameplay/world/FighterStories";
import { recordNpcEncounter } from "../src/gameplay/world/NpcLifeSimulation";
import {
  boutVoices,
  reunion,
  spectators,
  traditions,
} from "../src/web/react/features/world/components/FighterStories/ArenaVoices";

const start = () => WorldGame.create("Голос", "Knight", 1717);
function reload(g: WorldGame) {
  const copy = JSON.parse(JSON.stringify(g.save));
  expect(validateWorldSave(copy)).toEqual({ valid: true, issues: [] });
  return WorldGame.restore(copy);
}
function settle(game: WorldGame, won = true) {
  const p = game.currentPendingBattle()!;
  const session = new BattleSession(p.session);
  session.forfeit(won ? p.enemyId : "hero");
  p.session = session.snapshot();
  return game.finalizePendingBattle();
}
function cup(game: WorldGame) {
  game.save.worldDay = game.registerTournament("yard");
  return game.beginTournament("yard");
}
describe("Голоса арены", () => {
  test("на трибунах сидят реальные бойцы, состав меняется вместе с сеткой", () => {
    const g = start();
    const p = cup(g);
    const seats = () =>
      spectators(g.save, p, boutVoices(g.save, p)).map((f) => f.id);
    const first = seats();
    expect(first).toHaveLength(4);
    expect(first).not.toContain(p.enemyId);
    expect(new Set(first).size).toBe(first.length);
    const absent = g.save.enemies.find((f) => f.id === first[0])!;
    absent.alive = false;
    expect(seats()).not.toContain(absent.id);
    absent.alive = true;
    settle(g);
    const next = g.currentPendingBattle()!;
    const second = spectators(g.save, next, boutVoices(g.save, next)).map(
      (f) => f.id,
    );
    expect(second.length).toBeGreaterThan(first.length);
    expect(second).not.toContain(next.enemyId);
    expect(second).toContain(p.enemyId);
  });
  test("дебют, неудача, реванш и финал сохраняются один раз и переживают загрузку", () => {
    let g = start();
    const p = cup(g);
    const before = JSON.stringify(g.save);
    expect(boutVoices(g.save, p).entrance?.line).toBe(traditions.yard);
    expect(JSON.stringify(g.save)).toBe(before);
    settle(g, false);
    g = reload(g);
    expect(g.save.voices?.arenas.yard.defeats).toBe(1);
    expect(g.save.hero.rivalries[p.enemyId].lastWon).toBe(false);
    const next = cup(g);
    expect(boutVoices(g.save, next).debut).toBe(false);
    while (g.save.pendingBattle!.tournament!.pairs.length > 1) settle(g);
    g = reload(g);
    const last = g.save.pendingBattle!;
    const speech = boutVoices(g.save, last);
    expect(speech.win?.line).toContain("Первый кубок");
    settle(g);
    const saved = reload(g).save;
    expect(saved.hero.rivalries[last.enemyId].finalWins).toBe(1);
    expect(saved.voices?.arenas.yard).toMatchObject({
      entered: p.startedDay,
      firstCup: last.startedDay,
      defeats: 0,
    });
    expect(saved.voices?.cups[0]).toMatchObject({
      winner: "hero",
      loser: last.enemyId,
    });
    expect(saved.voices?.cups).toHaveLength(2);
    expect(reunion(saved, last.enemy)).toContain("финала");
    saved.worldDay = last.startedDay + 40;
    expect(reunion(saved, last.enemy)).toContain("40");
  });
  test("встречи в Лиге короны запоминают и бойцы соседних пар", () => {
    const g = start(),
      s = g.save;
    s.hero.highestArena = ARENAS.length - 1;
    s.hero.level = 60;
    s.hero.arenaWins[ARENAS.length - 1] = 1;
    s.eliteLeagueMemberIds = [...s.eliteLeagueMemberIds.slice(0, 29), "hero"];
    s.eliteRatings.hero = 4000;
    s.worldDay = g.registerCrownLeague();
    const p = g.beginCrownLeague();
    while (g.save.pendingBattle) settle(g);
    const pair = p.tournament!.matches.find((m) => !m.heroInvolved && !m.bye)!;
    const winner = s.enemies.find((f) => f.id === pair.winnerId)!;
    const loser = pair.firstId === winner.id ? pair.secondId! : pair.firstId;
    expect(winner.relationships?.[loser]?.encounters).toBeGreaterThan(0);
    expect(reload(g).save.voices?.cups[0].arena).toBe("crown-league");
  });
  test("первое поражение у Вдовы меняет её реплику, обычный патруль не считается боссом", () => {
    const g = start(),
      s = g.save,
      boss = DUEL_BOSSES[0];
    Object.assign(s.hero, {
      duelWins: 20,
      wins: 20,
      level: 10,
      highestArena: 1,
    });
    s.dungeonClears.catacombs = 1;
    for (const [place, , name] of track(s, boss).steps) g.findClue(place, name);
    const p = g.beginBoss(boss.id);
    expect(boutVoices(s, p).challenge).toBeUndefined();
    settle(g, false);
    const loaded = reload(g).save;
    expect(boutVoices(loaded, p).challenge?.[0]).toContain("кольцо");
    const guard = {
      ...p,
      kind: "expedition" as const,
      activityId: "cellar",
      context: { nodeKind: "fight" },
    };
    rememberChallenge(loaded, guard, true);
    expect(loaded.voices?.challenges["boss/cellar"]).toBeUndefined();
    guard.context.nodeKind = "boss";
    rememberChallenge(loaded, guard, true);
    expect(boutVoices(loaded, guard).challenge?.[0]).toContain("зарубка");
    guard.context.nodeKind = "alternate-boss";
    expect(boutVoices(loaded, guard).challenge).toBeUndefined();
  });
  test("после гибели друга боец называет его по имени до первого успешного реванша", () => {
    const g = start(),
      s = g.save;
    const [fallen, friend] = s.enemies;
    friend.relationships = {
      [fallen.id]: {
        fighterId: fallen.id,
        kind: "ally",
        intensity: 70,
        lastChangedDay: 1,
      },
    };
    rememberDeath(s, fallen, s.hero);
    heroMoment(s, friend, "defeat");
    expect(reunion(s, friend)).toContain(fallen.name);
    heroMoment(s, friend, "victory");
    expect(friend.relationships.hero.avenging).toBeUndefined();
  });
  test("весть о финале друзей не дублируется, архив ограничен, старые сохранения допустимы", () => {
    const s = start().save;
    expect(validateWorldSave(s).valid).toBe(true);
    const [a, b] = s.enemies;
    a.relationships = {
      [b.id]: {
        fighterId: b.id,
        kind: "ally",
        intensity: 52,
        affinity: 60,
        lastChangedDay: 1,
      },
    };
    recordNpcEncounter(s.npcLife!, a, b, {
      kind: "tournament",
      day: s.worldDay,
    });
    recordPair(s, a, b, "yard", true);
    recordPair(s, a, b, "yard", true);
    expect(s.voices?.news).toHaveLength(1);
    expect(s.voices?.news[0].line).toContain("обнимаются");
    for (let i = 0; i < 20; i++) {
      s.worldDay += 5;
      recordPair(s, a, b, "yard", true);
    }
    expect(s.voices?.news).toHaveLength(12);
    expect(validateWorldSave(s).valid).toBe(true);
    s.voices!.news[0].day = -1;
    expect(validateWorldSave(s).issues.some((i) => i.path === "$.voices")).toBe(
      true,
    );
  });
});
