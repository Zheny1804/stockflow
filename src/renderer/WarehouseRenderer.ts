import type { Stage } from "../data/types";
import {
  QUEUE_CAPACITY,
  ROLE_SHORT,
  STAGE_COLORS,
  STAGE_ROLES,
  STAGE_SHORT,
} from "../rules/warehouse";
import type { Simulation } from "../simulation/Simulation";

interface Pulse {
  x: number;
  y: number;
  color: string;
  kind: "start" | "finish";
  born: number;
}

interface ColumnLayout {
  x: number;
  w: number;
}

interface Layout {
  pad: number;
  gap: number;
  colW: number;
  cols: ColumnLayout[];
  mainTop: number;
  mainBottom: number;
  workerY: number;
  serviceY: number;
  queueY: number;
  rackY: number;
  rackH: number;
}

const ROLE_LETTER: Record<string, string> = {
  receiver: "П",
  driver: "В",
  picker: "К",
  supervisor: "С",
  shipper: "О",
};

const STAGES: Stage[] = [0, 1, 2, 3, 4];

function rgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const value = parseInt(clean, 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
}

export class WarehouseRenderer {
  private ctx: CanvasRenderingContext2D;
  private width = 960;
  private height = 460;
  private dpr = 1;
  private pulses: Pulse[] = [];
  private lastTraceIndex = 0;
  private sim: Simulation;

  constructor(
    private canvas: HTMLCanvasElement,
    sim: Simulation,
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D недоступен в этом браузере");
    this.ctx = ctx;
    this.sim = sim;
    this.resize();
  }

  setSimulation(sim: Simulation): void {
    this.sim = sim;
    this.lastTraceIndex = 0;
    this.pulses = [];
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(
      320,
      Math.round(rect.width || this.canvas.clientWidth || 960),
    );
    const cssH = Math.max(
      280,
      Math.round(rect.height || this.canvas.clientHeight || 460),
    );
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (this.width !== cssW || this.height !== cssH || this.dpr !== dpr) {
      this.width = cssW;
      this.height = cssH;
      this.dpr = dpr;
      this.canvas.width = Math.round(cssW * dpr);
      this.canvas.height = Math.round(cssH * dpr);
    }
  }

  render(): void {
    this.resize();
    const ctx = this.ctx;
    const { width: W, height: H } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const layout = this.computeLayout(W, H);

    this.drawBackground(ctx, W, H);
    this.ingestTrace(layout);

    for (const stage of STAGES) {
      this.drawStageColumn(ctx, stage, layout);
    }
    this.drawConnectors(ctx, layout);
    this.drawStorage(ctx, layout);
    this.drawPulses(ctx, layout);
  }

  // ---------------------------------------------------------------- layout

  private computeLayout(W: number, H: number): Layout {
    const pad = 14;
    const rackH = H < 360 ? 78 : Math.min(108, H * 0.21);
    const mainTop = pad;
    const mainBottom = H - pad - rackH - 10;
    const gap = Math.max(6, W * 0.009);
    const colW = (W - pad * 2 - gap * 4) / 5;
    const cols: ColumnLayout[] = STAGES.map((index) => ({
      x: pad + index * (colW + gap),
      w: colW,
    }));
    const mainH = mainBottom - mainTop;
    return {
      pad,
      gap,
      colW,
      cols,
      mainTop,
      mainBottom,
      workerY: mainTop + Math.min(64, mainH * 0.25),
      serviceY: mainTop + mainH * 0.58,
      queueY: mainBottom - 48,
      rackY: H - pad - rackH,
      rackH,
    };
  }

  private drawBackground(ctx: CanvasRenderingContext2D, W: number, H: number): void {
    const gradient = ctx.createLinearGradient(0, 0, W, H);
    gradient.addColorStop(0, "#0e2c36");
    gradient.addColorStop(0.55, "#0b222b");
    gradient.addColorStop(1, "#081a21");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(W, y + 0.5);
      ctx.stroke();
    }
    ctx.restore();

