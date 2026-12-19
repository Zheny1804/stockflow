import type { Company, Role, Scenario } from "./types";

/** Длительность одной смены (контрактного дня) в минутах. */
export const DAY_MINUTES = 480;
/** Один реальный секунд = столько игровых минут при скорости 1x. */
export const MINUTES_PER_SECOND = 5;
export const MAX_SPEED = 8;

/** Доля рабочего окна смены, в течение которой поступают паллеты. */
export const ARRIVAL_WINDOW_SHARE = 0.8;

export const COMPANY: Company = {
  name: "ООО «Северный Поток»",
  business: "Распределительный центр",
  category: "FMCG · бакалея и напитки",
};

export const INITIAL_STAFF: Record<Role, number> = {
  supervisor: 1,
  receiver: 1,
  driver: 1,
  picker: 1,
  shipper: 1,
};

export const SCENARIOS: Scenario[] = [
  {
    id: "trial-shift",
    name: "Пробная смена",
    pallets: 20,
    days: 1,
    reward: 110_000,
    capacity: 12,
    description:
      "Одна смена, 20 паллет. Спокойный поток — знакомство с процессами и персоналом.",
  },
  {
    id: "peak-week",
    name: "Пиковая неделя",
    pallets: 72,
    days: 3,
    reward: 420_000,
    capacity: 18,
    description:
      "Три дня, 72 паллеты. Плотный график поставок: возможны очереди на сборке.",
  },
  {
    id: "import-contract",
    name: "Импортный контракт",
    pallets: 130,
    days: 5,
    reward: 850_000,
    capacity: 24,
    description:
      "Пять дней, 130 паллет. Крупный контракт с жёсткими сроками и высокой нагрузкой.",
  },
];

export function getScenario(id: string): Scenario {
  return SCENARIOS.find((scenario) => scenario.id === id) ?? SCENARIOS[0];
}
