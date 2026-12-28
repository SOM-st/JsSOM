import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { evalSom, evalToString } from '../somEval.js';
import { universe } from '../../src/som/vm/Universe.js';

describe('StringPrimitivesTests', () => {
  for (const selector of ['charAt:', 'substringFrom:to:']) {
    it(`should implement #${selector} as primitive`, () => {
      assert.ok(universe.stringClass.lookupInvokable(universe.symbolFor(selector)).isPrimitive());
    });
  }

  for (const [expression, expected] of [
    [`'abc' charAt: 1`, 'a'],
    [`'abc' charAt: 3`, 'c'],
    [`#abc charAt: 2`, 'b'],
    [`'abc' substringFrom: 1 to: 3`, 'abc'],
    [`'abc' substringFrom: 2 to: 2`, 'b']
  ]) {
    it(`should evaluate ${expression} to ${expected}`, () => {
      assert.equal(evalToString(expression), expected);
    });
  }

  for (const [expression, start, end] of [
    [`'abc' charAt: 0`, 0, 0],
    [`'abc' charAt: 4`, 4, 4],
    [`'' charAt: 1`, 1, 1],
    [`'abc' substringFrom: 0 to: 2`, 0, 2],
    [`'abc' substringFrom: 2 to: 4`, 2, 4],
    [`'abc' substringFrom: 3 to: 2`, 3, 2]
  ]) {
    it(`should report an error for ${expression}`, (t) => {
      let output = '';
      const capture = (msg) => {
        output += msg;
      };
      t.mock.method(universe, 'print', capture);
      t.mock.method(universe, 'println', capture);

      // #error: exits with error code 1
      assert.throws(
        () => evalSom(expression),
        (e) => e.getExitCode() === 1
      );
      assert.ok(output.includes(`out of its bounds (start: ${start} end: ${end} length: `), output);
    });
  }
});
