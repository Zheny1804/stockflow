import "./style.css";
import {
  COMPANY,
  DAY_MINUTES,
  MINUTES_PER_SECOND,
  SCENARIOS,
  getScenario,
} from "../data/config";
import type { Role, Stage, Worker } from "../data/types";
import { WarehouseRenderer } from "../renderer/WarehouseRenderer";
import {
  firingCost,
  hireCost,
  LATE_REVENUE_SHARE,
  MAX_STORAGE_LEVEL,
  MAX_TRAINING_LEVEL,
  QUEUE_CAPACITY,
  ROLE_LABELS,
  ROLE_RATES,
  ROLE_SHORT,
  ROLES,
  SLA_MINUTES,
  STAGE_COLORS,
  STAGE_LABELS,
  STAGE_ROLES,
  STAGE_SHORT,
  STORAGE_UPGRADE_SLOTS,
  TRAINING_BONUS_PER_LEVEL,
  UPGRADES,
} from "../rules/warehouse";
import { Simulation } from "../simulation/Simulation";

type TabId = "warehouse" | "control" | "analytics";
type ToastKind = "success" | "error" | "info" | "warn";

interface Sample {
  time: number;
  delivered: number;
  balance: number;
  queue: number;
}

const SPEEDS = [1, 2, 4, 8];

const ROLE_STAGE: Record<Role, Stage> = {
  receiver: 0,
  driver: 1,
  picker: 2,
  supervisor: 3,
  shipper: 4,
};

const moneyFormatter = new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: 0,
});

function formatMoney(value: number): string {
  return `${moneyFormatter.format(Math.round(value))} ₽`;
}

function signedMoney(value: number): string {
  const rounded = Math.round(value);
  if (rounded === 0) return "0 ₽";
  return `${rounded > 0 ? "+" : ""}${moneyFormatter.format(rounded)} ₽`;
}

function formatNumber(value: number, digits = 0): string {
  return new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(value);
}

