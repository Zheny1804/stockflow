import { describe, expect, it } from "vitest";
import { DAY_MINUTES, SCENARIOS, getScenario } from "../data/config";
import type { Scenario } from "../data/types";
import {
  STAGES,
  STAGE_DURATIONS,
  STAGE_ROLES,
  QUEUE_CAPACITY,
  stageDuration,
  storageCapacityFor,
  storageUpgradeCost,
  trainingUpgradeCost,
  undeliveredFee,
  salaryForMinutes,
  STORAGE_UPGRADE_SLOTS,
} from "../rules/warehouse";
import { Simulation } from "../simulation/Simulation";

function customScenario(overrides: Partial<Scenario> = {}): Scenario {
  return {
    id: "test-stress",
    name: "Тестовый стресс",
    pallets: 60,
    days: 1,
    reward: 300_000,
    capacity: 30,
    description: "Сценарий для тестов",
    ...overrides,
  };
}

function runToEnd(sim: Simulation, stepMinutes = 2, maxSteps = 60_000): number {
  let steps = 0;
  while (!sim.finished && steps < maxSteps) {
    sim.step(stepMinutes);
    steps += 1;
  }
  return steps;
}

describe("конфигурация и правила", () => {
  it("сценарии и этапы согласованы между собой", () => {
    expect(SCENARIOS.length).toBeGreaterThanOrEqual(3);
    const ids = new Set(SCENARIOS.map((scenario) => scenario.id));
    expect(ids.size).toBe(SCENARIOS.length);
    for (const scenario of SCENARIOS) {
      expect(scenario.pallets).toBeGreaterThan(0);
      expect(scenario.days).toBeGreaterThan(0);
      expect(scenario.reward).toBeGreaterThan(0);
      expect(scenario.capacity).toBeGreaterThan(0);
      expect(getScenario(scenario.id)).toBe(scenario);
    }
    for (const stage of STAGES) {
      expect(STAGE_ROLES[stage]).toBeTruthy();
      expect(STAGE_DURATIONS[stage]).toBeGreaterThan(0);
      expect(QUEUE_CAPACITY[stage]).toBeGreaterThan(0);
    }
  });

  it("обучение ускоряет операции, расширение увеличивает склад", () => {
    expect(stageDuration(2, 1)).toBeLessThan(stageDuration(2, 0));
    expect(stageDuration(2, 3)).toBeLessThan(stageDuration(2, 2));
    const base = customScenario({ capacity: 10 });
    expect(storageCapacityFor(base, 1)).toBe(10 + STORAGE_UPGRADE_SLOTS);
    expect(storageUpgradeCost(1)).toBeGreaterThan(storageUpgradeCost(0));
    expect(trainingUpgradeCost(1)).toBeGreaterThan(trainingUpgradeCost(0));
    expect(salaryForMinutes("picker", 60)).toBe(1100);
  });
});

