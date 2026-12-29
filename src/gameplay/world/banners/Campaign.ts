import {rememberedBanner} from "../../progression/EternalCrown";
import type { ContractObjective, GameSave } from "../../core/WorldTypes";
import { SeededRandom } from "../../core/RandomSource";
import { ARENAS } from "../../../catalogs/WorldCatalog";
import { createFactionControlState } from "../LivingWorld";
import { recordNpcAlliance } from "../NpcLifeSimulation";
import { active } from "../Community";
import { heroMoment } from "../FighterStories";
import {
  applyFactionReputationChange,
  normalizeFactionRelations,
  type FactionId,
} from "../FactionEconomy";
import {
  calendar,
  deadline,
  favorObjective,
  fronts,
  interval,
  open,
  ready,
  sides,
  type Banners,
  type Decision,
} from "./Chronicle";
import { foundHall, settleHall } from "./School";
import { drawMasks, finishCup, substitutes } from "./Masks";

import { note, fighter, factionName, type Notice } from "./Journal";
const random = (s: GameSave) =>
  new SeededRandom(
    [s.tournamentRuleSeed, s.legacy.cycle, s.worldDay, "standards"].join(":"),
  );
function friend(s: GameSave, side?: string) {
  return random(s)
    .shuffle(
      s.enemies.filter(
        (f) =>
          active(f) &&
          (!side || (f.factionId === side && f.id !== s.banners?.favor.friend)),
      ),
    )
    .sort(
      (a, b) =>
        (b.relationships?.hero?.affinity ?? 0) -
          (a.relationships?.hero?.affinity ?? 0) ||
        Number(!!b.relationships?.hero) - Number(!!a.relationships?.hero),
    )[0];
}
function reputation(s: GameSave, side: string, delta: number) {
  s.hero.factionReputation = applyFactionReputationChange(
    s.hero.factionReputation,
    side,
    delta,
  ).reputation;
}
function reinforce(s: GameSave) {
  const b = s.banners!,
    w = b.war;
  const pool = random(s).shuffle(
    s.enemies.filter(
      (f) => active(f) && f.id !== b.favor.friend && f.id !== w.envoy,
    ),
  );
  w.mercenaries = sides.flatMap((side) => {
    const f =
      pool.find((f) => f.factionId === side && w.mercenaries.includes(f.id)) ??
      pool.find((f) => f.factionId === side);
    return f ? [f.id] : [];
  });
}
export function hire(s: GameSave, id: string, notify: Notice) {
  const b = s.banners,
    side = b && sideOf(b),
    f = fighter(s, id);
  if (
    !b ||
    !open(s, "capital") ||
    !side ||
    !f ||
    b.war.hired ||
    !b.war.mercenaries.includes(id)
  )
    throw new Error("Наём сейчас недоступен.");
  const price = s.hero.level * 8;
  if (s.hero.gold < price) throw new Error("Не хватает монет.");
  s.hero.gold -= price;
  f.gold = (f.gold ?? 0) + price;
  b.war.hired = id;
  b.war.score[side] += 4;
  heroMoment(s, f, "kept");
  const envoy = fighter(s, b.war.envoy);
  if (s.npcLife && envoy && envoy !== f && b.war.decision !== "betray")
    recordNpcAlliance(s.npcLife, envoy, f, s.worldDay);
  note(
    s,
    "capital",
    f.name +
      " провёл отряд через водосток. «" +
      factionName(side) +
      "» получают 4 очка.",
    notify,
  );
}
function start(s: GameSave, notify: Notice) {
  const old = s.banners;
  const ally = friend(s);
  s.factionControl ??= createFactionControlState(s.worldDay);
  s.banners = {
    number: (old?.number ?? 0) + 1,
    start: s.worldDay,
    through: s.worldDay,
    journal: old?.journal ?? [],
    victories: old?.victories ?? 0,
    endings: {},
    war: {
      mercenaries: [],
      score: { wardens: 0, "red-ledger": 0, "free-company": 0 },
    },
    favor: { friend: ally?.id ?? "" },
    cup: { alive: [], entrants: [], round: 0 },
    search: { ids: [] },
  };
  reinforce(s);
  note(
    s,
    "capital",
    "Стража оставила мосты. Три армии разбили лагеря у стен столицы.",
    notify,
  );
  if (ally)
    note(
      s,
      "favor",
      ally.name + " оставил у трактирщика письмо с вашей печатью.",
      notify,
    );
}
export function sideOf(b: Banners) {
  return b.war.decision === "betray" ? b.war.partner : b.war.side;
}
function warDay(s: GameSave, d: number, notify: Notice) {
  const w = s.banners!.war;
  const rng = random(s);
  // A territory and its garrison supply a random sector of the front.
  const owner = s.factionControl?.arenaControllers[rng.pick(ARENAS).id];
  const victor =
    sides.find((k) => owner === k && rng.chance(0.55)) ?? rng.pick(sides);
  w.score[victor] += d < 16 ? 1 : 2;
  if (d === 7 || d === 16)
    note(
      s,
      "capital",
      d === 7
        ? "Началась осада. Иона принимает обоз с оружием."
        : "Горят башни. За каждый захваченный рубеж теперь дают вдвое больше очков.",
      notify,
    );
  if (w.side && !fighter(s, w.envoy)) w.envoy = friend(s, w.side)?.id;
  if (!w.hired && w.mercenaries.some((id) => id === w.envoy || !fighter(s, id)))
    reinforce(s);
}
function conquer(s: GameSave, notify: Notice) {
  const w = s.banners!.war,
    state = s.factionControl;
  const [winner] = random(s)
    .shuffle(sides)
    .sort((a, b) => w.score[b] - w.score[a]);
  w.winner = winner;
  if (state) {
    const capital = ARENAS[ARENAS.length - 1].id;
    const scores = (state.arenaInfluence[capital] ??= {});
    scores[winner] = Math.max(0, ...Object.values(scores)) + 12;
    state.arenaControllers[capital] = winner;
  }
  const rewarded =
    (sideOf(s.banners!) === winner ||
      (w.decision === "alliance" && winner === w.partner)) &&
    (w.deed || w.hired || w.lastBattle !== undefined);
  if (rewarded) {
    s.hero.temperingMarks += 3;
    reputation(s, winner, 5);
  }
  const aftermath = {
    wardens:
      "На мостах снова стоит стража. До следующего сбора за турниры дают на 10% больше золота.",
    "free-company":
      "Рота сняла пошлины. До следующего сбора снаряжение Ионы дешевле на 10%.",
    "red-ledger":
      "Раскрыты имена покупателей мест в элите. До следующего сбора за контракты платят на 10% больше золота.",
  };
  note(
    s,
    "capital",
    "Сердце столицы заняли «" +
      factionName(winner) +
      "». " +
      aftermath[winner] +
      (rewarded ? " Вы получили 3 печати и 5 репутации." : ""),
    notify,
    true,
  );
}
function vanish(s: GameSave, notify: Notice) {
  const b = s.banners!,
    ids = b.search.ids;
  const protectedIds = [
    s.pendingEliteChallengeId,
    s.pendingFactionHunterId,
    s.story?.guideId,
    s.rendezvous?.fighterId,
    s.activeContract?.fighterId,
    b.war.envoy,
    b.favor.friend,
    b.hall?.pupil,
    ...b.war.mercenaries,
    ...b.cup.alive,
  ];
  const id = random(s)
    .shuffle(s.eliteLeagueMemberIds.slice(5))
    .find(
      (id) => id !== "hero" && !protectedIds.includes(id) && fighter(s, id),
    );
  if (!id || ids.length >= 3) return;
  const f = fighter(s, id)!;
  ids.push(id);
  f.missing = true;
  const rank = s.eliteLeagueMemberIds.indexOf(id);
  s.eliteLeagueMemberIds.splice(rank, 1);
  delete s.eliteRatings[id];
  note(
    s,
    "missing",
    f.name +
      " пропал по дороге с арены. Место №" +
      (rank + 1) +
      " займёт новый боец.",
    notify,
  );
}
function release(
  s: GameSave,
  choice: "rescue" | "sell" | "late",
  notify: Notice,
) {
  const search = s.banners!.search;
  const freed = s.enemies.filter((f) => search.ids.includes(f.id));
  for (const f of freed) {
    delete f.missing;
    if (choice !== "late")
      heroMoment(s, f, choice === "sell" ? "ransom" : "mercy");
    f.history.push(
      "День " + s.worldDay + " · Вернулся из тайной тюрьмы под ареной.",
    );
    f.history = f.history.slice(-50);
  }
  if (choice === "rescue") s.hero.relicDust += 6;
  if (choice === "sell") {
    s.hero.gold += s.hero.level * 24;
    reputation(s, "red-ledger", -6);
  }
  note(
    s,
    "missing",
    (choice === "rescue"
      ? "Вы сорвали торги местами в элите. Пленники благодарны вам. +6 пыли."
      : choice === "sell"
        ? "Вы продали ключи семьям. +" +
          s.hero.level * 24 +
          " ¤. Записи остались у похитителей."
        : "После обвала пленники выбрались через водосток. Покупатели мест скрылись.") +
      " В общий топ вернулись " +
      freed.map((f) => f.name).join(", ") +
      ".",
    notify,
    true,
  );
}
export function advanceBanners(s: GameSave, notify: Notice) {
  if (!s.banners && !ready(s)) return;
  if (s.banners && s.banners.through >= s.worldDay) return;
  if (!s.banners || s.worldDay >= s.banners.start + interval) start(s, notify);
  const b = s.banners!,
    d = s.worldDay - b.start;
  b.through = s.worldDay;
  if (open(s, "capital")) warDay(s, d, notify);
  if (d === calendar.masks.from) drawMasks(s, random(s), notify);
  if (!b.endings.masks && d >= calendar.masks.from) substitutes(s);
  if (open(s, "missing") && [7, 10, 13].includes(d)) {
    vanish(s, notify);
    if (d === 13 && !b.search.ids.length)
      note(
        s,
        "missing",
        "Стража перехватила повозку. Все чемпионы остались в городе.",
        notify,
        true,
      );
  }
  if (d === calendar.school.from) foundHall(s, random(s), notify);
  const h = b.hall;
  if (open(s, "school") && h) {
    if (!fighter(s, h.pupil))
      note(
        s,
        "school",
        "Ученик покинул круг. Двор остался без защитника.",
        notify,
        true,
      );
    else if (h.defended !== undefined && d + b.start >= h.defended + 3)
      settleHall(s, notify);
  }
  if (open(s, "favor") && !fighter(s, b.favor.friend))
    note(s, "favor", "Отправитель больше не вернётся в таверну.", notify, true);
  for (const k of fronts) {
    if (b.endings[k] || s.worldDay <= deadline(b, k)) continue;
    if (k === "capital") conquer(s, notify);
    if (k === "masks") finishCup(s, notify);
    if (k === "missing") release(s, "late", notify);
    if (k === "school") settleHall(s, notify);
    if (k === "favor") {
      const f = fighter(s, b.favor.friend);
      if (f && b.favor.accepted) heroMoment(s, f, "broken");
      note(
        s,
        k,
        b.favor.accepted
          ? "Обещание нарушено. Товарищ вам больше не доверяет."
          : "Письмо осталось без ответа.",
        notify,
        true,
      );
    }
  }
}

