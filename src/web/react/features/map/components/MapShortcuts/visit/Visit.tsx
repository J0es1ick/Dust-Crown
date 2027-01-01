import {
  chapterOf,
  crownAt,
} from "../../../../../../../gameplay/progression/EternalCrown";
import { warStage } from "../../../../../../../gameplay/world/banners/Chronicle";
import { Frontier } from "../../../../banners/Frontier";
import { isGuidedTour } from "../../../../../../../gameplay/progression/FirstChronicle";
import { Purse } from "./BladesWall";
import { localClue } from "../../../../../../../gameplay/duels/Masters";
import { specialty } from "../../../../../../../gameplay/duels/Arts";
import {
  traceAt,
  traces,
} from "../../../../../../../gameplay/progression/Traces";
import "./traces.css";
import { overheard } from "../../../../world/components/FighterStories/Voices";
import { schoolMaster } from "../../../../../../../gameplay/world/SchoolMaster";
import { Suspense, lazy, useState, useRef, useMemo, useEffect } from "react";
import { useAppSelector, useGame } from "../../../../../app/state/GameContext";
import { css } from "../../../../../shared/ui/common";
import { isWorldPageAvailable } from "../../../../../app/routing/WorldPageCatalog";
import { localBanner, Standard } from "../../../../../shared/ui/Standards";
import {
  CharacterArt,
  FighterArt,
} from "../../../../equipment/components/Artwork/Artwork";
import { equipmentIndex } from "../../../../equipment/utils/model";
import { heroSchoolFounder } from "../../../../../../../gameplay/progression/LegacySchools";
import { schools } from "../../../../../../../gameplay/world/Community";
import {
  isPlace,
  isLocal,
  lockedReason,
  places,
  presentFighters,
  type PlaceId,
} from "../places";
import { RoadSigns } from "../RoadSigns";
import { Furniture, TavernBar } from "./Furniture";
import { plan, type Stop } from "./floorPlan";
import { isOutdoor } from "../LocationScene";
import { SetDesign, Prop } from "./Set";
import { Conversation } from "./Conversation";
import { strideMs, useWalk } from "./useWalk";
import "./visit.css";
import { LocationHelp } from "./LocationHelp";
import "./location-help.css";
import { AmbientGuest, rangedPractice } from "./AmbientGuest";

const Services = lazy(() => import("./Services"));

