import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { evalToString, getErrorOutput } from '../somEval.js';

const errors = [
  ['(Array new: 3) at: 0', 'Index 0 not valid for array of length 3.'],
  ['(Array new: 3) at: 4', 'Index 4 not valid for array of length 3.'],
  ['(Array new: 3) at: 0 put: 1', 'Index 0 not valid for array of length 3.'],
  ['(Array new: 3) at: 4 put: 1', 'Index 4 not valid for array of length 3.'],
  ['self instVarAt: 1', 'Index 1 not valid for array of length 0.'],
  ['self instVarAt: 1 put: 1', 'Index 1 not valid for array of length 0.'],
  ['self instVarNamed: #x', `No such field 'x' in class TestClass`]
];

describe('IndexCheckTests', () => {
  for (const [expression, expected] of errors) {
    it(`should report an error for ${expression}`, (t) => {
      const output = getErrorOutput(t, () => evalToString(expression));
      assert.ok(output.includes(expected), output);
    });
  }

  it('should not be possible to change the fields of a class reflectively', () => {
    assert.equal(evalToString('[ Pair fields at: 1 put: #z. Pair fields at: 1 ] value'), 'key');
  });
});
