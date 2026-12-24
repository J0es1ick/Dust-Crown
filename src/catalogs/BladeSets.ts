import type {
  EquipmentSetDefinition,
  HeroClass,
  ItemTemplate,
  Stats,
} from "../gameplay/core/WorldTypes";

type Source = "circle" | "depths" | "master";
type Stat = keyof Stats;
type Design = [
  id: string,
  name: string,
  owner: HeroClass | "all",
  source: Source,
  stats: [Stat, Stat, Stat],
  names: string[],
];
const designs: Design[] = [
  [
    "portcullis",
    "Железная решётка",
    "Knight",
    "circle",
    ["defense", "health", "attack"],
    [
      "Тесак привратника",
      "Решётчатый щит",
      "Забрало караула",
      "Кираса ворот",
      "Цепные краги",
      "Ступени дозора",
    ],
  ],
  [
    "stormwall",
    "Грозовой бастион",
    "Knight",
    "depths",
    ["attack", "defense", "speed"],
    [
      "Молниевод",
      "Щит громовержца",
      "Грозовой гребень",
      "Кольчуга шквала",
      "Искровые латницы",
      "Громовые шпоры",
    ],
  ],
  [
    "kestrel",
    "Городская пустельга",
    "Archer",
    "circle",
    ["speed", "attack", "crit"],
    [
      "Лук с крыш",
      "Колчан голубятника",
      "Перьевая повязка",
      "Куртка ловчего",
      "Кожаные опутенки",
      "Сапоги верхолаза",
    ],
  ],
  [
    "briar",
    "Сердце терновника",
    "Archer",
    "depths",
    ["crit", "health", "attack"],
    [
      "Дуга терновника",
      "Костяные стрелы",
      "Капюшон чащи",
      "Панцирь корней",
      "Шипы ежевики",
      "Шаг папоротника",
    ],
  ],
  [
    "lexicon",
    "Запретная грамота",
    "Wizard",
    "circle",
    ["attack", "speed", "health"],
    [
      "Жезл писца",
      "Кодекс поединков",
      "Венец гласных",
      "Мантия литер",
      "Чернильные персты",
      "Башмаки архивиста",
    ],
  ],
  [
    "geode",
    "Хрустальная жила",
    "Wizard",
    "depths",
    ["health", "crit", "defense"],
    [
      "Посох друзы",
      "Скол геоды",
      "Кварцевая маска",
      "Кристальная риза",
      "Грани самоцвета",
      "Туфли пещерника",
    ],
  ],
  [
    "reed",
    "Гнущийся тростник",
    "Monk",
    "circle",
    ["speed", "defense", "health"],
    [
      "Бамбуковый шест",
      "Узел терпения",
      "Лента ветра",
      "Хаори тростника",
      "Плетёные бинты",
      "Сандалии воды",
    ],
  ],
  [
    "censer",
    "Угли кадила",
    "Monk",
    "depths",
    ["health", "attack", "crit"],
    [
      "Пепельный шест",
      "Чётки тления",
      "Лик курильщика",
      "Одеяние углей",
      "Ожоги памяти",
      "Стопы пилигрима",
    ],
  ],
  [
    "postrider",
    "Почтовый тракт",
    "Gunsmith",
    "circle",
    ["attack", "speed", "crit"],
    [
      "Почтовая гроза",
      "Короткий ответ",
      "Шляпа гонца",
      "Сюртук почтаря",
      "Краги всадника",
      "Крылатые шпоры",
    ],
  ],
  [
    "diver",
    "Водолазный колокол",
    "Gunsmith",
    "depths",
    ["defense", "health", "attack"],
    [
      "Глубинный факел",
      "Подводный гром",
      "Медная маска",
      "Скафандр ныряльщика",
      "Перчатки давления",
      "Свинцовые башмаки",
    ],
  ],
  [
    "briarrose",
    "Роза поединков",
    "Swordsman",
    "circle",
    ["crit", "speed", "attack"],
    [
      "Первый шип",
      "Вторая роза",
      "Маска менестреля",
      "Дублет лепестков",
      "Манжеты вызова",
      "Сапоги танцора",
    ],
  ],
  [
    "eclipse-pair",
    "Два затмения",
    "Swordsman",
    "depths",
    ["attack", "defense", "crit"],
    [
      "Чёрное солнце",
      "Белая луна",
      "Диадема тени",
      "Кафтан затмения",
      "Перчатки сумерек",
      "Подошвы ночи",
    ],
  ],
  [
    "iron-widow",
    "Три кольца",
    "all",
    "master",
    ["defense", "health", "attack"],
    [
      "Печать вдовы",
      "Вдовий обет",
      "Шлем невесты",
      "Траурная бронемантия",
      "Венчальные кольца",
      "Тяжесть обета",
    ],
  ],
  [
    "red-abbot",
    "Немой колокол",
    "all",
    "master",
    ["health", "speed", "attack"],
    [
      "Глас настоятеля",
      "Язык колокола",
      "Клобук тишины",
      "Ряса багрянца",
      "Ладони немого колокола",
      "Следы звонаря",
    ],
  ],
  [
    "clockmaker",
    "Тринадцатый час",
    "all",
    "master",
    ["speed", "crit", "defense"],
    [
      "Секундомер",
      "Пружина боя",
      "Око тринадцатого часа",
      "Фрак часовщика",
      "Пальцы механика",
      "Латунный ход",
    ],
  ],
  [
    "nameless-duke",
    "Утраченное имя",
    "all",
    "master",
    ["crit", "attack", "health"],
    [
      "Право герцога",
      "Зеркало двора",
      "Корона без имени",
      "Мантия отражений",
      "Белые перчатки",
      "Шаг зазеркалья",
    ],
  ],
];
const labels: Record<Stat, string> = {
  health: "к здоровью",
  defense: "к защите",
  attack: "к атаке",
  speed: "к скорости",
  crit: "к шансу крита",
};
const slots = ["weapon", "offhand", "head", "chest", "hands", "feet"] as const;
const legacy: Record<string, string> = {
  "iron-widow-chest": "boss-widow-mantle",
  "red-abbot-hands": "boss-abbot-gauntlets",
  "clockmaker-head": "boss-clockmaker-eye",
};
const sources = {
  circle: "Дом секундантов · за каждые две победы с ростом рейтинга.",
  depths: "Экспедиции · трофей за победу над хранителем глубин.",
  master: "Пять частей за победу над мастером. Для шестой потребуй оружие.",
};
export const bladeTemplates: ItemTemplate[] = [];
export const bladeSets: EquipmentSetDefinition[] = designs.map(
  ([id, name, owner, source, stats, names]) => {
    const classes = owner === "all" ? "all" : [owner];
    const pieces: string[] = [];
    for (const [i, slot] of slots.entries()) {
      if (source === "master" && slot === "weapon") continue;
      const key = id + "-" + slot;
      const templateId = legacy[key] ?? key;
      pieces.push(templateId);
      bladeTemplates.push({
        id: templateId,
        name: names[i],
        slot,
        allowedClasses: classes,
        setId: id,
        primaryStat: slot === "weapon" ? "attack" : stats[i % 3],
        ...(source === "master" ? { exclusiveToBoss: id } : { prize: source }),
      });
    }
    return {
      id,
      name,
      classes,
      pieces,
      description: sources[source],
      purpose: "Бонусы " + stats.map((key) => labels[key]).join(", ") + ".",
      bonuses: stats.map((stat, i) => {
        const n =
          stat === "health" ? 18 + 10 * i : stat === "crit" ? 2 + i : 4 + 2 * i;
        return {
          pieces: 2 + i * 2,
          stats: { [stat]: n },
          description: "+" + n + " " + labels[stat],
        };
      }),
    };
  },
);
export function nextPrize(
  id: HeroClass,
  source: "circle" | "depths",
  found: string[],
  owned: string[],
  index: number,
) {
  const pool = bladeTemplates.filter(
    (i) => i.prize === source && i.allowedClasses.includes(id),
  );
  return (
    pool.find((i) => !found.includes(i.id)) ??
    pool.find((i) => !owned.includes(i.id)) ??
    pool[index % pool.length]
  );
}
