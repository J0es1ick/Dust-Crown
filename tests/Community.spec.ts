import { schoolMaster } from "../src/gameplay/world/SchoolMaster";
import { buildLegacyArchive } from "../src/gameplay/progression/NewGamePlus";
import { WorldGame } from "../src/gameplay/core/WorldGame";
import { ARENAS } from "../src/catalogs/WorldCatalog";
import {
  schools,
  warrants,
  registeredOwner,
  arenaRisk,
} from "../src/gameplay/world/Community";
import { createWorldRelicRecord } from "../src/gameplay/world/LivingWorld";
import {
  parseWorldSave,
  exportWorldSave,
} from "../src/gameplay/save/WorldSaveStorage";
import { BattleSession } from "../src/gameplay/combat/AdvancedBattle";
import { completedDeed } from "../src/gameplay/world/Deeds";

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
describe("community encounters", () => {
  it("a school trial survives reload and teaches one stance without duel rewards", () => {
    const game = setup();
    const school = schools(game.save)[0];
    const student = school.students[0];
    const before = game.save.hero;
    game.beginPractice(student.id, school.id);
    const next = restore(game);
    const report = win(next);
    expect(report.rewards.gold).toBe(0);
    expect(next.save.hero.duelWins).toBe(before.duelWins);
    expect(next.save.hero.wins).toBe(before.wins);
    expect(next.save.worldDay).toBe(2);
    expect(next.save.hero.lesson).toBe(school.lesson);
    expect(next.save.community?.learned).toEqual([school.lesson]);
    expect(() => next.finalizePendingBattle()).toThrow();
    expect(restore(next).save.hero.lesson).toBe(school.lesson);
  });
  it("only a real encounter with the chosen fighter spends a plan", () => {
    const game = setup();
    const s = game.save;
    const enemy = s.enemies[0];
    s.hero.rivalries[enemy.id] = {
      enemyId: enemy.id,
      name: enemy.name,
      classId: enemy.classId,
      wins: 0,
      losses: 1,
      killed: false,
      lastMetDay: 1,
    };
    game.prepareRematch(enemy.id, "brace");
    expect(s.worldDay).toBe(2);
    game.beginPractice(enemy.id);
    expect(s.pendingBattle?.session.hero.preparation).toBeUndefined();
    win(game);
    expect(s.hero.preparation?.enemyId).toBe(enemy.id);
    const notice = warrants(s).find((c) => c.fighterId === enemy.id)!;
    game.acceptContract(notice.id, "honor");
    game.beginWarrant();
    game.abortPendingBattle();
    expect(s.hero.preparation).toBeDefined();
    game.beginWarrant();
    const loaded = restore(game);
    expect(
      loaded.save.pendingBattle?.session.hero.preparation?.counter,
    ).toEqual("brace");
    win(loaded);
    expect(loaded.save.hero.preparation).toBeUndefined();
    expect(loaded.save.activeContract).toBeUndefined();
    expect(loaded.save.completedContracts).toBe(1);
    expect(warrants(loaded.save).some((o) => o.id === notice.id)).toBe(false);
  });
  it("does not grant a warrant or the relic twice, even if a practice duel wins first", () => {
    const game = setup(),
      s = game.save;
    const f = s.enemies.find((e) => e.equipment.length && e.arenaIndex === 0)!;
    const item = f.equipment[0];
    const relic = createWorldRelicRecord("test-relic", item, f.id, f.name, 1);
    s.worldRelics = [relic];
    game.acceptContract(
      warrants(s).find((c) => c.relicId === relic.id)!.id,
      "honor",
    );
    game.beginPractice(f.id);
    win(game);
    expect(s.activeContract?.relicId).toBe(relic.id);
    game.beginWarrant();
    win(game);
    expect(s.activeContract).toBeUndefined();
    expect(s.worldRelics?.find((r) => r.id === relic.id)?.currentOwnerId).toBe(
      "hero",
    );
    expect(f.equipment.some((i) => i.worldRelicId === relic.id)).toBe(false);
    expect(
      restore(game).save.hero.inventory.filter(
        (i) => i.worldRelicId === relic.id,
      ),
    ).toHaveLength(1);
  });
  it("releases the contract when the target is no longer active", () => {
    const game = setup(),
      s = game.save;
    const target = warrants(s)[0];
    game.acceptContract(target.id, "profit");
    s.enemies.find((f) => f.id === target.fighterId)!.alive = false;
    expect(() => game.beginWarrant()).toThrow();
    expect(restore(game).save.activeContract).toBeUndefined();
    expect(s.completedContracts).toBe(0);
  });
  it("keeps the registered patron and rules after a change of allegiance", () => {
    const game = setup(),
      s = game.save;
    const arena = ARENAS[0].id;
    game.swearOath("wardens");
    s.factionControl!.arenaControllers[arena] = "wardens";
    const day = game.registerTournament(arena);
    const rules = game.tournamentRules(arena);
    const original = registeredOwner(s, arena, day);
    game.swearOath();
    expect(s.hero.factionReputation.wardens).toBe(19);
    s.factionControl!.arenaControllers[arena] = "red-ledger";
    expect(s.community?.signups?.[arena].banner).toBe("wardens");
    expect(registeredOwner(s, arena, day)).toBe(original);
    expect(game.tournamentRules(arena)).toEqual(rules);
    s.worldDay = day;
    expect(arenaRisk(s, arena)).toEqual(0.8);
    s.worldDay++;
    expect(arenaRisk(s, arena)).toEqual(1.2);
  });
  it("retains a player-founded school and rewards a new student championship only once", () => {
    const game = setup(),
      s = game.save;
    const student = s.enemies.find((e) => !e.mentorId)!;
    s.eliteLeagueMemberIds = [
      "hero",
      ...s.eliteLeagueMemberIds.filter((id) => id !== "hero"),
    ].slice(0, 30);
    game.establishSchool("Северный ветер", "shield", student.id);
    expect(completedDeed(s)).toBeUndefined();
    const initial = game.newGamePlusStatus().sealsAwarded;
    student.tournamentWins++;
    expect(game.newGamePlusStatus().sealsAwarded).toBe(initial + 1);
    const next = restore(game);
    expect(
      schools(next.save)
        .find((h) => h.name === "Северный ветер")
        ?.students.map((f) => f.id),
    ).toContain(student.id);
    expect(next.newGamePlusStatus().sealsAwarded).toBe(initial + 1);
  });
  it("uses the archived founder and equipment during a practice, including after reload", () => {
    const game = setup(),
      s = game.save;
    s.eliteLeagueMemberIds[0] = "hero";
    const student = s.enemies.find((f) => !f.mentorId)!;
    game.establishSchool("Северный ветер", "shield", student.id);
    const schoolId = s.community!.founded!;
    const record = buildLegacyArchive(s);
    s.legacy.archives.push(record);
    s.legacy.cycle++;
    s.community = undefined;
    s.hero.name = "Наследник";
    const school = schools(s).find((d) => d.id === schoolId)!;
    const master = schoolMaster(s, school);
    expect(master.name).toBe("Искатель");
    expect(master.mentorLook?.silver).toBe(true);
    expect(record.equipment.length).toBeGreaterThan(0);
    expect(master.equipment).toEqual(record.equipment);
    expect(game.beginMentorPractice(schoolId).context?.mentorPractice).toBe(
      true,
    );
    const next = restore(game);
    expect(next.currentPendingBattle()!.enemy.mentorLook?.silver).toBe(true);
    const before = next.save.hero;
    const stats = {
      wins: before.wins,
      gold: before.gold,
      rating: before.rating,
      duelWins: before.duelWins,
    };
    win(next);
    expect(next.save.worldDay).toBe(2);
    expect(next.save.hero).toMatchObject(stats);
    expect(next.save.hero.lesson).toBeUndefined();
    expect(next.save.legacy.archives[0].equipment).toEqual(record.equipment);
    expect(next.currentPendingBattle()).toBeFalsy();
  });
});
