import { renderToStaticMarkup } from "react-dom/server";
import { WorldGame } from "../src/gameplay/core/WorldGame";
import { FightAdvice } from "../src/web/react/features/battle/components/BattleBriefing/FightAdvice";
import type { PendingTournamentState } from "../src/gameplay/core/WorldTypes";
import {
  BattleSkillList,
  CombatantCard,
  FeatureChanges,
  TournamentBracket,
} from "../src/web/react/features/battle/components/BattleParts/BattleParts";

describe("React battle presentation", () => {
  test("separates lifetime losses from streaks and shows counters to equipped skills only", () => {
    const { heroBefore, enemyBefore } = WorldGame.create(
      "Ивар",
      "Swordsman",
      93110,
    ).beginDuel().session;
    const advice = (consecutiveLosses?: number) =>
      renderToStaticMarkup(
        <FightAdvice
          heroBefore={{
            ...heroBefore,
            critBeforeCap: 115,
            crit: 60,
            speed: 285,
            skills: ["eight-cuts"],
          }}
          enemyBefore={{ ...enemyBefore, speed: 179 }}
          record={{
            enemyId: enemyBefore.id,
            name: enemyBefore.name,
            classId: enemyBefore.classId,
            wins: 11,
            losses: 65,
            consecutiveLosses,
            lastMetDay: 1,
            killed: false,
          }}
          memory={{
            similarity: 0.8,
            strength: 0.85,
            signatureSkillId: "eight-cuts",
            countermeasureIds: [
              "signature-parry",
              "critical-guard",
              "healing-denial",
            ],
          }}
        />,
      );
    expect(advice()).toContain("Сверх предела 55");
    expect(advice()).toContain("6,2% чаще");
    expect(advice()).toContain("Восемь разрезов");
    expect(advice()).toContain("с 60% до 49,8%");
    expect(advice()).not.toContain("снижает лечение");
    expect(advice()).not.toContain("подряд");
    expect(advice(3)).toContain("Поражений подряд 3");
    expect(advice(3)).toContain('open=""');
    expect(advice(0)).not.toContain('open=""');
  });

  test("shows real resources and health with accessible limits", () => {
    const game = WorldGame.create("<Герой>", "Swordsman", 93108);
    const pending = game.beginDuel();
    const markup = renderToStaticMarkup(
      <CombatantCard side="hero" fighter={pending.session.hero} />,
    );
    expect(markup).toContain("&lt;Герой&gt;");
    expect(markup).toContain('role="progressbar"');
    expect(markup).toContain(
      `aria-valuemax="${pending.session.hero.maxHealth}"`,
    );
    expect(markup).toContain(pending.session.hero.resource.name);
    expect(markup).toContain("Состояния: нет");
  });

  test("disables manual skills while waiting for the opponent", () => {
    const game = WorldGame.create("Ход соперника", "Knight", 93109);
    const pending = game.beginDuel();
    const markup = renderToStaticMarkup(
      <BattleSkillList
        side="hero"
        fighter={pending.session.hero}
        actions={[]}
        active={false}
        onUse={() => undefined}
      />,
    );
    expect(markup).toContain("Обычная атака");
    expect(markup.match(/disabled=""/g)?.length).toBe(
      pending.session.hero.skills.length + 1,
    );
  });

  test("marks the currently used skill without replacing the skill panel", () => {
    const game = WorldGame.create("Навык", "Knight", 93110);
    const pending = game.beginDuel();
    const stepped = game.stepPendingBattle({ type: "basic" });
    const side = stepped.turn.actorId === "hero" ? "hero" : "enemy";
    const fighter =
      side === "hero" ? pending.session.hero : pending.session.enemy;
    const markup = renderToStaticMarkup(
      <BattleSkillList
        side={side}
        fighter={fighter}
        actions={[]}
        active={false}
        turn={stepped.turn}
      />,
    );
    expect(markup).toContain("basic used");
    expect(markup).toContain('data-skill-id="basic"');
  });

  test("does not render an empty tournament panel for a duel", () => {
    expect(
      renderToStaticMarkup(<TournamentBracket nameForId={() => "Участник"} />),
    ).toBe("");
  });

  test("shows every pairing in the current tournament round before its battles are resolved", () => {
    const pending: PendingTournamentState = {
      kind: "arena",
      activityId: "stone-cup",
      participantIds: ["hero", "a", "b", "c", "d", "e", "f", "g"],
      initialSeeds: ["hero", "a", "b", "c", "d", "e", "f", "g"],
      round: 1,
      pairs: [
        ["hero", "a"],
        ["b", "c"],
        ["d", "e"],
        ["f", "g"],
      ],
      pairIndex: 0,
      roundWinners: [],
      matches: [],
      heroBattles: [],
      heroPlacement: 8,
      ruleIds: [],
    };
    const markup = renderToStaticMarkup(
      <TournamentBracket pending={pending} nameForId={(id) => id ?? "—"} />,
    );

    expect(markup.match(/data-match="1-\d"/g)).toHaveLength(4);
    expect(markup.match(/data-match="2-\d"/g)).toHaveLength(2);
    expect(markup).toContain('data-match="3-1"');
    expect(markup).toContain('aria-current="step"');
    expect(markup).toContain('class="bracket-game hero-match live-match"');
    for (const id of pending.participantIds)
      expect(markup).toContain(`title="${id}"`);
  });

  test("explains feature effects and uses positive and negative stat colors", () => {
    const markup = renderToStaticMarkup(
      <FeatureChanges
        changes={[
          {
            fighterId: "hero",
            fighterName: "Герой",
            kind: "Травма",
            name: "Повреждение",
            description: "Защита уменьшена до восстановления.",
            stats: { defense: -3, health: 2 },
          },
        ]}
      />,
    );
    expect(markup).toContain("Защита уменьшена до восстановления.");
    expect(markup).toContain('class="negative">-3 DEF');
    expect(markup).toContain('class="positive">+2 HP');
  });
});
