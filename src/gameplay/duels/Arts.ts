import type { EnemyProfile, HeroProfile } from "../core/WorldTypes";

export const arts = {
  riposte: [
    "Ответный выпад",
    "После блока или в защитной стойке один раз отвечаешь уроном в 6% здоровья врага. Рыцарю достаточно попасть под удар.",
  ],
  read: [
    "Чтение противника",
    "Видно, что соперник собирается сделать следующим ходом. Первый его приём наносит на 20% меньше урона.",
  ],
  guard: [
    "Глухая защита",
    "При здоровье ниже 45% первый входящий удар слабее наполовину. Следующий твой удар слабее на 20%.",
  ],
  tempo: [
    "Смена ритма",
    "После второго действия ожидание следующего хода сокращается на 45%.",
  ],
  last: [
    "Последний рубеж",
    "Если осталось больше 10% здоровья, один смертельный удар оставит тебе 1 HP.",
  ],
  feint: [
    "Обманный замах",
    "Первый приём после обычной атаки наносит на 25% больше урона.",
  ],
  disrupt: [
    "Срыв концентрации",
    "Первое попадание по бойцу с накопленным ресурсом снимает 2 заряда.",
  ],
  widow: [
    "Абсолютный блок",
    "Один раз полностью блокируешь прямой удар силой от 18% твоего запаса здоровья.",
  ],
  abbot: [
    "Прерывание серии",
    "Первый повтор одного приёма или обычного удара подряд наносит на 65% меньше урона.",
  ],
  clock: [
    "Украденная секунда",
    "После первого приёма его перезарядка сокращается на 2 хода, минимум до одного.",
  ],
  mirror: [
    "Зеркальный приём",
    "Первый удар особым приёмом запоминается. Половина его урона добавляется к твоему следующему попаданию.",
  ],
} as const;
export type Art = keyof typeof arts;
export const teachers = [
  "riposte",
  "read",
  "guard",
  "tempo",
  "last",
  "feint",
  "disrupt",
] as const;
export const signature: Record<string, Art> = {
  "iron-widow": "widow",
  "red-abbot": "abbot",
  clockmaker: "clock",
  "nameless-duke": "mirror",
};
export function specialty(f: EnemyProfile): Art {
  let hash = 0;
  for (const c of f.id) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return teachers[hash % teachers.length];
}
export function arm(h: HeroProfile, art: Art) {
  if (!h.mastery?.includes(art)) throw new Error("Сначала изучите технику.");
  const load = (h.arts ??= []);
  if (load.includes(art)) h.arts = load.filter((k) => k !== art);
  else if (load.length < 2) load.push(art);
  else throw new Error("Освободите одно из двух мест.");
}
export function learn(h: HeroProfile, art: Art) {
  if (h.mastery?.includes(art)) return "";
  (h.mastery ??= []).push(art);
  const wear = (h.arts?.length ?? 0) < 2;
  if (wear) arm(h, art);
  return (
    " Изучено «" +
    arts[art][0] +
    "»." +
    (wear ? " Приём активен." : " Выберите его в Доме секундантов.")
  );
}
