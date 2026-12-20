import { ARENAS } from "../src/catalogs/WorldCatalog";
import { WorldGame } from "../src/gameplay/core/WorldGame";
import {
  arenaContest,
  CONTEST_INFLUENCE,
} from "../src/gameplay/world/ArenaContest";

const yard = ARENAS[0].id;
const side = "wardens";
function campaign() {
  const game = WorldGame.create("Знаменосец", "Knight", 2014);
  game.save.hero.highestArena = 2;
  game.save.hero.level = 30;
  game.save.unlockedFeatureIds.push("contracts");
  return game;
}

describe("arena control contests", () => {
  it("rejects inaccessible arenas and invalid sides before consuming the day or randomness", () => {
    const game = campaign();
    const before = JSON.stringify(game.save);
    expect(() => game.beginArenaContest(ARENAS[3].id, side)).toThrow();
    expect(() => game.beginArenaContest(yard, "unknown")).toThrow();
    expect(JSON.stringify(game.save)).toBe(before);
  });
  it.each([true, false])(
    "retains the chosen sides on restore and pays the winner once (hero win %s)",
    (won) => {
      const game = campaign();
      const contest = arenaContest(game.save, yard, side)!;
      const pending = game.beginArenaContest(yard, side);
      expect(pending.enemy.id).toBe(contest.opponent.id);
      expect(pending.enemy.factionId).toBe(contest.defender.id);
      expect(pending.session.hero.level).toBeLessThanOrEqual(contest.cap);
      const restored = WorldGame.restore(JSON.parse(JSON.stringify(game.save)));
      const battle = restored.currentPendingBattle()!;
      jest
        .spyOn(
          restored as unknown as { simulateDailyWorld(): void },
          "simulateDailyWorld",
        )
        .mockImplementation(() => undefined);
      const participant = won ? side : pending.enemy.factionId!;
      const points = () =>
        restored.save.factionControl!.arenaInfluence[yard][participant];
      const before = points();
      for (const flank of battle.clash!.flanks) {
        flank.winnerId = won ? flank.hero.id : flank.enemy.id;
        (won ? flank.enemy : flank.hero).health = 0;
      }
      battle.clash!.distant.forEach((pair, i) => {
        pair.winner = (won ? battle.clash!.left : battle.clash!.right)[4 + i];
      });
      battle.session.winnerId = won ? "hero" : battle.enemy.id;
      (won ? battle.session.enemy : battle.session.hero).health = 0;
      const result = restored.finalizePendingBattle();
      expect(result.battle.contest).toEqual({
        arenaId: yard,
        factionId: participant,
        influence: CONTEST_INFLUENCE,
      });
      expect(points()).toBe(before + CONTEST_INFLUENCE);
      expect(restored.save.worldDay).toBe(pending.startedDay + 1);
      const after = points();
      expect(() => restored.finalizePendingBattle()).toThrow();
      expect(points()).toBe(after);
      expect(restored.save.worldDay).toBe(pending.startedDay + 1);
    },
  );
  it("credits a duel contract to the contested arena, independent of highest unlocked arena", () => {
    const fight = (withContract: boolean) => {
      const game = campaign();
      jest
        .spyOn(
          game as unknown as { simulateDailyWorld(): void },
          "simulateDailyWorld",
        )
        .mockImplementation(() => undefined);
      const battle = game.beginArenaContest(yard, side);
      if (withContract)
        game.save.activeContract = {
          id: "test",
          title: "За двор",
          description: "",
          objective: "duel",
          target: 1,
          progress: 0,
          factionId: side,
          rewardGold: 1,
          rewardExperience: 0,
          rewardReputation: 12,
          createdDay: 1,
          expiresDay: 12,
          approach: "profit",
        };
      for (const flank of battle.clash!.flanks) {
        flank.winnerId = flank.hero.id;
        flank.enemy.health = 0;
      }
      battle.clash!.distant.forEach((pair, i) => {
        pair.winner = battle.clash!.left[4 + i];
      });
      battle.session.winnerId = "hero";
      battle.session.enemy.health = 0;
      game.finalizePendingBattle();
      return game.save.factionControl!.arenaInfluence;
    };
    const ordinary = fight(false);
    const contract = fight(true);
    expect(contract[yard][side]).toBe(ordinary[yard][side] + 12);
    expect(contract[ARENAS[2].id]).toEqual(ordinary[ARENAS[2].id]);
  });
  it.each([true, false])(
    "keeps all survivors, supports spectators and only awards the last faction (hero survives %s)",
    (won) => {
      const game = campaign();
      const p = game.beginArenaContest(yard, side);
      const day = game.save.worldDay;
      expect(p.clash!.flanks).toHaveLength(3);
      p.clash!.distant.forEach((pair, i) => {
        pair.winner = (won ? p.clash!.right : p.clash!.left)[4 + i];
        pair.ratio = 0.1;
      });
      game.stepPendingBattle();
      expect(p.clash!.flanks.every((f) => f.turns.length === 1)).toBe(true);
      for (const [i, s] of [p.session, ...p.clash!.flanks].entries()) {
        const leftWins = i === 0 ? won : !won;
        s.winnerId = leftWins ? s.hero.id : s.enemy.id;
        (leftWins ? s.enemy : s.hero).health = 0;
        (leftWins ? s.hero : s.enemy).health = 10;
      }
      const before = game.save.hero.gold;
      const second = game.finalizePendingBattle();
      expect(second.status).toBe("next-battle");
      expect(game.save.hero.gold).toBe(before);
      expect(game.save.worldDay).toBe(day);
      expect(second.pendingBattle!.session.hero.id === "hero").toBe(won);
      expect(second.pendingBattle!.session.hero.health).toBe(10);
      const saved = JSON.parse(JSON.stringify(game.save));
      const broken = JSON.parse(JSON.stringify(saved));
      broken.pendingBattle.clash.left[0] = broken.pendingBattle.clash.right[0];
      expect(() => WorldGame.restore(broken)).toThrow();
      const restored = WorldGame.restore(saved);
      const q = restored.currentPendingBattle()!;
      q.session.winnerId = q.session.hero.id;
      q.session.enemy.health = 0;
      const next = restored.finalizePendingBattle();
      const final = won
        ? restored.runPendingBattleAutomatically()
        : next.result;
      expect(final).toBeDefined();
      expect(restored.save.worldDay).toBe(day + 1);
      expect(restored.currentPendingBattle()).toBeUndefined();
      if (!won) expect(next.battle.contest?.factionId).toBe(side);
      expect(() => restored.finalizePendingBattle()).toThrow();
    },
  );
  it("restores even when the smaller faction has only a single fighter", () => {
    const game = campaign();
    const enemy = game.save.enemies.find(
      (f) => f.alive && f.retiredDay === undefined,
    )!;
    for (const f of game.save.enemies) f.factionId = side;
    enemy.factionId = "free-company";
    const p = game.beginArenaContest(yard, side);
    expect(p.clash!.left).toEqual(["hero"]);
    expect(p.clash!.right).toEqual([enemy.id]);
    const restored = WorldGame.restore(JSON.parse(JSON.stringify(game.save)));
    expect(restored.currentPendingBattle()!.clash).toEqual(p.clash);
    expect(restored.runPendingBattleAutomatically()).toBeDefined();
  });
  it("draws from the full faction including elite and resolves every pair", () => {
    const game = campaign();
    const s = game.save;
    const pool = s.enemies.filter((f) => f.alive && f.retiredDay === undefined);
    const owner = s.factionControl!.arenaControllers[yard];
    const faction = owner === side ? "free-company" : owner;
    pool.forEach((fighter, i) => {
      fighter.factionId = i < 18 ? side : faction;
    });
    const plan = arenaContest(s, yard, side)!;
    expect(plan.size).toBe(19);
    const selected = [plan.opponent, ...plan.opponents].map((f) => f.id);
    expect(new Set(selected).size).toBe(19);
    expect(selected).not.toEqual(pool.slice(18, 37).map((f) => f.id));
    expect(plan.allies.map((f) => f.id).sort()).toEqual(
      pool
        .slice(0, 18)
        .map((f) => f.id)
        .sort(),
    );
    const p = game.beginArenaContest(yard, side);
    expect(p.clash!.right).toEqual(selected);
    expect(p.clash!.distant).toHaveLength(15);
    const result = game.runPendingBattleAutomatically()!;
    if (!("battle" in result) || !result.battle) throw Error();
    const rounds = result.battle.clashRounds!;
    expect(rounds[0].pairs).toHaveLength(19);
    const last = rounds[rounds.length - 1];
    expect(Math.min(last.left.length, last.right.length)).toBe(0);
    expect(
      rounds.flatMap((r) => r.pairs).length +
        last.left.length +
        last.right.length,
    ).toBe(38);
    expect(s.worldDay).toBe(2);
  });
  it("replays an autonomous field from a saved turn and keeps the outcome deterministic", () => {
    const game = campaign();
    game.beginArenaContest(yard, side);
    game.stepPendingBattle();
    const copy = WorldGame.restore(JSON.parse(JSON.stringify(game.save)));
    expect(copy.runPendingBattleAutomatically()).toEqual(
      game.runPendingBattleAutomatically(),
    );
  });
});