export function recordVictory(
  s: GameSave,
  objective: ContractObjective,
  completed: boolean,
  notify: Notice,
) {
  const b = s.banners;
  if (!b) return;
  const { favor, war: w, search: q } = b;
  const p = s.pendingBattle;
  const rated =
    objective !== "duel" ||
    (!!p &&
      p.kind === "duel" &&
      !p.context?.contestArenaId &&
      !p.context?.warrant &&
      !p.context?.practice &&
      !p.clash &&
      p.pact?.form !== "lesson");
  if (
    open(s, "capital") &&
    w.side &&
    !w.deed &&
    (w.side === "wardens"
      ? objective === "tournament"
      : w.side === "free-company"
        ? objective === "duel" && rated
        : completed)
  ) {
    w.deed = true;
    w.score[w.side] += 4;
    note(
      s,
      "capital",
      factionName(w.side) +
        " получили подкрепление. Посланник ждёт решения о союзе.",
      notify,
    );
  }
  if (
    open(s, "favor") &&
    favor.accepted &&
    !favor.done &&
    rated &&
    objective === favorObjective(b)
  ) {
    favor.done = true;
    note(
      s,
      "favor",
      "Вы нашли поддельную печать. Отнесите её в таверну.",
      notify,
    );
  }
  if (open(s, "missing") && q.tip) {
    if (completed && !q.seal) {
      q.seal = true;
      note(
        s,
        "missing",
        "Заказчик показал ведомость. За каждое пустующее место кто-то платит золотом.",
        notify,
      );
    }
    if (objective === "dungeon" && !q.route) {
      q.route = true;
      note(
        s,
        "missing",
        "За стеной хранилища слышны голоса. Найден проход под арену.",
        notify,
      );
    }
  }
}
export function fieldResult(s: GameSave, winner: string, notify: Notice) {
  if (!open(s, "capital")) return;
  const w = s.banners!.war,
    side = sides.find((k) => k === winner);
  if (!side) return;
  const points = s.worldDay - s.banners!.start >= 16 ? 6 : 3;
  w.score[side] += points;
  w.lastBattle = s.worldDay;
  note(
    s,
    "capital",
    factionName(side) + " удержали рубеж. +" + points + " к силе войска.",
    notify,
  );
}
export type Choice =
  | FactionId
  | Decision
  | "listen"
  | "return"
  | "frame"
  | "tip"
  | "rescue"
  | "sell"
  | "fund"
  | "teach"
  | "yield"
  | "unmask";
