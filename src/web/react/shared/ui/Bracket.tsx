import { useLayoutEffect, useRef } from "react";
import { Icon } from "./Emblem";
import "./bracket.css";

export interface BracketResult {
  round: number;
  match: number;
  winner: 0 | 1;
}

type Entrant = { name: string; hero?: boolean };
type Pair = [Entrant | undefined, (Entrant | undefined)?];

function makeRounds(opening: Pair[], results: readonly BracketResult[]) {
  const wins = new Map(results.map((r) => [r.round + "-" + r.match, r.winner]));
  const rounds = [];
  let pairs = opening;
  for (let round = 1; pairs.length; round++) {
    const next: Pair[] = [];
    const matches = pairs.map((pair, i) => {
      const key = round + "-" + (i + 1);
      const bye = pair.length === 1;
      const winner = bye ? 0 : wins.get(key);
      const advanced = winner === undefined ? undefined : pair[winner];
      if (i % 2 === 0) next.push([advanced]);
      else next[next.length - 1][1] = advanced;
      return { key, pair, bye, winner, advanced };
    });
    rounds.push(matches);
    if (pairs.length === 1) break;
    pairs = next;
  }
  return rounds;
}

function roundName(remaining: number) {
  if (!remaining) return "Финал";
  if (remaining === 1) return "Полуфинал";
  return "1/" + 2 ** remaining + " финала";
}

export function Bracket({
  opening,
  results,
  current,
  summary,
}: {
  opening: Pair[];
  results: readonly BracketResult[];
  current?: { round: number; match: number };
  summary?: string;
}) {
  const rounds = makeRounds(opening, results);
  const scroll = useRef<HTMLDivElement>(null);
  const active = current ? current.round + "-" + current.match : undefined;
  const champion = rounds[rounds.length - 1]?.[0].advanced;
  const heroMatch = rounds
    .flat()
    .reverse()
    .find((m) => m.pair.some((p) => p?.hero));
  const focusKey =
    active ?? heroMatch?.key ?? rounds[rounds.length - 1]?.[0].key;
  const jump = (selector: string) => {
    const area = scroll.current;
    const match = area?.querySelector(selector);
    if (!area || !match) return;
    const bounds = area.getBoundingClientRect();
    const card = match.getBoundingClientRect();
    const offset =
      area.clientWidth < 3 * card.width
        ? 8
        : (area.clientWidth - card.width) / 2;
    area.scrollLeft += card.left - bounds.left - offset;
    area.scrollTop +=
      card.top - bounds.top + (card.height - area.clientHeight) / 2 - 16;
  };
  useLayoutEffect(() => {
    jump('[data-match="' + focusKey + '"]');
  }, [focusKey]);
  const count = opening.reduce((sum, pair) => sum + pair.length, 0);
  return (
    <section className="tournament-panel" aria-label="Турнирная сетка">
      <div className="bracket-summary" aria-live="polite">
        <span>
          Участников {count} · Бои {results.length} / {count - 1}
        </span>
        {summary && <strong>{summary}</strong>}
        {champion && (
          <strong className="bracket-champion">
            <Icon name="leaders" size={17} />
            Чемпион · {champion.name}
          </strong>
        )}
      </div>
      <div className="bracket-controls">
        <button type="button" onClick={() => jump(".bracket-game")}>
          Начало
        </button>
        {(heroMatch || active) && (
          <button
            type="button"
            onClick={() => jump('[data-match="' + focusKey + '"]')}
          >
            {heroMatch ? "К герою" : "К бою"}
          </button>
        )}
        <button
          type="button"
          onClick={() => jump(".bracket-round:last-child .bracket-game")}
        >
          Финал
        </button>
      </div>
      <div
        className="bracket-scroll"
        ref={scroll}
        role="region"
        aria-label="Матчи по раундам"
        tabIndex={0}
      >
        <div className="bracket-tree">
          {rounds.map((matches, index) => (
            <div className="bracket-round" key={index} data-round={index + 1}>
              <div className="bracket-title">
                <span>{String(index + 1).padStart(2, "0")}</span>
                {roundName(rounds.length - index - 1)}
              </div>
              {matches.map(({ key, pair, bye, winner, advanced }, i) => {
                const live = active === key;
                const hero = pair.some((p) => p?.hero);
                const final = index === rounds.length - 1;
                return (
                  <div
                    key={key}
                    className="bracket-branch"
                    data-out={
                      advanced?.hero ? "hero" : advanced ? "won" : undefined
                    }
                    data-in={hero ? "hero" : undefined}
                    style={{
                      height: "calc(var(--pair-height) * " + 2 ** index + ")",
                    }}
                  >
                    <div
                      className={`bracket-game${hero ? " hero-match" : ""}${live ? " live-match" : ""}`}
                      role="group"
                      data-match={key}
                      aria-current={live ? "step" : undefined}
                      aria-label={`Раунд ${index + 1}, пара ${i + 1}${live ? ", текущий бой" : ""}`}
                    >
                      {([0, 1] as const).map((slot) => {
                        const fighter = pair[slot];
                        const won = winner === slot && fighter;
                        const name =
                          fighter?.name ??
                          (bye && slot === 1
                            ? "Без боя"
                            : "Из пары №" + (2 * i + slot + 1));
                        return (
                          <div
                            key={slot}
                            className={
                              "bracket-fighter" +
                              (won
                                ? " won"
                                : !fighter
                                  ? " vacant"
                                  : winner !== undefined
                                    ? " lost"
                                    : "")
                            }
                          >
                            {fighter?.hero && <b>Вы</b>}
                            <span title={name}>{name}</span>
                            {won && (
                              <span
                                className="bracket-mark"
                                role="img"
                                aria-label={
                                  final
                                    ? "Чемпион"
                                    : bye
                                      ? "Проход без боя"
                                      : "Победитель"
                                }
                              >
                                <Icon
                                  name={final ? "leaders" : "check"}
                                  size={16}
                                />
                              </span>
                            )}
                          </div>
                        );
                      })}
                      <span className="bracket-number" aria-hidden="true">
                        {i + 1}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
