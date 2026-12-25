import "../../../traces/archive.css";
import { useState } from "react";
import { useGame } from "../../../../app/state/GameContext";
import { Scene, Dialogue } from "../../../traces/Scene";
import { SaveActions } from "../../../settings/SaveActions";
import {
  EquipmentArt,
  FighterArt,
} from "../../../equipment/components/Artwork/Artwork";
import { bladeSets } from "../../../../../../catalogs/BladeSets";
import {
  BossFigure,
  opponentCostume,
} from "../../../equipment/components/Artwork/BossFigure";
import { DUEL_BOSSES } from "../../../../../../catalogs/WorldCatalog";
import { fates, localClue } from "../../../../../../gameplay/duels/Masters";
import { signature, arts } from "../../../../../../gameplay/duels/Arts";
import type { Fate } from "../../../../../../gameplay/duels/Pact";
import { Crest, Hall } from "./Hall";
import { SetDesign } from "../MapShortcuts/visit/Set";
import { isPlace } from "../MapShortcuts/places";

export default function BladeScene({
  target,
  page,
  place,
}: {
  target?: string;
  page?: "arts" | "board" | "stake" | "envoy";
  place?: string;
}) {
  const { game, act, store, closeDialog } = useGame(),
    s = game.save,
    champ = s.blades,
    dead = champ?.death;
  const boss = DUEL_BOSSES.find((b) => b.id === champ?.awaiting);
  const clue = place && localClue(s, place);
  const [certain, confirm] = useState(false),
    [reply, answer] = useState<string>();
  const [respond, talk] = useState(false);
  const guest = target && s.enemies.find((f) => f.id === target && f.alive && !f.missing);
  if (dead)
    return (
      <Scene id="fallen-blade" title="Последняя дуэль" exit={store.mainMenu}>
        <div className="blade-scene">
          <header>День {dead.day} · Последняя дуэль</header>
          <div className="blade-room">
            <div className="blade-boss">
              <Crest f={s.hero} />
            </div>
            <strong>Секундант</strong>
            <p>Запишите имя победителя. {dead.killer}.</p>
            <p>{s.hero.name} пал в поединке насмерть. Его путь окончен.</p>
            <SaveActions readOnly />
            <button onClick={store.mainMenu}>Главное меню</button>
            <button onClick={store.beginNewGame}>Новая игра</button>
          </div>
        </div>
      </Scene>
    );
  if (boss) {
    const costume = opponentCostume("boss", boss.id, undefined);
    const art = arts[signature[boss.id]];
    return (
      <Scene
        dismissible={false}
        id="masters-verdict"
        title={boss.name}
        exit={() => confirm(false)}
      >
        <div className="blade-scene">
          <header>Судьба мастера</header>
          <div className="blade-room">
            <div className="blade-boss">
              {costume && <BossFigure {...costume} classId={boss.classId} />}
            </div>
            <strong>{boss.name}</strong>
            <p>
              Клинок на земле. Мой приём ты уже знаешь. Чего потребуешь за
              победу?
            </p>
            <div className="blade-spoils">
              {s.hero.inventory
                .filter((i) => i.setId === boss.id && i.slot !== "weapon")
                .slice(-5)
                .map((i) => (
                  <span key={i.id} title={i.name} aria-label={i.name}>
                    <EquipmentArt
                      item={i}
                      slot={i.slot}
                      classId={s.hero.classId}
                    />
                  </span>
                ))}
            </div>
            <small>
              Получено 5 из 6 · «
              {bladeSets.find((set) => set.id === boss.id)?.name}». Оружие
              завершит комплект.
            </small>
            <p>
              Изучено «{art[0]}». {art[1]}
            </p>
            {(Object.keys(fates) as Fate[]).map((k) => (
              <button
                key={k}
                onClick={() => {
                  if (k === "execute" && !certain) {
                    confirm(true);
                    return;
                  }
                  const line = act((w) => w.resolveMaster(k));
                  if (line) answer(line);
                }}
              >
                {k === "execute" && certain ? "Подтвердить казнь" : fates[k]}
              </button>
            ))}
            <small>Выбор окончательный.</small>
          </div>
        </div>
      </Scene>
    );
  }
  if (reply)
    return (
      <Scene id="masters-result" title="Решение принято" exit={closeDialog}>
        <div className="blade-scene">
          <div className="blade-boss">
            <Crest f={s.hero} />
          </div>
        </div>
        <Dialogue lines={[["Секундант", reply]]} finish={closeDialog} />
      </Scene>
    );
  if (place && clue && isPlace(place)) {
    const [, , name, npc, speech] = clue.step;
    return (
      <Scene id="blade-trail" title={name} exit={closeDialog}>
        <div className="trace-tableau visit">
          <SetDesign place={place} inside={false} />
          <div className="archive-title">{name}</div>
        </div>
        <div className="trace-actors">
          <FighterArt fighter={s.hero} view="visitor" />
        </div>
        <Dialogue
          lines={[
            [
              s.hero.name,
              "Здесь говорят, ты знаешь, как найти мастера. Ищу того, кого зовут «" +
                clue.boss.name +
                "».",
            ],
            [npc, speech],
          ]}
          finish={() => {
            if (
              act((w) => {
                w.findClue(place, name);
                return true;
              })
            )
              closeDialog();
          }}
          label="Запомнить"
          back={closeDialog}
        />
      </Scene>
    );
  }
  function decline() {
    if (page === "envoy")
      act((w) => {
        if (w.save.blades) w.save.blades.met = target;
      });
    closeDialog();
  }
  if (page === "envoy" && guest && !respond) {
    return (
      <Scene id="two-champions" title="Две вершины" exit={decline}>
        <div className="blade-scene">
          <header>Две вершины</header>
          <div className="blade-room">
            <div className="blade-boss">
              <Crest f={s.hero} />
              <Crest f={guest} />
            </div>
          </div>
        </div>
        <Dialogue
          lines={[
            [
              guest.name,
              s.eliteLeagueMemberIds[0] === "hero"
                ? "Значит, вот как выглядит сильнейший человек королевства."
                : "Говорят, ни один из учеников не смеет обнажать при тебе клинок.",
            ],
            [s.hero.name, "А ты пришёл проверить?"],
            [
              guest.name,
              "Пусть сегодня корона и клинок поспорят без трибун. Каковы твои условия?",
            ],
          ]}
          finish={() => talk(true)}
          back={decline}
          label="Обсудить условия"
          backLabel="Встретимся в Доме"
        />
      </Scene>
    );
  }
  return (
    <Scene id="blade-hall" title="Дом секундантов" exit={decline}>
      <div className="blade-scene">
        <header>
          {page === "stake"
            ? "Стол ставок"
            : page === "arts"
              ? "Боевые техники"
              : "Дом секундантов"}
        </header>
        <Hall target={target} page={page === "envoy" ? "board" : page} />
      </div>
    </Scene>
  );
}
