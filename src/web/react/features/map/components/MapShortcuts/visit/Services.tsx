import { spokenLine } from "../../../../world/components/FighterStories/ArenaVoices";
import { ContractsPage } from "../../../../contracts/pages/ContractsPage/ContractsPage";
import { useState, type ReactNode } from "react";
import { useGame } from "../../../../../app/state/GameContext";
import { ARENAS, DUNGEONS } from "../../../../../../../catalogs/WorldCatalog";
import { campaignStage } from "../../../../../../../gameplay/progression/CampaignProgression";
import { ActivityCard } from "../../ActivityCard/ActivityCard";
import { DuelSection } from "../../DuelSection/DuelSection";
import {
  EndgameSection,
  LegacyChampionActions,
} from "../../EndgameSection/EndgameSection";
import { NewChronicleStatus } from "../../NewChronicleStatus/NewChronicleStatus";
import { Training } from "../../Training/Training";
import { HeroSummaryCard } from "../../MapOverview/MapOverview";
import {
  ShopPage,
  ShopSupplies,
} from "../../../../equipment/pages/ShopPage/ShopPage";
import { ForgePage } from "../../../../equipment/pages/ForgePage/ForgePage";
import { LegacyPage } from "../../../../equipment/pages/LegacyPage/LegacyPage";
import {
  WorldSeasonPanel,
  TerritoriesPanel,
} from "../../../../world/components/WorldOverview/WorldOverview";
import {
  CareersPanel,
  FactionHunterPanel,
} from "../../../../world/components/CareersAndBosses/CareersAndBosses";
import { FighterActivityPanel } from "../../../../world/components/FighterActivity/FighterActivity";
import { contractDestinations, type PlaceId } from "../places";
import "../../../styles/components.css";
import "./services.css";

interface Props {
  place: PlaceId;
  action: string;
  change: (action: string) => void;
}

function Register({ dungeon }: { dungeon: boolean }) {
  const { game } = useGame();
  const save = game.save,
    stage = campaignStage(save);
  const events = dungeon
    ? DUNGEONS.filter((d) => d.requiredArena <= stage)
    : ARENAS.slice(0, stage + 1);
  const current = events.findIndex((a) =>
    a.kind === "arena"
      ? game.registeredTournamentDay(a.id) === save.worldDay
      : a.id === save.activeExpedition?.dungeonId,
  );
  const [selection, choose] = useState(() => {
    const guide = save.story;
    if (guide?.chapter === "road-tour") {
      const route = dungeon
        ? (guide.stage === 5 ? "vault" : "catacombs")
        : ARENAS[guide.stage].id;
      const guided = events.findIndex((event) => event.id === route);
      if (guided >= 0) return guided;
    }
    if (current >= 0) return current;
    for (let i = events.length - 1; i >= 0; i--)
      if (game.availability(events[i]).unlocked) return i;
    return 0;
  });
  const index = Math.min(selection, events.length - 1);
  const event = events[index];
  if (!event) return <p>Пока нет доступных маршрутов.</p>;
  return (
    <div className="notice-register">
      {events.length > 1 && (
        <nav aria-label={dungeon ? "Маршруты" : "Арены"}>
          {events.map((a, i) => {
            const date =
              a.kind === "arena"
                ? game.registeredTournamentDay(a.id)
                : undefined;
            return (
              <button
                key={a.id}
                data-route={a.id}
                aria-pressed={i === index}
                onClick={() => choose(i)}
              >
                <b>{String(i + 1).padStart(2, "0")}</b>
                <span>
                  {a.place}
                  <small>
                    {a.kind === "arena"
                      ? date === save.worldDay
                        ? "Сегодня"
                        : (date ? "Запись · " : "День ") +
                          (date ?? game.nextTournamentDay(a.id))
                      : save.activeExpedition?.dungeonId === a.id
                        ? "В пути"
                        : !game.availability(a).unlocked
                          ? "Закрыто"
                          : "Ур. " + a.enemyLevel.join("–")}
                  </small>
                </span>
              </button>
            );
          })}
        </nav>
      )}
      <ActivityCard key={event.id} activity={event} index={index} />
    </div>
  );
}

function Ledger({ pages }: { pages: Record<string, () => ReactNode> }) {
  const keys = Object.keys(pages);
  const [focus, set] = useState(keys[0]);
  return (
    <>
      <nav className="ledger-tabs">
        {keys.map((k) => (
          <button key={k} aria-pressed={k === focus} onClick={() => set(k)}>
            {k}
          </button>
        ))}
      </nav>
      <div key={focus} className="ledger-page">
        {pages[focus]()}
      </div>
    </>
  );
}

