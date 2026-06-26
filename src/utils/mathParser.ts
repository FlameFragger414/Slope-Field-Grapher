import { create, all } from 'mathjs';
import type { SlopeFunction } from '../types';

const math = create(all);

export function validateExpression(expression: string): string | null {
  const trimmed = expression.trim();
  if (!trimmed) {
    return 'Enter an expression for f(x, y).';
  }

  try {
    const node = math.parse(trimmed);
    const compiled = node.compile();

    const testPoints = [
      { x: 0, y: 0 },
      { x: 1, y: 1 },
      { x: -1, y: 2 },
    ];

    for (const { x, y } of testPoints) {
      const result = compiled.evaluate({ x, y });
      if (typeof result !== 'number') {
        return 'Expression must evaluate to a number.';
      }
      if (Number.isNaN(result)) {
        return 'Expression produced NaN at a sample point.';
      }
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
