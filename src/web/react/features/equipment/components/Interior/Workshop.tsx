import { memo, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { Interior } from "./Interior";
import { Standard } from "../../../../shared/ui/Standards";
import { useGame } from "../../../../app/state/GameContext";
import { EquipmentArt } from "../Artwork/Artwork";
import type { EquipmentItem } from "../../../../../../gameplay/core/WorldTypes";
import { itemName, rarityColors, number } from "../../utils/model";
import { useEquipmentSessionState } from "../../utils/sessionState";
import { Pagination } from "../EquipmentShared/EquipmentShared";
import { pageSlice } from "../../utils/model";
import "./workshop.css";

type Station = "shop" | "forge" | "legacy";

export function Merchant({ owner, alone }: { owner: string; alone?: boolean }) {
  const fabric =
    owner === "wardens"
      ? "#268379"
      : owner === "free-company"
        ? "#ca732d"
        : "#b74344";
  return (
    <>
      {!alone && (
        <>
          <path fill="#281927" opacity=".8" d="M3 80h47v-2h97v6H6z" />
          <g transform="translate(24 9)">
            <path
              fill="#1d1928"
              d="M-13 72v-5h3V47h-3V31h-4V21h4v-3h6V6h3V3h9v3h3v12h5v3h4v10h-4v16h-3v20h4v5H2V53h-4v19z"
            />
            <path
              fill="#505065"
              d="M-9 49h7v10h-8zm12 0h7v10H3zM-11 68h8v2h-8zm15 0h8v2H4z"
            />
            <path fill="#a0a9b5" d="M-9 54h6v4h-6zm13 0h6v4H4z" />
            <path fill="#726979" d="M-9 61h5v6h-5zm13 0h5v6H4z" />
            <path
              fill={fabric}
              d="M-11 23h21v18H-11zm1 19h20v7H-10zM-3 3v-6h10v2h3v6H8V2H4v2z"
            />
            <path
              fill="#54576e"
              d="M-6 15V7h2V5h9v2h2v10H3v2h-6v-2h-3zM-16 29v-7h4v-2h7v9zm21-9h7v2h4v7H5zm-11 4H5v13H-6zm15 7h4v10H9z"
            />
            <path
              fill="#a6b0bd"
              d="M-5 10V8h2V6h5v2h-3v3zm-1 1H7v2H2v4H0v-4h-6zM-15 25v-2h3v-2h5v4zm22-4h4v2h4v3H7zm-12 5h4v8h-2v-3h-2zm7 0h2v6H2zM9 34h4v2H9z"
            />
            <path
              fill="#1d1928"
              d="M-5 13h5v2h-5zm7 0h5v2H2zM-10 38h20v3h-20zM-17 31h16v16h-2v3h-4v2h-4v-2h-3v-3h-3z"
            />
            <path
              fill="#c9954e"
              d="M0 5h2v7H0zM-16 27h11v2h-11zm21 0h11v2H5zm-6 11h4v3h-4zM-16 32h14v14h-2v3h-4v2h-2v-2h-3v-3h-3z"
            />
            <path fill={fabric} d="M-14 34h10v11h-2v2h-3v1h-1v-1h-2v-2h-2z" />
            <path
              fill="#ffdf91"
              d="M-10 36h2v3h2v2h-2v4h-2v-4h-2v-2h2zM9 42h4v4H9z"
            />
          </g>
        </>
      )}
      <g transform="translate(93 18)">
        <path
          fill="#281c28"
          d="M-17 38V25h2v-5h5V6h2V3h4V1H6v2h3v3h2v14h4v5h2v13z"
        />
        <path fill="#aa482b" d="M-9 22V7h2V4h4V2h8v2h3v3h2v16H6v3H-7v-4z" />
        <path
          fill="#e5813f"
          d="M-8 12V7h3V5h3V3h6v2H0v2h-4v3h-2v10h-2zM6 6h2v9H6z"
        />
        <path
          fill="#e9a277"
          d="M-6 10h3V8h4V6h2v2h4v8H4v2H2v4h-5v-4h-2v-2h-1z"
        />
        <path fill="#ffd7a3" d="M-4 10h3V8h3v1h3v6H3v2h-6v-2h-1z" />
        <path fill="#392135" d="M-4 11h2v3h-2zm7 0h2v3H3zM-1 15h3v1h-3z" />
        <path
          fill="#39746a"
          d="M-16 35V25h3v-3h7l6 4 5-4h8v3h3v9h-5v-6H9v10H-9V28h-2v7z"
        />
        <path
          fill="#ffdeab"
          d="M-10 21h3v3h2v14h-3V25h-2zM6 21h3v4H8v13H5V24h1z"
        />
        <path
          fill="#f3b747"
          d="M-8 14h2v3h-2zm15 0h2v3H7zM-1 26h2v3h-2zM-8 7h2V5h2v4h-4z"
        />
      </g>
      <path fill="#241724" d="M43 52h104v8h-4v22H47V60h-4z" />
      <path fill="#914c2e" d="M45 54h100v4H45zm5 7h90v19H50z" />
      <path fill="#d78a44" d="M45 54h100v2H45zm7 7h3v19h-3zm83 0h3v19h-3z" />
      {[58, 84, 110].map((x) => (
        <g key={x} transform={"translate(" + x + " 62)"}>
          <path fill="#542931" d="M0 0h22v16H0z" />
          <path fill="#70382c" d="M2 2h18v12H2z" />
          <path fill="#b46535" d="M3 3h16v1H3zm0 2h1v7H3z" />
        </g>
      ))}
      <path fill="#ffbf87" d="M77 50h6v5h-6zm26 0h6v5h-6z" />
      <path fill="#f7cd57" d="M120 50h9v2h-9zm2-3h7v2h-7zm8 4h6v2h-6z" />
      <path fill="#33968a" d="M54 43h4v-6h4v6h4v9H54z" />
      <path fill="#95ecdb" d="M56 44h2v5h-2zm2-6h4v2h-4z" />
      <path fill="#e8c99a" d="M66 51h9v2h-9zm2-3h6v2h-6z" />
    </>
  );
}

function Hearth() {
  return (
    <>
      <g transform="translate(-2 9) scale(.9)">
        <path fill="#191828" d="M6 81V28h8v-9h9V0h43v19h8v9h8v53z" />
        <path fill="#545069" d="M8 80V30h8v-9h9V0h39v21h8v9h8v50z" />
        <path
          fill="#787386"
          d="M26 9h37v2H26zm-8 14h52v3H18zM9 31h70v3H9zm0 13h11v3H9zm58 0h12v3H67zM9 58h11v3H9zm58 0h12v3H67z"
        />
        <path fill="#391d31" d="M21 69V41h7v-5h31v5h7v28z" />
        <g className="coal-fire">
          <path
            fill="#b63725"
            d="M23 68V47h4v6h5V42h4v12h8V39h4v12h7v-7h4v8h5v16z"
          />
          <path
            fill="#ff8c25"
            d="M24 65V55h4v5h5V49h4v10h6V48h6v9h4v-5h6v10h4v5z"
          />
          <path fill="#ffe473" d="M28 66v-4h10v-6h3v5h6v-5h4v6h7v4z" />
        </g>
        <path fill="#271d28" d="M6 67h74v4H6z" />
      </g>
      <g transform="translate(24 5)">
        <path fill="#271d28" d="M80 77V60h13v-8h-9v-6h-6v-4h40v9h-6v9h9v17z" />
        <path
          fill="#89899c"
          d="M81 43h36v4H86v-2h-5zm13 7h15v5H94zm-5 8h25v2H89z"
        />
        <path fill="#85432f" d="M83 64h36v13H83z" />
        <path fill="#dc8141" d="M84 64h34v3H84zM116 25h5v27h-5z" />
        <path fill="#817889" d="M107 21h23v10h-23z" />
        <path fill="#cbc6b1" d="M108 22h19v3h-19z" />
      </g>
    </>
  );
}
function Altar() {
  return (
    <>
      <path fill="#211e34" d="M18 72V24h9V14h8V7h8V2h18v5h8v7h8v10h10v48z" />
      <path fill="#8470aa" d="M22 66V26h7V16h8V9h9V6h12v3h9v7h8v10h8v40z" />
      <path fill="#392f62" d="M26 65V29h7V19h8v-6h22v6h8v10h8v36z" />
      <path fill="#7764ae" d="M49 14h6v48h-6zM28 33h49v4H28z" />
      <path fill="#272337" d="M9 80V68h6V58h7v-6h62v6h7v10h6v12z" />
      <path fill="#9d91b3" d="M11 70h84v3H11zm6-10h72v3H17zm7-7h58v3H24z" />
      <path fill="#ffcb64" d="M29 56h4v16h-4zm44 0h4v16h-4z" />
      <g className="relic-hover">
        <path fill="#38b69c" d="M52 17l13 17-13 15-13-15z" />
        <path fill="#acffe5" d="M52 17v29L42 34z" />
        <path fill="#60ecd9" d="M52 17l12 16H52z" />
      </g>
      {[19, 31, 76, 85].map((x, i) => (
        <g
          key={x}
          transform={"translate(" + x + " " + (35 + (i % 2) * 4) + ")"}
        >
          <path fill="#f7dfb4" d="M0 5h3v10H0z" />
          <path
            className="hearth-light"
            fill="#ffb451"
            d="M0 4V0h1v-3h1v3h1v4z"
          />
        </g>
      ))}
    </>
  );
}
export const Backdrop = memo(function Backdrop({
  conversation,
  place,
  owner,
}: {
  conversation?: boolean;
  place: Station;
  owner: string;
}) {
  return (
    <>
      <Interior variant={place} />
      {place === "shop" && (
        <div className="back-stall" aria-hidden="true">
          <svg
            viewBox="0 0 144 66"
            preserveAspectRatio="none"
            shapeRendering="crispEdges"
          >
            <path fill="#29192a" d="M0 0h144v66H0z" />
            {[0, 1, 2].map((r) => (
              <g key={r} transform={"translate(0 " + r * 21 + ")"}>
                <path fill="#583731" d="M4 3h136v16H4z" />
                {Array.from({ length: 16 }, (_, i) => (
                  <g
                    key={i}
                    transform={
                      "translate(" + (5 + i * 8.5) + " " + (i % 3) + ")"
                    }
                  >
                    <path
                      fill={
                        ["#9f5639", "#637177", "#915042", "#6d615b", "#44635d"][
                          (r + i) % 5
                        ]
                      }
                      d="M1 6h2V3h3v3h1v12H1z"
                    />
                    <path fill="#d0a866" d="M2 9h5v2H2zm0 6h5v1H2z" />
                  </g>
                ))}
                <path fill="#aa683f" d="M0 18h144v3H0z" />
              </g>
            ))}
          </svg>
        </div>
      )}
      <svg
        className="station-art"
        viewBox="0 0 150 84"
        preserveAspectRatio="xMidYMax meet"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {place === "shop" ? (
          conversation ? null : (
            <Merchant owner={owner} />
          )
        ) : place === "forge" ? (
          <Hearth />
        ) : (
          <g transform="translate(23 0)">
            <Altar />
          </g>
        )}
      </svg>
      {place === "shop" && (
        <div className="store-banner" data-owner={owner}>
          <Standard id={owner} />
        </div>
      )}
    </>
  );
});

export function Workshop({
  place,
  children,
}: {
  place: Station;
  children: ReactNode;
}) {
  return (
    <div className="played-scene" data-room={place}>
      <div className="counter">{children}</div>
    </div>
  );
}

export function Rack({
  items,
  selected,
  onSelect,
  shop = false,
  rackRef,
  mark,
}: {
  items: EquipmentItem[];
  selected?: string;
  onSelect: (id: string) => void;
  shop?: boolean;
  mark?: (item: EquipmentItem, choice: ReactNode) => ReactNode;
  rackRef?: React.Ref<HTMLDivElement>;
}) {
  const { game } = useGame();
  return (
    <div
      ref={rackRef}
      className="stock-rack"
      aria-label="Выбор предмета"
      role="group"
    >
      {items.map((item, index) => {
        const sold = shop && game.save.shopOffers[index].sold;
        const equipped = game.save.hero.equipped[item.slot] === item.id;
        const tag = shop
          ? sold
            ? "Продано"
            : number.format(item.price) + " ¤"
          : (equipped ? "Надето " : "") + "+" + (item.enhancement ?? 0);
        const choice = (
          <button
            type="button"
            key={item.id}
            title={itemName(item)}
            aria-label={itemName(item) + " · " + tag}
            aria-pressed={selected === item.id}
            data-sold={sold || undefined}
            onClick={() => onSelect(item.id)}
          >
            <EquipmentArt
              item={item}
              slot={item.slot}
              classId={game.save.hero.classId}
              className="wares"
            />
            <span style={{ borderTopColor: rarityColors[item.rarity] }}>
              {tag}
            </span>
          </button>
        );
        return mark ? mark(item, choice) : choice;
      })}
    </div>
  );
}

export function WorkshopShelf({
  station,
  mark,
  items,
  children,
}: {
  station: "forge" | "legacy" | "salvage" | "gifts";
  mark?: (item: EquipmentItem, choice: ReactNode) => ReactNode;
  items: EquipmentItem[];
  children: (item: EquipmentItem) => ReactNode;
}) {
  const { game } = useGame();
  const [selected, select] = useEquipmentSessionState<string | undefined>(
    game,
    station + ".item",
    undefined,
  );
  const rack = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(6);
  useLayoutEffect(() => {
    const el = rack.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const tracks = getComputedStyle(el).gridTemplateColumns;
      if (tracks && tracks !== "none") setColumns(tracks.split(" ").length);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const size = columns * (station === "salvage" ? 4 : 3);
  const index = Math.max(
    0,
    items.findIndex((i) => i.id === selected),
  );
  const shown = pageSlice(items, Math.floor(index / size), size);
  const item = items[index];
  return (
    <div
      className="smith-table"
      id={station === "forge" ? "forge-grid" : undefined}
    >
      <div>
        <Rack
          rackRef={rack}
          mark={mark}
          items={shown.items}
          selected={item.id}
          onSelect={select}
        />
        <Pagination
          {...shown}
          onChange={(page) => select(items[page * size].id)}
        />
      </div>
      {children(item)}
    </div>
  );
}
