import { WorldGame } from "../src/gameplay/core/WorldGame";
import {
  DUEL_BOSSES,
  EQUIPMENT_SETS,
  ITEM_TEMPLATES,
} from "../src/catalogs/WorldCatalog";
import { bladeSets, nextPrize } from "../src/catalogs/BladeSets";
import { BattleSession } from "../src/gameplay/combat/AdvancedBattle";
import {
  terms,
  stakePrice,
  role,
  contract,
  lesson,
} from "../src/gameplay/duels/Pact";
import { learn, specialty, signature } from "../src/gameplay/duels/Arts";
import {
  points,
  scoreBout,
  nextHouseGift,
  quote,
  board,
  leagueDay,
  seasonClose,
} from "../src/gameplay/duels/Ratings";
import { track } from "../src/gameplay/duels/Masters";
import { createItem } from "../src/factories/ItemFactory";

function setup() {
  const game = WorldGame.create("Испытатель", "Knight", 1717);
  const s = game.save,
    h = s.hero;
  const f = s.enemies.find((a) => a.alive && a.arenaIndex === 0)!;
  f.tacticalStyle = "defensive";
  return { game, s, h, f };
}
function finish(game: WorldGame, win = true) {
  const p = game.currentPendingBattle()!;
  const battle = new BattleSession(p.session);
  battle.forfeit(win ? p.enemyId : "hero");
  p.session = battle.snapshot();
  return game.finalizePendingBattle();
}
function load(g: WorldGame) {
  return WorldGame.restore(JSON.parse(JSON.stringify(g.save)));
}
describe("Первый клинок", () => {
  test("рейтинг, затухание повторов, смена сезона и титул не зависят от турнирных очков", () => {
    const { s, h, f } = setup();
    h.duelWins = 3;
    expect(points(h)).toBe(60);
    expect(quote(h, f, 1)).toBeGreaterThan(0);
    for (let i = 0; i < 3; i++) scoreBout(h, f, 1);
    expect(quote(h, f, 1)).toBe(0);
    expect(quote(h, f, 11)).toBeGreaterThan(0);
    h.blade!.score = h.blade!.peak = 4000;
    s.eliteLeagueMemberIds = [f.id];
    leagueDay(s);
    expect(board(s)[0]).toBe(h);
    expect(s.blades?.champion).toBe("hero");
    expect(s.blades?.invite).toBe(f.id);
    s.eliteLeagueMemberIds = ["hero", f.id];
    leagueDay(s);
    expect(s.blades?.invite).toBeUndefined();
    const n = s.enemies.filter((e) => e.blade).length;
    expect(n).toBeGreaterThan(1);
    s.worldDay = s.worldSeason!.endsDay;
    seasonClose(s);
    seasonClose(s);
    expect(s.blades?.seasons).toHaveLength(1);
  });
  test("серия продолжается из сохранения, тактика меняется, награда одна", () => {
    const { s, game, f } = setup();
    game.beginPact(f.id, { form: "series" });
    expect(finish(game).status).toBe("next-battle");
    expect(s.worldDay).toBe(1);
    expect(s.hero.duelWins).toBe(0);
    const restored = load(game);
    expect(restored.currentPendingBattle()?.pact?.wins).toBe(1);
    const style = s.hero.tacticalProfiles.slice(-1)[0]!;
    restored.setTacticalProfile(style.id);
    expect(restored.currentPendingBattle()?.session.hero.tactics.id).toBe(
      style.id,
    );
    expect(finish(restored, false).status).toBe("next-battle");
    expect(finish(restored).status).toBe("complete");
    expect(restored.save.worldDay).toBe(2);
    expect(restored.save.hero.blade?.wins).toBe(1);
    expect(restored.save.hero.duelWins).toBe(1);
    expect(restored.save.hero.duelLosses).toBe(0);
  });
  test("первая кровь, обычные атаки и ограничение уровня не меняют экипировку", () => {
    const { game, h, f } = setup();
    const worn = { ...h.equipped };
    const p = game.beginPact(f.id, { form: "basic" });
    expect(p.session.hero.skills).toEqual([]);
    expect(p.session.enemy.skills).toEqual([]);
    game.abortPendingBattle();
    f.classId = "Knight";
    expect(terms(game.save, f, { form: "light" }).counter).toBe("equal");
    f.classId = "Archer";
    expect(
      game.beginPact(f.id, { form: "light" }).enemy.equipped.chest,
    ).toBeUndefined();
    expect(h.equipped).toEqual(worn);
    game.abortPendingBattle();
    f.level = 12;
    expect(game.beginPact(f.id, { form: "equal" }).session.enemy.level).toBe(1);
    game.abortPendingBattle();
    game.beginPact(f.id, { form: "blood" });
    const reloaded = load(game);
    const forged = JSON.parse(JSON.stringify(game.save));
    forged.pendingBattle.pact.form = "ranked";
    expect(() => WorldGame.restore(forged)).toThrow();
    const session = new BattleSession(reloaded.currentPendingBattle()!.session);
    const result = session.runAutomatic();
    expect(result.turns.slice(-1)[0]?.detail).toContain("первая кровь");
  });
  test("смерть требует подписи, переживает загрузку и запрещает продолжать карьеру", () => {
    const { game, s, h, f } = setup();
    h.duelWins = 40;
    h.wins = 40;
    f.tacticalStyle = "aggressive";
    expect(() => game.beginPact(f.id, { form: "mortal" })).toThrow(/подпишите/);
    expect(s.pendingBattle).toBeUndefined();
    game.beginPact(f.id, { form: "mortal", confirm: true });
    const restored = load(game);
    restored.stepPendingBattle();
    restored.abortPendingBattle();
    expect(restored.save.blades?.death?.killer).toBe(f.name);
    const end = load(restored);
    expect(() => end.train()).toThrow(/завершена/);
    expect(() => end.beginDuel()).toThrow(/завершена/);
    expect(end.simulateElapsed(Date.now())).toBe(0);
  });
  test("ставка списывается только один раз и переживает перезагрузку", () => {
    const { game, s, h, f } = setup();
    h.duelWins = 20;
    h.wins = 20;
    h.gold = 100000;
    const item = f.equipment[0];
    const p = { form: "stake" as const, theirs: item.id, gold: 0 };
    p.gold = stakePrice(s, f, p).short;
    expect(() => contract(s, f, p)).toThrow(/подпишите/);
    game.beginPact(f.id, { ...p, confirm: true });
    const restored = load(game);
    finish(restored);
    expect(restored.save.hero.inventory.some((i) => i.id === item.id)).toBe(
      true,
    );
    expect(
      restored.save.enemies
        .find((a) => a.id === f.id)!
        .equipment.some((i) => i.id === item.id),
    ).toBe(false);
    expect(() => restored.finalizePendingBattle()).toThrow();
    load(restored);
  });
  test("учитель, спарринг и два места для активных техник", () => {
    const { game, s, h, f } = setup();
    const friend = s.enemies.find((e) => e !== f && e.arenaIndex === 0)!;
    s.story = {
      royal: false,
      guideId: friend.id,
      firstGuideId: friend.id,
      stage: 0,
      line: 0,
    };
    expect(role(s, friend, f)).toBe("teacher");
    expect(lesson(s, f).id).toBe(specialty(f));
    game.beginPact(f.id, { form: "friendly" });
    finish(game);
    expect(h.blade).toBeUndefined();
    learn(h, "guard");
    learn(h, "clock");
    learn(h, "read");
    expect(h.arts).toEqual(["guard", "clock"]);
    expect(() => game.equipArt("read")).toThrow();
    game.equipArt("guard");
    game.equipArt("read");
    expect(load(game).save.hero.arts).toEqual(["clock", "read"]);
  });
  test("зачётные победы чередуют общую добычу и гарантированный дар Дома", () => {
    const { game, s, h, f } = setup();
    game.beginPact(f.id, { form: "ranked" });
    const restored = load(game);
    const drop = finish(game).battle.rewards.item!;
    expect(finish(restored).battle.rewards.item).toEqual(drop);
    const template = ITEM_TEMPLATES.find((t) => t.id === drop.templateId)!;
    expect(
      template.prize || template.exclusiveToElite ||
        template.exclusiveToBoss || template.exclusiveToFaction,
    ).toBeFalsy();
    expect(
      template.allowedClasses === "all" || template.allowedClasses.includes(h.classId),
    ).toBe(true);
    expect(s.discoveredItems).toContain(drop.templateId);
    expect(h.inventory.filter((i) => i.id === drop.id)).toHaveLength(1);
    expect(s.blades?.qualifyingWins).toBe(1);
    const promised = nextHouseGift(s);
    expect(promised?.prize).toBe("circle");
    const second = s.enemies.find(
      (e) => e.id !== f.id && e.alive && e.arenaIndex === 0,
    )!;
    game.beginPact(second.id, { form: "ranked" });
    finish(game);
    expect(s.blades?.qualifyingWins).toBe(2);
    const rewards = load(game).save.hero.inventory.filter((i) =>
      ITEM_TEMPLATES.some((t) => t.id === i.templateId && t.prize === "circle"),
    );
    expect(rewards).toHaveLength(1);
    expect(rewards[0].templateId).toBe(promised?.id);
    expect(rewards[0].templateId).toBe(
      nextPrize(h.classId, "circle", [], [], 0).id,
    );
  });
  test("в быстрых дуэлях действует охота, а дар Дома не расходует гарантию", () => {
    const { game, h, s } = setup();
    h.arenaWins[0] = h.arenaWins[1] = 1;
    game.setLootTarget({ slot: "chest", setId: "wanderer" });
    s.lootPity!.misses = 6;
    game.beginDuel();
    expect(finish(game).battle.rewards.item?.templateId).toBe("wanderer-coat");
    expect(s.lootPity!.misses).toBe(0);
    const promised = nextHouseGift(s);
    s.lootPity!.misses = 6;
    game.beginDuel();
    expect(finish(game).battle.rewards.item?.templateId).toBe(
      promised!.id,
    );
    expect(nextHouseGift(s)).toBeUndefined();
    expect(s.lootPity!.misses).toBe(6);
  });
  test.each(["Knight", "Archer", "Wizard", "Gunsmith", "Monk", "Swordsman"] as const)(
    "%s может получить в дуэли любой обычный комплект своего класса",
    (id) => {
      const sets = new Set(
        ITEM_TEMPLATES.filter(
          (t) =>
            !t.prize && !t.exclusiveToElite && !t.exclusiveToBoss &&
            !t.exclusiveToFaction &&
            (t.allowedClasses === "all" || t.allowedClasses.includes(id)),
        ).map((t) => t.setId).filter(Boolean),
      );
      expect(sets.size).toBeGreaterThan(1);
      for (const setId of sets) {
        const game = WorldGame.create("Испытатель", id, 1717);
        const { hero } = game.save;
        hero.arenaWins[0] = hero.arenaWins[1] = 1;
        game.setLootTarget({ setId });
        game.save.lootPity!.misses = 6;
        game.beginDuel();
        expect(finish(game).battle.rewards.item?.setId).toBe(setId);
      }
    },
  );
  test("спарринги, поражения и повторы без рейтинга не дают вещей и не сдвигают очередь", () => {
    const { game, h, f, s } = setup();
    const count = h.inventory.length;
    game.beginPact(f.id, { form: "friendly" });
    expect(finish(game).battle.rewards.item).toBeUndefined();
    game.beginPact(f.id, { form: "ranked" });
    expect(finish(game, false).battle.rewards.item).toBeUndefined();
    const rematch = game.beginDuel();
    h.blade!.recent = Array.from({ length: 3 }, () => ({
      id: rematch.enemyId,
      day: s.worldDay,
    }));
    expect(finish(game).battle.rewards.item).toBeUndefined();
    expect(h.inventory).toHaveLength(count);
    expect(s.blades?.qualifyingWins ?? 0).toBe(0);
  });
  test("старая победа даёт недостающие доспехи и технику ровно один раз", () => {
    const { game, s, h } = setup(),
      b = DUEL_BOSSES[0];
    h.highestArena = 1;
    h.level = 10;
    h.bossWins = 1;
    h.wins = 1;
    s.defeatedBosses.push(b.id);
    const weapon = createItem(10, {
      templateId: b.lootTemplateIds[h.classId],
      classId: h.classId,
    });
    delete weapon.setId;
    h.inventory.push(weapon);
    const restored = load(game);
    restored.recoverMasterArmor(b.id);
    const copy = load(restored);
    expect(copy.save.hero.mastery).toContain(signature[b.id]);
    expect(
      copy.save.hero.inventory.filter((i) => i.setId === b.id),
    ).toHaveLength(6);
    expect(
      copy.save.hero.inventory.filter(
        (i) => i.templateId === weapon.templateId,
      ),
    ).toHaveLength(1);
    expect(() => copy.recoverMasterArmor(b.id)).toThrow();
    expect(copy.save.worldDay).toEqual(s.worldDay);
  });
  test.each(["mentor", "claim", "execute", "spare"] as const)(
    "улики, броня, школа и окончательность выбора %s",
    (fate) => {
      const { game, s, h } = setup();
      h.duelWins = 20;
      h.wins = 20;
      h.level = 10;
      h.highestArena = 1;
      s.dungeonClears.catacombs = 1;
      const b = DUEL_BOSSES[0];
      expect(() => game.beginBoss(b.id)).toThrow(/Кузница/);
      for (const [place, , name] of track(s, b).steps)
        game.findClue(place, name);
      game.beginBoss(b.id);
      finish(game);
      expect(h.mastery).toContain(signature[b.id]);
      expect(s.blades?.awaiting).toBe(b.id);
      const restored = load(game);
      restored.resolveMaster(fate);
      const saved = load(restored).save;
      expect(saved.hero.inventory.filter((i) => i.setId === b.id)).toHaveLength(
        fate === "claim" ? 6 : 5,
      );
      if (fate === "mentor")
        expect(
          saved.npcLife?.dynasties.some((d) => d.id === "circle-iron-widow"),
        ).toBe(true);
      expect(() => restored.resolveMaster("claim")).toThrow();
    },
  );
  test("каждому классу по две разные шестёрки, у каждого мастера четыре доспеха и две руки", () => {
    expect(bladeSets).toHaveLength(16);
    for (const id of [
      "Knight",
      "Archer",
      "Wizard",
      "Gunsmith",
      "Monk",
      "Swordsman",
    ] as const) {
      for (const source of ["circle", "depths"] as const) {
        const ids: string[] = [];
        for (let i = 0; i < 6; i++)
          ids.push(nextPrize(id, source, ids, [], 0).id);
        expect(new Set(ids).size).toBe(6);
        expect(
          EQUIPMENT_SETS.some((set) =>
            set.pieces.every((p) => ids.includes(p)),
          ),
        ).toBe(true);
      }
      for (const b of DUEL_BOSSES) {
        const parts = ITEM_TEMPLATES.filter(
          (t) =>
            t.setId === b.id &&
            (t.allowedClasses === "all" || t.allowedClasses.includes(id)),
        );
        expect(new Set(parts.map((p) => p.slot)).size).toBe(6);
      }
    }
    for (let i = 0; i < 20; i++) {
      const item = createItem(10, {
        classId: "Monk",
        templateId: "wanderer-blade",
      });
      const t = ITEM_TEMPLATES.find((t) => t.id === item.templateId)!;
      expect(t.exclusiveToBoss || t.prize).toBeFalsy();
      expect(
        t.allowedClasses === "all" || t.allowedClasses.includes("Monk"),
      ).toBe(true);
    }
  });
});
