import { RankingsTable } from "../../../rankings/pages/RankingsPage/RankingsPage";
import { useDialogActive } from "../../../../shared/ui/common";
import { Exhibition } from "./Exhibition";
import { useMemo, useState } from "react";
import { useGame } from "../../../../app/state/GameContext";
import { useBeginBattle } from "../../../../app/state/useBeginBattle";
import { CLASS_DEFINITIONS } from "../../../../../../catalogs/WorldCatalog";
import { bladeSets } from "../../../../../../catalogs/BladeSets";
import type {
  EnemyProfile,
  HeroProfile,
} from "../../../../../../gameplay/core/WorldTypes";
import {
  FighterArt,
  EquipmentArt,
} from "../../../equipment/components/Artwork/Artwork";
import {
  arts,
  specialty,
  teachers,
  type Art,
} from "../../../../../../gameplay/duels/Arts";
import {
  terms,
  backup,
  otherRole,
  forms,
  role,
  support,
  lesson,
  stakePrice,
  wagerable,
  worth,
  type Form,
  type Offer,
} from "../../../../../../gameplay/duels/Pact";
import {
  points,
  board,
  nextHouseGift,
  quote,
  title,
  cuts,
  ranks,
  type Fighter,
} from "../../../../../../gameplay/duels/Ratings";
import "./hall.css";

