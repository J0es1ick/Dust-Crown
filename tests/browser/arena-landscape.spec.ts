import { expect, test } from "@playwright/test";
import { WorldGame } from "../../src/gameplay/core/WorldGame";
import { encodeWorldSaveStorage } from "../../src/gameplay/save/WorldSaveCodec";
import { SAVE_KEY } from "../../src/web/react/app/state/StorageKeys";

test("the herald leaves both faces visible on a landscape phone", async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 320 });
  const game = WorldGame.create("Роланд", "Swordsman", 1717);
  game.save.tutorialCompleted = true;
  game.save.hero.level = 6;
  game.save.worldDay = game.registerTournament("yard");
  game.beginTournament("yard");
  await page.addInitScript(
    ({ key, save }) => localStorage.setItem(key, save),
    { key: SAVE_KEY, save: encodeWorldSaveStorage(JSON.stringify(game.save)) },
  );
  await page.goto("./#/map");
  const stage = page.locator("#battle-overlay .battle-stage");
  const banner = stage.locator(".roll-banner");
  await expect(banner).toContainText("Глашатай");
  // Measure the resting pose, after the fighters have walked onto the sand.
  await stage.evaluate(async (element) => {
    await Promise.all(element.getAnimations({ subtree: true })
      .filter((a) => a instanceof CSSAnimation && a.animationName === "walk-in")
      .map((a) => a.finished));
  });
  const box = (await banner.boundingBox())!;
  const heads = await stage.locator(".arena-actor").evaluateAll((actors) =>
    actors.map((actor) => {
      const { x, width } = actor.getBoundingClientRect();
      // The central fifth of the sprite holds the head in the idle pose.
      return { left: x + width * 0.4, right: x + width * 0.6 };
    }),
  );
  expect(heads).toHaveLength(2);
  expect(heads[0].right).toBeLessThan(box.x);
  expect(heads[1].left).toBeGreaterThan(box.x + box.width);
  const herald = (await stage.locator("svg.herald").boundingBox())!;
  expect(box.y + box.height).toBeLessThan(herald.y);
});