const stations: Partial<Record<PlaceId, string[][]>> = {
  contracts: [
    ["Доска", "board", "contracts"],
    ["Слухи", "bar", "rumours"],
    ["Розыск", "hunt", "wanted"],
  ],
  "daily-actions-section": [
    ["Спарринг", "arms", "spar"],
    ["Тренировка", "fighter", "activity"],
    ["Реванш", "board", "rematch"],
  ],
  "duels-section": [
    ["Доска славы", "board", "board"],
    ["Дуэли", "fighter", "activity"],
    ["Техники", "arms", "arts"],
  ],
  "tournaments-section": [
    ["Знамя", "standard", "banner"],
    ["Турниры", "board", "activity"],
    ["Разведка", "fighter", "scout"],
  ],
  "dungeons-section": [
    ["Проводник", "fighter", "guide"],
    ["Войти", "cave", "activity"],
    ["Находки", "altar", "lost"],
  ],
  "bosses-section": [
    ["Предания", "board", "rumours"],
    ["Вызов", "cave", "activity"],
    ["Реликвии", "altar", "lost"],
  ],
  "endgame-section": [
    ["Вызовы", "board", "challenges"],
    ["Лига короны", "crown", "activity"],
    ["Эпоха", "altar", "epoch"],
  ],
  shop: [
    ["Поставки", "board", "supply"],
    ["Иона", "shop", "activity"],
    ["Печати", "seal", "marks"],
  ],
  forge: [
    ["Перековка", "arms", "reforge"],
    ["Кузнец", "forge", "activity"],
    ["Комплекты", "board", "collections"],
  ],
  legacy: [
    ["Реликвии", "altar", "lost"],
    ["Алтарь", "legacy", "activity"],
    ["Хроники", "board", "deeds"],
  ],
  chronicle: [
    ["Фракции", "standards", "oath"],
    ["Летопись", "board", "activity"],
    ["Реликвии", "altar", "lost"],
  ],
};
const colors: Record<string, string> = {
  wardens: "#308980",
  "free-company": "#a47134",
  "red-ledger": "#a33441",
  sun: "#c28736",
  shield: "#246d70",
  blade: "#8f3c64",
};
export default function Visit({
  id,
  direct,
}: {
  id: string;
  direct?: boolean;
}) {
  const { game, navigate } = useGame();
  const reason = isPlace(id)
    ? lockedReason(game, id)
    : "Такой локации нет на карте.";
  if (!isPlace(id) || reason)
    return (
      <section className="page active">
        <h1>Путь закрыт</h1>
        <p>{reason}</p>
        <button onClick={() => navigate("map")}>На карту</button>
      </section>
    );
  return <District place={id} direct={direct} />;
}
function District({ place, direct }: { place: PlaceId; direct?: boolean }) {
  const { game, revision, navigate, openDialog } = useGame();
  const [page, setPage] = useState(0);
  const [door, enter] = useState<string>();
  const anchor = useAppSelector((s) => s.navigation?.anchor);
  const tab = anchor?.startsWith("wanted-")
    ? 2
    : anchor === "orders" ||
        anchor?.startsWith("orders-") ||
        anchor === "active-contract"
      ? 0
      : anchor === "factions"
        ? -3
        : undefined;
  const [talk, setTalk] = useState<number | undefined>(() => {
    if (!direct) return;
    if (place === "contracts")
      return tab ?? (game.save.activeContract ? 0 : -3);
    if (place === "fighters") return -2;
    if (place === "endgame-section") {
      if (game.pendingLegendChallenge()) return 0;
      if (game.registeredCrownLeagueDay() === game.save.worldDay) return 1;
      if (game.newGamePlusStatus().unlocked) return 2;
      if (game.currentLegendTarget()) return 0;
    }
    return 1;
  });
  const [service, setService] = useState<string>();
  const [help, setHelp] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    if (!anchor) return;
    setMenu(false);
    if (direct && place === "contracts" && tab !== undefined) {
      setTalk(tab);
      setService(undefined);
    } else if (!direct) {
      setTalk(undefined);
      setService(undefined);
      if (place === "fighters")
        enter(anchor.startsWith("school-") ? anchor.slice(7) : undefined);
    }
  }, [anchor, direct, place, tab]);
  const menuToggle = useRef<HTMLButtonElement>(null);

  const covered = useAppSelector((s) =>
    s.dialogs.some((d) => d.kind !== "story" || !isGuidedTour(game.save.story)),
  );
  const modal = help || covered;
  const s = game.save,
    hero = s.hero;
  const halls = useMemo(() => {
    if (place !== "fighters") return [];
    const order = (h: ReturnType<typeof schools>[number]) =>
      h.id.startsWith("hall-")
        ? 0
        : heroSchoolFounder(h.masterId ?? "")
          ? 1
          : 2;
    return schools(s).sort((a, b) => order(a) - order(b));
  }, [s, place, revision]);
  const inside = halls.find((h) => h.id === door);
  const visitors = useMemo(
    () => (place === "shop" ? [] : presentFighters(s, place)),
    [s, revision, place],
  );
  const supplyRun =
    place === "shop" &&
    !!s.banners &&
    ["siege", "assault"].includes(warStage(s));
  const tavern = place === "contracts";
  const missing = tavern && s.farewells?.find(m => s.worldDay - m.day <= 7);
  const schoolsRow = place === "fighters" && !inside;
  const offset = page * 3 >= halls.length ? 0 : page * 3;
  const segment = halls.slice(offset, offset + 3);
  const points = inside
    ? [
        ["Ученики", "board", "students"],
        [
          inside.id === s.community?.founded ? "Кафедра" : inside.master,
          "fighter",
          "master",
        ],
        ["Традиции", "arms", "lessons"],
      ]
    : schoolsRow
      ? segment.map((h) => [h.name, "door", "enter"])
      : stations[place]!;
  const [small, narrow] = useState(() => window.innerWidth < 740);
  useEffect(() => {
    const media = window.matchMedia?.("(max-width:739px)");
    function change() {
      narrow(!!media?.matches);
    }
    media?.addEventListener?.("change", change);
    return () => media?.removeEventListener?.("change", change);
  }, []);
  const [visit] = useState(() => Math.random());
  const room = useMemo(
    () => plan(place, inside?.id, small, s.worldDay, visit),
    [place, inside?.id, small, s.worldDay, visit],
  );
  const emptySeat = missing && room.props.find(p => p.kind === "stool" && p.y >= 80 && p.x > 50);
  const actors = inside ? inside.students : visitors;
  const actor = actors[0];
  const host = useMemo(
    () =>
      inside
        ? schoolMaster(s, inside)
        : (actor ??
          s.enemies.find(
            (f) =>
              f.alive &&
              !f.missing &&
              f.retiredDay === undefined &&
              f.id !== s.pendingBattle?.enemyId,
          )),
    [s, inside, actor, revision],
  );
  const needHost = points.some(
    (p) => p[1] === "fighter" || p[1] === "bar" || p[1] === "forge",
  );
  const company =
    tavern && s.banners && !s.banners.endings.capital && !s.banners.war.hired
      ? s.banners.war.mercenaries
      : undefined;
  const seated = useMemo(() => {
    const local = actors.filter((f) => !needHost || f.id !== host?.id);
    if (place === "shop") return [];
    if (!inside && local.length < room.seats.length) {
      const ids = new Set(local.map((f) => f.id));
      const count = s.enemies.length;
      const start =
        (Object.keys(places).indexOf(place) * 31 + s.worldDay * 7) % count;
      for (let j = 0; j < count; j++) {
        const f = s.enemies[(start + j) % count];
        if (
          ids.has(f.id) ||
          f.id === host?.id ||
          !f.alive ||
          f.missing ||
          f.retiredDay !== undefined ||
          f.id === s.pendingBattle?.enemyId
        )
          continue;
        local.push(f);
        if (local.length >= room.seats.length) break;
      }
    }
    if (place === "daily-actions-section") {
      // Match the stations to real visitors. Do not lend a swordsman a bow.
      const selected = new Set(local.map((f) => f.id));
      for (const [index, range] of [true, false].entries()) {
        const matches = (f: (typeof local)[number]) =>
          f.equipped.weapon && rangedPractice(f) === range;
        const at = local.findIndex((f, i) => i >= index && matches(f));
        if (at >= 0) [local[index], local[at]] = [local[at], local[index]];
        else {
          const visitor = s.enemies.find(
            (f) =>
              f.alive &&
              !f.missing &&
              f.retiredDay === undefined &&
              !selected.has(f.id) &&
              f.id !== host?.id &&
              f.id !== s.pendingBattle?.enemyId &&
              matches(f),
          );
          if (visitor) local.splice(index, 0, visitor);
        }
      }
    }
    // Seat acquaintances next to each other without displacing practice stations.
    for (const [i, seat] of room.seats.entries()) {
      const j = seat.chat?.partner;
      if (j === undefined || j <= i || !local[i] || !local[j]) continue;
      const bonds = local[i].relationships;
      if (!bonds) continue;
      const match = local.findIndex(
        (f, k) =>
          k > i &&
          !room.seats[k]?.practice &&
          (room.seats[k]?.chat?.partner ?? i) >= i &&
          !!bonds[f.id],
      );
      if (match >= 0) [local[j], local[match]] = [local[match], local[j]];
    }
    if (company)
      local.sort(
        (a, b) =>
          Number(company.includes(b.id)) - Number(company.includes(a.id)),
      );
    return local.slice(0, room.seats.length);
  }, [
    actors,
    needHost,
    host?.id,
    room,
    s,
    revision,
    place,
    inside?.id,
    company,
  ]);
  const mainSpots =
    points.length === 3 ? [15, 50, 85] : points.length === 2 ? [29, 71] : [50];
  const spots: Stop[] = [
    ...mainSpots.map((x) => ({ x, y: tavern && x === 50 ? 45 : 38 })),
    ...seated.map((_, i) => room.seats[i].target),
  ];
  const trace = traceAt(s, place, inside?.id);
  const chapter = chapterOf(s);
  const eternal = !inside ? crownAt(chapter, place) : undefined;
  const traceLabel = eternal
    ? chapter?.labels[eternal]
    : trace === "archive"
      ? "Королевский архив"
      : trace && traces[trace];
  const storyStop = spots.length;
  // Stand beside the counter, board or entrance, leaving its own action reachable.
  const source =
    trace === "mail" ||
    trace === "portrait" ||
    trace === "archive" ||
    place === "bosses-section" ||
    trace === "wardens"
      ? 0
      : 1;
  const clue = localClue(s, place);
  const twoAtBar = tavern && traceLabel && clue;
  const storyPoint = {
    x: tavern
      ? twoAtBar
        ? small
          ? 30
          : 22
        : 50
      : points.length === 3
        ? (mainSpots[source] + mainSpots[source + 1]) / 2
        : points.length === 2
          ? 50
          : 25,
    y: twoAtBar ? 48 : tavern ? 52 : 38,
  };
  if (traceLabel) spots.push(storyPoint);
  const witnessSpot = spots.length;
  const witnessPoint = {
    x: traceLabel ? 100 - storyPoint.x : tavern ? 50 : 32.5,
    y: storyPoint.y,
  };
  if (clue) spots.push(witnessPoint);
  const wagerSpot = spots.length;
  const circle = place === "duels-section";
  if (circle) spots.push({ x: 82, y: 50 });

  const panel = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  function interact(n: number) {
    if (n === witnessSpot && clue) return openDialog({ kind: "blade", place });
    if (n === wagerSpot && circle)
      return openDialog({ kind: "blade", page: "stake" });
    if (circle && n === 0) return openDialog({ kind: "blade" });
    if (circle && n === 2) return openDialog({ kind: "blade", page: "arts" });

    if (n === storyStop && eternal)
      return openDialog({ kind: "eternal", step: eternal });
    if (n === storyStop && trace)
      return openDialog({
        kind: "trace",
        scene: trace,
        school: inside?.id,
        speaker: inside?.master,
      });
    const action = points[n]?.[2];
    if (
      action === "collections" &&
      isWorldPageAvailable("collections", (id) => game.isFeatureUnlocked(id), s)
    )
      return navigate("collections");
    if (n >= points.length) {
      if (!seated[n - points.length]) return;
      setTalk(n);
      return;
    }
    if (points[n]?.[2] === "enter") {
      enter(segment[n].id);
      return;
    }
    if (points[n]) setTalk(n);
  }
  const paused = modal || menu || talk !== undefined;
  const w = useWalk(
    spots,
    room.props,
    paused,
    interact,
    (inside?.id ?? "hall") + ":" + offset,
  );
  const close = () => {
    if (direct) {
      if (isLocal(place)) navigate("map", place, true);
      else navigate(place, undefined, true);
      return;
    }
    setTalk(undefined);
    setService(undefined);
    if (talk !== undefined)
      requestAnimationFrame(() =>
        (buttons.current[talk] ?? menuToggle.current)?.focus({
          preventScroll: true,
        }),
      );
  };
  const action =
    talk === undefined
      ? undefined
      : (service ??
        (talk === -1
          ? "found"
          : talk === -2
            ? "archives"
            : talk === -3
              ? "factions"
              : (points[talk]?.[2] ?? "rumours")));
  const station =
    action === "activity" ||
    [
      "marks",
      "challenges",
      "epoch",
      "archives",
      "territory",
      "factions",
      "calendar",
      "reforge",
    ].includes(action ?? "");
  function services(target = "activity") {
    setService(target);
  }
  useEffect(() => {
    if (modal) return;
    if (talk !== undefined && !panel.current?.contains(document.activeElement))
      panel.current?.focus({ preventScroll: true });
    function handle(e: KeyboardEvent) {
      if (
        e.key !== "Escape" ||
        e.repeat ||
        (e.target instanceof Element && e.target.closest("#city-tour")) ||
        document.querySelector(".react-modal-layer:not([hidden])")
      )
        return;
      if (menu) {
        e.preventDefault();
        setMenu(false);
        requestAnimationFrame(() => menuToggle.current?.focus());
        return;
      }
      if (talk !== undefined) {
        e.preventDefault();
        close();
      } else if (inside) {
        e.preventDefault();
        enter(undefined);
      }
    }
    window.addEventListener("keydown", handle, true);
    return () => window.removeEventListener("keydown", handle, true);
  }, [modal, talk, inside?.id, menu, action]);
  const banner = inside?.factionId ?? localBanner(s, place);
  const person = needHost ? host : undefined;
  const caption =
    inside?.name ??
    (circle
      ? "Дом секундантов"
      : schoolsRow
        ? "Квартал школ"
        : tavern
          ? "Таверна «У трёх знамён»"
          : place === "shop"
            ? "Лавка Ионы"
            : places[place]);

  const helpButton = (
    <button
      type="button"
      className="place-help"
      aria-label={"О локации · " + caption}
      title="Что здесь делать?"
      aria-haspopup="dialog"
      onClick={() => setHelp(true)}
    >
      ?
    </button>
  );

  const serviceTitles: Record<string, string> = {
    rivals: "Соперники",
    wanted: "Розыск",
    contracts: "Доска заказов",
    territory: "Борьба за территории",
    factions: "Фракции",
    calendar: "Календарь турниров",
    oath: "Клятва фракции",
    deeds: "Подвиги эпохи",
    archives: "Бойцы и школы",
    found: "Моя школа",
    activity:
      place === "tournaments-section"
        ? "Календарь турниров"
        : place === "chronicle"
          ? "Обзор мира"
          : caption,
  };
  const title =
    talk === undefined
      ? caption
      : (serviceTitles[action ?? ""] ??
        points[talk]?.[0] ??
        seated[talk - points.length]?.name ??
        caption);
  return (
    <section
      className="page active visit-page"
      id="page-visit"
      data-menu={menu || undefined}
      data-direct={(direct && talk !== undefined) || undefined}
    >
      {help && (
        <LocationHelp
          place={place}
          inside={!!inside}
          caption={caption}
          close={() => setHelp(false)}
        />
      )}
      {menu && (
        <button
          className="visit-shade"
          type="button"
          aria-label="Вернуться в локацию"
          onClick={() => {
            setMenu(false);
            requestAnimationFrame(() => menuToggle.current?.focus());
          }}
        />
      )}
      <section
        inert={menu}
        className="location-scene visit"
        aria-label={"Локация · " + caption}
        data-place={place}
        data-inside={!!inside || undefined}
      >
        <header
          className="visit-header"
          inert={talk !== undefined}
          aria-hidden={talk !== undefined || undefined}
        >
          <button onClick={() => (inside ? enter(undefined) : navigate("map"))}>
            {inside ? "К дверям" : "На карту"}
          </button>
          {direct && talk !== undefined ? (
            <span>{caption}</span>
          ) : (
            <h1>
              {banner && <Standard id={banner} className="visit-flag" />}
              {caption}
            </h1>
          )}
          <div className="visit-tools">
            <Frontier place={place} />
            {schoolsRow && (
              <button onClick={() => setTalk(-1)}>Моя школа</button>
            )}
            {inside && <button onClick={() => setTalk(-2)}>Архив</button>}
            {tavern && (
              <button data-factions="" onClick={() => setTalk(-3)}>
                Фракции
              </button>
            )}
            {talk === undefined && helpButton}
            <button
              ref={menuToggle}
              type="button"
              className="visit-menu"
              aria-label="Меню героя"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              ☰
            </button>
          </div>
        </header>
        <div
          className="street"
          data-paired-quests={twoAtBar ? "" : undefined}
          data-paused={paused || undefined}
          inert={talk !== undefined}
          aria-hidden={talk !== undefined || undefined}
          ref={w.field}
          onClick={w.floor}
        >
          <SetDesign place={place} banner={banner} inside={!!inside} />
          {isOutdoor(place) && <div aria-hidden="true" className="rainfall" />}
          {circle && (
            <button
              className="blade-table"
              onClick={() => interact(wagerSpot)}
              data-near={w.near === wagerSpot || undefined}
            >
              <span>Стол ставок</span>
              <Purse />
            </button>
          )}
          {clue && (
            <button
              className="blade-clue"
              style={{ left: witnessPoint.x + "%" }}
              onClick={() => interact(witnessSpot)}
              data-near={w.near === witnessSpot || undefined}
            >
              ✦ {clue.step[2]}
            </button>
          )}
          {circle && (
            <div className="circle-side">
              <button
                onClick={() => {
                  setTalk(0);
                  setService("rivals");
                }}
              >
                Соперники
              </button>
              <button
                onClick={() => {
                  setTalk(0);
                  setService("wanted");
                }}
              >
                Розыск
              </button>
            </div>
          )}
          {traceLabel && (
            <button
              className="trace-stop"
              style={{ left: storyPoint.x + "%" }}
              data-near={w.near === storyStop || undefined}
              onClick={() => interact(storyStop)}
            >
              <i aria-hidden="true" />
              {traceLabel}
            </button>
          )}
          {points.map(([label, kind], i) => (
            <button
              type="button"
              className="poi"
              data-prop={kind}
              aria-label={label}
              key={kind + i}
              disabled={talk !== undefined}
              ref={(btn) => {
                buttons.current[i] = btn;
              }}
              data-near={i === w.near || undefined}
              style={{ left: spots[i].x + "%" }}
              onClick={() => interact(i)}
            >
              <span className="poi-label">{label}</span>
              {kind === "fighter" || kind === "bar" || kind === "forge" ? (
                <>
                  {person ? (
                    <FighterArt fighter={person} view="visitor" />
                  ) : (
                    <Prop kind="board" />
                  )}
                </>
              ) : kind === "shop" ||
                kind === "legacy" ||
                kind === "cave" ? null : (
                <Prop
                  kind={kind}
                  color={
                    colors[
                      segment[i]?.crest ?? segment[i]?.factionId ?? banner ?? ""
                    ]
                  }
                  banner={banner}
                />
              )}
            </button>
          ))}
          {tavern && (
            <div className="tavern-bar">
              <TavernBar />
            </div>
          )}
          {room.props.map((prop, i) => (
            <Furniture
              key={i}
              memory={missing && prop === emptySeat ? missing.name : undefined}
              prop={prop}
              supplies={prop.kind === "cargo" && supplyRun}
              color={colors[banner ?? ""] ?? "#8a3445"}
            />
          ))}
          {seated.map((fighter, i) => {
            const original = room.seats[i];
            const chat = original.chat;
            const partner = chat && seated[chat.partner];
            let seat = original;
            if (chat && partner) {
              const first = i < chat.partner;
              const exchange =
                company &&
                (company.includes(fighter.id) || company.includes(partner.id))
                  ? s.worldDay % 2 === 0
                    ? {
                        left: "Мост перекрыт!",
                        right: "Я знаю обход.",
                        mood: "talk" as const,
                      }
                    : {
                        left: "Берёшь задаток?",
                        right: "Сначала плати!",
                        mood: "angry" as const,
                      }
                  : first
                    ? overheard(fighter, partner, s.worldDay)
                    : overheard(partner, fighter, s.worldDay);
              if (exchange)
                seat = {
                  ...original,
                  chat: {
                    ...chat,
                    line: first ? exchange.left : exchange.right,
                    mood: exchange.mood,
                  },
                };
            }
            const index = points.length + i;
            return (
              <AmbientGuest
                key={fighter.id}
                mercenary={company?.includes(fighter.id)}
                teaches={circle && !hero.mastery?.includes(specialty(fighter))}
                fighter={fighter}
                index={index}
                seat={seat}
                population={seated.length}
                paused={paused}
                near={index === w.near}
                disabled={talk !== undefined}
                track={w.track}
                register={(el) => {
                  buttons.current[index] = el;
                }}
                interact={() => interact(index)}
              />
            );
          })}
          <div
            className="traveller"
            ref={w.avatar}
            style={css({ "--pace": strideMs + "ms" })}
          >
            <CharacterArt
              className={"walker" + (w.walking ? " is-walking" : "")}
              facing={w.facing}
              classId={hero.classId}
              appearance={hero.appearance}
              marks={hero.scarIds}
              items={equipmentIndex(hero).equipped}
            />
          </div>
        </div>
        <footer
          className="visit-foot"
          inert={talk !== undefined}
          aria-hidden={talk !== undefined || undefined}
        >
          <RoadSigns place={place} />
          <div className="walk-help">
            {schoolsRow && halls.length <= 3 ? (
              <span>Подойдите к двери или нажмите на вывеску</span>
            ) : schoolsRow ? (
              <>
                <button
                  aria-label="Предыдущий двор"
                  disabled={!offset}
                  onClick={() => setPage(page - 1)}
                >
                  ←
                </button>
                <span>
                  Двор {1 + offset / 3} из {Math.ceil(halls.length / 3)}
                </span>
                <button
                  aria-label="Следующий двор"
                  disabled={offset + 3 >= halls.length}
                  onClick={() => setPage(page + 1)}
                >
                  →
                </button>
              </>
            ) : (
              <>
                {w.near >= 0 &&
                (points[w.near] ||
                  seated[w.near - points.length] ||
                  (traceLabel && w.near === storyStop) ||
                  (clue && w.near === witnessSpot) ||
                  (circle && w.near === wagerSpot)) ? (
                  <button onClick={() => interact(w.near)}>
                    Открыть ·{" "}
                    {points[w.near]?.[0] ??
                      seated[w.near - points.length]?.name ??
                      (w.near === wagerSpot && circle
                        ? "Стол ставок"
                        : w.near === witnessSpot && clue
                          ? clue.step[2]
                          : traceLabel)}
                  </button>
                ) : (
                  <span>
                    {small
                      ? "Коснитесь пола или цели"
                      : "WASD · E рядом или нажмите на цель"}
                  </span>
                )}
              </>
            )}
          </div>
        </footer>
        {talk !== undefined && action && (
          <div
            className="conversation-layer"
            onClick={(e) => {
              if (e.target === e.currentTarget) close();
            }}
          >
            <div
              className={station ? "conversation service-desk" : "conversation"}
              data-action={action}
              aria-hidden={modal || undefined}
              role="dialog"
              aria-modal={!direct}
              tabIndex={-1}
              aria-label={title}
              ref={panel}
              onKeyDown={(e) => {
                if (
                  direct ||
                  e.key !== "Tab" ||
                  modal ||
                  (e.target instanceof Element &&
                    !e.currentTarget.contains(e.target))
                )
                  return;
                const targets = Array.from(
                  e.currentTarget.querySelectorAll<HTMLElement>(
                    "button:not(:disabled),input,select,summary,[tabindex='0']",
                  ),
                ).filter((el) => el.getClientRects().length);
                const first = targets[0],
                  last = targets[targets.length - 1];
                if (
                  e.shiftKey &&
                  (document.activeElement === first ||
                    document.activeElement === panel.current)
                ) {
                  e.preventDefault();
                  last?.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                  e.preventDefault();
                  first?.focus();
                }
              }}
            >
              <header>
                {direct ? <h1>{title}</h1> : <h2>{title}</h2>}
                <span className="visit-wallet">
                  {["shop", "forge", "legacy"].includes(place)
                    ? hero.gold.toLocaleString("ru-RU") + " ¤ · "
                    : ""}
                  День {s.worldDay}
                </span>
                {helpButton}
                <button aria-label="Закрыть разговор" onClick={close}>
                  ×
                </button>
              </header>
              {station ? (
                <Suspense fallback={<div role="status">Загрузка…</div>}>
                  <Services
                    key={action}
                    place={place}
                    action={action}
                    change={services}
                  />
                </Suspense>
              ) : (
                <Conversation
                  key={action}
                  kind={action}
                  tavern={tavern}
                  school={inside}
                  actor={
                    talk >= points.length
                      ? seated[talk - points.length]
                      : person
                  }
                  services={services}
                  close={close}
                  enter={(id) => {
                    close();
                    enter(id);
                  }}
                />
              )}
            </div>
          </div>
        )}
      </section>
    </section>
  );
}
