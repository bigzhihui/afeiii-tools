import { evaluate, format, isResultSet } from 'mathjs';

export function evaluateExpression(expression: string) {
  if (!expression.trim()) {
    return { value: '', error: '' };
  }
  try {
    const result = evaluate(expression);
    const values: unknown[] = isResultSet(result) ? result.entries : [result];
    if (!values.length || values.some(value => value === undefined || typeof value === 'function')) {
      return { value: '', error: 'noResult' };
    }
    const value = values.map(item => typeof item === 'number' && Number.isInteger(item)
      ? String(item)
      : format(item, { precision: 14 })).join('\n');
    if (/\b(?:Infinity|NaN)\b/.test(value)) {
      return { value: '', error: 'nonFinite' };
    }
    return { value, error: '' };
  }
  catch {
    return { value: '', error: 'invalid' };
  }
}