function Counter({ place, action, change }: Props) {
  const { game, navigate, openDialog } = useGame();
  if (action === "factions" || action === "territory")
    return <ContractsPage action={action} change={change} />;
  if (action === "archives")
    return (
      <Ledger
        pages={{
          Бойцы: () => (
            <>
              <FactionHunterPanel />
              <FighterActivityPanel />
            </>
          ),
          Династии: () => <CareersPanel />,
        }}
      />
    );
  if (action === "marks")
    return (
      <div id="page-shop" className="played-scene">
        <div className="counter">
          {game.isFeatureUnlocked("forge") ? (
            <ShopSupplies />
          ) : (
            <p>Печати появятся после открытия кузницы.</p>
          )}
        </div>
      </div>
    );
  if (action === "calendar" || place === "tournaments-section")
    return (
      <>
        <Register dungeon={false} />
        <details className="campaign-training">
          <summary>Подготовка и ожидание турнира</summary>
          <Training />
        </details>
      </>
    );
  if (place === "dungeons-section") return <Register dungeon />;
  if (place === "duels-section" || place === "bosses-section")
    return (
      <>
        <DuelSection view={place === "duels-section" ? "duels" : "bosses"} />
        <details className="campaign-training">
          <summary>Подготовка и ожидание турнира</summary>
          <Training />
        </details>
      </>
    );
  if (place === "daily-actions-section") return <Training yard />;
  if (place === "endgame-section") {
    if (action === "epoch")
      return (
        <>
          <NewChronicleStatus />
          <div className="ledger-tabs">
            <button onClick={() => change("deeds")}>Подвиги эпохи</button>
          </div>
          <LegacyChampionActions />
        </>
      );
    if (action === "challenges")
      return (
        <>
          <EndgameSection view="challenges" />
          <div className="ledger-tabs">
            <button onClick={() => navigate("elite")}>Таблица элиты</button>
          </div>
        </>
      );
    return <EndgameSection view="league" />;
  }
  if (place === "chronicle")
    return (
      <Ledger
        pages={{
          Сезон: () => <WorldSeasonPanel />,
          Владения: () => <TerritoriesPanel />,
          "О мире": () => (
            <button
              className="plain-button"
              onClick={() => openDialog({ kind: "tutorial", id: "world" })}
            >
              Как устроен мир
            </button>
          ),
        }}
      />
    );
  return place === "shop" ? (
    <ShopPage stockOnly />
  ) : place === "forge" ? (
    <ForgePage reforge={action === "reforge"} />
  ) : (
    <LegacyPage />
  );
}

export default function Services(props: Props) {
  const { game, navigate } = useGame();
  const mission = game.save.activeContract;
  const s = game.save;
  const last = s.voices?.cups[0];
  const recent = last && s.worldDay - last.day <= 3;
  const line = props.place === "shop" ?
    recent && last.winner === "hero" ? "Иона · Чемпион! Угадай, кто поставил на тебя последнюю монету?" :
    recent && last.loser === "hero" ? "Иона · За второе место тоже платят. Прикинем, на что хватит до реванша?" :
    s.hero.gold < 100 ? "Иона · Сначала проверь кошель. Знаю я, как быстро тают призовые." : "Иона · Бери в руки, примеряй. На глаз только цену определяют." :
    props.place === "forge" ? recent && last.winner === "hero" ?
      "Кузнец · На трибунах хвалят руку. А я по зарубкам вижу, сколько раз тебя спасло железо." :
      s.hero.temperingMarks < 2 ? "Кузнец · Без печатей горн холодный. Сходи на турнир." :
      "Кузнец · Подержи клещи. Видишь цвет металла? Вот теперь можно бить." :
    props.place === "chronicle" ? recent ? "Писарь · Свежая запись, ещё не высохла. " + last.line :
      "Писарь · По одному, прошу. У каждой победы своя строка." : undefined;
  return (
    <div className="desk-scroll" data-station={props.place}>
      {line && <p className="counter-voice">{spokenLine(line)}</p>}
      {mission && contractDestinations[mission.objective] === props.place && (
        <button
          className="contract-trail"
          onClick={() => navigate("contracts", "active-contract")}
        >
          {mission.title} · {mission.progress}/{mission.target} · до дня{" "}
          {mission.expiresDay}
        </button>
      )}
      <Counter {...props} />
      {props.place.endsWith("-section") && campaignStage(game.save) >= 3 && (
        <details className="compact-hero">
          <summary>Сводка героя</summary>
          <HeroSummaryCard />
        </details>
      )}
    </div>
  );
}