describe("полный цикл симуляции", () => {
  it("пробная смена доставляется в срок и приносит полную награду", () => {
    const scenario = getScenario("trial-shift");
    const sim = new Simulation(scenario);
    expect(sim.phase).toBe("planning");
    expect(sim.pallets.length).toBe(scenario.pallets);
    expect(sim.step(5)).toBe(false); // до старта время не идёт

    expect(sim.start()).toBe(true);
    expect(sim.phase).toBe("active");

    let maxStorage = 0;
    let steps = 0;
    while (!sim.finished && steps < 60_000) {
      sim.step(1);
      maxStorage = Math.max(maxStorage, sim.storageUsed);
      expect(sim.storageUsed).toBeLessThanOrEqual(sim.storageCapacity);
      steps += 1;
    }

    expect(sim.finished).toBe(true);
    expect(sim.delivered).toBe(scenario.pallets);
    expect(sim.late).toBe(0);
    expect(sim.undelivered).toBe(0);
    expect(sim.finance.revenue).toBeCloseTo(scenario.reward, 2);
    expect(sim.finance.penalties).toBe(0);
    expect(maxStorage).toBeGreaterThan(0);
    expect(maxStorage).toBeLessThanOrEqual(scenario.capacity);
    expect(sim.storageUsed).toBe(0);
    expect(sim.endedAt).not.toBeNull();
    expect((sim.endedAt as number)).toBeLessThanOrEqual(sim.contractDeadline);

    const metrics = sim.getMetrics();
    expect(metrics.stages.length).toBe(5);
    for (const stage of metrics.stages) {
      expect(stage.completed).toBe(scenario.pallets);
      expect(stage.throughput).toBeGreaterThan(0);
      expect(stage.maxQueue).toBeLessThanOrEqual(6);
      expect(stage.queueTime).toBeGreaterThanOrEqual(0);
    }
    expect(metrics.workers.length).toBe(5);
    for (const worker of metrics.workers) {
      expect(worker.busy).toBeGreaterThan(0);
      expect(worker.utilization).toBeGreaterThan(0);
      expect(worker.utilization).toBeLessThanOrEqual(1);
    }
    expect(metrics.finance.net).toBeLessThan(metrics.finance.revenue);
    expect(metrics.finance.balance).toBeCloseTo(
      metrics.finance.budget + metrics.finance.net,
      4,
    );
    expect(metrics.kpi.grade).not.toBe("—");
    expect(metrics.kpi.onTimeRate).toBe(1);

    // Трассировка: каждая паллета проходит все 5 этапов по порядку.
    for (let palletId = 1; palletId <= scenario.pallets; palletId++) {
      const events = sim.trace.filter((event) => event.pallet === palletId);
      const starts = events.filter((event) => event.type === "start");
      const finishes = events.filter((event) => event.type === "finish");
      expect(starts.map((event) => event.stage)).toEqual([0, 1, 2, 3, 4]);
      expect(finishes.map((event) => event.stage)).toEqual([0, 1, 2, 3, 4]);
      expect(events.length).toBe(10);
      for (const event of events) {
        expect(event.worker).toBeGreaterThan(0);
        expect(event.time).toBeLessThanOrEqual(sim.endedAt as number);
      }
      for (let i = 0; i < 5; i++) {
        expect(finishes[i].time).toBeGreaterThanOrEqual(starts[i].time);
        if (i > 0) {
          expect(starts[i].time).toBeGreaterThanOrEqual(finishes[i - 1].time - 1e-6);
        }
      }
    }
  });

  it("сценарий выполняется детерминированно", () => {
    const scenario = getScenario("trial-shift");
    const first = new Simulation(scenario);
    const second = new Simulation(scenario);
    first.start();
    second.start();
    runToEnd(first, 3);
    runToEnd(second, 3);
    expect(first.endedAt).toBe(second.endedAt);
    expect(first.delivered).toBe(second.delivered);
    expect(first.onTime).toBe(second.onTime);
    expect(first.finance.revenue).toBeCloseTo(second.finance.revenue, 6);
    expect(first.finance.salaries).toBeCloseTo(second.finance.salaries, 6);
    expect(first.finance.penalties).toBeCloseTo(second.finance.penalties, 6);
    const firstTimes = first.pallets.map((pallet) => pallet.completedAt);
    const secondTimes = second.pallets.map((pallet) => pallet.completedAt);
    expect(firstTimes).toEqual(secondTimes);
    expect(first.pallets.map((p) => p.arrival)).toEqual(
      second.pallets.map((p) => p.arrival),
    );
  });
});

