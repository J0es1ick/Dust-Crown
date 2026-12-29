import { FighterStory } from "../../../../world/components/FighterStories/FighterStory";
import { useState, useLayoutEffect, useRef, type ReactNode } from "react";
import { Modal } from "../../../../../shared/ui/common";
import { useGame } from "../../../../../app/state/GameContext";
import { Standard, factionById } from "../../../../../shared/ui/Standards";
import {
  ARENAS,
  CLASS_DEFINITIONS,
} from "../../../../../../../catalogs/WorldCatalog";
import type {
  EnemyProfile,
  HeroProfile,
} from "../../../../../../../gameplay/core/WorldTypes";
import {
  FighterArt,
  EquipmentArt,
} from "../../../../equipment/components/Artwork/Artwork";
import "./speakers.css";

type Speaker = HeroProfile | EnemyProfile;
function Dossier({ person }: { person: Speaker }) {
  const { game } = useGame();
  const enemy = "equipment" in person;
  const event = game.save.events.find((e) => {
    const payload = e.payload;
    return (
      e.message.includes(person.name) ||
      (payload &&
        (("actorId" in payload && payload.actorId === person.id) ||
          ("targetId" in payload && payload.targetId === person.id) ||
          ("fighterId" in payload && payload.fighterId === person.id) ||
          ("championId" in payload && payload.championId === person.id)))
    );
  });
  const last =
    enemy &&
    person.lastActivity &&
    (!event || event.day <= person.lastActivity.day)
      ? person.lastActivity
      : event && { day: event.day, description: event.message };
  const history = enemy ? person.history[person.history.length - 1] : undefined;
  const kit = enemy ? person.equipment : person.inventory;
  const faction = factionById(
    enemy ? person.factionId : game.save.community?.banner,
  );
  const elite = game.save.eliteLeagueMemberIds.includes(person.id);
  const board = elite ? game.eliteLeaderboard() : game.leaderboard(Infinity);
  const rank = board.findIndex((entry) => entry.id === person.id) + 1;
  const equipped = kit.filter((item) => person.equipped[item.slot] === item.id);
  return (
    <div className="fighter-sheet">
      <div className="speaker-id">
        <div>
          <strong>
            {CLASS_DEFINITIONS[person.classId].name} · Ур. {person.level}
          </strong>
          <p>{ARENAS[enemy ? person.arenaIndex : person.highestArena]?.name}</p>
          <div className="speaker-faction">
            {faction && <Standard id={faction.id} />}
            {faction?.name ?? "Без фракции"}
          </div>
        </div>
        <div className="speaker-rank" data-elite={elite || undefined}>
          {rank ? (
            <>
              <span>{elite ? "Элита" : "Общий топ"}</span>
              <b>#{rank}</b>
            </>
          ) : (
            <span>Вне топа</span>
          )}
        </div>
      </div>
      <dl className="speaker-record">
        <div>
          <dt>Победы</dt>
          <dd>{person.wins}</dd>
        </div>
        <div>
          <dt>Поражения</dt>
          <dd>{person.losses}</dd>
        </div>
        <div>
          <dt>Убийства</dt>
          <dd>{person.kills}</dd>
        </div>
      </dl>
      <section>
        <h3>Снаряжение</h3>
        <div className="gear-strip">
          {!equipped.length && <span>Без снаряжения</span>}
          {equipped.map((item) => (
            <span
              title={item.name}
              aria-label={item.name}
              role="img"
              key={item.id}
            >
              <EquipmentArt
                item={item}
                slot={item.slot}
                classId={person.classId}
              />
            </span>
          ))}
        </div>
      </section>
      {enemy && <FighterStory fighter={person} />}
      <section className="speaker-event">
        <h3>Последнее событие{last && <span>День {last.day}</span>}</h3>
        <p>{last?.description ?? history ?? "Событий пока нет."}</p>
      </section>
    </div>
  );
}

export function Speakers({
  actor,
  tab,
  title,
  words,
  children,
  line,
  mood,
}: {
  mood?: "laugh" | "angry";
  line: number | string;
  actor: EnemyProfile;
  tab: string;
  title: string;
  words: ReactNode;
  children: ReactNode;
}) {
  const { game, store } = useGame();
  useLayoutEffect(() => {
    store.setConversation(true);
    return () => store.setConversation(false);
  }, [store]);
  const hero = game.save.hero;
  const [info, inspect] = useState<Speaker>();
  const close = () => inspect(undefined);
  const page = useRef<HTMLDivElement>(null);
  const previous = useRef(line);
  useLayoutEffect(() => {
    if (previous.current === line) return;
    previous.current = line;
    const node = page.current;
    if (!node) return;
    node.scrollTop = 0;
    if (
      document.activeElement === document.body ||
      node.contains(document.activeElement)
    )
      node.focus({ preventScroll: true });
  }, [line]);
  function portrait(person: Speaker, right: boolean) {
    return (
      <button
        className="speaker"
        data-side={right ? "right" : "left"}
        aria-label={"О бойце · " + person.name}
        aria-haspopup="dialog"
        title={"О бойце · " + person.name}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          inspect(person);
        }}
      >
        <FighterArt
          fighter={person}
          view="visitor"
          key={right ? line : 0}
          facing="front"
          visitorAction={right ? mood : undefined}
        />
        <span>
          {person.name} <i>i</i>
        </span>
      </button>
    );
  }
  return (
    <div
      className="conversation-body dialogue"
      data-talk={tab}
      data-speaking={info ? undefined : true}
    >
      {portrait(hero, false)}
      <div className="speaker-page" ref={page} tabIndex={-1}>
        <h2>{title}</h2>
        <div className="talk-line">{words}</div>
        <div className="talk-options">{children}</div>
      </div>
      {portrait(actor, true)}
      {info && (
        <Modal
          id="speaker-inspect"
          title={info.name}
          eyebrow="Осмотр бойца"
          onClose={close}
          footer={
            <button className="button primary" onClick={close}>
              ← К разговору
            </button>
          }
        >
          <Dossier person={info} />
        </Modal>
      )}
    </div>
  );
}