export function decideBanner(s: GameSave, choice: Choice, notify: Notice) {
  const b = s.banners;
  if (!b) throw new Error("Сбор ещё не начался.");
  const { war: w, favor, search: q, hall: h, cup } = b;
  if (open(s, "capital")) {
    const side = sides.find((id) => id === choice);
    if (!w.side && side) {
      w.side = side;
      w.envoy = friend(s, side)?.id;
      const allegiance = rememberedBanner(s);
      if (allegiance === side) {
        w.score[side] += 2;
        note(
          s,
          "capital",
          s.legacy.cycle===1?"В таверне помнят, чью историю вы поддержали. Добровольцы добавили 2 очка.":"Услышав имя прежнего чемпиона, к знамени вышли добровольцы. Лагерь получил 2 очка.",
          notify,
        );
      }
      if (w.envoy && w.mercenaries.includes(w.envoy)) reinforce(s);
      w.partner = sides[(sides.indexOf(side) + 1) % 3];
      return note(
        s,
        "capital",
        "Вы приняли полевое поручение фракции «" + factionName(side) + "».",
        notify,
      );
    }
    if (
      w.side &&
      w.deed &&
      !w.decision &&
      w.partner &&
      (choice === "oath" || choice === "alliance" || choice === "betray")
    ) {
      w.decision = choice;
      const betrayed = choice === "betray",
        ally = choice === "alliance";
      const other = w.partner;
      const envoy = fighter(s, w.envoy);
      if (envoy) heroMoment(s, envoy, betrayed ? "broken" : "kept");
      reputation(s, w.side, betrayed ? -12 : 8);
      if (betrayed || ally) {
        const ctrl = (s.factionControl ??= createFactionControlState(
          s.worldDay,
        ));
        const r = (ctrl.relations = normalizeFactionRelations(ctrl.relations));
        r[w.side][other] = r[other][w.side] = betrayed ? -85 : 75;
        reputation(s, other, 6);
        w.score[other] += betrayed ? 12 : 4;
      }
      w.score[w.side] = Math.max(
        0,
        w.score[w.side] + (betrayed ? -6 : ally ? 8 : 6),
      );
      if (!ally && !betrayed) s.hero.temperingMarks += 2;
      if (betrayed) s.hero.gold += s.hero.level * 20;
      return note(
        s,
        "capital",
        betrayed
          ? "Вы сдали позиции. Ваш бывший связной запомнит измену."
          : ally
            ? "Подписан договор с «" +
              factionName(other) +
              "». До конца осады вы не сражаетесь друг с другом. Победа союзника засчитывается и вам."
            : "Вы остались верны своим. Штаб передал две печати.",
        notify,
      );
    }
  }
  const f = fighter(s, favor.friend);
  if (open(s, "favor") && f) {
    if (choice === "listen" && !favor.accepted) {
      favor.accepted = true;
      const where = {
        duel: "на дуэльном дворе",
        dungeon: "в подземелье",
        tournament: "на турнире",
      }[favorObjective(b)];
      return note(
        s,
        "favor",
        "Вы дали слово найти подделку " + where + ".",
        notify,
      );
    }
    if (favor.done && (choice === "return" || choice === "frame")) {
      heroMoment(s, f, choice === "return" ? "kept" : "broken");
      if (choice === "return") {
        s.hero.temperingMarks += 2;
        if (f.factionId) reputation(s, f.factionId, 4);
      } else s.hero.gold += s.hero.level * 15;
      return note(
        s,
        "favor",
        choice === "return"
          ? f.name + " оправдан. Вы получили две печати и верного друга."
          : "Вы подложили улику. " + f.name + " узнал о предательстве.",
        notify,
        true,
      );
    }
  }
  if (open(s, "missing")) {
    if (choice === "tip" && !q.tip) {
      q.tip = true;
      return note(
        s,
        "missing",
        "Иона узнала печать на пустых клетках. Ищите ведомость у заказчиков и лаз в данже.",
        notify,
      );
    }
    if (
      q.seal &&
      q.route &&
      q.ids.length &&
      s.worldDay - b.start >= 13 &&
      (choice === "rescue" || choice === "sell")
    )
      return release(s, choice, notify);
  }
  if (open(s, "school") && h && !h.support) {
    if (choice === "yield") return settleHall(s, notify, true);
    if (choice === "fund" || choice === "teach") {
      if (choice === "fund") {
        if (s.hero.gold < s.hero.level * 10)
          throw new Error("Не хватает монет.");
        s.hero.gold -= s.hero.level * 10;
      }
      h.support = choice;
      return note(
        s,
        "school",
        choice === "fund"
          ? "Долг двора погашен. Осталось защитить его имя."
          : "Вы согласились провести показательный бой за школу.",
        notify,
      );
    }
  }
  if (
    open(s, "masks") &&
    choice === "unmask" &&
    cup.known &&
    !cup.exposed &&
    cup.alive[0] === cup.known
  ) {
    const known = fighter(s, cup.known);
    if (known) {
      cup.exposed = true;
      heroMoment(s, known, "taunt");
      return note(
        s,
        "masks",
        "Под маской оказался " +
          known.name +
          ". Судья отобрал у него отравленный клинок.",
        notify,
      );
    }
  }
  throw new Error("Это решение уже недоступно.");
}
