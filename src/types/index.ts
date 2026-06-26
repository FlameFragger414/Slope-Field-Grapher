export interface ViewBounds {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

export interface GraphSettings {
  gridDensity: number;
  segmentLength: number;
  lineThickness: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface SolutionCurve {
  id: string;
  points: Point[];
  initial: Point;
  color: string;
}

export interface Preset {
  label: string;
  equation: string;
}

export type SlopeFunction = (x: number, y: number) => number | null;
