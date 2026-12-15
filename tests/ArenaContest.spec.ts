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
});
