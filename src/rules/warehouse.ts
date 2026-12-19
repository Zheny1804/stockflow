import type {
  FinanceState,
  Role,
  Scenario,
  Stage,
} from "../data/types";

export const STAGES: Stage[] = [0, 1, 2, 3, 4];

export const STAGE_ROLES: Record<Stage, Role> = {
  0: "receiver",
  1: "driver",
  2: "picker",
  3: "supervisor",
  4: "shipper",
};

export const STAGE_LABELS: Record<Stage, string> = {
  0: "Приёмка",
  1: "Размещение",
  2: "Сборка",
  3: "Упаковка и контроль",
  4: "Отгрузка",
};

export const STAGE_SHORT: Record<Stage, string> = {
  0: "Приёмка",
  1: "Размещение",
  2: "Сборка",
  3: "Упаковка",
  4: "Отгрузка",
};

export const STAGE_COLORS: Record<Stage, string> = {
  0: "#4fc3f7",
  1: "#ffb74d",
  2: "#81c784",
  3: "#ba68c8",
  4: "#ff8a65",
};

/** Базовая длительность обработки одной паллеты на этапе, минуты. */
export const STAGE_DURATIONS: Record<Stage, number> = {
  0: 8,
  1: 7,
  2: 11,
  3: 6,
  4: 8,
};

/** Ёмкость буфера перед каждым этапом, паллет. */
export const QUEUE_CAPACITY: Record<Stage, number> = {
  0: 6,
  1: 6,
  2: 6,
  3: 6,
  4: 4,
};

export const ROLE_LABELS: Record<Role, string> = {
  supervisor: "Супервайзер / упаковщик",
  receiver: "Приёмщик",
  driver: "Водитель погрузчика",
  picker: "Комплектовщик",
  shipper: "Отгрузчик",
};

export const ROLE_SHORT: Record<Role, string> = {
  supervisor: "Супервайзер",
  receiver: "Приёмщик",
  driver: "Погрузчик",
  picker: "Комплектовщик",
  shipper: "Отгрузчик",
};

/** Ставка оплаты труда, ₽ в час. */
export const ROLE_RATES: Record<Role, number> = {
  supervisor: 1400,
  receiver: 900,
  driver: 1000,
  picker: 1100,
  shipper: 900,
};

/** Затраты на найма сотрудника, ₽. */
export const ROLE_HIRE_COST: Record<Role, number> = {
  supervisor: 3500,
  receiver: 2500,
  driver: 3000,
  picker: 3000,
  shipper: 2500,
};

/** Выходное пособие при увольнении — две часовые ставки, ₽. */
export function firingCost(role: Role): number {
  return Math.round(ROLE_RATES[role] * 2);
}

export function hireCost(role: Role): number {
  return ROLE_HIRE_COST[role];
}

export const ROLES: Role[] = [
  "receiver",
  "driver",
  "picker",
  "supervisor",
  "shipper",
];

/** Срок выполнения заказа для паллеты с момента прибытия, минуты. */
export const SLA_MINUTES = 240;

/** Хранение паллеты на складе, ₽ за паллету в минуту. */
export const STORAGE_COST_PER_PALLET_MINUTE = 0.8;

export const START_BUDGET = 60_000;

export const LATE_REVENUE_SHARE = 0.55;
export const LATE_PENALTY_SHARE = 0.3;
export const UNDELIVERED_PENALTY_SHARE = 0.5;

export const MAX_STORAGE_LEVEL = 3;
export const MAX_TRAINING_LEVEL = 3;
export const STORAGE_UPGRADE_SLOTS = 6;
export const STORAGE_UPGRADE_BASE_COST = 18_000;
export const TRAINING_BASE_COST = 16_000;
export const TRAINING_BONUS_PER_LEVEL = 0.06;

export interface UpgradeDef {
  id: "storage" | "training";
  title: string;
  description: string;
  maxLevel: number;
}

export const UPGRADES: UpgradeDef[] = [
  {
    id: "storage",
    title: "Расширение склада",
    description: `+${STORAGE_UPGRADE_SLOTS} мест хранения за уровень.`,
    maxLevel: MAX_STORAGE_LEVEL,
  },
  {
    id: "training",
    title: "Обучение персонала",
    description: `−${Math.round(TRAINING_BONUS_PER_LEVEL * 100)}% времени операций за уровень.`,
    maxLevel: MAX_TRAINING_LEVEL,
  },
];

export function storageUpgradeCost(level: number): number {
  return STORAGE_UPGRADE_BASE_COST * (level + 1);
}

export function trainingUpgradeCost(level: number): number {
  return TRAINING_BASE_COST * (level + 1);
}

export function storageCapacityFor(scenario: Scenario, storageLevel: number): number {
  return scenario.capacity + STORAGE_UPGRADE_SLOTS * storageLevel;
}

export function stageDuration(stage: Stage, trainingLevel = 0): number {
  const factor = Math.max(0.5, 1 - TRAINING_BONUS_PER_LEVEL * trainingLevel);
  return Math.round(STAGE_DURATIONS[stage] * factor * 10) / 10;
}

export function unitReward(scenario: Scenario): number {
  return scenario.reward / scenario.pallets;
}

/** Выплата за доставленную паллету: полная в срок, частичная с опозданием. */
export function payoutForPallet(scenario: Scenario, late: boolean): number {
  const unit = unitReward(scenario);
  return late ? unit * LATE_REVENUE_SHARE : unit;
}

export function lateFee(scenario: Scenario): number {
  return unitReward(scenario) * LATE_PENALTY_SHARE;
}

export function undeliveredFee(scenario: Scenario): number {
  return unitReward(scenario) * UNDELIVERED_PENALTY_SHARE;
}

export function salaryForMinutes(role: Role, minutes: number): number {
  return (ROLE_RATES[role] / 60) * minutes;
}

export function contractDeadline(scenario: Scenario, dayMinutes: number): number {
  return scenario.days * dayMinutes;
}

export function emptyFinance(): FinanceState {
  return {
    budget: START_BUDGET,
    revenue: 0,
    penalties: 0,
    salaries: 0,
    storageCost: 0,
    hiringCost: 0,
    firingCost: 0,
    upgradeCost: 0,
    net: 0,
    balance: START_BUDGET,
  };
}

export function recalcFinance(finance: FinanceState): FinanceState {
  finance.net =
    finance.revenue -
    finance.penalties -
    finance.salaries -
    finance.storageCost -
    finance.hiringCost -
    finance.firingCost -
    finance.upgradeCost;
  finance.balance = finance.budget + finance.net;
  return finance;
}

export function scoreAndGrade(
  net: number,
  onTimeRate: number,
  deliveredRatio: number,
): { score: number; grade: string } {
  const moneyScore = Math.max(0, Math.min(50, (net / 150_000) * 50));
  const qualityScore = onTimeRate * 35 * deliveredRatio;
  const deliveryScore = deliveredRatio * 15;
  const score = Math.round(moneyScore + qualityScore + deliveryScore);
  let grade = "D";
  if (score >= 85) grade = "S";
  else if (score >= 70) grade = "A";
  else if (score >= 55) grade = "B";
  else if (score >= 35) grade = "C";
  return { score, grade };
}
