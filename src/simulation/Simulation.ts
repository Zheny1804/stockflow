import {
  ARRIVAL_WINDOW_SHARE,
  DAY_MINUTES,
  getScenario,
  INITIAL_STAFF,
  SCENARIOS,
} from "../data/config";
import type {
  FinanceState,
  Job,
  KpiSummary,
  Pallet,
  Phase,
  QueueItem,
  Role,
  Scenario,
  SimulationMetrics,
  Stage,
  StageMetric,
  TraceEvent,
  UpgradeState,
  WorkerMetric,
} from "../data/types";
import {
  emptyFinance,
  firingCost,
  hireCost,
  lateFee,
  MAX_STORAGE_LEVEL,
  MAX_TRAINING_LEVEL,
  payoutForPallet,
  QUEUE_CAPACITY,
  recalcFinance,
  ROLE_RATES,
  ROLES,
  STAGES,
  STAGE_ROLES,
  stageDuration,
  STORAGE_COST_PER_PALLET_MINUTE,
  storageCapacityFor,
  storageUpgradeCost,
  trainingUpgradeCost,
  undeliveredFee,
  salaryForMinutes,
  scoreAndGrade,
  SLA_MINUTES,
} from "../rules/warehouse";
import type { Worker } from "../data/types";

const EPS = 1e-6;

export interface WorkerState extends Worker {
  busyMinutes: number;
  hiredAt: number;
}

interface StageStat {
  completed: number;
  waitSum: number;
  waitCount: number;
  maxQueue: number;
}

type SimEventKind = "arrival" | "jobEnd";

interface SimEvent {
  time: number;
  seq: number;
  kind: SimEventKind;
  workerId?: number;
}

/** Двоичная min-куча событий, упорядоченная по времени и порядку вставки. */
class EventHeap {
  private items: SimEvent[] = [];

  get size(): number {
    return this.items.length;
  }

  peek(): SimEvent | undefined {
    return this.items[0];
  }

  push(event: SimEvent): void {
    const items = this.items;
    items.push(event);
    let i = items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (compare(items[parent], items[i]) <= 0) break;
      [items[parent], items[i]] = [items[i], items[parent]];
      i = parent;
    }
  }

  pop(): SimEvent | undefined {
    const items = this.items;
    if (items.length === 0) return undefined;
    const top = items[0];
    const last = items.pop() as SimEvent;
    if (items.length > 0) {
      items[0] = last;
      let i = 0;
      for (;;) {
        const left = i * 2 + 1;
        const right = left + 1;
        let smallest = i;
        if (left < items.length && compare(items[left], items[smallest]) < 0) {
          smallest = left;
        }
        if (right < items.length && compare(items[right], items[smallest]) < 0) {
          smallest = right;
        }
        if (smallest === i) break;
        [items[smallest], items[i]] = [items[i], items[smallest]];
        i = smallest;
      }
    }
    return top;
  }
}