describe("очереди, блокировки и узкие места", () => {
  it("перегруженная сборка создаёт очереди, pendingPack и опоздания", () => {
    const scenario = customScenario({
      id: "picker-bottleneck",
      pallets: 60,
      days: 1,
      capacity: 30,
      reward: 300_000,
    });
    const sim = new Simulation(scenario);
    sim.start();

    let sawPendingPack = false;
    let sawHeldPallet = false;
    let steps = 0;
    while (!sim.finished && steps < 60_000) {
      sim.step(1);
      if (sim.workers.some((worker) => worker.pendingPack !== null)) {
        sawPendingPack = true;
      }
      if (sim.pallets.some((pallet) => pallet.state === "held")) {
        sawHeldPallet = true;
      }
      expect(sim.storageUsed).toBeLessThanOrEqual(sim.storageCapacity);
      for (const queue of sim.queues) {
        expect(queue.length).toBeLessThanOrEqual(6);
      }
      steps += 1;
    }

    expect(sim.finished).toBe(true);
    expect(sim.delivered).toBe(60);
    expect(sim.endedAt as number).toBeGreaterThan(sim.contractDeadline);
    expect(sim.phase).toBe("draining");
    expect(sim.late).toBeGreaterThan(0);
    expect(sim.finance.penalties).toBeGreaterThan(0);
    expect(sim.finance.revenue).toBeLessThan(scenario.reward);
    expect(sawPendingPack).toBe(true);
    expect(sawHeldPallet).toBe(true);

    const stages = sim.getStageMetrics();
    expect(stages[2].maxQueue).toBeGreaterThan(1);
    expect(stages[2].queueTime).toBeGreaterThan(0);
    expect(stages[2].completed).toBe(60);
  });

  it("заполненный склад блокирует водителя, но поток не теряет паллеты", () => {
    const scenario = customScenario({
      id: "storage-bottleneck",
      pallets: 50,
      days: 1,
      capacity: 1,
      reward: 250_000,
    });
    const sim = new Simulation(scenario);
    sim.start();

    let sawBlocked = false;
    let peakStorage = 0;
    let steps = 0;
    while (!sim.finished && steps < 80_000) {
      sim.step(1);
      peakStorage = Math.max(peakStorage, sim.storageUsed);
      expect(sim.storageUsed).toBeLessThanOrEqual(scenario.capacity);
      if (sim.workers.some((worker) => worker.blocked !== null)) {
        sawBlocked = true;
      }
      steps += 1;
    }

    expect(sim.finished).toBe(true);
    expect(peakStorage).toBe(1);
    expect(sawBlocked).toBe(true);
    expect(sim.delivered).toBe(50);
    expect(sim.undelivered).toBe(0);
    expect(sim.storageUsed).toBe(0);
    // Все паллеты дошли до отгрузки, несмотря на узкий склад.
    const traceFinishes = sim.trace.filter(
      (event) => event.type === "finish" && event.stage === 4,
    );
    expect(traceFinishes.length).toBe(50);
  });

  it("второй комплектовщик ускоряет контракт", () => {
    const scenario = customScenario({
      id: "picker-compare",
      pallets: 60,
      days: 1,
      capacity: 30,
    });
    const slow = new Simulation(scenario);
    const fast = new Simulation(scenario);
    slow.start();
    fast.start();
    expect(fast.hire("picker")).toBe(true);
    // Найм в активной фазе оплачивается из бюджета и доступен сразу.
    expect(fast.staffCount("picker")).toBe(2);

    runToEnd(slow, 2);
    runToEnd(fast, 2);

    expect(slow.finished && fast.finished).toBe(true);
    expect(fast.endedAt as number).toBeLessThan(slow.endedAt as number);
    expect(fast.onTime).toBeGreaterThanOrEqual(slow.onTime);
    expect(fast.finance.revenue).toBeGreaterThanOrEqual(slow.finance.revenue);
  });
});

