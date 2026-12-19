export type Stage = 0 | 1 | 2 | 3 | 4;

export type Role =
  | "supervisor"
  | "receiver"
  | "driver"
  | "picker"
  | "shipper";

export type Phase = "planning" | "active" | "draining";

export type Business = "Распределительный центр" | "Импортёр";

export interface Company {
  name: string;
  business: Business;
  category: string;
}

export interface Scenario {
  id: string;
  name: string;
  pallets: number;
  days: number;
  reward: number;
  capacity: number;
  description: string;
}

export interface QueueItem {
  id: number;
  ready: number;
}

export interface Job {
  pallet: number;
  stage: Stage;
  start: number;
  end: number;
}

export interface Worker {
  id: number;
  role: Role;
  job: Job | null;
  pendingPack: number | null;
  blocked: QueueItem | null;
}

export interface TraceEvent {
  time: number;
  type: "start" | "finish";
  pallet: number;
  worker: number;
  stage: Stage;
}

export interface WorkerMetric {
  id: number;
  role: Role;
  busy: number;
  utilization: number;
}

export interface StageMetric {
  completed: number;
  throughput: number;
  queueTime: number;
  maxQueue: number;
}

export type PalletState =
  | "yard"
  | "queued"
  | "processing"
  | "held"
  | "stored"
  | "done";

export interface Pallet {
  id: number;
  arrival: number;
  deadline: number;
  stage: Stage;
  state: PalletState;
  readyAt: number;
  workerId: number | null;
  completedAt: number | null;
  late: boolean;
}

export interface FinanceState {
  budget: number;
  revenue: number;
  penalties: number;
  salaries: number;
  storageCost: number;
  hiringCost: number;
  firingCost: number;
  upgradeCost: number;
  net: number;
  balance: number;
}

export interface KpiSummary {
  total: number;
  delivered: number;
  onTime: number;
  late: number;
  undelivered: number;
  onTimeRate: number;
  avgLeadTime: number;
  grade: string;
  score: number;
}

export interface SimulationMetrics {
  finance: FinanceState;
  kpi: KpiSummary;
  workers: WorkerMetric[];
  stages: StageMetric[];
}

export interface UpgradeState {
  storageLevel: number;
  trainingLevel: number;
}