export function Crest({ f }: { f: Fighter }) {
  return (
    <span className="blade-portrait">
      <FighterArt fighter={f} view="dossier" />
    </span>
  );
}
export function Inscription() {
  const { game, revision } = useGame(),
    s = game.save,
    h = s.hero;
  const order = useMemo(() => board(s), [s, revision]);
  const champ = order[0],
    value = points(h),
    to = cuts.find((n) => n > value);
  return (
    <div className="blade-honor">
      <div>
        <small>Дуэльная лига · №{order.indexOf(h) + 1}</small>
        <strong>
          {champ === h ? "Первый клинок" : title(value)} · {value}
        </strong>
        <span>
          {to
            ? ranks[cuts.indexOf(to)] + " через " + (to - value) + " очк."
            : "Пик · " + (h.blade?.peak ?? value)}
        </span>
      </div>
      <div>
        <small>Первый клинок</small>
        <strong>{champ?.name}</strong>
        <span>
          {champ && points(champ)} очк. · {champ?.blade?.streak ?? 0} подряд
        </span>
      </div>
    </div>
  );
}
export function NextDuelReward({ opponent }: { opponent?: EnemyProfile }) {
  const { game } = useGame();
  const { hero, worldDay } = game.save;
  if (opponent && !quote(hero, opponent, worldDay))
    return (
      <p className="duel-prize">
        Рейтинг не вырастет. За этот бой Дом не выдаст снаряжение.
      </p>
    );
  const gift = nextHouseGift(game.save);
  const set = gift && bladeSets.find((s) => s.id === gift.setId);
  return (
    <p className="duel-prize">
      За рост рейтинга ·{" "}
      {gift && set
        ? "дар Дома «" + gift.name + "» из комплекта «" + set.name + "»"
        : "случайная вещь для вашего класса"}
    </p>
  );
}
function BladeBoard({
  select,
  onHero,
}: {
  onHero: () => void;
  select: (f: EnemyProfile) => void;
}) {
  const { game } = useGame(),
    s = game.save;
  return (
    <div className="blade-ranking">
      <Inscription />
      <NextDuelReward />
      <RankingsTable
        trackMovement
        onDuel={(fighter) => {
          if ("equipment" in fighter) select(fighter);
          else onHero();
        }}
      />
      <details>
        <summary>Как получить титул</summary>
        <p>
          Первый по очкам носит титул Первого клинка. Сильные противники дают
          больше очков. С четвёртой встречи с одним бойцом за десять дней очки
          не меняются. Потеря очков не отнимает уже открытые ступени и допуск к
          боссам.
        </p>
        {cuts.map((n, i) => (
          <div key={n}>
            {n} · {ranks[i]}
          </div>
        ))}
      </details>
      {!!s.blades?.seasons?.length && (
        <details>
          <summary>Галерея чемпионов</summary>
          {s.blades.seasons.map((t) => (
            <div key={t.number}>
              Сезон {t.number} · {t.name} · {CLASS_DEFINITIONS[t.classId].name}{" "}
              · {t.score}
            </div>
          ))}
        </details>
      )}
    </div>
  );
}
function TrainingBook({ seek }: { seek: (a: Art) => void }) {
  const { game, act } = useGame(),
    h = game.save.hero;
  return (
    <div className="blade-room">
      <div className="blade-honor">
        {[0, 1].map((i) => {
          const id = h.arts?.[i];
          return (
            <div key={i}>
              <small>Техника {i + 1}</small>
              <strong>{id ? arts[id][0] : "Свободно"}</strong>
            </div>
          );
        })}
      </div>
      <p>
        Две техники действуют во всех боях героя. Каждый приём срабатывает один
        раз за бой. Урок занимает день. Друзья обучают сразу.
      </p>
      <div className="blade-arts">
        {(Object.keys(arts) as Art[]).map((id) => {
          const known = h.mastery?.includes(id),
            on = h.arts?.includes(id);
          return (
            <article key={id} data-picked={on || undefined}>
              <strong>{arts[id][0]}</strong>
              <p>{arts[id][1]}</p>
              {known ? (
                <button
                  disabled={!on && h.arts?.length === 2}
                  onClick={() => act((w) => w.equipArt(id))}
                >
                  {on
                    ? "Снять"
                    : h.arts?.length === 2
                      ? "Оба места заняты"
                      : "Применить"}
                </button>
              ) : teachers.some((k) => k === id) ? (
                <button onClick={() => seek(id)}>Искать учителя</button>
              ) : (
                <small>
                  Победите мастера ·{" "}
                  {
                    (
                      {
                        widow: "Железная вдова",
                        abbot: "Красный настоятель",
                        clock: "Слепой часовщик",
                        mirror: "Безымянный герцог",
                      } as Partial<Record<Art, string>>
                    )[id]
                  }
                </small>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
function Offerings({
  f,
  p,
  update,
}: {
  f: EnemyProfile;
  p: Offer;
  update: (v: Partial<Offer>) => void;
}) {
  const { game } = useGame(),
    s = game.save,
    h = s.hero;
  const { theirs, mine, money, short } = stakePrice(s, f, p);
  const pool = (owner: EnemyProfile | HeroProfile) =>
    ("inventory" in owner ? owner.inventory : owner.equipment).filter(
      wagerable,
    );
  return (
    <div className="blade-stakes">
      {([h, f] as const).map((owner, i) => {
        const item = i ? theirs : mine;
        return (
          <div key={owner.id}>
            <strong>{owner.name}</strong>
            <div className="blade-item">
              {item ? (
                <EquipmentArt
                  item={item}
                  slot={item.slot}
                  classId={owner.classId}
                />
              ) : (
                <b>¤</b>
              )}
              <span>
                {item?.relicName ?? item?.name ?? "Монеты"}
                <small>
                  {item
                    ? "Цена · " + worth(item)
                    : i
                      ? money + " ¤"
                      : "В кошеле · " + h.gold}
                </small>
              </span>
            </div>
            <select
              aria-label={i ? "Ставка противника" : "Моя ставка"}
              value={item?.id ?? ""}
              onChange={(e) =>
                update(
                  i
                    ? { theirs: e.target.value || undefined }
                    : { mine: e.target.value || undefined },
                )
              }
            >
              <option value="">Только монеты</option>
              {pool(owner).map((x) => (
                <option key={x.id} value={x.id}>
                  {owner.equipped[x.slot] === x.id ? "◆ " : ""}
                  {x.relicName ?? x.name} · {x.level} ур. · {worth(x)}
                </option>
              ))}
            </select>
            {!i && (
              <label>
                Добавить монеты
                <input
                  aria-label="Сумма ставки"
                  type="number"
                  step={1}
                  min={0}
                  max={h.gold}
                  value={p.gold ?? 0}
                  onChange={(e) => update({ gold: +e.target.value })}
                />
              </label>
            )}
            {i === 1 && (
              <button onClick={() => update({ gold: short })}>
                Внести минимум · {short} ¤
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
function Negotiate({
  f,
  form,
  onBack,
}: {
  f: EnemyProfile;
  form: Form;
  onBack: () => void;
}) {
  const { game, act, closeDialog } = useGame(),
    s = game.save,
    h = s.hero;
  const begin = useBeginBattle();
  const [p, offer] = useState<Offer>({ form, gold: 0 });
  const [sign, approve] = useState(false);
  const update = (v: Partial<Offer>) => {
    offer({ ...p, ...v });
    approve(false);
  };
  const response = terms(s, f, p),
    id = specialty(f),
    lessonMode = p.form === "lesson";
  const seconds = s.enemies.flatMap((w) => {
    const kind = role(s, w, f);
    return kind ? [{ w, kind }] : [];
  });
  const ally = seconds.find(({ w }) => w.id === p.second);
  const other =
    p.form === "friendly" || lessonMode ? undefined : backup(s, f, p.second);
  const dangerous = p.form === "mortal" || p.form === "stake";
  const invite = f.id === s.blades?.invite;
  const preview = () => (
    <div className="blade-duo">
      <Crest f={h} />
      <div>
        <small>
          {points(h)} · {h.name} × {f.name} · {points(f)}
        </small>
        <strong>
          {f.name} · {CLASS_DEFINITIONS[f.classId].name} · ур. {f.level}
        </strong>
        <p>
          {invite
            ? s.eliteLeagueMemberIds[0] === "hero"
              ? "Трибуны уже назвали тебя сильнейшим. Только у меня они об этом не спросили."
              : "У тебя весь Дом за спиной. У меня корона. Давай выясним, что тяжелее?"
            : response.text}
        </p>
        {invite && <small>{response.text}</small>}
        <small>
          Победы {f.blade?.wins ?? 0} · поражения {f.blade?.losses ?? 0} · серия{" "}
          {f.blade?.streak ?? 0}
          {f.blade?.lastLoss
            ? " · последнее поражение в день " + f.blade.lastLoss
            : ""}
        </small>
      </div>
      <Crest f={f} />
    </div>
  );
  return (
    <div className="blade-room">
      <div className="blade-bar">
        <button onClick={onBack}>← Доска славы</button>
        <span>Договор · 1 день</span>
      </div>
      {preview()}
      <div className="blade-forms">
        {(Object.keys(forms) as Form[]).map((k) => (
          <button
            key={k}
            aria-pressed={p.form === k}
            onClick={() =>
              update({
                form: k,
                second:
                  k === "lesson" || k === "friendly" ? undefined : p.second,
              })
            }
          >
            {forms[k][0]}
          </button>
        ))}
      </div>
      <p>{forms[p.form][1]}</p>
      {!response.error && !lessonMode && p.form !== "friendly" && (
        <NextDuelReward opponent={f} />
      )}
      {other && (
        <small>
          Секундант соперника · {other.name} · {support[otherRole(other)][0]}
        </small>
      )}
      {p.form === "stake" && <Offerings f={f} p={p} update={update} />}
      {lessonMode ? (
        <p>
          <strong>{arts[id][0]}</strong> · {arts[id][1]}
        </p>
      ) : (
        p.form !== "friendly" && (
          <label>
            Секундант
            <select
              value={p.second ?? ""}
              onChange={(e) => update({ second: e.target.value || undefined })}
            >
              <option value="">Без секунданта</option>
              {seconds.map(({ w, kind }) => (
                <option key={w.id} value={w.id}>
                  {w.name} · {support[kind][0]}
                </option>
              ))}
            </select>
            <small>
              {ally
                ? support[ally.kind][1]
                : "Познакомьтесь с бойцом в городе, чтобы пригласить его."}
            </small>
          </label>
        )
      )}
      {response.counter && (
        <button onClick={() => update({ form: response.counter })}>
          Встречные условия · {forms[response.counter][0]}
        </button>
      )}
      {sign && (
        <p className="blade-danger" role="alert">
          {h.name} × {f.name} ·{" "}
          {p.form === "mortal"
            ? "Смерть необратима. При поражении или сдаче эта карьера окончена."
            : "При поражении или сдаче вы отдадите " +
              [stakePrice(s, f, p).mine?.name, p.gold ? p.gold + " ¤" : ""]
                .filter(Boolean)
                .join(" и ") +
              ". Это касается и надетых вещей."}
        </p>
      )}
      <button
        className="blade-start"
        disabled={!!response.error}
        onClick={() => {
          if (dangerous && !sign) {
            approve(true);
            return;
          }
          if (lessonMode && lesson(s, f).free) {
            if (act((w) => w.acceptLesson(f.id))) onBack();
            return;
          }
          begin((w) => w.beginPact(f.id, { ...p, confirm: sign }));
        }}
      >
        {sign
          ? "Подтверждаю · начать бой"
          : dangerous
            ? "Проверить договор"
            : lessonMode
              ? lesson(s, f).free
                ? "Выучить у друга"
                : "Пройти испытание"
              : "Принять условия"}
      </button>
      {sign && <button onClick={() => approve(false)}>Не подписывать</button>}
    </div>
  );
}
export function Hall({
  target,
  page = "board",
}: {
  target?: string;
  page?: "board" | "arts" | "stake";
}) {
  const { game, revision } = useGame(),
    s = game.save;
  const active = useDialogActive();
  const [id, pick] = useState(target),
    [book, open] = useState(page === "arts"),
    [training, study] = useState<Art>();
  const [start, entered] = useState(s.worldDay);
  const [watch, view] = useState(false);
  const pair = useMemo(() => {
    const fighters = board(s).filter(
      (entry): entry is EnemyProfile => "equipment" in entry,
    );
    const from = (s.worldDay * 2) % Math.max(1, fighters.length - 1);
    return fighters.slice(from, from + 2);
  }, [s, revision]);
  const f = s.enemies.find(
    (w) => w.id === id && w.alive && !w.missing && w.retiredDay === undefined,
  );
  const teachers = useMemo(
    () =>
      training
        ? s.enemies
            .filter(
              (f) =>
                f.alive && !f.missing &&
                f.retiredDay === undefined &&
                specialty(f) === training,
            )
            .sort((a, b) => a.arenaIndex - b.arenaIndex || a.level - b.level)
        : [],
    [s, revision, training],
  );
  const back = () => {
    pick(undefined);
    study(undefined);
    open(false);
  };
  if (watch && pair.length === 2)
    return (
      <Exhibition
        pair={pair}
        back={() => view(false)}
        pick={(fighter) => {
          view(false);
          pick(fighter.id);
          entered(s.worldDay);
        }}
      />
    );
  if (f && s.worldDay === start)
    return (
      <Negotiate
        key={f.id}
        f={f}
        form={training ? "lesson" : page === "stake" ? "stake" : "ranked"}
        onBack={back}
      />
    );
  return (
    <div className="blade-desk">
      <div className="blade-bar">
        <button aria-pressed={!book} onClick={back}>
          Доска славы
        </button>
        <button
          aria-pressed={book}
          onClick={() => {
            back();
            open(true);
          }}
        >
          Боевые техники
        </button>
        {pair.length === 2 && (
          <button
            onClick={() => {
              back();
              view(true);
            }}
          >
            Смотреть бой
          </button>
        )}
      </div>
      {book ? (
        <TrainingBook
          seek={(a) => {
            study(a);
            open(false);
          }}
        />
      ) : training ? (
        <div className="blade-room">
          <strong>Кто обучит · {arts[training][0]}</strong>
          {teachers.map((w) => (
            <button
              key={w.id}
              onClick={() => {
                pick(w.id);
                entered(s.worldDay);
              }}
            >
              {w.name} · Ур. {w.level} · {CLASS_DEFINITIONS[w.classId].name} ·{" "}
              {lesson(s, w).text}
            </button>
          ))}
        </div>
      ) : (
        active && (
          <BladeBoard
            onHero={() => open(true)}
            select={(op) => {
              pick(op.id);
              entered(s.worldDay);
            }}
          />
        )
      )}
    </div>
  );
}
