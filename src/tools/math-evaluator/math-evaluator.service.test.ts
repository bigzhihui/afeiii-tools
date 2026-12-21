import { expect, it } from 'vitest';
import { evaluateExpression } from './math-evaluator.service';

it('formats math results without leaking internal object fields', () => {
  expect(evaluateExpression('sqrt(3^2 + 4^2)').value).toBe('5');
  expect(evaluateExpression('0.1 + 0.2').value).toBe('0.3');
  expect(evaluateExpression('2 cm to mm').value).toBe('20 mm');
  expect(evaluateExpression('a=2\na^2').value).toBe('2\n4');
  expect(evaluateExpression('sqrt(-1)').value).toBe('i');
  expect(evaluateExpression('10-10').value).toBe('0');
});

it('reports invalid, suppressed and non-finite answers separately', () => {
  expect(evaluateExpression('2+').error).toBe('invalid');
  expect(evaluateExpression('1/0').error).toBe('nonFinite');
  expect(evaluateExpression('0/0').error).toBe('nonFinite');
  expect(evaluateExpression('2+2;').error).toBe('noResult');
  expect(evaluateExpression('  ')).toEqual({ value: '', error: '' });
});
