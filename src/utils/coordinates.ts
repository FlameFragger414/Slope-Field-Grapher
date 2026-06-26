import type { Point, ViewBounds } from '../types';

export interface GraphPadding {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export const DEFAULT_PADDING: GraphPadding = {
  left: 48,
  right: 24,
  top: 24,
  bottom: 44,
};

export interface CoordinateTransform {
  bounds: ViewBounds;
  graphWidth: number;
  graphHeight: number;
  padding: GraphPadding;
  mathToScreen: (point: Point) => Point;
  screenToMath: (point: Point) => Point;
  isInsideGraph: (screenX: number, screenY: number) => boolean;
}

export function createTransform(
  canvasWidth: number,
  canvasHeight: number,
  bounds: ViewBounds,
  padding: GraphPadding = DEFAULT_PADDING,
): CoordinateTransform {
  const graphWidth = Math.max(canvasWidth - padding.left - padding.right, 1);
  const graphHeight = Math.max(canvasHeight - padding.top - padding.bottom, 1);
  const xSpan = bounds.xMax - bounds.xMin;
  const ySpan = bounds.yMax - bounds.yMin;

  const mathToScreen = (point: Point): Point => ({
    x: padding.left + ((point.x - bounds.xMin) / xSpan) * graphWidth,
    y: padding.top + graphHeight - ((point.y - bounds.yMin) / ySpan) * graphHeight,
  });

  const screenToMath = (point: Point): Point => ({
    x: bounds.xMin + ((point.x - padding.left) / graphWidth) * xSpan,
    y: bounds.yMax - ((point.y - padding.top) / graphHeight) * ySpan,
  });

  const isInsideGraph = (screenX: number, screenY: number): boolean =>
    screenX >= padding.left &&
    screenX <= padding.left + graphWidth &&
    screenY >= padding.top &&
    screenY <= padding.top + graphHeight;

  return {
    bounds,
    graphWidth,
    graphHeight,
    padding,
    mathToScreen,
    screenToMath,
    isInsideGraph,
  };
}

export function zoomBounds(
  bounds: ViewBounds,
  factor: number,
  center?: Point,
): ViewBounds {
  const cx = center?.x ?? (bounds.xMin + bounds.xMax) / 2;
  const cy = center?.y ?? (bounds.yMin + bounds.yMax) / 2;

  const halfX = (bounds.xMax - bounds.xMin) / 2 / factor;
  const halfY = (bounds.yMax - bounds.yMin) / 2 / factor;

  return {
    xMin: cx - halfX,
    xMax: cx + halfX,
    yMin: cy - halfY,
    yMax: cy + halfY,
  };
}

export function formatTick(value: number): string {
  if (Math.abs(value) < 1e-10) return '0';
  if (Number.isInteger(value)) return String(value);
  const rounded = Math.round(value * 100) / 100;
  return String(rounded);
}
