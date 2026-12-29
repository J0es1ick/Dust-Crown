import type { StoryItem } from "../../../../gameplay/progression/StoryItems";
export const descriptions: Record<StoryItem, [string, string, string]> = {
  writ: [
    "Вчерашняя заявка",
    "Двор новичков",
    "Бумага пахнет овсяным клеем. Под моим именем кто-то тонким пером вывел колокол. Чернила успели высохнуть ещё до моего пробуждения.",
  ],
  plate: [
    "Пластина стражи",
    "Осыпь под ареной",
    "Края загнуты внутрь. Под слоем глины виден колокол с тремя насечками по краю.",
  ],
  copies: [
    "Две ведомости",
    "Таверна у переправы",
    "Утренний бой за мост. В первой строке победил мельник, во второй — судейский сын. Скол на обеих печатях один и тот же.",
  ],
  rubbing: [
    "Оттиск ладони",
    "Двор школы",
    "На листе углём обведена ладонь. Большой палец согнут внутрь, чтобы прикрыть ухо. Я сам так делаю.",
  ],
  brooch: [
    "Застёжка с портрета",
    "Галерея чемпионов",
    "На булавке осталась нитка старого холста. На обороте под ржавчиной угадываются буквы.",
  ],
  rings: [
    "Кольца стражников",
    "Часовня Вдовы",
    "Разные пальцы, разный износ. Дата смерти у всех одна. На одном кольце поверх даты нацарапано слово «дома».",
  ],
  ash: [
    "Обгоревшая страница",
    "Храм настоятеля",
    "Сажа пачкает пальцы. Кто-то трижды пытался сжечь эту книгу и всё-таки сохранил один лист.",
  ],
  pendulum: [
    "Чертёж звонницы",
    "Башня часовщика",
    "К двум языкам тянутся верёвки. К третьему колоколу идёт тонкая линия прямо из книги имён.",
  ],
  arms: [
    "Пустой герб",
    "Балкон герцога",
    "Щиток остался, а на месте имени сквозная щель. В неё как раз проходит лезвие писарского ножа.",
  ],
  key: [
    "Ключ писаря",
    "Королевский архив",
    "Грани стёрты с обеих сторон. Такой ключ годами поворачивали и снаружи, и изнутри.",
  ],
  leaf: [
    "Калька летописи",
    "Книга чемпионов",
    "Уголь осел в бороздках от пера. Между двумя первыми днями проступило имя, которого на странице уже нет.",
  ],
  name: [
    "Последняя строка",
    "За дверью архива",
    "Край листа ещё тёплый. Я сам просил писаря дописать строку. Почему я не помню этой ночи?",
  ],
  signature: [
    "Заявки на просвет",
    "Наследие",
    "Совпали все петли, даже там, где дрогнула рука. На двух листах одна подпись. Даты принадлежат разным эпохам.",
  ],
  notches: [
    "Щепка от стойки",
    "Память",
    "Три зарубки под каждым именем. Писарь менял бумагу, а дерево осталось.",
  ],
  mould: [
    "Половины формы",
    "Разлом",
    "Один город, две печати. Под ногтем застряла медь от стены, которой на втором оттиске нет.",
  ],
  bronze: [
    "Осколок колокола",
    "Истина",
    "В зелёной бронзе застрял жетон за переправу. Кто-то до плавки просверлил дырку и носил его на шее.",
  ],
  pact: [
    "Копия договора",
    "Последняя корона",
    "Берега обязались посылать по бойцу. Справа от подписей двух старост оставили строку для чемпиона.",
  ],
};
export function EvidenceArt({ id }: { id: StoryItem }) {
  const paper = [
    "writ",
    "copies",
    "leaf",
    "signature",
    "pact",
    "ash",
    "pendulum",
    "rubbing",
    "name",
  ].includes(id);
  return (
    <svg
      viewBox="0 0 48 48"
      className="story-evidence"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {paper ? (
        <g>
          {["copies", "signature"].includes(id) && (
            <g transform="rotate(-16 24 24)">
              <path fill="#382436" d="M5 6h27v34H5z" />
              <path fill="#bf8650" d="M7 8h23v30H7z" />
              <path fill="#f3c683" d="M8 9h21v27H8z" />
            </g>
          )}
          <path fill="#352335" d="M8 4h31v3h3v7h-4v24h-2v3h-3v2H5v-3H3v-6h5z" />
          <path fill="#b77140" d="M10 6h27v31h-4v4H6v-6h4z" />
          <path fill="#f3ca84" d="M12 7h23v29h-4v3H9v-1h2V11h1z" />
          <path
            fill="#ffe5aa"
            d="M13 10h19v23H13zM10 6h27v2H10zM5 35h24v2H5z"
          />
          <path
            fill="#925345"
            d="M15 12h8v2h-8zm10 0h5v2h-5zM15 29h14v1H15zM9 34h21v1H9z"
          />
          {id === "pendulum" || id === "writ" ? (
            <path
              fill="#744037"
              d="M22 15h2v2h3v6h2v2H17v-2h2v-6h3zm0 11h2v1h-2z"
            />
          ) : id === "rubbing" ? (
            <path
              fill="#845552"
              d="M19 18h2v3h1v-5h2v5h1v-4h2v5h1v-3h2v7h-3v2h-6v-2h-2v-2h-2v-2h2z"
            />
          ) : (
            <path
              fill="#ae734c"
              d="M15 17h15v1H15zm0 3h10v1H15zm0 3h6v1h-6zm8 0h7v1h-7zm-8 3h13v1H15z"
            />
          )}
          {id === "leaf" && (
            <path
              fill="#806979"
              d="M13 11h20v2H13zm0 16h17v1H13zm2-6h13v1H15z"
            />
          )}
          {id === "name" && (
            <path
              fill="#923447"
              d="M15 27l5-12h3v9l6-9h2l-5 13h-3l3-8-4 7h-2v-7l-3 7z"
            />
          )}
          {id === "signature" && (
            <path fill="#423955" d="M13 22h4l6-9h2v10h6v2h-8v-7l-5 7h-5z" />
          )}
          {id === "pact" && (
            <>
              <path fill="#ffe5aa" d="M14 14h18v15H14z" />
              <path
                fill="#79413c"
                d="M14 20h2v-3h2v-2h1v4h2v-2h1v4h-8zm10 0h1v-3h2v-1h1v3h3v2h-7zM14 26h17v1H14z"
              />
              <path fill="#40837e" d="M14 30h8v2h2v7h-3v3h-7v-2h-3v-8h3z" />
              <path
                fill="#94c2a2"
                d="M13 33h1v1h1v-3h1v2h1v-3h1v3h1v-2h1v3h1v-1h1v3h-2v2h-5v-2h-2z"
              />
            </>
          )}
          {id === "pendulum" && (
            <>
              <path
                fill="#326180"
                d="M13 6h1v20h-1zm18 3h1v18h-1zM10 10h25v2H10z"
              />
              <path
                fill="#883e3c"
                d="M23 25h1v5h5v2h-6zM12 16h3v1h1v4h1v1h-7v-1h1v-4h1zm18 0h3v1h1v4h1v1h-7v-1h1v-4h1zM13 22h1v2h-1zm18 0h1v2h-1z"
              />
            </>
          )}
          {id === "ash" ? (
            <>
              <path fill="#72363a" d="M6 22h7v6h5v4h7v4h6v9H5z" />
              <path fill="#372635" d="M5 24h6v5h5v5h6v4h5v5H5z" />
              <path fill="#ff864a" d="M10 25h2v3h-2zm7 7h2v2h-2zm6 4h3v1h-3z" />
              <path
                fill="#be8562"
                d="M11 33h2v-2h2v-2h3v2h2v2h2v1H11zm2 2h1v4h-1zm3 0h1v4h-1zm3 0h1v4h-1z"
              />
            </>
          ) : (
            <>
              <path
                fill="#812638"
                d="M32 25h7v2h3v8h-3v3h-7v-2h-3v-9h3zm1 12h5v8l-3-2-2 2z"
              />
              <path fill="#e5553b" d="M33 26h5v2h2v6h-2v2h-5v-2h-2v-6h2z" />
              <path fill="#ffbf5d" d="M33 29l2 2 2-3 1 4h-5z" />
            </>
          )}
        </g>
      ) : id === "key" ? (
        <g transform="rotate(42 24 24)">
          <path
            fill="#311e30"
            d="M20 1h8v4h5v12h-4v4h-3v13h9v10H19V21h-2v-4h-3V5h6z"
          />
          <path
            fill="#a95632"
            d="M21 3h6v4h4v8h-4v4h-2v17h8v6H21V19h-2v-4h-3V7h5z"
          />
          <path
            fill="#ffc956"
            d="M21 3h6v3h-6zM17 7h13v7H17zm3 8h7v3h-7zm1 5h2v21h-2zm3 16h8v3h-8z"
          />
          <path fill="#592831" d="M21 8h6v5h-6zm5 32h3v4h-3z" />
          <path fill="#fff9bd" d="M17 7h4v4h-4zm4 15h1v11h-1z" />
        </g>
      ) : id === "notches" ? (
        <g transform="rotate(-18 24 24)">
          <path fill="#311e2e" d="M2 14h42v6h-3v4h5v9H9v3H3z" />
          <path fill="#c07941" d="M5 16h37v2h-5v3h-2v4h9v6H8v2H5z" />
          <path fill="#fac675" d="M6 16h34v2H6zM8 28h25v2H8z" />
          {[10, 14, 18, 24, 28, 32].map((x) => (
            <path
              key={x}
              transform={"translate(" + x + ")"}
              fill="#59302c"
              d="M0 19h2v7H0z"
            />
          ))}
        </g>
      ) : id === "rings" || id === "brooch" ? (
        <>
          {(id === "rings"
            ? [
                [14, 18],
                [32, 19],
                [22, 31],
              ]
            : [[24, 24]]
          ).map(([x, y]) => (
            <g
              key={x}
              transform={
                "translate(" +
                x +
                " " +
                y +
                ") scale(" +
                (id === "rings" ? 0.74 : 1.26) +
                ")"
              }
            >
              <path
                fill="#352335"
                fillRule="evenodd"
                d="M-6-14H6v3h5v5h3V6h-3v5H6v3H-6v-3h-5V6h-3V-6h3v-5h5zM-4-7h8v3h3v8H4v3h-8V4h-3v-8h3z"
              />
              <path
                fill="#e9913d"
                fillRule="evenodd"
                d="M-6-12H6v3h4v4h2V5h-2v4H6v3H-6v-3h-4V5h-2V-5h2v-4h4zM-5-8H5v3h3V5H5v3H-5V5h-3V-5h3z"
              />
              <path
                fill="#ffec96"
                d="M-6-12H6v3H-6zm-4 4h3v3h-3zM-12-5h3v9h-3zM-4 8h8v2h-8z"
              />
              {id === "brooch" && (
                <>
                  <path d="M-2-15H2v29h-4z" fill="#ffe398" />
                  <path fill="#54cfc1" d="M-3-13h6v6h-6z" />
                </>
              )}
            </g>
          ))}
        </>
      ) : id === "bronze" ? (
        <>
          <path
            fill="#211e34"
            d="M18 3h16v6h-4v9h6v6h5v11h4v8H5v-8h4V21h4v-9h5z"
          />
          <path fill="#347771" d="M19 6h11v2h-4v12h6v6h6v11H11V22h4v-8h4z" />
          <path
            fill="#7fb79c"
            d="M20 6h5v9h-5v7h-5v11h-4V22h4V13h5zM7 36h36v5H7z"
          />
          <path fill="#d28744" d="M22 18h10v4h4v10h-4v3H22v-3h-4V22h4z" />
          <path fill="#ffdb7b" d="M21 21h10v9H21zM7 36h36v2H7z" />
          <path fill="#422932" d="M24 22h3v3h-3z" />
        </>
      ) : id === "mould" ? (
        <>
          {[0, 1].map((side) => (
            <g
              key={side}
              transform={side ? "translate(48 48) scale(-1 -1)" : ""}
            >
              <path fill="#261d30" d="M2 4h21v13h-4v6h4v10h-5v10H2z" />
              <path fill="#a4583e" d="M4 6h16v9h-4v10h5v6h-5v10H4z" />
              <path
                fill="#ffca79"
                d="M4 6h16v3H7v30H4zM8 31V17h2v-4h3v6h2v9h3v4H8z"
              />
            </g>
          ))}
        </>
      ) : (
        <g>
          <path
            fill="#281e31"
            d="M4 5h40v22h-4v6h-5v4h-6v4h-5v3h-4v-3h-5v-4h-5v-6H6z"
          />
          <path
            fill="#53627b"
            d="M6 7h36v18h-4v6h-5v4h-6v4h-6v-2h-5v-3h-4v-5H8z"
          />
          <path fill="#a7c7cf" d="M7 7h34v3H10v17H8zM13 12h10v20h-6v-3h-4z" />
          <path
            fill="#ffce71"
            d="M14 9h21v2H14zm0 20h20v2H14zM22 13h4v3h3v8h3v3H16v-3h3v-8h3z"
          />
          <path fill="#ffd" d="M20 17h2v6h-2z" />
          {id === "plate" && (
            <path
              fill="#51353a"
              d="M20 27h1v3h-1zm4 0h1v3h-1zm4 1h1v2h-1zM10 11h1v3h-1zm2 0h1v3h-1zm2 0h1v3h-1zm2 0h1v3h-1zm2 0h1v3h-1zm2 0h1v3h-1zm2 0h1v3h-1zM10 15h1v3h-1zm2 0h1v3h-1zm2 0h1v3h-1zm2 0h1v3h-1zm2 0h1v3h-1zm2 0h1v3h-1zm2 0h1v3h-1zM17 33h2v1h-2zm3 0h6v1h-6zm7 0h3v1h-3zm-7 2h3v1h-3zm4 0h3v1h-3z"
            />
          )}
          {id === "arms" && <path fill="#38283e" d="M12 16h25v9H12z" />}
        </g>
      )}
    </svg>
  );
}
