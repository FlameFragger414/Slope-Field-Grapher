import { create, all } from 'mathjs';
import type { SlopeFunction } from '../types';

// Full math.js function set (trig, log, exp, hyperbolic, statistics, etc.)
const math = create(all);

const VALIDATION_SAMPLE_POINTS = [
  { x: 1, y: 2 },
  { x: 2, y: 3 },
  { x: -1, y: 2 },
] as const;

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function validateExpression(expression: string): string | null {
  const trimmed = expression.trim();
  if (!trimmed) {
    return 'Enter an expression for f(x, y).';
  }

  try {
    const node = math.parse(trimmed);
    const compiled = node.compile();

    let hasFiniteResult = false;

    for (const { x, y } of VALIDATION_SAMPLE_POINTS) {
      const result = compiled.evaluate({ x, y });
      if (isFiniteNumber(result)) {
        hasFiniteResult = true;
      }
      // NaN/Infinity at singularities (e.g. division by zero) are valid; graph skips them.
    }

    if (!hasFiniteResult) {
      return 'Expression must evaluate to a finite number at some sample point.';
    }

    return null;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid expression.';
    return message.replace(/^Syntax error: /, '');
  }
}

export function createSlopeFunction(expression: string): SlopeFunction {
  const trimmed = expression.trim();
  const compiled = math.parse(trimmed).compile();

  return (x: number, y: number): number | null => {
    try {
      const result = compiled.evaluate({ x, y });
      if (typeof result !== 'number' || !Number.isFinite(result)) {
        return null;
      }
      return result;
    } catch {
      return null;
    }
  };
}