function compare(a: SimEvent, b: SimEvent): number {
  if (a.time !== b.time) return a.time - b.time;
  return a.seq - b.seq;
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export class Simulation {
  readonly scenario: Scenario;
  readonly dayMinutes: number;

  time = 0;
  phase: Phase = "planning";
  paused = false;
  finished = false;
  endedAt: number | null = null;

  workers: WorkerState[] = [];
  pallets: Pallet[] = [];
  queues: QueueItem[][] = STAGES.map(() => []);
  trace: TraceEvent[] = [];
  finance: FinanceState = emptyFinance();
  upgrades: UpgradeState = { storageLevel: 0, trainingLevel: 0 };

  storageUsed = 0;

  private heap = new EventHeap();
  private seq = 0;
  private nextWorkerId = 1;
  private readonly deadline: number;
  private deliveredCount = 0;
  private onTimeCount = 0;
  private lateCount = 0;
  private stageStats: StageStat[] = STAGES.map(() => ({
    completed: 0,
    waitSum: 0,
    waitCount: 0,
    maxQueue: 0,
  }));

  constructor(scenario: Scenario = SCENARIOS[0], dayMinutes = DAY_MINUTES) {
    this.scenario = scenario;
    this.dayMinutes = dayMinutes;
    this.deadline = scenario.days * dayMinutes;
    this.spawnInitialStaff();
    this.pallets = this.planPallets();
  }

  // ---------------------------------------------------------------- getters

  get contractDeadline(): number {
    return this.deadline;
  }

  get storageCapacity(): number {
    return storageCapacityFor(this.scenario, this.upgrades.storageLevel);
  }

  get dayNumber(): number {
    return Math.min(
      this.scenario.days,
      Math.floor((this.time + EPS) / this.dayMinutes) + 1,
    );
  }

  get totalPallets(): number {
    return this.scenario.pallets;
  }

  get delivered(): number {
    return this.deliveredCount;
  }

  get onTime(): number {
    return this.onTimeCount;
  }

  get late(): number {
    return this.lateCount;
  }

  get undelivered(): number {
    return Math.max(0, this.scenario.pallets - this.deliveredCount);
  }

  get running(): boolean {
    return this.phase !== "planning" && !this.paused && !this.finished;
  }

  get spent(): number {
    return (
      this.finance.salaries +
      this.finance.storageCost +
      this.finance.hiringCost +
      this.finance.firingCost +
      this.finance.upgradeCost +
      this.finance.penalties
    );
  }

  get progress(): number {
    return this.scenario.pallets === 0
      ? 1
      : this.deliveredCount / this.scenario.pallets;
  }

  // ------------------------------------------------------------- lifecycle

  start(): boolean {
    if (this.phase !== "planning" || this.finished) return false;
    this.phase = "active";
    this.paused = false;
    for (const pallet of this.pallets) {
      this.seq += 1;
      this.heap.push({
        time: pallet.arrival,
        seq: this.seq,
        kind: "arrival",
      });
    }
    this.dispatchAll();
    return true;
  }

  pause(): void {
    if (!this.finished && this.phase !== "planning") this.paused = true;
  }

  resume(): void {
    if (!this.finished && this.phase !== "planning") this.paused = false;
  }

  togglePause(): void {
    if (this.paused) this.resume();
    else this.pause();
  }

  /** Продвигает симуляцию на указанное число игровых минут. */
  step(deltaMinutes: number): boolean {
    if (this.phase === "planning" || this.finished || this.paused) return false;
    if (!Number.isFinite(deltaMinutes) || deltaMinutes <= 0) return false;
    this.advanceTo(this.time + deltaMinutes);
    return !this.finished;
  }

  /** Досрочно завершает контракт: недоставленные паллеты получают неустойку. */
  finishContract(): boolean {
    if (this.phase === "planning" || this.finished) return false;
    if (this.undelivered > 0) {
      this.finance.penalties += undeliveredFee(this.scenario) * this.undelivered;
    }
    this.finalize();
    return true;
  }

  // -------------------------------------------------------------- staffing

  private spawnInitialStaff(): void {
    for (const role of ROLES) {
      const count = INITIAL_STAFF[role] ?? 0;
      for (let i = 0; i < count; i++) this.addWorker(role);
    }
  }

  private addWorker(role: Role): WorkerState {
    const worker: WorkerState = {
      id: this.nextWorkerId++,
      role,
      job: null,
      pendingPack: null,
      blocked: null,
      busyMinutes: 0,
      hiredAt: this.time,
    };
    this.workers.push(worker);
    return worker;
  }

  staffCount(role: Role): number {
    return this.workers.filter((worker) => worker.role === role).length;
  }

  canHire(role: Role): boolean {
    return !this.finished && this.finance.balance >= hireCost(role);
  }

  hire(role: Role, free = false): boolean {
    if (this.finished) return false;
    const cost = free ? 0 : hireCost(role);
    if (cost > 0 && this.finance.balance < cost) return false;
    this.finance.hiringCost += cost;
    recalcFinance(this.finance);
    this.addWorker(role);
    if (this.phase !== "planning" && !this.finished) this.dispatchAll();
    return true;
  }

  canFire(workerId: number): boolean {
    if (this.finished) return false;
    const worker = this.workers.find((item) => item.id === workerId);
    if (!worker) return false;
    if (worker.job || worker.pendingPack !== null) return false;
    if (this.staffCount(worker.role) <= 0) return false;
    return true;
  }

  fire(workerId: number): boolean {
    if (!this.canFire(workerId)) return false;
    const index = this.workers.findIndex((item) => item.id === workerId);
    if (index < 0) return false;
    const worker = this.workers[index];
    this.finance.firingCost += firingCost(worker.role);
    this.workers.splice(index, 1);
    recalcFinance(this.finance);
    return true;
  }

  // -------------------------------------------------------------- upgrades

  canUpgradeStorage(): boolean {
    return (
      !this.finished &&
      this.upgrades.storageLevel < MAX_STORAGE_LEVEL &&
      this.finance.balance >= storageUpgradeCost(this.upgrades.storageLevel)
    );
  }

  upgradeStorage(): boolean {
    if (!this.canUpgradeStorage()) return false;
    this.finance.upgradeCost += storageUpgradeCost(this.upgrades.storageLevel);
    this.upgrades.storageLevel += 1;
    recalcFinance(this.finance);
    this.dispatchAll();
    return true;
  }

  canUpgradeTraining(): boolean {
    return (
      !this.finished &&
      this.upgrades.trainingLevel < MAX_TRAINING_LEVEL &&
      this.finance.balance >= trainingUpgradeCost(this.upgrades.trainingLevel)
    );
  }

  upgradeTraining(): boolean {
    if (!this.canUpgradeTraining()) return false;
    this.finance.upgradeCost += trainingUpgradeCost(this.upgrades.trainingLevel);
    this.upgrades.trainingLevel += 1;
    recalcFinance(this.finance);
    return true;
  }

  upgradeCost(id: "storage" | "training"): number {
    if (id === "storage") {
      return this.upgrades.storageLevel >= MAX_STORAGE_LEVEL
        ? Infinity
        : storageUpgradeCost(this.upgrades.storageLevel);
    }
    return this.upgrades.trainingLevel >= MAX_TRAINING_LEVEL
      ? Infinity
      : trainingUpgradeCost(this.upgrades.trainingLevel);
  }

  // -------------------------------------------------------------- planning

  private planPallets(): Pallet[] {
    const total = this.scenario.pallets;
    const window = this.scenario.days * this.dayMinutes * ARRIVAL_WINDOW_SHARE;
    const step = total > 0 ? window / total : 1;
    let seed = hashString(this.scenario.id);
    const rand = (): number => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const arrivals: number[] = [];
    for (let i = 0; i < total; i++) {
      const jitter = (rand() - 0.5) * step * 0.5;
      const t = clamp((i + 0.5) * step + jitter, 0, Math.max(0, this.deadline - 1));
      arrivals.push(roundTo(t, 1));
    }
    arrivals.sort((a, b) => a - b);
    return arrivals.map((arrival, index) => ({
      id: index + 1,
      arrival,
      deadline: Math.min(arrival + SLA_MINUTES, this.deadline),
      stage: 0 as Stage,
      state: "yard" as const,
      readyAt: arrival,
      workerId: null,
      completedAt: null,
      late: false,
    }));
  }

  // ------------------------------------------------------------- event loop

  private advanceTo(target: number): void {
    while (!this.finished && this.heap.size > 0) {
      const next = this.heap.peek();
      if (!next || next.time > target + EPS) break;
      const eventTime = Math.max(this.time, next.time);
      this.accrue(eventTime - this.time);
      this.time = eventTime;
      this.heap.pop();
      if (next.kind === "jobEnd") {
        this.handleJobEnd(next);
        if (this.finished) break;
      }
      this.updatePhase();
      this.dispatchAll();
    }
    if (this.finished) {
      recalcFinance(this.finance);
      return;
    }
    if (target > this.time) {
      this.accrue(target - this.time);
      this.time = target;
    }
    this.updatePhase();
    this.dispatchAll();
    recalcFinance(this.finance);
  }

  private accrue(minutes: number): void {
    if (minutes <= 0) return;
    let salary = 0;
    for (const worker of this.workers) {
      salary += salaryForMinutes(worker.role, minutes);
    }
    this.finance.salaries += salary;
    this.finance.storageCost +=
      this.storageUsed * STORAGE_COST_PER_PALLET_MINUTE * minutes;
  }

  private updatePhase(): void {
    if (this.phase === "active" && this.time + EPS >= this.deadline) {
      this.phase = "draining";
    }
  }

  private finalize(): void {
    if (this.finished) return;
    this.finished = true;
    this.paused = true;
    this.endedAt = this.time;
    this.updatePhase();
    recalcFinance(this.finance);
  }

  private handleJobEnd(event: SimEvent): void {
    const worker = this.workers.find((item) => item.id === event.workerId);
    if (!worker || !worker.job) return;
    const job: Job = worker.job;
    const stage = job.stage;
    const pallet = this.pallets[job.pallet - 1];
    const end = event.time;

    worker.busyMinutes += end - job.start;
    worker.job = null;
    pallet.workerId = null;
    this.stageStats[stage].completed += 1;
    this.trace.push({
      time: end,
      type: "finish",
      pallet: pallet.id,
      worker: worker.id,
      stage,
    });

    if (stage === 4) {
      pallet.state = "done";
      pallet.completedAt = end;
      pallet.late = end > pallet.deadline + EPS;
      this.deliveredCount += 1;
      this.finance.revenue += payoutForPallet(this.scenario, pallet.late);
      if (pallet.late) {
        this.lateCount += 1;
        this.finance.penalties += lateFee(this.scenario);
      } else {
        this.onTimeCount += 1;
      }
      recalcFinance(this.finance);
      if (this.deliveredCount === this.pallets.length) {
        this.finalize();
      }
      return;
    }

    const nextStage = (stage + 1) as Stage;
    pallet.stage = nextStage;
    pallet.readyAt = end;
    if (stage === 1) {
      pallet.state = "stored";
    } else {
      pallet.state = "queued";
    }
    if (this.queues[nextStage].length < QUEUE_CAPACITY[nextStage]) {
      this.enqueue(nextStage, pallet, end);
    } else {
      pallet.state = "held";
      worker.pendingPack = pallet.id;
    }
  }

  // --------------------------------------------------------------- dispatch

  private enqueue(stage: Stage, pallet: Pallet, ready: number): void {
    const queue = this.queues[stage];
    queue.push({ id: pallet.id, ready });
    pallet.stage = stage;
    pallet.state = "queued";
    pallet.readyAt = ready;
    const stat = this.stageStats[stage];
    if (queue.length > stat.maxQueue) stat.maxQueue = queue.length;
  }

  private feedYard(): boolean {
    let fed = false;
    const queue = this.queues[0];
    while (queue.length < QUEUE_CAPACITY[0]) {
      let candidate: Pallet | null = null;
      for (const pallet of this.pallets) {
        if (pallet.state !== "yard") continue;
        if (pallet.arrival > this.time + EPS) continue;
        if (
          !candidate ||
          pallet.arrival < candidate.arrival ||
          (pallet.arrival === candidate.arrival && pallet.id < candidate.id)
        ) {
          candidate = pallet;
        }
      }
      if (!candidate) break;
      this.enqueue(0, candidate, candidate.arrival);
      fed = true;
    }
    return fed;
  }

  private dispatchAll(): void {
    if (this.finished) return;
    let guard = 0;
    let changed = true;
    while (changed && guard < 32) {
      guard += 1;
      changed = false;

      // Освобождаем сотрудников, которые придерживали готовую паллету.
      const holding = this.workers
        .filter((worker) => worker.pendingPack !== null)
        .sort((a, b) => {
          const pa = this.pallets[(a.pendingPack as number) - 1];
          const pb = this.pallets[(b.pendingPack as number) - 1];
          return pa.readyAt - pb.readyAt || pa.id - pb.id;
        });
      for (const worker of holding) {
        const palletId = worker.pendingPack as number;
        const pallet = this.pallets[palletId - 1];
        const stage = pallet.stage;
        if (this.queues[stage].length < QUEUE_CAPACITY[stage]) {
          this.enqueue(stage, pallet, pallet.readyAt);
          worker.pendingPack = null;
          changed = true;
        }
      }

      for (const worker of this.workers) {
        if (!worker.job && worker.pendingPack === null) worker.blocked = null;
      }

      if (this.feedYard()) changed = true;

      for (const stage of STAGES) {
        if (this.dispatchStage(stage)) changed = true;
      }
    }
  }

  private dispatchStage(stage: Stage): boolean {
    const queue = this.queues[stage];
    if (queue.length === 0) return false;
    const role = STAGE_ROLES[stage];
    const idle = this.workers
      .filter(
        (worker) =>
          worker.role === role &&
          worker.job === null &&
          worker.pendingPack === null,
      )
      .sort((a, b) => a.id - b.id);
    if (idle.length === 0) return false;

    let started = false;
    const duration = stageDuration(stage, this.upgrades.trainingLevel);

    for (const worker of idle) {
      if (queue.length === 0) break;
      if (stage === 1 && this.storageUsed >= this.storageCapacity) {
        worker.blocked = queue[0];
        continue;
      }
      const item = queue.shift() as QueueItem;
      const pallet = this.pallets[item.id - 1];
      const start = this.time;
      const end = roundTo(start + duration, 3);

      if (stage === 1) this.storageUsed += 1;
      if (stage === 2) this.storageUsed = Math.max(0, this.storageUsed - 1);

      pallet.stage = stage;
      pallet.state = "processing";
      pallet.workerId = worker.id;
      pallet.readyAt = item.ready;

      const job: Job = { pallet: pallet.id, stage, start, end };
      worker.job = job;
      worker.blocked = null;

      const stat = this.stageStats[stage];
      stat.waitSum += Math.max(0, start - item.ready);
      stat.waitCount += 1;

      this.trace.push({
        time: start,
        type: "start",
        pallet: pallet.id,
        worker: worker.id,
        stage,
      });

      this.seq += 1;
      this.heap.push({
        time: end,
        seq: this.seq,
        kind: "jobEnd",
        workerId: worker.id,
      });
      started = true;
    }
    return started;
  }

  // ---------------------------------------------------------------- metrics

  getStageMetrics(): StageMetric[] {
    const elapsed = Math.max(this.endedAt ?? this.time, 0);
    const hours = elapsed / 60;
    return STAGES.map((stage) => {
      const stat = this.stageStats[stage];
      return {
        completed: stat.completed,
        throughput: hours > 0 ? roundTo(stat.completed / hours, 2) : 0,
        queueTime:
          stat.waitCount > 0 ? roundTo(stat.waitSum / stat.waitCount, 1) : 0,
        maxQueue: stat.maxQueue,
      };
    });
  }

  getWorkerMetrics(): WorkerMetric[] {
    const elapsed = Math.max(this.endedAt ?? this.time, 0);
    return this.workers.map((worker) => ({
      id: worker.id,
      role: worker.role,
      busy: roundTo(worker.busyMinutes, 1),
      utilization:
        elapsed > 0 ? clamp(worker.busyMinutes / elapsed, 0, 1) : 0,
    }));
  }

  getKpi(): KpiSummary {
    const delivered = this.deliveredCount;
    const onTime = this.onTimeCount;
    const late = this.lateCount;
    const undelivered = Math.max(0, this.scenario.pallets - delivered);
    const onTimeRate = delivered > 0 ? onTime / delivered : 0;
    let leadSum = 0;
    let leadCount = 0;
    for (const pallet of this.pallets) {
      if (pallet.completedAt !== null) {
        leadSum += pallet.completedAt - pallet.arrival;
        leadCount += 1;
      }
    }
    const avgLeadTime = leadCount > 0 ? roundTo(leadSum / leadCount, 1) : 0;
    const deliveredRatio = this.scenario.pallets > 0 ? delivered / this.scenario.pallets : 0;
    const { score, grade } = scoreAndGrade(
      this.finance.net,
      onTimeRate,
      deliveredRatio,
    );
    return {
      total: this.scenario.pallets,
      delivered,
      onTime,
      late,
      undelivered,
      onTimeRate: roundTo(onTimeRate, 4),
      avgLeadTime,
      grade: this.finished ? grade : "—",
      score: this.finished ? score : 0,
    };
  }

  getMetrics(): SimulationMetrics {
    return {
      finance: { ...this.finance },
      kpi: this.getKpi(),
      workers: this.getWorkerMetrics(),
      stages: this.getStageMetrics(),
    };
  }
}
