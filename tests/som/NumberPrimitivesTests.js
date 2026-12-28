import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { evalToString, getErrorOutput } from '../somEval.js';

const p100 = '1267650600228229401496703205376'; // 2^100

const values = [
  // results that are small enough again
  [`${p100} - ${p100}`, '0'],
  [`${p100} + -${p100}`, '0'],
  [`${p100} * 0`, '0'],
  [`0 * ${p100}`, '0'],
  [`${p100} / ${p100}`, '1'],
  [`${p100} % ${p100}`, '0'],
  [`${p100} bitXor: ${p100}`, '0'],

  // mixing small and large integers
  [`2 * ${p100}`, '2535301200456458802993406410752'],
  [`5 / ${p100}`, '0'],
  [`5 % ${p100}`, '5'],
  [`${p100} % 3`, '1'],
  [`${p100} % -3`, '-2'],
  [`${p100} rem: 3`, '1'],
  [`5 = ${p100}`, 'false'],
  [`-1 & ${p100}`, p100],

  ['-1 << 31', '-2147483648'],
  ['1 << 100', p100],
  [`(${p100} + 1) << 1`, '2535301200456458802993406410754'],
  [`${p100} >>> 100`, '1'],
  ['1024 >>> 1', '512'],
  ['1 >>> 40', '0'],
  ['-1 >>> 1', '9223372036854775807'],

  [`${p100} sqrt`, '1125899906842624'],
  [`(${p100} + 1) sqrt`, '1125899906842624.0'],

  ['10000000000.7 asInteger', '10000000000'],
  ['-10000000000.7 asInteger', '-10000000000'],
  ['10000000000.7 round', '10000000001'],
  ['10000000000 / 0.5', '20000000000'],

  ['1.0 == 1', 'true'],
  ['1.0 == 1.5', 'false'],
  ['1.0 = nil', 'false'],
  ['1.0 == nil', 'false'],
  ['1.5 hashcode = 1.5 hashcode', 'true'],
  ['1.5 hashcode = 2.5 hashcode', 'false'],
  ['1.0 hashcode = 1 hashcode', 'true']
];

const errors = [
  ['1 / 0', 'Division by zero.'],
  ['1 / 0.0', 'Division by zero.'],
  ['1 % 0', 'Division by zero.'],
  ['1 rem: 0', 'Division by zero.'],
  [`${p100} / 0`, 'Division by zero.'],
  [`${p100} % 0`, 'Division by zero.'],
  ['1 << -1', 'Negative shift.'],
  [`1 << ${p100}`, 'Shift too big.'],
  ['Double PositiveInfinity asInteger', 'Cannot convert Infinity to an Integer.']
];

describe('NumberPrimitivesTests', () => {
  for (const [expression, expected] of values) {
    it(`should evaluate ${expression} to ${expected}`, () => {
      assert.equal(evalToString(expression), expected);
    });
  }

  for (const [expression, expected] of errors) {
    it(`should report an error for ${expression}`, (t) => {
      const output = getErrorOutput(t, () => evalToString(expression));
      assert.ok(output.includes(expected), output);
    });
  }
});
