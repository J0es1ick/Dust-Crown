import { useLayoutEffect, useRef, useState } from "react";
import {
  storyBag,
  type StoryItem,
} from "../../../../gameplay/progression/StoryItems";
import { useGame } from "../../app/state/GameContext";
import { Modal } from "../../shared/ui/common";
import { descriptions, EvidenceArt } from "./Evidence";
import { comparisons, marks, type Found } from "./inspection";
import "./examine.css";

function ObjectArt({ find }: { find: Found }) {
  if (find.id !== "writ") return <EvidenceArt id={find.id} />;
  return (
    <svg viewBox="0 0 192 192" aria-hidden="true" shapeRendering="crispEdges">
      <path
        fill="#221723"
        d="M22 18h146v8h6v25h-11v105h-6v8H18v-6h-6v-23h10z"
      />
      <path
        fill="#b57539"
        d="M25 21h140v7h6v20h-12v108h-6v5H20v-6h-5v-17h10z"
      />
      <path fill="#f3ce88" d="M30 25h125v112h-6v19H23v-5h-4v-9h11z" />
      <path fill="#ffe4a3" d="M35 29h116v103H35zM22 143h113v8H22z" />
      <path
        fill="#c99555"
        d="M33 59h119v2H33zM38 115h65v2H38zM38 67h12v2H38zM38 71h23v2H38zM34 128h84v2H34zM40 104h15v3H40zM46 109h25v2H46zM119 69h28v2h-28zM121 74h13v2h-13zM29 135h106v3H29z"
      />
      <text x="93" y="37" fill="#844431" fontSize="7" textAnchor="middle">
        КУБОК НИЖНЕГО ГОРОДА
      </text>
      <text
        x="93"
        y="53"
        fill="#402734"
        fontSize={Math.min(11, 154 / find.owner.length)}
        textAnchor="middle"
      >
        {find.owner}
      </text>
      <path
        fill="#834029"
        d="M86 68h8v4h5v5h4v15h5v6H72v-6h5V77h4v-5h5zm0 32h8v4h-8z"
      />
      <path
        fill="#ffdd8e"
        d="M83 78h3v10h-3zm1 14h2v4h-2zm5 0h2v4h-2zm5 0h2v3h-2z"
      />
      <path
        fill="none"
        stroke="#573443"
        strokeWidth="1.5"
        d="M43 125l16-9-6 10 14-9-5 7 11-2 2-4 3 6 8-7 4 5 10 1"
      />
      <path
        fill="#812338"
        d="M127 109h17v4h7v7h4v13h-5v6h-6v5l-4 9-6-6-9 5 2-12h-6v-5h-5v-17h5v-5h6z"
      />
      <path fill="#cb4b36" d="M127 114h14v4h6v14h-5v4h-15v-4h-6v-14h6z" />
      <path fill="#ffaf59" d="M126 121h4v3h3v-6h4v6h4v-3h3v10h-18z" />
    </svg>
  );
}

export default function Examine({ item }: { item: StoryItem }) {
  const { game, closeDialog } = useGame();
  const bag = storyBag(game.save);
  const find = bag.find((i) => i.id === item);
  const [detail, choose] = useState(0);
  const [other, compare] = useState<StoryItem>();
  const notes = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (notes.current) notes.current.scrollTop = 0;
  }, [detail, other]);
  if (!find) return null;
  const list = marks(game.save, find);
  const links = comparisons(item, bag);
  const match = links.find((pair) => pair.other.id === other);
  const [title, place, text] = descriptions[item];
  const mark = list[detail];
  return (
    <Modal
      id="examine"
      title={title}
      eyebrow={"Личные вещи · Эпоха " + find.cycle + " · День " + find.day}
      onClose={closeDialog}
    >
      <div className="inspect-spread">
        <div className="inspect-felt" data-pair={!!match || undefined}>
          <div className="inspect-object">
            <ObjectArt find={find} />
            {!match && (
              <svg
                className="inspect-leader"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <path
                  d={
                    "M" +
                    (mark[0] < 24 ? 2 : 46) +
                    " " +
                    mark[1] +
                    " H" +
                    mark[0]
                  }
                  stroke="#fff1b1"
                  strokeWidth=".45"
                  strokeDasharray=".75 .6"
                />
                <circle
                  cx={mark[0]}
                  cy={mark[1]}
                  r="1.5"
                  stroke="#412027"
                  strokeWidth=".9"
                  fill="none"
                />
                <circle
                  cx={mark[0]}
                  cy={mark[1]}
                  r="1.5"
                  stroke="#fff4b7"
                  strokeWidth=".5"
                  fill="none"
                />
              </svg>
            )}
            {!match &&
              list.map(([x, y, name], i) => (
                <button
                  key={name}
                  aria-label={"Метка " + (i + 1) + " · " + name}
                  aria-pressed={i === detail}
                  style={{
                    left: x < 24 ? "4%" : "96%",
                    top: (y / 48) * 100 + "%",
                  }}
                  onClick={() => choose(i)}
                >
                  {i + 1}
                </button>
              ))}
          </div>
          {match && (
            <div className="inspect-object">
              <ObjectArt find={match.other} />
            </div>
          )}
        </div>
        <section ref={notes} className="inspect-notes" aria-label="Наблюдения">
          <small>
            {find.owner} · {place}
          </small>
          <div className="inspect-annotation" aria-live="polite">
            <h3>
              {match
                ? title + " + " + descriptions[match.other.id][0]
                : mark[2]}
            </h3>
            <p>{match ? match.text : mark[3]}</p>
          </div>
          <div className="inspect-tags">
            {list.map(([, , name], i) => (
              <button
                key={name}
                aria-pressed={!match && i === detail}
                onClick={() => {
                  choose(i);
                  compare(undefined);
                }}
              >
                {i + 1}. {name}
              </button>
            ))}
          </div>
          <p>{text}</p>
          {!!links.length && (
            <div className="inspect-links">
              {links.map(({ other }) => (
                <button
                  key={other.id}
                  aria-pressed={other === match?.other}
                  onClick={() =>
                    compare(other === match?.other ? undefined : other.id)
                  }
                >
                  <EvidenceArt id={other.id} />
                  {other === match?.other
                    ? "Убрать сравнение"
                    : "Сравнить · " + descriptions[other.id][0]}
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </Modal>
  );
}
