import { acknowledgeLoss } from "../../../../../../gameplay/world/FighterStories";
import { useGame } from "../../../../app/state/GameContext";
import { Modal } from "../../../../shared/ui/common";
import { FighterArt } from "../../../equipment/components/Artwork/Artwork";
import { memoryText } from "./Voices";
import "./farewell.css";

const lines = {
  guide:
    "В казармах ударили в колокол. Сегодня будить новичков будет кто-то другой.",
  student:
    "В ряд у стены поставили ещё один учебный клинок. Ваш ученик больше за ним не придёт.",
  teacher:
    "Во дворе школы тихо. Ученики по очереди повторяют последний приём учителя.",
  friend: "В таверне до самого закрытия держали свободное место рядом с вами.",
  rival: "В турнирной сетке напротив вашего имени теперь будет стоять другое.",
};

function Vigil() {
  return (
    <svg
      viewBox="0 0 200 65"
      preserveAspectRatio="xMidYMax slice"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill="#302b48" d="M0 0h200v65H0z" />
      <path fill="#564463" d="M0 11h200v54H0z" />
      <path fill="#965a69" d="M0 21h200v44H0z" />
      <path fill="#da8568" d="M0 28h200v37H0z" />
      <path fill="#ffcf85" d="M129 21h9v2h3v3h2v9h-18v-9h2v-3h2z" />
      <path
        fill="#6c526a"
        d="M0 26h21v-4h13v6h16v6h23v-5h7v-4h13v3h10v6h21v-3h19v-5h14v-5h8v3h11v-6h24v34H0z"
      />
      <path
        fill="#3c354e"
        d="M0 33h12V20l5-8 5 8v17h12v-8l7-6 7 6v10h77v-3h29v-7l5-7 5 7v5h17v-6h19v25H0z"
      />
      <path
        fill="#252338"
        d="M0 41h200v24H0zM9 0h7v8h9v4h-8v4h-4v27H6V13H0V8h9zM183 0h6v10h11v5h-10v29h-8V20h-8v-5h9z"
      />
      <path fill="#433648" d="M0 51h200v4H0zM0 62h200v3H0z" />
      {[29, 48, 142, 163].map((x, i) => (
        <g
          key={x}
          transform={"translate(" + x + " " + (34 + (i % 2) * 4) + ")"}
        >
          <path fill="#191a2d" d="M0 12V2h2V0h6v2h2v10z" />
          <path fill="#514454" d="M1 3h7v8H1z" />
        </g>
      ))}
      <path fill="#181727" d="M84 56v-6h3V29h3v-4h4v-3h12v3h4v4h3v21h3v6z" />
      <path fill="#aa8781" d="M89 50V30h3v-4h5v-2h7v2h4v4h3v20z" />
      <path fill="#746274" d="M89 50V30h3v-3h13v3h3v20z" />
      <path
        fill="#392f47"
        d="M99 29h2v2h2v2h-2v3h-2v-3h-2v-2h2zM93 39h13v1H93zM95 42h9v1h-9zM86 51h28v3H86z"
      />
      <path fill="#dd9164" d="M114 51h4v6h-4zM82 54h3v4h-3z" />
      <path
        className="vigil-flame"
        fill="#ffdf85"
        d="M114 50v-3h1v-3h2v2h1v4zM82 53v-3h1v-2h1v2h1v3z"
      />
      <path fill="#b35046" d="M89 55h3v2h-3zM93 54h3v3h-3zM96 56h3v2h-3z" />
      <g className="vigil-rain" stroke="#dac5dc" opacity=".27">
        {Array.from({ length: 44 }, (_, i) => (
          <path
            key={i}
            d={"M" + ((i * 37) % 207) + " " + (((i * 23) % 74) - 10) + "l-1 4"}
          />
        ))}
      </g>
    </svg>
  );
}

export default function FarewellDialog() {
  const { game, act, closeDialog } = useGame();
  const s = game.save,
    entries = s.farewells?.filter((f) => !f.answer) ?? [];
  const item = entries[0];
  if (!item) return null;
  const witness = s.enemies.find((f) => f.id === item.witnessId && f.alive);
  const respond = (answer: "honor" | "leave") => {
    act((w) => acknowledgeLoss(w.save, item.id, answer));
    if (entries.length === 1) closeDialog();
  };
  return (
    <Modal
      id="farewell-scene"
      title={item.name}
      eyebrow={
        "День " +
        item.day +
        " · Прощание" +
        (entries.length > 1 ? " · Осталось " + entries.length : "")
      }
      onClose={() => respond("leave")}
      footer={
        <>
          <button className="button secondary" onClick={() => respond("leave")}>
            Уйти
          </button>
          <button className="button primary" onClick={() => respond("honor")}>
            Зажечь свечу
          </button>
        </>
      }
    >
      <div key={item.id} className="vigil">
        <div className="vigil-art">
          <Vigil />
          <FighterArt fighter={s.hero} view="visitor" facing="rearRight" />
          {witness && (
            <FighterArt fighter={witness} view="visitor" facing="rearLeft" />
          )}
        </div>
        <strong>
          {item.byHero
            ? "Пал от вашей руки."
            : "Пал в бою. Победитель — " + item.killer.replace(/\.$/, "") + "."}
        </strong>
        <p>{lines[item.role]}</p>
        {item.memory && (
          <blockquote>
            Из записей бойца · День {item.memory.day}
            <br />
            {memoryText(item.memory)}
          </blockquote>
        )}
        {witness && (
          <p>
            <b>{witness.name}</b>{" "}
            {item.byHero
              ? "молча смотрит на вас."
              : "стоит у могилы. Он запомнит, если вы останетесь зажечь свечу."}
          </p>
        )}
      </div>
    </Modal>
  );
}
