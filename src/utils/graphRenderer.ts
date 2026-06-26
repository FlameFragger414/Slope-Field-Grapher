import type { GraphSettings, SolutionCurve, SlopeFunction, ViewBounds } from '../types';
import {
  createTransform,
  formatTick,
  type CoordinateTransform,
  type GraphPadding,
} from './coordinates';

const GRID_COLOR = 'rgba(148, 163, 184, 0.08)';
const AXIS_COLOR = 'rgba(226, 232, 240, 0.55)';
const ORIGIN_COLOR = 'rgba(34, 211, 238, 0.35)';
const SLOPE_COLOR = 'rgba(103, 232, 249, 0.55)';
const TICK_COLOR = 'rgba(148, 163, 184, 0.7)';
const LABEL_COLOR = 'rgba(203, 213, 225, 0.85)';

function niceStep(span: number, targetTicks: number): number {
  const raw = span / targetTicks;
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)));
  const normalized = raw / magnitude;

  let step: number;
  if (normalized <= 1.5) step = 1;
  else if (normalized <= 3) step = 2;
  else if (normalized <= 7) step = 5;
  else step = 10;

  return step * magnitude;
}

function drawGrid(
  ctx: CanvasRenderingContext2D,
  transform: CoordinateTransform,
): void {
  const { bounds, padding, graphWidth, graphHeight } = transform;
  const xStep = niceStep(bounds.xMax - bounds.xMin, 10);
  const yStep = niceStep(bounds.yMax - bounds.yMin, 10);

  ctx.save();
  ctx.beginPath();
  ctx.rect(padding.left, padding.top, graphWidth, graphHeight);
  ctx.clip();

  ctx.strokeStyle = GRID_COLOR;
  ctx.lineWidth = 1;

  for (let x = Math.ceil(bounds.xMin / xStep) * xStep; x <= bounds.xMax; x += xStep) {
    const screen = transform.mathToScreen({ x, y: 0 });
    ctx.beginPath();
    ctx.moveTo(screen.x, padding.top);
    ctx.lineTo(screen.x, padding.top + graphHeight);
    ctx.stroke();
  }

  for (let y = Math.ceil(bounds.yMin / yStep) * yStep; y <= bounds.yMax; y += yStep) {
    const screen = transform.mathToScreen({ x: 0, y });
    ctx.beginPath();
    ctx.moveTo(padding.left, screen.y);
    ctx.lineTo(padding.left + graphWidth, screen.y);
    ctx.stroke();
  }

  ctx.restore();
}

