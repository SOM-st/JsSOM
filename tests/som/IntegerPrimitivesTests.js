import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { evalToString } from '../somEval.js';
import { universe } from '../../src/som/vm/Universe.js';

const big = '100000000000';
const bigger = '200000000000';

// left, right, <=, >=, >
const tests = [
  ['1', '2', true, false, false],
  ['2', '2', true, true, false],
  ['3', '2', false, true, true],
  ['-3', '2', true, false, false],

  ['1', '1.5', true, false, false],
  ['2', '2.0', true, true, false],
  ['2', '1.5', false, true, true],

  ['1', big, true, false, false],
  [big, bigger, true, false, false],
  [big, big, true, true, false],
  [bigger, big, false, true, true],

  // same results as the definitions in Integer.som, which negate #< and #=
  ['1', '(0 // 0)', false, true, true]
];

describe('IntegerPrimitivesTests', () => {
  for (const selector of ['<=', '>=', '>']) {
    it(`should implement #${selector} as primitive`, () => {
      assert.ok(universe.integerClass.lookupInvokable(universe.symbolFor(selector)).isPrimitive());
    });
  }

  for (const [left, right, lessOrEqual, greaterOrEqual, greater] of tests) {
    it(`should compare ${left} with ${right}`, () => {
      assert.equal(evalToString(`${left} <= ${right}`), `${lessOrEqual}`);
      assert.equal(evalToString(`${left} >= ${right}`), `${greaterOrEqual}`);
      assert.equal(evalToString(`${left} > ${right}`), `${greater}`);
    });
  }
});