describe("экономика, персонал и улучшения", () => {
  it("найм, увольнение и улучшения меняют баланс и параметры", () => {
    const sim = new Simulation(getScenario("trial-shift"));

    expect(sim.finance.balance).toBe(60_000);
    const pickerBefore = sim.staffCount("picker");
    expect(sim.hire("picker")).toBe(true);
    expect(sim.staffCount("picker")).toBe(pickerBefore + 1);
    expect(sim.finance.hiringCost).toBe(3000);
    expect(sim.finance.balance).toBe(57_000);

    const newWorker = sim.workers.find(
      (worker) => worker.role === "picker" && worker.id > 5,
    );
    expect(newWorker).toBeTruthy();
    expect(sim.canFire(newWorker!.id)).toBe(true);
    expect(sim.fire(newWorker!.id)).toBe(true);
    expect(sim.staffCount("picker")).toBe(pickerBefore);
    expect(sim.finance.firingCost).toBe(2200);
    expect(sim.finance.balance).toBe(54_800);

    const baseCapacity = sim.storageCapacity;
    expect(sim.upgradeStorage()).toBe(true);
    expect(sim.storageCapacity).toBe(baseCapacity + STORAGE_UPGRADE_SLOTS);
    expect(sim.upgrades.storageLevel).toBe(1);
    expect(sim.upgradeTraining()).toBe(true);
    expect(sim.upgrades.trainingLevel).toBe(1);
    expect(sim.finance.upgradeCost).toBe(18_000 + 16_000);
    expect(sim.finance.balance).toBe(54_800 - 34_000);

    sim.start();
    sim.step(30);
    expect(sim.finance.salaries).toBeGreaterThan(0);
    expect(sim.finance.storageCost).toBeGreaterThanOrEqual(0);

    // Занятого сотрудника уволить нельзя.
    const busy = sim.workers.find((worker) => worker.job !== null);
    expect(busy).toBeTruthy();
    expect(sim.canFire(busy!.id)).toBe(false);
    expect(sim.fire(busy!.id)).toBe(false);

    // После увольнения свободного сотрудника штат сокращается.
    const idle = sim.workers.find(
      (worker) => worker.job === null && worker.pendingPack === null,
    );
    if (idle) {
      const count = sim.workers.length;
      const role = idle.role;
      const before = sim.staffCount(role);
      if (before > 0) {
        expect(sim.fire(idle.id)).toBe(true);
        expect(sim.workers.length).toBe(count - 1);
      }
    }

    const net = sim.finance.net;
    const expected =
      sim.finance.revenue -
      sim.finance.penalties -
      sim.finance.salaries -
      sim.finance.storageCost -
      sim.finance.hiringCost -
      sim.finance.firingCost -
      sim.finance.upgradeCost;
    expect(net).toBeCloseTo(expected, 4);
    expect(sim.finance.balance).toBeCloseTo(sim.finance.budget + expected, 4);
  });

  it("досрочное завершение начисляет неустойку за недоставленные паллеты", () => {
    const scenario = getScenario("peak-week");
    const sim = new Simulation(scenario);
    sim.start();
    sim.step(25);
    expect(sim.delivered).toBe(0);
    expect(sim.finishContract()).toBe(true);
    expect(sim.finished).toBe(true);
    expect(sim.paused).toBe(true);
    const undelivered = scenario.pallets;
    expect(sim.undelivered).toBe(undelivered);
    expect(sim.finance.penalties).toBeCloseTo(
      undeliveredFee(scenario) * undelivered,
      4,
    );
    expect(sim.finance.net).toBeLessThan(0);
    expect(sim.step(5)).toBe(false);
    expect(sim.finishContract()).toBe(false);
    const kpi = sim.getKpi();
    expect(kpi.undelivered).toBe(undelivered);
    expect(kpi.delivered).toBe(0);
    expect(kpi.grade).not.toBe("—");
  });

  it("пауза останавливает время и начисление зарплат", () => {
    const sim = new Simulation(getScenario("trial-shift"));
    sim.start();
    sim.step(10);
    const time = sim.time;
    const salaries = sim.finance.salaries;
    sim.pause();
    expect(sim.running).toBe(false);
    expect(sim.step(10)).toBe(false);
    expect(sim.time).toBe(time);
    expect(sim.finance.salaries).toBe(salaries);
    sim.resume();
    expect(sim.running).toBe(true);
    sim.step(10);
    expect(sim.time).toBeGreaterThan(time);
    expect(sim.finance.salaries).toBeGreaterThan(salaries);
  });
});