    const glow = ctx.createRadialGradient(W * 0.12, 0, 0, W * 0.12, 0, Math.max(W, H) * 0.55);
    glow.addColorStop(0, "rgba(65, 211, 177, 0.09)");
    glow.addColorStop(1, "rgba(65, 211, 177, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  }

  // ---------------------------------------------------------------- stages

  private drawStageColumn(
    ctx: CanvasRenderingContext2D,
    stage: Stage,
    layout: Layout,
  ): void {
    const color = STAGE_COLORS[stage];
    const col = layout.cols[stage];
    const mainH = layout.mainBottom - layout.mainTop;
    const compact = col.w < 156;

    // Панель этапа.
    const panelGradient = ctx.createLinearGradient(0, layout.mainTop, 0, layout.mainBottom);
    panelGradient.addColorStop(0, rgba(color, 0.13));
    panelGradient.addColorStop(1, rgba(color, 0.035));
    roundRect(ctx, col.x, layout.mainTop, col.w, mainH, 14);
    ctx.fillStyle = panelGradient;
    ctx.fill();
    ctx.strokeStyle = rgba(color, 0.28);
    ctx.lineWidth = 1;
    ctx.stroke();

    // Заголовок этапа.
    const badgeR = compact ? 10 : 12;
    const badgeX = col.x + 12 + badgeR;
    const badgeY = layout.mainTop + 22;
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, badgeR, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = "#062028";
    ctx.font = `700 ${compact ? 10 : 12}px "Inter", "Segoe UI", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(stage + 1), badgeX, badgeY + 0.5);

    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(234, 248, 245, 0.92)";
    ctx.font = `600 ${compact ? 10 : 12}px "Inter", "Segoe UI", sans-serif`;
    const label = STAGE_SHORT[stage];
    const labelX = badgeX + badgeR + 7;
    const maxLabelW = col.x + col.w - labelX - 8;
    ctx.save();
    ctx.beginPath();
    ctx.rect(labelX, layout.mainTop + 8, maxLabelW, 28);
    ctx.clip();
    ctx.fillText(label, labelX, badgeY - 5);
    ctx.fillStyle = "rgba(154, 190, 190, 0.75)";
    ctx.font = `500 ${compact ? 8.5 : 9.5}px "Inter", "Segoe UI", sans-serif`;
    ctx.fillText(ROLE_SHORT[STAGE_ROLES[stage]], labelX, badgeY + 9);
    ctx.restore();

    const workers = this.sim.workers
      .filter((worker) => worker.role === STAGE_ROLES[stage])
      .sort((a, b) => a.id - b.id);

    // Плитки сотрудников.
    const maxVisible = 6;
    const visible = workers.slice(0, maxVisible);
    const count = Math.max(visible.length, 1);
    const spacing = Math.min(36, (col.w - 18) / count);
    const radius = Math.min(14, spacing * 0.4, 15);
    const startX = col.x + col.w / 2 - ((visible.length - 1) * spacing) / 2;

    if (workers.length === 0) {
      ctx.fillStyle = "rgba(255, 138, 101, 0.85)";
      ctx.font = `500 10px "Inter", "Segoe UI", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("нет сотрудников", col.x + col.w / 2, layout.workerY);
    }

    visible.forEach((worker, index) => {
      const cx = startX + index * spacing;
      const cy = layout.workerY;

      // Кольцо прогресса.
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 3.5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
      ctx.lineWidth = 3;
      ctx.stroke();

      let progress = 0;
      if (worker.job) {
        const job = worker.job;
        progress = clamp01((this.sim.time - job.start) / Math.max(0.001, job.end - job.start));
        ctx.beginPath();
        ctx.arc(
          cx,
          cy,
          radius + 3.5,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * progress,
        );
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      const isIdle = !worker.job && worker.pendingPack === null;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = isIdle ? "#0c252d" : "#0f303a";
      ctx.fill();
      ctx.strokeStyle = isIdle ? rgba(color, 0.35) : rgba(color, 0.95);
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = isIdle ? "rgba(232, 244, 242, 0.55)" : "#effaf7";
      ctx.font = `700 ${Math.max(10, radius * 0.95)}px "Inter", "Segoe UI", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(ROLE_LETTER[worker.role] ?? "•", cx, cy + 0.5);

      // Бейдж ожидания/блокировки.
      if (worker.pendingPack !== null || worker.blocked !== null) {
        const bx = cx + radius + 1;
        const by = cy - radius - 1;
        ctx.beginPath();
        ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = worker.blocked ? "#ff6b6b" : "#ffb74d";
        ctx.fill();
        ctx.fillStyle = "#062028";
        ctx.font = `700 8px "Inter", "Segoe UI", sans-serif`;
        ctx.fillText("!", bx, by + 0.5);
      }

      // Карточка паллеты в работе.
      const cardW = Math.min(30, Math.max(18, spacing - 6));
      const cardH = Math.min(24, Math.max(16, cardW * 0.8));
      const cardX = cx - cardW / 2;
      const cardY = layout.serviceY - cardH / 2;

      if (worker.job) {
        const pallet = this.sim.pallets[worker.job.pallet - 1];
        this.drawPalletCard(ctx, cardX, cardY, cardW, cardH, color, String(pallet.id));
        const barW = Math.max(22, cardW + 4);
        const barX = cx - barW / 2;
        const barY = layout.serviceY + cardH / 2 + 6;
        roundRect(ctx, barX, barY, barW, 4, 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
        ctx.fill();
        roundRect(ctx, barX, barY, Math.max(2, barW * progress), 4, 2);
        ctx.fillStyle = color;
        ctx.fill();
      } else if (worker.pendingPack !== null) {
        const pallet = this.sim.pallets[worker.pendingPack - 1];
        roundRect(ctx, cardX, cardY, cardW, cardH, 5);
        ctx.fillStyle = "rgba(255, 183, 77, 0.14)";
        ctx.fill();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = "rgba(255, 183, 77, 0.9)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#ffb74d";
        ctx.font = `700 ${Math.max(8, cardW * 0.36)}px "Inter", "Segoe UI", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(pallet.id), cx, layout.serviceY + 0.5);
        ctx.font = `500 8px "Inter", "Segoe UI", sans-serif`;
        ctx.fillText("ждёт", cx, layout.serviceY + cardH / 2 + 10);
      } else {
        roundRect(ctx, cardX, cardY, cardW, cardH, 5);
        ctx.fillStyle = "rgba(0, 0, 0, 0.12)";
        ctx.fill();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });

    if (workers.length > maxVisible) {
      ctx.fillStyle = "rgba(200, 228, 224, 0.75)";
      ctx.font = `600 9px "Inter", "Segoe UI", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(
        `+${workers.length - maxVisible}`,
        col.x + col.w - 12,
        layout.workerY - radius - 4,
      );
    }

    // Очередь перед этапом.
    const queue = this.sim.queues[stage];
    const cap = QUEUE_CAPACITY[stage];
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = queue.length >= cap ? "rgba(255, 183, 77, 0.95)" : "rgba(154, 190, 190, 0.8)";
    ctx.font = `500 ${compact ? 9 : 10}px "Inter", "Segoe UI", sans-serif`;
    ctx.fillText(`Очередь ${queue.length}/${cap}`, col.x + 11, layout.queueY - 10);

    if (stage === 0) {
      let yard = 0;
      for (const pallet of this.sim.pallets) {
        if (pallet.state === "yard" && pallet.arrival <= this.sim.time + 1e-6) yard += 1;
      }
      ctx.textAlign = "right";
      ctx.fillStyle = yard > 0 ? "rgba(255, 183, 77, 0.9)" : "rgba(154, 190, 190, 0.6)";
      ctx.fillText(`двор ${yard}`, col.x + col.w - 11, layout.queueY - 10);
      ctx.textAlign = "left";
    }

    const slotGap = cap > 6 ? 2 : 3;
    const slotW = Math.min(24, (col.w - 16 - (cap - 1) * slotGap) / cap);
    const slotH = Math.min(22, slotW);
    const slotsW = cap * slotW + (cap - 1) * slotGap;
    const slotsX = col.x + (col.w - slotsW) / 2;
    for (let i = 0; i < cap; i++) {
      const sx = slotsX + i * (slotW + slotGap);
      const sy = layout.queueY;
      roundRect(ctx, sx, sy, slotW, slotH, 4);
      ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
      ctx.lineWidth = 1;
      ctx.stroke();
      if (i < queue.length) {
        const item = queue[i];
        roundRect(ctx, sx + 1.5, sy + 1.5, slotW - 3, slotH - 3, 3);
        ctx.fillStyle = rgba(color, i === 0 ? 0.95 : 0.55);
        ctx.fill();
        if (slotW >= 15) {
          ctx.fillStyle = "#062028";
          ctx.font = `700 ${Math.max(7, slotW * 0.4)}px "Inter", "Segoe UI", sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(String(item.id), sx + slotW / 2, sy + slotH / 2 + 0.5);
          ctx.textAlign = "left";
          ctx.textBaseline = "alphabetic";
        }
      }
    }
  }

  private drawPalletCard(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    label: string,
  ): void {
    const gradient = ctx.createLinearGradient(x, y, x + w, y + h);
    gradient.addColorStop(0, rgba(color, 0.95));
    gradient.addColorStop(1, rgba(color, 0.6));
    roundRect(ctx, x, y, w, h, 5);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = rgba(color, 0.9);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = "rgba(6, 32, 40, 0.28)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.28, y + 3);
    ctx.lineTo(x + w * 0.28, y + h - 3);
    ctx.moveTo(x + w * 0.72, y + 3);
    ctx.lineTo(x + w * 0.72, y + h - 3);
    ctx.stroke();
    ctx.fillStyle = "#062028";
    ctx.font = `700 ${Math.max(8, w * 0.38)}px "Inter", "Segoe UI", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
  }

  private drawConnectors(ctx: CanvasRenderingContext2D, layout: Layout): void {
    const y = layout.mainTop + (layout.mainBottom - layout.mainTop) * 0.5;
    for (let i = 0; i < 4; i++) {
      const x1 = layout.cols[i].x + layout.cols[i].w;
      const x2 = layout.cols[i + 1].x;
      if (x2 - x1 < 3) continue;
      const midX = (x1 + x2) / 2;
      ctx.strokeStyle = "rgba(200, 232, 228, 0.26)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x1 + 1, y);
      ctx.lineTo(x2 - 1, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(midX + 3.5, y);
      ctx.lineTo(midX - 2, y - 3.5);
      ctx.lineTo(midX - 2, y + 3.5);
      ctx.closePath();
      ctx.fillStyle = "rgba(200, 232, 228, 0.4)";
      ctx.fill();
    }
  }

  // --------------------------------------------------------------- storage

  private drawStorage(ctx: CanvasRenderingContext2D, layout: Layout): void {
    const { pad, rackY, rackH } = layout;
    const rackW = this.width - pad * 2;
    roundRect(ctx, pad, rackY, rackW, rackH, 14);
    ctx.fillStyle = "rgba(8, 28, 35, 0.86)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 183, 77, 0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();

    const capacity = Math.max(1, this.sim.storageCapacity);
    const used = Math.min(capacity, this.sim.storageUsed);
    const blocked = this.sim.workers.filter((worker) => worker.blocked !== null).length;

    const labelW = Math.min(186, Math.max(128, rackW * 0.23));
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "rgba(255, 183, 77, 0.9)";
    ctx.font = `700 10.5px "Inter", "Segoe UI", sans-serif`;
    ctx.fillText("СКЛАД · ХРАНЕНИЕ", pad + 16, rackY + 24);
    ctx.fillStyle = "rgba(236, 248, 245, 0.95)";
    ctx.font = `700 18px "Inter", "Segoe UI", sans-serif`;
    ctx.fillText(`${used} / ${capacity}`, pad + 16, rackY + 49);
    ctx.fillStyle = "rgba(154, 190, 190, 0.8)";
    ctx.font = `500 10px "Inter", "Segoe UI", sans-serif`;
    ctx.fillText("занято мест", pad + 16, rackY + 63);
    if (blocked > 0) {
      ctx.fillStyle = "rgba(255, 107, 107, 0.95)";
      ctx.font = `600 10px "Inter", "Segoe UI", sans-serif`;
      ctx.fillText("! размещение заблокировано", pad + 16, rackY + 80);
    }

    const gridX = pad + labelW + 8;
    const gridW = rackW - labelW - 26;
    const gridY = rackY + 12;
    const gridH = rackH - 24;
    const rows = capacity > 24 ? 2 : 1;
    const cols = Math.ceil(capacity / rows);
    const cellGap = 4;
    const cellW = Math.min(34, (gridW - (cols - 1) * cellGap) / cols);
    const cellH = Math.min(30, (gridH - (rows - 1) * cellGap) / rows);
    const totalW = cols * cellW + (cols - 1) * cellGap;
    const totalH = rows * cellH + (rows - 1) * cellGap;
    const startX = gridX + Math.max(0, (gridW - totalW) / 2);
    const startY = gridY + Math.max(0, (gridH - totalH) / 2);

    for (let i = 0; i < capacity; i++) {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const x = startX + col * (cellW + cellGap);
      const y = startY + row * (cellH + cellGap);
      roundRect(ctx, x, y, cellW, cellH, 4);
      if (i < used) {
        ctx.fillStyle = "rgba(255, 183, 77, 0.78)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 213, 145, 0.9)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.strokeStyle = "rgba(66, 38, 6, 0.35)";
        ctx.beginPath();
        ctx.moveTo(x + cellW * 0.33, y + 3);
        ctx.lineTo(x + cellW * 0.33, y + cellH - 3);
        ctx.moveTo(x + cellW * 0.67, y + 3);
        ctx.lineTo(x + cellW * 0.67, y + cellH - 3);
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
        ctx.fill();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }

  // ---------------------------------------------------------------- pulses

  private ingestTrace(layout: Layout): void {
    const trace = this.sim.trace;
    while (this.lastTraceIndex < trace.length) {
      const event = trace[this.lastTraceIndex];
      this.lastTraceIndex += 1;
      const col = layout.cols[event.stage];
      const now = performance.now();
      if (now - (this.pulses[this.pulses.length - 1]?.born ?? 0) > 40) {
        this.pulses.push({
          x: col.x + col.w / 2,
          y: layout.serviceY,
          color: STAGE_COLORS[event.stage],
          kind: event.type,
          born: now,
        });
      }
    }
    if (this.pulses.length > 48) {
      this.pulses.splice(0, this.pulses.length - 48);
    }
  }

  private drawPulses(ctx: CanvasRenderingContext2D, layout: Layout): void {
    const now = performance.now();
    const alive: Pulse[] = [];
    for (const pulse of this.pulses) {
      const t = (now - pulse.born) / 720;
      if (t >= 1) continue;
      alive.push(pulse);
      const x = pulse.x;
      const y = layout.serviceY;
      ctx.beginPath();
      ctx.arc(x, y, 14 + t * 36, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(pulse.color, (1 - t) * 0.5);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = rgba(pulse.color, (1 - t) * 0.95);
      ctx.font = `600 10px "Inter", "Segoe UI", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(
        pulse.kind === "start" ? "старт" : "готово",
        x,
        y - 22 - t * 16,
      );
    }
    this.pulses = alive;
  }
}