function formatClock(minutes: number): string {
  const total = Math.round(8 * 60 + Math.max(0, minutes));
  const hours = Math.floor(total / 60) % 24;
  const mins = Math.floor(total % 60);
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

function el<T extends HTMLElement>(selector: string): T {
  const node = document.querySelector<T>(selector);
  if (!node) throw new Error(`Элемент ${selector} не найден`);
  return node;
}

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("Не найден корневой контейнер #app");

app.innerHTML = `
<div class="app-shell">
  <header class="topbar">
    <div class="brand">
      <div class="brand-mark" aria-hidden="true"><span>SF</span></div>
      <div class="brand-text">
        <h1>StockFlow</h1>
        <p>${COMPANY.name} · ${COMPANY.business}</p>
      </div>
    </div>
    <div class="topbar-stats">
      <div class="stat">
        <span class="stat__label">Смена</span>
        <strong class="stat__value" id="stat-day">День 1 / 1</strong>
      </div>
      <div class="stat">
        <span class="stat__label">Время</span>
        <strong class="stat__value" id="stat-clock">08:00</strong>
      </div>
      <div class="stat">
        <span class="stat__label">Баланс</span>
        <strong class="stat__value" id="stat-balance">60 000 ₽</strong>
      </div>
      <div class="stat">
        <span class="stat__label">Статус</span>
        <span class="badge badge--planning" id="stat-phase">Планирование</span>
      </div>
    </div>
  </header>

  <section class="controlbar" aria-label="Управление сменой">
    <label class="select-wrap">
      <span class="select-wrap__label">Контракт</span>
      <select id="scenario-select" aria-label="Выбор сценария">
        ${SCENARIOS.map(
          (scenario) => `<option value="${scenario.id}">${scenario.name}</option>`,
        ).join("")}
      </select>
    </label>
    <div class="controlbar__actions">
      <button id="btn-main" class="btn btn--primary" data-action="start-pause">▶ Старт смены</button>
      <button id="btn-finish" class="btn btn--ghost" data-action="finish" disabled>Завершить контракт</button>
      <button class="btn btn--ghost btn--icon" data-action="reset" title="Сбросить контракт" aria-label="Сбросить контракт">↺</button>
    </div>
    <div class="speed-group" id="speed-group" role="group" aria-label="Скорость симуляции">
      <span class="speed-group__label">Скорость</span>
      ${SPEEDS.map(
        (value) =>
          `<button class="speed-btn${value === 1 ? " is-active" : ""}" data-action="speed" data-speed="${value}" aria-pressed="${value === 1}">${value}×</button>`,
      ).join("")}
    </div>
    <div class="progress-wrap">
      <div class="progress" id="progress" role="progressbar" aria-label="Доставлено паллет" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div class="progress__fill" id="progress-fill"></div>
      </div>
      <span class="progress__label" id="progress-label">0 / 0 паллет</span>
    </div>
  </section>

  <nav class="tabs" role="tablist" aria-label="Разделы">
    <button class="tab is-active" role="tab" aria-selected="true" data-action="tab" data-tab="warehouse">Склад</button>
    <button class="tab" role="tab" aria-selected="false" data-action="tab" data-tab="control">Управление</button>
    <button class="tab" role="tab" aria-selected="false" data-action="tab" data-tab="analytics">Аналитика</button>
  </nav>

  <main class="content">
    <section class="tab-panel is-active" id="panel-warehouse" role="tabpanel" aria-label="Склад">
      <div class="hint-bar" id="hint" data-phase="planning">
        <span class="hint-bar__dot"></span>
        <span id="hint-text"></span>
      </div>
      <div class="canvas-card">
        <canvas id="warehouse-canvas" role="img" aria-label="Схема склада: этапы обработки, сотрудники, очереди и места хранения"></canvas>
        <div class="result-overlay is-hidden" id="result-overlay"></div>
      </div>
      <div class="stage-strip" id="stage-strip"></div>
      <div class="legend" aria-label="Обозначения">
        <span class="legend__item"><i class="legend__dot legend__dot--work"></i>паллета в работе</span>
        <span class="legend__item"><i class="legend__dot legend__dot--hold"></i>паллета ждёт (pendingPack)</span>
        <span class="legend__item"><i class="legend__dot legend__dot--block"></i>сотрудник заблокирован</span>
        <span class="legend__item"><i class="legend__dot legend__dot--store"></i>занятое место хранения</span>
        <span class="legend__item"><i class="legend__ring"></i>прогресс операции</span>
      </div>
    </section>

    <section class="tab-panel" id="panel-control" role="tabpanel" aria-label="Управление">
      <div id="control-content"></div>
    </section>

    <section class="tab-panel" id="panel-analytics" role="tabpanel" aria-label="Аналитика">
      <div id="analytics-content"></div>
    </section>
  </main>
</div>
<div class="toast-root" id="toast-root" aria-live="polite"></div>
`;

const canvas = el<HTMLCanvasElement>("#warehouse-canvas");
let sim = new Simulation(getScenario(SCENARIOS[0].id));
const renderer = new WarehouseRenderer(canvas, sim);

let activeTab: TabId = "warehouse";
let speed = 1;
let samples: Sample[] = [];
let sampleAccum = 0;

// ------------------------------------------------------------------ helpers

function toast(
  message: string,
  kind: ToastKind = "info",
  duration = 3400,
): void {
  const root = document.querySelector<HTMLDivElement>("#toast-root");
  if (!root) return;
  const node = document.createElement("div");
  node.className = `toast toast--${kind}`;
  node.textContent = message;
  root.appendChild(node);
  while (root.children.length > 4) root.firstElementChild?.remove();
  window.setTimeout(() => {
    node.classList.add("toast--out");
    window.setTimeout(() => node.remove(), 260);
  }, duration);
}

function recordSample(): void {
  if (sim.phase === "planning") return;
  samples.push({
    time: sim.time,
    delivered: sim.delivered,
    balance: sim.finance.balance,
    queue: sim.queues.reduce((sum, queue) => sum + queue.length, 0),
  });
  if (samples.length > 240) {
    samples = samples.filter(
      (_sample, index) => index % 2 === 0 || index === samples.length - 1,
    );
  }
}

function workerStateText(worker: Worker): string {
  if (worker.job) {
    const progress = Math.round(
      Math.min(
        1,
        Math.max(
          0,
          (sim.time - worker.job.start) /
            Math.max(0.001, worker.job.end - worker.job.start),
        ),
      ) * 100,
    );
    return `паллета #${worker.job.pallet} · ${progress}%`;
  }
  if (worker.pendingPack !== null) return `держит #${worker.pendingPack}`;
  if (worker.blocked !== null) return "ждёт место";
  return "свободен";
}

// ------------------------------------------------------------- HTML render

function financeRows(): string {
  const finance = sim.finance;
  const rows: Array<[string, number]> = [
    ["Выручка от отгрузок", finance.revenue],
    ["Зарплаты персонала", -finance.salaries],
    ["Хранение на складе", -finance.storageCost],
    ["Найм и увольнения", -(finance.hiringCost + finance.firingCost)],
    ["Улучшения инфраструктуры", -finance.upgradeCost],
    ["Неустойки и штрафы", -finance.penalties],
  ];
  return `<div class="fin-list">
    ${rows
      .map(
        ([label, value]) =>
          `<div class="fin-row"><span>${label}</span><strong class="${value >= 0 ? "pos" : "neg"}">${signedMoney(value)}</strong></div>`,
      )
      .join("")}
    <div class="fin-row fin-row--total"><span>Чистый результат</span><strong class="${finance.net >= 0 ? "pos" : "neg"}">${signedMoney(finance.net)}</strong></div>
    <div class="fin-row fin-row--balance"><span>Баланс компании</span><strong class="${finance.balance >= 0 ? "" : "neg"}">${formatMoney(finance.balance)}</strong></div>
  </div>`;
}

function renderControl(): string {
  const scenario = sim.scenario;

  const staffRows = ROLES.map((role) => {
    const stageIndex = ROLE_STAGE[role];
    const color = STAGE_COLORS[stageIndex];
    const workers = sim.workers
      .filter((worker) => worker.role === role)
      .sort((a, b) => a.id - b.id);
    const chips =
      workers
        .map((worker) => {
          const canFire = sim.canFire(worker.id);
          const busy = worker.job !== null || worker.pendingPack !== null;
          const stateClass = worker.job
            ? "is-busy"
            : worker.pendingPack !== null
              ? "is-hold"
              : worker.blocked !== null
                ? "is-blocked"
                : "is-idle";
          return `<button type="button" class="worker-chip ${stateClass}${canFire ? "" : " is-locked"}" data-action="fire" data-worker="${worker.id}" title="${canFire ? `Уволить сотрудника #${worker.id} · пособие ${formatMoney(firingCost(role))}` : busy ? "Сотрудник занят — увольнение недоступно" : "Увольнение недоступно"}" aria-disabled="${canFire ? "false" : "true"}">
            <span class="worker-chip__id">#${worker.id}</span>
            <span class="worker-chip__state">${workerStateText(worker)}</span>
          </button>`;
        })
        .join("") || `<span class="staff-row__empty">нет сотрудников</span>`;
    const canHire = sim.canHire(role);
    return `<div class="staff-row" style="--stage-color:${color}">
      <div class="staff-row__info">
        <div class="staff-row__title"><span class="dot"></span>${ROLE_LABELS[role]}</div>
        <div class="staff-row__meta">Этап «${STAGE_LABELS[stageIndex]}» · ${formatNumber(ROLE_RATES[role])} ₽/ч · ${workers.length} чел.</div>
      </div>
      <div class="staff-row__workers">${chips}</div>
      <button type="button" class="btn btn--small${canHire ? "" : " is-disabled"}" data-action="hire" data-role="${role}" aria-disabled="${canHire ? "false" : "true"}" title="${canHire ? "Нанять сотрудника" : "Недостаточно средств или контракт завершён"}">+ Нанять · ${formatMoney(hireCost(role))}</button>
    </div>`;
  }).join("");

  const upgradeCards = UPGRADES.map((upgrade) => {
    const isStorage = upgrade.id === "storage";
    const level = isStorage
      ? sim.upgrades.storageLevel
      : sim.upgrades.trainingLevel;
    const maxLevel = isStorage ? MAX_STORAGE_LEVEL : MAX_TRAINING_LEVEL;
    const cost = sim.upgradeCost(upgrade.id);
    const maxed = level >= maxLevel;
    const can = isStorage ? sim.canUpgradeStorage() : sim.canUpgradeTraining();
    const pips = Array.from({ length: maxLevel }, (_, index) => {
      return `<span class="pip${index < level ? " is-on" : ""}"></span>`;
    }).join("");
    return `<div class="upgrade-card" style="--stage-color:${isStorage ? "#ffb74d" : "#41d3b1"}">
      <div class="upgrade-card__head">
        <h3>${upgrade.title}</h3>
        <div class="pips" aria-label="Уровень ${level} из ${maxLevel}">${pips}</div>
      </div>
      <p>${upgrade.description}</p>
      <div class="upgrade-card__foot">
        <span class="upgrade-card__level">Уровень ${level} / ${maxLevel}</span>
        <button type="button" class="btn btn--small${can ? "" : " is-disabled"}" data-action="upgrade" data-upgrade="${upgrade.id}" aria-disabled="${can ? "false" : "true"}">${maxed ? "Максимум" : `Купить · ${formatMoney(cost)}`}</button>
      </div>
    </div>`;
  }).join("");

  const deadlineHours = (scenario.days * DAY_MINUTES) / 60;

  return `<div class="panel-grid">
    <article class="card contract-card">
      <div class="card__head">
        <div>
          <span class="eyebrow">Контракт</span>
          <h2>${scenario.name}</h2>
        </div>
        <span class="pill">${COMPANY.category}</span>
      </div>
      <p class="contract-card__desc">${scenario.description}</p>
      <div class="meta-grid">
        <div><span>Паллет</span><strong>${scenario.pallets}</strong></div>
        <div><span>Срок</span><strong>${scenario.days} дн · ${deadlineHours} ч</strong></div>
        <div><span>Награда</span><strong class="pos">${formatMoney(scenario.reward)}</strong></div>
        <div><span>Склад</span><strong>${scenario.capacity} мест</strong></div>
        <div><span>Сейчас мест</span><strong>${sim.storageCapacity}</strong></div>
        <div><span>SLA</span><strong>${SLA_MINUTES} мин</strong></div>
        <div><span>Выплата</span><strong>${formatMoney(scenario.reward / scenario.pallets)}</strong></div>
        <div title="${COMPANY.name}"><span>Заказчик</span><strong>Северный Поток</strong></div>
      </div>
      <div class="contract-card__note">
        В срок паллета приносит полную выплату. При опоздании — ${Math.round(LATE_REVENUE_SHARE * 100)}% выплаты и неустойка, а после окончания контракта начинается переработка. Недоставленные паллеты при досрочном завершении штрафуются.
      </div>
    </article>
    <article class="card finance-card">
      <div class="card__head">
        <div>
          <span class="eyebrow">Экономика</span>
          <h2>Финансы смены</h2>
        </div>
        <span class="pill pill--accent">Баланс ${formatMoney(sim.finance.balance)}</span>
      </div>
      ${financeRows()}
    </article>
  </div>

  <article class="card">
    <div class="card__head">
      <div>
        <span class="eyebrow">Штат</span>
        <h2>Персонал</h2>
      </div>
      <span class="pill">${sim.workers.length} сотрудников · ставки почасовые</span>
    </div>
    <p class="card__lead">Сотрудники оплачиваются за каждую минуту контракта, даже когда простаивают. Занятого сотрудника нельзя уволить — дождитесь завершения операции.</p>
    <div class="staff-grid">${staffRows}</div>
  </article>

  <article class="card">
    <div class="card__head">
      <div>
        <span class="eyebrow">Инфраструктура</span>
        <h2>Улучшения</h2>
      </div>
      <span class="pill"> склад +${STORAGE_UPGRADE_SLOTS} мест · обучение −${Math.round(TRAINING_BONUS_PER_LEVEL * 100)}% времени</span>
    </div>
    <div class="upgrade-grid">${upgradeCards}</div>
  </article>`;
}

function sparkline(
  values: number[],
  color: string,
  unit: string,
  target?: number,
): string {
  if (values.length < 2) {
    return `<div class="chart-empty">Данные появятся после старта смены</div>`;
  }
  const width = 320;
  const height = 96;
  const pad = 8;
  const minValue = target !== undefined ? Math.min(...values, 0) : Math.min(...values);
  const maxValue = Math.max(...values, target ?? -Infinity);
  const span = Math.max(1, maxValue - minValue);
  const points = values.map((value, index) => {
    const x = pad + (index / (values.length - 1)) * (width - pad * 2);
    const y = height - pad - ((value - minValue) / span) * (height - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const line = points.join(" ");
  const lastValue = values[values.length - 1];
  return `<svg class="spark" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="График динамики">
      <polygon points="${pad},${height - pad} ${line} ${width - pad},${height - pad}" fill="${color}" opacity="0.13"></polygon>
      <polyline points="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></polyline>
    </svg>
    <div class="chart-scale">
      <span>${formatNumber(minValue, 0)} ${unit}</span>
      <span>сейчас ${formatNumber(lastValue, 0)} ${unit}</span>
      <span>${formatNumber(maxValue, 0)} ${unit}</span>
    </div>`;
}

function renderAnalytics(): string {
  const kpi = sim.getKpi();
  const stageMetrics = sim.getStageMetrics();
  const workerMetrics = sim.getWorkerMetrics();
  const finance = sim.finance;
  const onTimePercent = Math.round(kpi.onTimeRate * 100);
  const deliveredPercent = kpi.total > 0 ? Math.round((kpi.delivered / kpi.total) * 100) : 0;

  const stageRows = stageMetrics
    .map((metric, index) => {
      const stage = index as Stage;
      return `<tr>
        <td><span class="stage-dot" style="background:${STAGE_COLORS[stage]}"></span>${STAGE_SHORT[stage]}</td>
        <td>${metric.completed}</td>
        <td>${metric.throughput > 0 ? metric.throughput.toFixed(1) : "—"}</td>
        <td>${metric.queueTime > 0 ? `${metric.queueTime.toFixed(1)} мин` : "—"}</td>
        <td>${metric.maxQueue}</td>
      </tr>`;
    })
    .join("");

  const workerRows = workerMetrics
    .map((metric) => {
      const stageIndex = ROLE_STAGE[metric.role];
      const percent = Math.round(metric.utilization * 100);
      return `<tr>
        <td>#${metric.id}</td>
        <td title="${ROLE_LABELS[metric.role]}">${ROLE_SHORT[metric.role]}</td>
        <td><span class="stage-dot" style="background:${STAGE_COLORS[stageIndex]}"></span>${STAGE_SHORT[stageIndex]}</td>
        <td>${metric.busy.toFixed(0)} мин</td>
        <td>
          <div class="util"><div class="util__fill" style="width:${percent}%;background:${STAGE_COLORS[stageIndex]}"></div></div>
          <span class="util__label">${percent}%</span>
        </td>
      </tr>`;
    })
    .join("");

  const resultBanner = sim.finished
    ? `<div class="result-banner">
        <div class="result-banner__grade">${kpi.grade}</div>
        <div class="result-banner__text">
          <h2>Контракт завершён</h2>
          <p>Оценка <strong>${kpi.score} / 100</strong> · доставлено ${kpi.delivered} из ${kpi.total} · в срок ${onTimePercent}% · чистый результат <strong class="${finance.net >= 0 ? "pos" : "neg"}">${signedMoney(finance.net)}</strong></p>
        </div>
        <button type="button" class="btn btn--primary" data-action="new-contract">Новый контракт</button>
      </div>`
    : "";

  return `${resultBanner}
  <div class="kpi-grid">
    <div class="kpi">
      <span class="kpi__label">Доставлено</span>
      <strong class="kpi__value">${kpi.delivered} <small>/ ${kpi.total}</small></strong>
      <span class="kpi__hint">${deliveredPercent}% контракта</span>
    </div>
    <div class="kpi">
      <span class="kpi__label">В срок</span>
      <strong class="kpi__value">${onTimePercent}%</strong>
      <span class="kpi__hint">${kpi.onTime} паллет · опоздало ${kpi.late}</span>
    </div>
    <div class="kpi">
      <span class="kpi__label">Средний цикл</span>
      <strong class="kpi__value">${kpi.avgLeadTime > 0 ? `${kpi.avgLeadTime.toFixed(0)} мин` : "—"}</strong>
      <span class="kpi__hint">от прибытия до отгрузки</span>
    </div>
    <div class="kpi">
      <span class="kpi__label">Неустойки</span>
      <strong class="kpi__value ${finance.penalties > 0 ? "neg" : ""}">${formatMoney(finance.penalties)}</strong>
      <span class="kpi__hint">${kpi.undelivered} паллет не доставлено</span>
    </div>
    <div class="kpi">
      <span class="kpi__label">Чистый результат</span>
      <strong class="kpi__value ${finance.net >= 0 ? "pos" : "neg"}">${signedMoney(finance.net)}</strong>
      <span class="kpi__hint">выручка ${formatMoney(finance.revenue)}</span>
    </div>
    <div class="kpi kpi--grade">
      <span class="kpi__label">Оценка</span>
      <strong class="kpi__value">${kpi.grade}</strong>
      <span class="kpi__hint">${sim.finished ? `${kpi.score} / 100 баллов` : "итог после завершения"}</span>
    </div>
  </div>

  <div class="chart-grid">
    <article class="card chart-card">
      <div class="card__head"><div><span class="eyebrow">Тренд</span><h3>Доставка паллет</h3></div><span class="pill">из ${kpi.total}</span></div>
      ${sparkline(samples.map((sample) => sample.delivered), "#41d3b1", "шт", kpi.total)}
    </article>
    <article class="card chart-card">
      <div class="card__head"><div><span class="eyebrow">Тренд</span><h3>Баланс компании</h3></div><span class="pill">старт ${formatMoney(finance.budget)}</span></div>
      ${sparkline(samples.map((sample) => sample.balance), "#ffb74d", "₽")}
    </article>
  </div>

  <div class="panel-grid">
    <article class="card">
      <div class="card__head"><div><span class="eyebrow">Поток</span><h3>Этапы обработки</h3></div></div>
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th>Этап</th><th>Готово</th><th>Поток, палл/ч</th><th>Ср. ожидание</th><th>Макс. очередь</th></tr></thead>
          <tbody>${stageRows}</tbody>
        </table>
      </div>
    </article>
    <article class="card">
      <div class="card__head"><div><span class="eyebrow">Люди</span><h3>Загрузка персонала</h3></div></div>
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th>ID</th><th>Роль</th><th>Этап</th><th>Занято</th><th>Загрузка</th></tr></thead>
          <tbody>${workerRows}</tbody>
        </table>
      </div>
    </article>
  </div>

  <article class="card finance-card">
    <div class="card__head"><div><span class="eyebrow">Итог</span><h3>Финансовая декомпозиция</h3></div></div>
    ${financeRows()}
  </article>`;
}

function renderStageStrip(): void {
  const container = el("#stage-strip");
  const stageMetrics = sim.getStageMetrics();
  container.innerHTML = [0, 1, 2, 3, 4]
    .map((index) => {
      const stage = index as Stage;
      const color = STAGE_COLORS[stage];
      const queue = sim.queues[stage];
      const cap = QUEUE_CAPACITY[stage];
      const role = STAGE_ROLES[stage];
      const roleWorkers = sim.workers.filter((worker) => worker.role === role);
      const busy = roleWorkers.filter((worker) => worker.job !== null).length;
      const holding = roleWorkers.filter((worker) => worker.pendingPack !== null).length;
      const blocked = roleWorkers.filter((worker) => worker.blocked !== null).length;
      const metric = stageMetrics[stage];
      const fill = cap > 0 ? Math.min(100, (queue.length / cap) * 100) : 0;
      return `<div class="stage-card" style="--stage-color:${color}">
        <div class="stage-card__top">
          <span class="stage-card__num">${stage + 1}</span>
          <span class="stage-card__name">${STAGE_SHORT[stage]}</span>
          <span class="stage-card__role">${ROLE_LABELS[role].split(" ")[0]}</span>
        </div>
        <div class="stage-card__metrics">
          <div><span>Очередь</span><strong>${queue.length} / ${cap}</strong></div>
          <div><span>Занято</span><strong>${busy} / ${roleWorkers.length}</strong></div>
          <div><span>Готово</span><strong>${metric.completed}</strong></div>
          <div><span>Ожидание</span><strong>${metric.queueTime > 0 ? `${metric.queueTime.toFixed(1)} мин` : "—"}</strong></div>
        </div>
        <div class="stage-card__bar"><div style="width:${fill}%"></div></div>
        ${holding > 0 ? `<div class="stage-card__alert stage-card__alert--hold">держат паллеты: ${holding}</div>` : ""}
        ${blocked > 0 ? `<div class="stage-card__alert stage-card__alert--block">заблокировано: ${blocked}</div>` : ""}
      </div>`;
    })
    .join("");
}

function renderResultOverlay(): void {
  const overlay = el("#result-overlay");
  if (!sim.finished) {
    if (overlay.innerHTML !== "") overlay.innerHTML = "";
    overlay.classList.add("is-hidden");
    return;
  }
  const kpi = sim.getKpi();
  const finance = sim.finance;
  const gradeClass = `grade-${kpi.grade.toLowerCase()}`;
  overlay.innerHTML = `<div class="result-card">
    <div class="result-card__grade ${gradeClass}">${kpi.grade}</div>
    <div class="result-card__body">
      <span class="eyebrow">Контракт «${sim.scenario.name}»</span>
      <h2>Смена завершена</h2>
      <p>Доставлено <strong>${kpi.delivered} из ${kpi.total}</strong> паллет · в срок <strong>${Math.round(kpi.onTimeRate * 100)}%</strong> · чистый результат <strong class="${finance.net >= 0 ? "pos" : "neg"}">${signedMoney(finance.net)}</strong></p>
      <div class="result-card__actions">
        <button type="button" class="btn btn--primary" data-action="goto-analytics">Открыть аналитику</button>
        <button type="button" class="btn btn--ghost" data-action="new-contract">Новый контракт</button>
      </div>
    </div>
  </div>`;
  overlay.classList.remove("is-hidden");
}

// ---------------------------------------------------------------- refresh

function renderHeader(): void {
  const s = sim;
  el("#stat-day").textContent = `День ${s.dayNumber} / ${s.scenario.days}`;
  el("#stat-clock").textContent = formatClock(s.time);
  const balanceEl = el("#stat-balance");
  balanceEl.textContent = formatMoney(s.finance.balance);
  balanceEl.classList.toggle("neg", s.finance.balance < 0);

  const phaseEl = el("#stat-phase");
  let phaseText = "Планирование";
  let phaseClass = "planning";
  if (s.finished) {
    phaseText = "Завершено";
    phaseClass = "done";
  } else if (s.phase === "planning") {
    phaseText = "Планирование";
    phaseClass = "planning";
  } else if (s.paused) {
    phaseText = "Пауза";
    phaseClass = "paused";
  } else if (s.phase === "draining") {
    phaseText = "Переработка";
    phaseClass = "draining";
  } else {
    phaseText = "Смена идёт";
    phaseClass = "active";
  }
  phaseEl.textContent = phaseText;
  phaseEl.className = `badge badge--${phaseClass}`;

  const mainButton = el<HTMLButtonElement>("#btn-main");
  mainButton.disabled = false;
  if (s.finished) {
    mainButton.textContent = "↻ Новый контракт";
    mainButton.dataset.action = "start-pause";
  } else if (s.phase === "planning") {
    mainButton.textContent = "▶ Старт смены";
  } else if (s.paused) {
    mainButton.textContent = "▶ Продолжить";
  } else {
    mainButton.textContent = "II Пауза";
  }
  el<HTMLButtonElement>("#btn-finish").disabled =
    s.phase === "planning" || s.finished;

  const select = el<HTMLSelectElement>("#scenario-select");
  if (select.value !== s.scenario.id) select.value = s.scenario.id;

  const percent = Math.round(s.progress * 100);
  el("#progress-fill").style.width = `${percent}%`;
  const progress = el("#progress");
  progress.setAttribute("aria-valuenow", String(percent));
  el("#progress-label").textContent = `${s.delivered} / ${s.totalPallets} паллет`;

  document.querySelectorAll<HTMLButtonElement>(".speed-btn").forEach((button) => {
    const value = Number(button.dataset.speed);
    const active = value === speed;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  const hint = el("#hint");
  const hintText = el("#hint-text");
  if (s.finished) {
    hint.dataset.phase = "done";
    hintText.textContent =
      "Контракт завершён. Итоги, графики и загрузка персонала — в разделе «Аналитика».";
  } else if (s.phase === "planning") {
    hint.dataset.phase = "planning";
    hintText.textContent =
      "Планирование: настройте штат и улучшения в разделе «Управление», затем нажмите «Старт смены».";
  } else if (s.paused) {
    hint.dataset.phase = "paused";
    hintText.textContent = "Пауза: время и зарплаты остановлены. Продолжите смену, когда будете готовы.";
  } else if (s.phase === "draining") {
    hint.dataset.phase = "draining";
    hintText.textContent =
      "Контракт истёк — идёт переработка: опоздавшие паллеты приносят меньше выручки и неустойку. Можно завершить контракт досрочно.";
  } else {
    hint.dataset.phase = "active";
    hintText.textContent =
      "Смена идёт: следите за очередями и загрузкой этапов. Узкое место подсвечивается на схеме склада.";
  }
}

function refreshUI(): void {
  renderHeader();
  renderStageStrip();
  renderResultOverlay();
  if (activeTab === "control") {
    el("#control-content").innerHTML = renderControl();
  } else if (activeTab === "analytics") {
    el("#analytics-content").innerHTML = renderAnalytics();
  }
}

// ---------------------------------------------------------------- actions

function switchTab(tab: TabId): void {
  activeTab = tab;
  document.querySelectorAll<HTMLButtonElement>(".tab").forEach((button) => {
    const isActive = button.dataset.tab === tab;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });
  document.querySelectorAll<HTMLElement>(".tab-panel").forEach((panel) => {
    panel.classList.toggle("is-active", panel.id === `panel-${tab}`);
  });
  refreshUI();
}

function resetSimulation(scenarioId?: string): void {
  const id = scenarioId ?? sim.scenario.id;
  sim = new Simulation(getScenario(id));
  renderer.setSimulation(sim);
  samples = [];
  sampleAccum = 0;
  const select = el<HTMLSelectElement>("#scenario-select");
  select.value = id;
  refreshUI();
}

function onFinished(fromManual = false): void {
  recordSample();
  refreshUI();
  const kpi = sim.getKpi();
  toast(
    `${fromManual ? "Контракт завершён досрочно" : "Контракт завершён"}! Оценка ${kpi.grade} · ${kpi.score}/100 · результат ${signedMoney(sim.finance.net)}`,
    sim.finance.net >= 0 ? "success" : "warn",
    5200,
  );
}

function onAction(action: string, target: HTMLElement): void {
  switch (action) {
    case "start-pause": {
      if (sim.finished) {
        resetSimulation();
        break;
      }
      if (sim.phase === "planning") {
        if (sim.start()) toast("Смена запущена. Следите за очередями!", "success");
      } else {
        sim.togglePause();
      }
      refreshUI();
      break;
    }
    case "finish": {
      if (sim.phase !== "planning" && !sim.finished) {
        sim.finishContract();
        onFinished(true);
      }
      break;
    }
    case "speed": {
      const value = Number(target.dataset.speed);
      if (SPEEDS.includes(value)) {
        speed = value;
        refreshUI();
      }
      break;
    }
    case "tab": {
      const tab = target.dataset.tab;
      if (tab === "warehouse" || tab === "control" || tab === "analytics") {
        switchTab(tab);
      }
      break;
    }
    case "hire": {
      const role = target.dataset.role as Role | undefined;
      if (!role) break;
      if (sim.hire(role)) {
        toast(`Нанят сотрудник: ${ROLE_LABELS[role]}`, "success");
      } else {
        toast(
          sim.finished
            ? "Контракт уже завершён — найм недоступен"
            : "Недостаточно средств для найма",
          "error",
        );
      }
      refreshUI();
      break;
    }
    case "fire": {
      const id = Number(target.dataset.worker);
      const worker = sim.workers.find((item) => item.id === id);
      if (worker && sim.fire(id)) {
        toast(`Сотрудник #${id} уволен · пособие ${formatMoney(firingCost(worker.role))}`, "info");
      } else {
        toast("Нельзя уволить занятого сотрудника — дождитесь освобождения", "error");
      }
      refreshUI();
      break;
    }
    case "upgrade": {
      const id = target.dataset.upgrade;
      if (id !== "storage" && id !== "training") break;
      const title = id === "storage" ? "Расширение склада" : "Обучение персонала";
      const ok = id === "storage" ? sim.upgradeStorage() : sim.upgradeTraining();
      if (ok) {
        toast(`${title}: уровень повышен`, "success");
      } else {
        toast("Улучшение недоступно: достигнут максимум или не хватает средств", "error");
      }
      refreshUI();
      break;
    }
    case "reset": {
      resetSimulation();
      toast("Контракт сброшен, настройки планирования восстановлены", "info");
      break;
    }
    case "new-contract": {
      resetSimulation();
      switchTab("control");
      toast("Новый контракт: настройте штат и улучшения перед стартом", "info");
      break;
    }
    case "goto-analytics": {
      switchTab("analytics");
      break;
    }
  }
}

// ---------------------------------------------------------------- listeners

app.addEventListener("click", (event) => {
  const target = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  if (action) onAction(action, target);
});

el<HTMLSelectElement>("#scenario-select").addEventListener("change", (event) => {
  const target = event.target as HTMLSelectElement;
  const scenario = getScenario(target.value);
  resetSimulation(scenario.id);
  toast(`Выбран контракт «${scenario.name}»`, "info");
});

window.addEventListener("keydown", (event) => {
  if (event.code !== "Space") return;
  const element = event.target as HTMLElement | null;
  if (
    element instanceof HTMLButtonElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement
  ) {
    return;
  }
  if (sim.phase !== "planning" && !sim.finished) {
    event.preventDefault();
    sim.togglePause();
    refreshUI();
  }
});

if (typeof ResizeObserver !== "undefined") {
  const observer = new ResizeObserver(() => renderer.resize());
  observer.observe(canvas);
}
window.addEventListener("resize", () => renderer.resize());

// ------------------------------------------------------------------- loop

let lastTs = performance.now();

function frame(timestamp: number): void {
  const dtReal = Math.min(0.1, Math.max(0, (timestamp - lastTs) / 1000));
  lastTs = timestamp;

  if (sim.running) {
    sim.step(dtReal * MINUTES_PER_SECOND * speed);
    sampleAccum += dtReal;
    if (sampleAccum >= 0.35) {
      sampleAccum = 0;
      recordSample();
      refreshUI();
    }
    if (sim.finished) onFinished();
  }

  renderer.render();
  requestAnimationFrame(frame);
}

refreshUI();
requestAnimationFrame(frame);