function drawAxes(
  ctx: CanvasRenderingContext2D,
  transform: CoordinateTransform,
): void {
  const { bounds, padding, graphWidth, graphHeight } = transform;
  const origin = transform.mathToScreen({ x: 0, y: 0 });

  ctx.save();
  ctx.beginPath();
  ctx.rect(padding.left, padding.top, graphWidth, graphHeight);
  ctx.clip();

  const xStep = niceStep(bounds.xMax - bounds.xMin, 10);
  const yStep = niceStep(bounds.yMax - bounds.yMin, 10);

  if (origin.y >= padding.top && origin.y <= padding.top + graphHeight) {
    ctx.strokeStyle = AXIS_COLOR;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padding.left, origin.y);
    ctx.lineTo(padding.left + graphWidth, origin.y);
    ctx.stroke();
  }

  if (origin.x >= padding.left && origin.x <= padding.left + graphWidth) {
    ctx.strokeStyle = AXIS_COLOR;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(origin.x, padding.top);
    ctx.lineTo(origin.x, padding.top + graphHeight);
    ctx.stroke();
  }

  if (
    bounds.xMin <= 0 &&
    bounds.xMax >= 0 &&
    bounds.yMin <= 0 &&
    bounds.yMax >= 0
  ) {
    ctx.fillStyle = ORIGIN_COLOR;
    ctx.beginPath();
    ctx.arc(origin.x, origin.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = TICK_COLOR;
  ctx.fillStyle = LABEL_COLOR;
  ctx.font = '11px "DM Sans", sans-serif';
  ctx.lineWidth = 1;

  for (let x = Math.ceil(bounds.xMin / xStep) * xStep; x <= bounds.xMax; x += xStep) {
    if (Math.abs(x) < xStep / 2) continue;
    const screen = transform.mathToScreen({ x, y: 0 });
    if (origin.y >= padding.top && origin.y <= padding.top + graphHeight) {
      ctx.beginPath();
      ctx.moveTo(screen.x, origin.y - 4);
      ctx.lineTo(screen.x, origin.y + 4);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(formatTick(x), screen.x, origin.y + 6);
    }
  }

  for (let y = Math.ceil(bounds.yMin / yStep) * yStep; y <= bounds.yMax; y += yStep) {
    if (Math.abs(y) < yStep / 2) continue;
    const screen = transform.mathToScreen({ x: 0, y });
    if (origin.x >= padding.left && origin.x <= padding.left + graphWidth) {
      ctx.beginPath();
      ctx.moveTo(origin.x - 4, screen.y);
      ctx.lineTo(origin.x + 4, screen.y);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(formatTick(y), origin.x - 8, screen.y);
    }
  }

  ctx.restore();

  ctx.fillStyle = LABEL_COLOR;
  ctx.font = '12px "DM Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText('x', padding.left + graphWidth, padding.top + graphHeight + 36);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('y', padding.left - 8, padding.top - 4);
}

function drawSlopeField(
  ctx: CanvasRenderingContext2D,
  transform: CoordinateTransform,
  slopeFn: SlopeFunction,
  settings: GraphSettings,
): void {
  const { bounds, padding, graphWidth, graphHeight } = transform;
  const { gridDensity, segmentLength, lineThickness } = settings;

  const cols = Math.max(2, Math.round(gridDensity));
  const rows = Math.max(
    2,
    Math.round((gridDensity * graphHeight) / Math.max(graphWidth, 1)),
  );

  const dx = (bounds.xMax - bounds.xMin) / cols;
  const dy = (bounds.yMax - bounds.yMin) / rows;
  const halfLen = segmentLength / 2;

  ctx.save();
  ctx.beginPath();
  ctx.rect(padding.left, padding.top, graphWidth, graphHeight);
  ctx.clip();

  ctx.strokeStyle = SLOPE_COLOR;
  ctx.lineWidth = lineThickness;
  ctx.lineCap = 'round';

  for (let i = 0; i <= cols; i++) {
    for (let j = 0; j <= rows; j++) {
      const mx = bounds.xMin + i * dx;
      const my = bounds.yMin + j * dy;
      const slope = slopeFn(mx, my);

      if (slope === null) continue;

      const angle = Math.atan(slope);
      const center = transform.mathToScreen({ x: mx, y: my });

      const x1 = center.x - halfLen * Math.cos(angle);
      const y1 = center.y + halfLen * Math.sin(angle);
      const x2 = center.x + halfLen * Math.cos(angle);
      const y2 = center.y - halfLen * Math.sin(angle);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawSolutionCurve(
  ctx: CanvasRenderingContext2D,
  transform: CoordinateTransform,
  curve: SolutionCurve,
): void {
  const { padding, graphWidth, graphHeight } = transform;
  if (curve.points.length < 2) return;

  ctx.save();
  ctx.beginPath();
  ctx.rect(padding.left, padding.top, graphWidth, graphHeight);
  ctx.clip();

  ctx.strokeStyle = curve.color;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = curve.color;
  ctx.shadowBlur = 8;

  const first = transform.mathToScreen(curve.points[0]);
  ctx.beginPath();
  ctx.moveTo(first.x, first.y);

  for (let i = 1; i < curve.points.length; i++) {
    const screen = transform.mathToScreen(curve.points[i]);
    ctx.lineTo(screen.x, screen.y);
  }

  ctx.stroke();

  const initial = transform.mathToScreen(curve.initial);
  ctx.shadowBlur = 0;
  ctx.fillStyle = curve.color;
  ctx.beginPath();
  ctx.arc(initial.x, initial.y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();
}

function drawGraphBorder(
  ctx: CanvasRenderingContext2D,
  transform: CoordinateTransform,
): void {
  const { padding, graphWidth, graphHeight } = transform;

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.lineWidth = 1;
  ctx.strokeRect(padding.left, padding.top, graphWidth, graphHeight);
}

export interface RenderGraphOptions {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  bounds: ViewBounds;
  slopeFn: SlopeFunction;
  settings: GraphSettings;
  curves: SolutionCurve[];
  padding?: GraphPadding;
}

export function renderGraph(options: RenderGraphOptions): void {
  const { ctx, width, height, bounds, slopeFn, settings, curves, padding } = options;
  const transform = createTransform(width, height, bounds, padding);

  ctx.clearRect(0, 0, width, height);

  drawGrid(ctx, transform);
  drawSlopeField(ctx, transform, slopeFn, settings);
  for (const curve of curves) {
    drawSolutionCurve(ctx, transform, curve);
  }
  drawAxes(ctx, transform);
  drawGraphBorder(ctx, transform);
}

export { createTransform };
