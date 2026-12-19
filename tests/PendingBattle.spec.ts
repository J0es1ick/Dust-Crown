import { WorldGame } from "../src/gameplay/core/WorldGame";
import { combatantSnapshot } from "../src/gameplay/combat/AdvancedBattle";
import { ARENAS, DUNGEONS } from "../src/catalogs/WorldCatalog";
import { createEraChallengeProgress, eraChallengeFor } from "../src/gameplay/world/EraChallenges";
import type { DungeonRoute } from "../src/gameplay/dungeons/DungeonRoute";

function finishPending(game: WorldGame, firstHeroSkill?: string) {
  let chosen = false;
  while (game.currentPendingBattle() && !game.currentPendingBattle()!.session.winnerId) {
    const pending = game.currentPendingBattle()!;
    if (!chosen && pending.session.nextActorId === "hero" && firstHeroSkill) {
      const option = game.pendingBattleActions().find((candidate) => candidate.id === firstHeroSkill && candidate.available);
      if (option) {
        game.stepPendingBattle({ type: "skill", skillId: option.id });
        chosen = true;
        continue;
      }
    }
    game.stepPendingBattle({ type: "basic" });
  }
  return game.finalizePendingBattle();
}

describe("persisted battle transaction", () => {
  test("elite bouts cap both profiles and equipment without changing the saved fighters", () => {
    const game = WorldGame.create("Ивар", "Swordsman", 51061);
    const { hero, enemies, eliteLeagueMemberIds, legacy } = game.save;
    const leader = enemies.find((fighter) => fighter.id === eliteLeagueMemberIds[0])!;
    eliteLeagueMemberIds[1] = "hero";
    legacy.cycle = 3;
    legacy.activeLawIds = ["crown-discord", "mercenary-age"];
    hero.level = 51;
    leader.level = 61;
    const original = structuredClone(leader.equipment);
    const saved = JSON.stringify(game.save);
    const preview = game.previewLegendBattle(leader);
    expect(JSON.stringify(game.save)).toBe(saved);
    const hunt = game.beginLegendHunt();
    expect(preview).toEqual({
      heroBefore: hunt.session.heroBefore,
      enemyBefore: hunt.session.enemyBefore,
      memory: hunt.session.enemy.memoryRead,
    });
    const expected = combatantSnapshot(leader, 53);
    expect(hunt.session.enemy).toMatchObject({
      level: 53,
      originalLevel: 61,
      maxHealth: expected.maxHealth,
      attack: expected.attack,
      defense: expected.defense,
    });
    expect(hunt.session.hero.level).toBe(51);
    expect(leader.level).toBe(61);
    expect(leader.equipment).toEqual(original);
    const resumed = WorldGame.restore(structuredClone(game.save));
    expect(resumed.currentPendingBattle()!.session.enemyBefore).toEqual(hunt.session.enemyBefore);
  });

  test("losses against a rival survive reload and reset on victory", () => {
    let game = WorldGame.create("Ивар", "Swordsman", 51061);
    const leaderId = game.save.eliteLeagueMemberIds[0];
    game.save.hero.level = 52;
    for (const streak of [1, 2, 3, 0]) {
      game.save.eliteLeagueMemberIds[1] = "hero";
      game.save.lastLegendHuntDay = undefined;
      const { session } = game.beginLegendHunt();
      expect(session.enemy.id).toBe(leaderId);
      const [winner, loser] = streak ? [session.enemy, session.hero] : [session.hero, session.enemy];
      session.winnerId = winner.id;
      loser.health = 0;
      game.finalizePendingBattle();
      game = WorldGame.restore(structuredClone(game.save));
      expect(game.save.hero.rivalries[leaderId].consecutiveLosses).toBe(streak);
    }
    expect(game.save.hero.rivalries[leaderId]).toMatchObject({ wins: 1, losses: 3 });
  });

  test("a reigning elite member can reach the legend challenges by winning the league despite an old rating gap", () => {
    const game = WorldGame.create("Ивар", "Swordsman", 1393);
    const { hero, eliteLeagueMemberIds: roster, eliteRatings: ratings } = game.save;
    hero.highestArena = ARENAS.length - 1;
    hero.arenaWins[hero.highestArena] = 1;
    hero.level = 51;
    roster[28] = hero.id;
    roster.forEach((id, i) => { ratings[id] = 11000 - 200 * i; });
    game.save.worldDay = game.registerCrownLeague();
    game.beginCrownLeague();
    while (game.currentPendingBattle()) {
      const { session } = game.currentPendingBattle()!;
      session.enemy.health = 0;
      session.winnerId = hero.id;
      game.finalizePendingBattle();
    }
    expect(game.heroEliteRank()).toBe(6);
    expect(game.legendHuntAvailability().unlocked).toBe(true);
    expect(game.save.hero.crownLeagueWins).toBe(1);
    expect(game.save.crownSetOwnerId).not.toBe(hero.id);
    expect(WorldGame.restore(structuredClone(game.save)).heroEliteRank()).toBe(6);
  });

  test("losing a title puts the challenger ahead in both rank and rating", () => {
    const game = WorldGame.create("Ивар", "Knight", 61051);
    const { hero, eliteLeagueMemberIds: roster, eliteRatings: ratings } = game.save;
    const challenger = roster[1];
    roster[0] = hero.id;
    ratings.hero = 10900;
    game.save.pendingEliteChallengeId = challenger;
    hero.level = 61;
    game.save.enemies.find(({ id }) => id === challenger)!.level = 51;
    const defense = game.beginLegendDefense(false);
    expect(defense.session.hero).toMatchObject({ level: 53, originalLevel: 61 });
    defense.session.hero.health = 0;
    defense.session.winnerId = challenger;
    game.finalizePendingBattle();
    expect(game.heroEliteRank()).toBe(2);
    expect(ratings[challenger]).toBeGreaterThan(ratings.hero);
    expect(game.save.crownSetOwnerId).toBe(challenger);
  });

  test.each([[8, 15], [1, 16]])("crown qualifier %i finishes at the admission boundary in place %i", (seed, placement) => {
    const game = WorldGame.create("Север", "Knight", seed);
    const hero = game.save.hero;
    hero.level = 50;
    hero.highestArena = ARENAS.length - 1;
    hero.arenaWins[hero.highestArena] = 1;
    hero.rating = 100_000;
    game.save.worldDay = game.registerCrownLeague();
    hero.rating = 2_500;
    const opening = game.beginCrownLeague();
    expect(opening.tournament?.round).toBe(1);
    opening.session.enemy.health = 0;
    opening.session.winnerId = "hero";
    expect(game.finalizePendingBattle().status).toBe("next-battle");
    const restored = WorldGame.restore(structuredClone(game.save));
    const next = restored.currentPendingBattle()!;
    expect(next.tournament?.round).toBe(2);
    next.session.hero.health = 0;
    next.session.winnerId = next.enemy.id;
    const result = restored.finalizePendingBattle().result;
    expect(result).toMatchObject({
      heroPlacement: placement,
      heroWon: false,
      eliteQualification: placement === 15 ? "passed" : "missed",
      rewards: { temperingMarks: 1 },
    });
    expect(restored.save.hero.crownLeagueWins).toBe(0);
    expect(restored.heroEliteRank()).toBe(placement === 15 ? 30 : undefined);
    expect(new Set(restored.save.eliteLeagueMemberIds).size).toBe(30);
    expect(restored.currentPendingBattle()).toBeUndefined();
  });

  test("updates generated names consistently when resuming an old duel", () => {
    const game = WorldGame.create("Хельга A.", "Knight", 10_001);
    game.beginDuel();
    game.stepPendingBattle({ type: "basic" });
    const save = structuredClone(game.save);
    const { enemyId, enemy, session } = save.pendingBattle!;
    const fighter = save.enemies.find(({ id }) => id === enemyId)!;
    fighter.name = enemy.name = session.enemy.name = session.enemyBefore.name = "Хельга A.";
    save.worldSeason!.fighterNames![enemyId] = fighter.name;
    save.hero.rivalries[enemyId] = {
      enemyId, name: enemy.name, classId: enemy.classId, wins: 1, losses: 0, killed: false, lastMetDay: 1,
    };
    const turn = session.turns[0];
    turn.actorName = turn.targetName = fighter.name;
    const restored = WorldGame.restore(save).save;
    expect(restored.hero.name).toBe("Хельга A.");
    expect(restored.enemies.find(({ id }) => id === enemyId)?.name).toBe("Хальвард A.");
    expect(restored.worldSeason!.fighterNames![enemyId]).toBe("Хальвард A.");
    expect(restored.hero.rivalries[enemyId].name).toBe("Хальвард A.");
    const pending = restored.pendingBattle!;
    expect(pending.enemy.name).toBe("Хальвард A.");
    expect(pending.session.enemy.name).toBe("Хальвард A.");
    expect(pending.session.enemyBefore.name).toBe("Хальвард A.");
    const first = pending.session.turns[0];
    expect(first.actorName).toBe(first.actorId === enemyId ? "Хальвард A." : "Хельга A.");
    expect(first.targetName).toBe(first.targetId === enemyId ? "Хальвард A." : "Хельга A.");
  });

  test("does not apply rewards or records before finalize", () => {
    const game = WorldGame.create("Transaction", "Knight", 10_001);
    const before = {
      day: game.save.worldDay,
      gold: game.save.hero.gold,
      experience: game.save.hero.experience,
      wins: game.save.hero.wins,
      losses: game.save.hero.losses,
      injuries: JSON.stringify(game.save.hero.injuries),
    };
    game.beginDuel();
    while (!game.currentPendingBattle()!.session.winnerId) game.stepPendingBattle({ type: "basic" });
    expect({
      day: game.save.worldDay,
      gold: game.save.hero.gold,
      experience: game.save.hero.experience,
      wins: game.save.hero.wins,
      losses: game.save.hero.losses,
      injuries: JSON.stringify(game.save.hero.injuries),
    }).toEqual(before);

    const result = game.finalizePendingBattle();
    expect(result.status).toBe("complete");
    expect(game.save.worldDay).toBe(before.day + 1);
    expect(game.currentPendingBattle()).toBeUndefined();
    expect(game.save.hero.experience).toBeGreaterThan(before.experience);
  });

  test("reload resumes the exact unfinished duel", () => {
    const game = WorldGame.create("Reload", "Wizard", 10_002);
    game.beginDuel();
    for (let index = 0; index < 3 && !game.currentPendingBattle()!.session.winnerId; index += 1) {
      game.stepPendingBattle({ type: "basic" });
    }
    const turnsBefore = game.currentPendingBattle()!.session.turns;
    const restored = WorldGame.restore(JSON.parse(JSON.stringify(game.save)));
    expect(restored.currentPendingBattle()?.session.turns).toEqual(turnsBefore);
    const finalization = finishPending(restored, "ember");
    expect(finalization.battle.turns.slice(0, turnsBefore.length)).toEqual(turnsBefore);
    expect(restored.currentPendingBattle()).toBeUndefined();
  });

  test("the selected manual skill is the move committed to campaign history", () => {
    const source = WorldGame.create("Choice", "Knight", 10_003);
    const manual = WorldGame.restore(JSON.parse(JSON.stringify(source.save)));
    manual.beginDuel();
    const finalized = finishPending(manual, "shield-bash");
    const firstHeroTurn = finalized.battle.turns.find((turn) => turn.actorId === "hero");
    expect(firstHeroTurn?.skillId).toBe("shield-bash");
    const opponent = manual.save.enemies.find((enemy) => enemy.id === finalized.battle.enemyBefore.id);
    expect(opponent?.heroMemory?.skillKnowledge["shield-bash"]).toBeGreaterThan(0);
  });

  test("abort and an active expedition cannot leak activity rewards", () => {
    const game = WorldGame.create("Recovery", "Knight", 10_004);
    const before = JSON.stringify({ day: game.save.worldDay, gold: game.save.hero.gold, wins: game.save.hero.wins });
    game.beginDuel();
    game.abortPendingBattle();
    expect(JSON.stringify({ day: game.save.worldDay, gold: game.save.hero.gold, wins: game.save.hero.wins })).toBe(before);

    const lossesBefore = game.save.hero.losses;
    const dayBeforeForfeit = game.save.worldDay;
    game.beginDuel();
    game.stepPendingBattle({ type: "basic" });
    const forfeited = game.abortPendingBattle();
    expect(forfeited?.battle.heroWon).toBe(false);
    expect(game.save.hero.losses).toBe(lossesBefore + 1);
    expect(game.save.worldDay).toBe(dayBeforeForfeit + 1);
    expect(game.abortPendingBattle()).toBeUndefined();

    game.save.hero.level = 40;
    game.save.hero.highestArena = 5;
    game.save.worldDay = 100;
    const dungeon = game.activities.find((activity) => activity.kind === "dungeon" && game.availability(activity).unlocked);
    expect(dungeon).toBeDefined();
    game.startExpedition(dungeon!.id);
    const restored = WorldGame.restore(JSON.parse(JSON.stringify(game.save)));
    expect(() => restored.train()).toThrow(/поход/i);
    expect(() => restored.duel()).toThrow(/поход/i);
    expect(restored.simulateElapsed(restored.save.lastSimulatedAt + 99_000_000)).toBe(0);
  });

  test("a lethal tournament result retains the opponent's position before removing them from the leaderboard", () => {
    const game = WorldGame.create("Ивар", "Swordsman", 113);
    const arena = ARENAS[1];
    game.save.hero.highestArena = 1;
    game.save.hero.level = 20;
    game.save.hero.arenaWins[0] = ARENAS[0].winsToAdvance;
    game.save.worldDay = game.registerTournament(arena.id);
    const pending = game.beginTournament(arena.id);
    const rival = game.save.enemies.find(enemy => enemy.id === pending.enemyId)!;
    rival.rating = 1_000_000;
    expect(game.leaderboard()[0].id).toBe(rival.id);
    const roll = jest.spyOn(game["random"].world, "chance").mockReturnValueOnce(true);
    pending.session.enemy.health = 0;
    pending.session.winnerId = "hero";
    game.finalizePendingBattle();
    roll.mockRestore();
    const restored = WorldGame.restore(structuredClone(game.save));
    expect(restored.save.hero.rivalries[pending.enemyId]).toMatchObject({
      killed: true, lastMetDay: game.save.worldDay, deathRank: { league: "world", position: 1 },
    });
    expect(restored.leaderboard().some(entry => entry.id === pending.enemyId)).toBe(false);
  });

  test("reload preserves the tournament bracket and resumes against the recorded opponent", () => {
    const game = WorldGame.create("Bracket", "Swordsman", 10_005);
    const arena = ARENAS[0];
    const day = game.registerTournament(arena.id);
    game.save.worldDay = day;
    const beforeDay = game.save.worldDay;
    const pending = game.beginTournament(arena.id);
    const opponentId = pending.enemyId;
    const bracketBefore = JSON.parse(JSON.stringify(pending.tournament));

    const restored = WorldGame.restore(JSON.parse(JSON.stringify(game.save)));
    expect(restored.currentPendingBattle()?.enemyId).toBe(opponentId);
    expect(restored.currentPendingBattle()?.tournament).toEqual(bracketBefore);
    const report = restored.runPendingBattleAutomatically();

    expect(report && "matches" in report).toBe(true);
    expect(restored.save.worldDay).toBe(beforeDay + 1);
    expect(restored.currentPendingBattle()).toBeUndefined();
    expect(report && "matches" in report ? report.heroBattles[0].enemyBefore.id : undefined).toBe(opponentId);
  });

  test("reload preserves an expedition battle and commits route progress only on finalize", () => {
    const game = WorldGame.create("Delver", "Knight", 10_006);
    game.save.hero.level = 40;
    game.save.hero.highestArena = ARENAS.length - 1;
    game.save.worldDay = 100;
    game.startExpedition(DUNGEONS[0].id);
    const node = game.reachableExpeditionNodes().find((candidate) => candidate.kind === "battle");
    expect(node).toBeDefined();
    const visitedBefore = [...(game.save.activeExpedition?.visitedNodeIds ?? [])];
    game.beginExpeditionNode(node!.id);
    expect(game.save.activeExpedition?.visitedNodeIds).toEqual(visitedBefore);

    const restored = WorldGame.restore(JSON.parse(JSON.stringify(game.save)));
    const result = restored.runPendingBattleAutomatically();

    expect(restored.currentPendingBattle()).toBeUndefined();
    expect(result && "completed" in result).toBe(true);
    expect(result && "expedition" in result ? result.expedition?.path : []).toContain(`node:battle:${node!.id}`);
  });

  test("expedition stamina starts full, only falls across battles, survives reload and is restored by camp", () => {
    const game = WorldGame.create("Stamina", "Knight", 10_060);
    game.save.hero.level = 40;
    game.save.hero.highestArena = ARENAS.length - 1;
    game.save.worldDay = 100;
    game.save.hero.inventory.forEach((item) => {
      item.stats = { ...item.stats, health: 10_000, attack: 10_000, defense: 10_000, speed: 1_000 };
    });
    const dungeonId = DUNGEONS[0].id;
    const route: DungeonRoute = {
      dungeonId,
      entryNodeIds: ["battle-1"],
      bossNodeId: "boss",
      nodes: [
        { id: "battle-1", depth: 0, lane: 0, kind: "battle", title: "Первый бой", description: "", danger: 2, rewardMultiplier: 1, connections: ["battle-2"] },
        { id: "battle-2", depth: 1, lane: 0, kind: "battle", title: "Второй бой", description: "", danger: 2, rewardMultiplier: 1, connections: ["camp"] },
        { id: "camp", depth: 2, lane: 0, kind: "camp", title: "Лагерь", description: "", danger: 0, rewardMultiplier: 0, connections: ["battle-3"] },
        { id: "battle-3", depth: 3, lane: 0, kind: "battle", title: "Последний бой", description: "", danger: 2, rewardMultiplier: 1, connections: ["boss"] },
        { id: "boss", depth: 4, lane: 0, kind: "boss", title: "Хранитель", description: "", danger: 4, rewardMultiplier: 2.4, connections: [] },
      ],
    };
    const expedition = game.startExpedition(dungeonId);
    expedition.route = route;
    expedition.maxStages = 5;

    expect(expedition.health).toBe(100);
    const first = game.advanceExpeditionNode("battle-1");
    const afterFirst = first.expedition!.health;
    expect(afterFirst).toBeLessThan(100);

    const restored = WorldGame.restore(JSON.parse(JSON.stringify(game.save)));
    const second = restored.advanceExpeditionNode("battle-2");
    const afterSecond = second.expedition!.health;
    expect(afterSecond).toBeLessThan(afterFirst);

    restored.save.activeExpedition!.health = 40;
    const camp = restored.advanceExpeditionNode("camp");
    expect(camp.expedition!.health).toBeGreaterThan(40);

    restored.save.activeExpedition!.health = 1;
    const exhausted = restored.advanceExpeditionNode("battle-3");
    expect(exhausted.retreated).toBe(true);
    expect(exhausted.message).toMatch(/исчерпал запас сил/i);
    expect(restored.save.activeExpedition).toBeUndefined();
  });

  test("a finalized win against a mutated world enemy advances the era objective once", () => {
    const game = WorldGame.create("Mutation", "Knight", 10_007);
    game.save.legacy.cycle = 2;
    game.save.eraChallengeProgress = createEraChallengeProgress(2);
    game.save.hero.level = 40;
    game.save.enemies.forEach((enemy) => {
      enemy.level = 1;
      enemy.equipment = [];
      enemy.equipped = {};
      const mutation = eraChallengeFor(2).mutations[enemy.classId];
      enemy.eraMutationId = mutation.id;
      enemy.eraMutationPotency = mutation.potency;
    });
    game.beginDuel();
    const mutationId = game.currentPendingBattle()?.session.enemyBefore.mutationId;
    expect(mutationId).toBeDefined();
    const before = game.save.eraChallengeProgress.metrics.mutationVictories ?? 0;
    while (!game.currentPendingBattle()!.session.winnerId) game.stepPendingBattle({ type: "basic" });
    expect(game.save.eraChallengeProgress.metrics.mutationVictories ?? 0).toBe(before);
    const finalized = game.finalizePendingBattle();
    expect(finalized.battle.heroWon).toBe(true);
    expect(game.save.eraChallengeProgress.metrics.mutationVictories).toBe(before + 1);
  });
});
