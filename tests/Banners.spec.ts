import { warStage } from "../src/gameplay/world/banners/Chronicle";
import { WorldGame } from "../src/gameplay/core/WorldGame";
import { ARENAS, DUNGEONS } from "../src/catalogs/WorldCatalog";
import {
  exportWorldSave,
  parseWorldSave,
} from "../src/gameplay/save/WorldSaveStorage";
import { validateWorldSave } from "../src/gameplay/save/WorldSaveValidation";
import { active, schools } from "../src/gameplay/world/Community";
import { heroMoment } from "../src/gameplay/world/FighterStories";
import { open, interval } from "../src/gameplay/world/banners/Chronicle";
import { recordVictory } from "../src/gameplay/world/banners/Campaign";
import { questEntries } from "../src/web/react/features/quests/entries";

function reload(game: WorldGame) {
  return WorldGame.restore(parseWorldSave(exportWorldSave(game.save)));
}
function setup() {
  const g = WorldGame.create("Бор", "Knight", 1991);
  g.save.hero.highestArena = 3;
  g.save.hero.arenaWins = ARENAS.map((a, i) => (i < 3 ? a.winsToAdvance : 0));
  g.save.hero.level = 30;
  heroMoment(g.save, g.save.enemies[0], "greeting");
  return reload(g);
}
function advance(game: WorldGame, days: number) {
  // Isolate calendar transitions from unrelated lethal NPC fights.
  const simulate = jest
    .spyOn(
      game as unknown as { simulateDailyWorld(): void },
      "simulateDailyWorld",
    )
    .mockImplementation(() => undefined);
  for (let i = 0; i < days; i++) game.skipTrainingDay();
  simulate.mockRestore();
}
function resolve(game: WorldGame, won = true) {
  const p = game.currentPendingBattle()!;
  p.session.winnerId = won ? "hero" : p.enemyId;
  (won ? p.session.enemy : p.session.hero).health = 0;
  return game.finalizePendingBattle();
}
describe("Век знамён", () => {
  test("карта показывает фазы войны в точные дни кампании, в том числе после загрузки", () => {
    const game = setup();
    expect(warStage(game.save)).toBe("muster");
    const start = game.save.banners!.start;
    for (const [offset, stage] of [[6,"muster"], [7,"siege"], [15,"siege"], [16,"assault"], [23,"assault"], [24,"peace"]] as const) {
      game.save.worldDay = start + offset;
      expect(warStage(game.save)).toBe(stage);
    }
    const saved = setup();
    advance(saved, 24);
    const {save} = reload(saved);
    expect(warStage(save)).toBe("peace");
    expect(save.banners!.war.winner).toBeTruthy();
  });

  test("old career starts at its current day, the tutorial stays quiet and decisions survive loading", () => {
    const g = WorldGame.create("Бор", "Knight", 1991);
    advance(g, 10);
    expect(g.save.banners).toBeUndefined();
    const game = setup();
    expect(game.save.banners!.start).toBe(game.save.worldDay);
    game.bannerChoice("free-company");
    game.bannerChoice("listen");
    const duel = game.beginDuel();
    expect(duel.kind).toBe("duel");
    resolve(game);
    const next = reload(game);
    expect(next.save.banners?.war.deed).toBe(true);
    expect(next.save.banners?.favor.done).toBe(true);
    next.bannerChoice("return");
    next.bannerChoice("alliance");
    expect(
      next.save.factionControl?.relations?.["free-company"]["red-ledger"],
    ).toBe(75);
    next.save.factionControl!.arenaControllers[ARENAS[3].id] = "red-ledger";
    expect(next.bannerBattle("capital").context?.contestOpponentId).toBe(
      "wardens",
    );
    next.abortPendingBattle();
    expect(() => next.bannerChoice("return")).toThrow();
    expect(() => next.bannerChoice("betray")).toThrow();
    expect(questEntries(next)).toContainEqual(
      expect.objectContaining({
        category: "banners",
        chapter: "archive",
        title: "Слово товарища",
      }),
    );
    expect(
      validateWorldSave({ ...next.save, banners: { cup: {} } }).valid,
    ).toBe(false);
  });
  test("three rounds, live checkpoint and one world relic, no rated wins", () => {
    let game = setup();
    advance(game, 4);
    game.bannerChoice("unmask");
    for (let i = 0; i < 3; i++) {
      const before = game.bannerBattle("masks");
      expect(before.context?.round).toBe(i + 1);
      expect(before.enemy.name).toMatch(/^Маска/);
      game = reload(game);
      expect(game.currentPendingBattle()?.enemyId).toBe(before.enemyId);
      resolve(game);
      expect(game.save.banners!.cup.alive).toHaveLength([3, 1, 0][i]);
    }
    game = reload(game);
    expect(game.save.hero.duelWins).toBe(0);
    expect(
      game.save.worldRelics!.filter((r) => r.item.relicName === "Зуб ночи"),
    ).toHaveLength(1);
    expect(
      game.save.hero.inventory.some(
        (i) => i.worldRelicId && i.relicName === "Зуб ночи",
      ),
    ).toBe(true);
    expect(() => game.bannerBattle("masks")).toThrow();
    expect(() => game.finalizePendingBattle()).toThrow();
  });
  test("disappearances free seats without killing anyone, contract and dungeon unlock the gate", () => {
    const game = setup(),
      s = game.save;
    const before = s.eliteLeagueMemberIds.length;
    advance(game, 13);
    const ids = s.banners!.search.ids;
    expect(ids).toHaveLength(3);
    expect(s.eliteLeagueMemberIds).toHaveLength(before);
    for (const id of ids) {
      const f = s.enemies.find((f) => f.id === id)!;
      expect(f.alive).toBe(true);
      expect(active(f)).toBe(false);
      expect(s.eliteLeagueMemberIds).not.toContain(id);
      expect(() => game.beginPractice(id)).toThrow();
    }
    const restored = reload(game);
    restored.bannerChoice("tip");
    expect(() => restored.bannerChoice("rescue")).toThrow();
    const save = restored.save;
    save.activeContract = {
      ...save.contractOffers[0],
      objective: "dungeon",
      progress: 0,
      target: 1,
    };
    restored.beginDungeon(DUNGEONS[0].id);
    resolve(restored);
    expect(save.banners?.search).toMatchObject({ route: true, seal: true });
    restored.bannerChoice("rescue");
    expect(
      ids.every((id) => active(save.enemies.find((f) => f.id === id)!)),
    ).toBe(true);
    expect(save.eliteLeagueMemberIds).toHaveLength(before);
    expect(() => restored.bannerChoice("sell")).toThrow();
  });
  test("a successful school defense recruits actual students three days later", () => {
    const g = setup(),
      s = g.save;
    advance(g, 11);
    const hall = s.banners!.hall!;
    const school = () => schools(s).find((d) => d.id === hall.id)!;
    const size = school().students.length;
    s.hero.gold = 1200;
    g.bannerChoice("fund");
    expect(s.hero.gold).toBe(900);
    g.bannerBattle("school");
    resolve(g);
    expect(open(s, "school")).toBe(true);
    advance(g, 2);
    expect(open(s, "school")).toBe(false);
    expect(school().students.length).toBe(size + 4);
    expect(reload(g).save.banners!.endings.school).toContain("30 славы");
  });
  test("the siege changes stock and allows only one hiring, even after a reload", () => {
    const game = setup();
    game.bannerChoice("red-ledger");
    advance(game, 7);
    const s = game.save,
      war = s.banners!.war;
    expect(s.shopOffers.slice(0, 2).map((o) => o.item.slot)).toEqual([
      "weapon",
      "chest",
    ]);
    expect(war.mercenaries).toHaveLength(3);
    const id = war.mercenaries[0],
      before = war.score["red-ledger"];
    expect(() => game.hireMercenary(id)).toThrow();
    s.hero.gold = 300;
    game.hireMercenary(id);
    expect(s.hero.gold).toBe(60);
    expect(war.score["red-ledger"]).toBe(before + 4);
    expect(() => reload(game).hireMercenary(war.mercenaries[1])).toThrow();
    expect(validateWorldSave({ ...s, banners: undefined }).valid).toBe(false);
  });
  test("a lost mask match settles the bracket and late entry is refused", () => {
    const game = setup();
    advance(game, 4);
    game.bannerBattle("masks");
    resolve(game, false);
    const save = reload(game).save;
    expect(save.banners!.endings.masks).toContain("Победитель");
    expect(save.banners!.victories).toBe(0);
    const late = setup();
    advance(late, 17);
    expect(() => late.bannerBattle("masks")).toThrow("мало дней");
  });
  test("a school founded by an earlier hero can be saved on its last day", () => {
    const game = setup(),
      s = game.save;
    s.eliteLeagueMemberIds[0] = "hero";
    const pupil = s.enemies.find(
      (f) => active(f) && !f.mentorId && f.arenaIndex === 0,
    )!;
    game.establishSchool("Пепел и сталь", "shield", pupil.id);
    const id = s.community!.founded;
    s.legacy.cycle++;
    s.community = undefined;
    advance(game, 37);
    expect(s.banners!.hall?.id).toBe(id);
    game.bannerChoice("teach");
    game.bannerBattle("school");
    resolve(game, true);
    expect(open(s, "school")).toBe(true);
    advance(game, 2);
    expect(s.banners!.endings.school).toContain("Пепел и сталь");
  });
  test("catching up an imported calendar settles each event only once", () => {
    const game = setup();
    game.save.worldDay += 13;
    const caught = reload(game);
    expect(caught.save.banners!.search.ids).toHaveLength(3);
    const copy = reload(caught);
    expect(copy.save.banners).toEqual(caught.save.banners);
    copy.save.worldDay += 84;
    const newCycle = reload(copy);
    expect(newCycle.save.banners!.number).toBe(2);
    expect(newCycle.save.enemies.some((f) => f.missing)).toBe(false);
    expect(reload(newCycle).save.banners).toEqual(newCycle.save.banners);
  });
  test("a real faction clash contributes to war without completing a rated duel", () => {
    const game = setup();
    game.bannerChoice("free-company");
    game.bannerChoice("listen");
    const clash = game.bannerBattle("capital");
    expect(clash.clash).toBeDefined();
    const restored = reload(game);
    restored.runPendingBattleAutomatically();
    const b = restored.save.banners!;
    expect(b.war.lastBattle).toBe(clash.startedDay);
    expect(b.war.deed).toBeUndefined();
    expect(b.favor.done).toBeUndefined();
    expect(b.journal.some((p) => p.text.includes("удержали рубеж"))).toBe(true);
    expect(reload(restored).save.banners!.war.score).toEqual(b.war.score);
  });
  test("an actual offline fortnight advances all five stories and keeps absent champions alive", () => {
    const game = setup();
    const s = game.save;
    expect(game.simulateElapsed(s.lastSimulatedAt + 14 * 600000)).toBe(14);
    const restored = reload(game);
    const b = restored.save.banners!;
    expect(b.cup.entrants).toHaveLength(8);
    expect(b.search.ids).toHaveLength(3);
    for (const id of b.search.ids)
      expect(restored.save.enemies.find((f) => f.id === id)).toMatchObject({
        alive: true,
        missing: true,
      });
    expect(b.hall).toBeDefined();
    expect(
      b.war.score.wardens +
        b.war.score["free-company"] +
        b.war.score["red-ledger"],
    ).toBe(15);
  });
  test("autonomous outcomes, betrayal, archive and a new campaign", () => {
    const g = setup(),
      s = g.save;
    s.traces = { read: { verdict: s.worldDay }, opinion: "wardens" };
    const previous = s.banners!.war.score.wardens;
    g.bannerChoice("wardens");
    expect(s.banners!.war.score.wardens).toBe(previous + 2);
    expect(() => g.bannerChoice("betray")).toThrow();
    recordVictory(s, "tournament", false, () => {});
    g.bannerChoice("betray");
    expect(s.factionControl?.relations?.wardens["free-company"]).toBe(-85);
    advance(g, 24);
    expect(
      s.factionControl!.arenaControllers[ARENAS[ARENAS.length - 1].id],
    ).toBe(s.banners?.war.winner);
    advance(g, 14);
    expect(Object.keys(s.banners!.endings)).toHaveLength(5);
    expect(s.enemies.some((f) => f.missing)).toBe(false);
    advance(g, interval - 38);
    const next = reload(g);
    expect(next.save.banners?.number).toBe(2);
    expect(next.save.banners?.war.side).toBeUndefined();
    expect(next.save.banners?.journal.some((p) => p.ending)).toBe(true);
  });
});
