import type { Preset } from '../types';

export const PRESETS: Preset[] = [
  { label: 'Linear', equation: 'x + y' },
  { label: 'Exponential decay', equation: '-y' },
  { label: 'Logistic growth', equation: 'y * (1 - y)' },
  { label: 'Sinusoidal forcing', equation: 'sin(x) - y' },
  { label: 'Saddle-like', equation: 'x - y' },
  { label: 'Nonlinear', equation: 'x^2 - y' },
];

export const DEFAULT_EQUATION = 'x - y';

export const DEFAULT_BOUNDS = {
  xMin: -5,
  xMax: 5,
  yMin: -5,
  yMax: 5,
};

export const DEFAULT_SETTINGS = {
  gridDensity: 18,
  segmentLength: 14,
  lineThickness: 1.2,
};

export const SOLUTION_COLORS = [
  '#f472b6',
  '#34d399',
  '#fbbf24',
  '#60a5fa',
  '#c084fc',
  '#fb7185',
  '#2dd4bf',
  '#a3e635',
];
