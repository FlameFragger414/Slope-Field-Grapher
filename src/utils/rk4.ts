import type { Point, SlopeFunction, ViewBounds } from '../types';

const DEFAULT_STEP = 0.05;
const MAX_STEPS = 8000;
const OUT_OF_BOUNDS_MARGIN = 0.5;

function isOutOfBounds(x: number, y: number, bounds: ViewBounds): boolean {
  return (
    x < bounds.xMin - OUT_OF_BOUNDS_MARGIN ||
    x > bounds.xMax + OUT_OF_BOUNDS_MARGIN ||
    y < bounds.yMin - OUT_OF_BOUNDS_MARGIN ||
    y > bounds.yMax + OUT_OF_BOUNDS_MARGIN
  );
}

function rk4Step(
  x: number,
  y: number,
  h: number,
  slopeFn: SlopeFunction,
): { x: number; y: number } | null {
  const k1 = slopeFn(x, y);
  if (k1 === null) return null;

  const k2 = slopeFn(x + h / 2, y + (h * k1) / 2);
  if (k2 === null) return null;

  const k3 = slopeFn(x + h / 2, y + (h * k2) / 2);
  if (k3 === null) return null;

  const k4 = slopeFn(x + h, y + h * k3);
  if (k4 === null) return null;

  const dy = (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
  return { x: x + h, y: y + dy };
}

function integrateDirection(
  start: Point,
  stepSign: 1 | -1,
  slopeFn: SlopeFunction,
  bounds: ViewBounds,
  stepSize: number = DEFAULT_STEP,
): Point[] {
  const points: Point[] = [{ x: start.x, y: start.y }];
  let { x, y } = start;
  const h = stepSign * stepSize;

  for (let i = 0; i < MAX_STEPS; i++) {
    const next = rk4Step(x, y, h, slopeFn);
    if (!next) break;
    if (isOutOfBounds(next.x, next.y, bounds)) break;

    points.push({ x: next.x, y: next.y });
    x = next.x;
    y = next.y;
  }

  return points;
}

export function integrateSolutionCurve(
  initial: Point,
  slopeFn: SlopeFunction,
  bounds: ViewBounds,
): Point[] {
  const backward = integrateDirection(initial, -1, slopeFn, bounds);
  const forward = integrateDirection(initial, 1, slopeFn, bounds);

  backward.reverse();
  return [...backward.slice(0, -1), ...forward];
}
