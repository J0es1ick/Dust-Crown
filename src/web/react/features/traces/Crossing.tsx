import { useState } from "react";
import { useGame } from "../../app/state/GameContext";
import { Stage, Local } from "./Stage";
import { Scene, Dialogue, type Line } from "./Scene";
export default function Crossing() {
  const { game, closeDialog } = useGame(),
    s = game.save,
    hero = s.hero.name,
    watch = "Сторож переправы";
  const [line, focus] = useState(0);
  const open = s.eternal?.ending === "release";
  const lines: Line[] = [
    [
      watch,
      open
        ? "Тише. Впервые за мою службу вода под мостом шумит громче колокола."
        : "Не тяни за верёвку. У нас колокол давно без языка, а там, за рекой, всё равно услышат.",
    ],
    [hero, "На той башне зажгли свет. Кто держит тот берег?"],
    [
      watch,
      "Этим берегом распоряжается столица. А где башня, уже другое королевство. Мой отец ещё возил туда почту.",
    ],
    [
      hero,
      open
        ? "Я слышал, утром мост открыли. А почему здесь снят пролёт?"
        : s.traces?.read.verdict
          ? "Мне рассказывали о бое на мосту. Что осталось от переправы?"
          : "Куда делась середина моста?",
    ],
    [
      watch,
      open
        ? "Городской мост открыли. А на границе ждут, чтобы с обеих сторон пришли послы. Впервые им предстоит договариваться самим."
        : "Зимой обе стороны сняли по пролёту. Утром наши пришли с досками. На том берегу тоже вышли плотники. Только приказа никто так и не дал.",
    ],
    [
      hero,
      s.legacy.cycle > 1
        ? "Я помню, как скрипели эти доски под ногами. Хотя ни разу здесь не переходил."
        : "А огонь на башне что значит?",
    ],
    [
      watch,
      "Видишь, мигнул дважды? Отец отвечал так же. Подержи плащ, я прикрою фонарь.",
    ],
    [watch, "На сегодня всё. Дальше дороги пока нет."],
  ];
  return (
    <Scene id="old-crossing" title="Старая переправа" exit={closeDialog}>
      <Stage
        beat={line}
        turn={line===1 || line===5}
        river
        title="Старая переправа"
        chapter="Северная граница"
        talking={lines[line][0] === hero}
        actor={<Local kind={watch} speaking={lines[line][0] === watch} />}
      />
      <Dialogue
        lines={lines}
        step={focus}
        finish={closeDialog}
        label="На карту"
      />
    </Scene>
  );
}
