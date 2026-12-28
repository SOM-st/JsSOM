import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getErrorOutput, newObject } from '../somEval.js';

const tests = [
  ['duplicate field', `| a a |`, `Field 'a' has already been defined`],
  ['duplicate class field', `---- | a a |`, `Field 'a' has already been defined`],
  ['duplicate method', `m = () m = ()`, `Method 'm' has already been defined`],
  ['duplicate class method', `---- m = () m = ()`, `Method 'm' has already been defined`],
  ['duplicate argument', `a: x b: x = ()`, `Variable 'x' shadows`],
  ['duplicate block argument', `m = ( [:x :x | x ] )`, `Variable 'x' shadows`],
  ['duplicate local', `m = ( | l l | )`, `Variable 'l' shadows`],
  ['local with the name of an argument', `a: x = ( | x | )`, `Variable 'x' shadows`],
  ['write to unknown field', `m = ( x := 1 )`, `No such field 'x' in class`],
  ['unknown escape sequence', `m = ( 'a\\q' )`, `Unknown escape sequence '\\q'`]
];

describe('ParserErrorTests', () => {
  for (const [name, source, expected] of tests) {
    it(`should report ${name}`, (t) => {
      const output = getErrorOutput(t, () => newObject(source));
      assert.ok(output.includes(expected), output);
    });
  }

  it('should report the location of the error', (t) => {
    const output = getErrorOutput(t, () => newObject(`\n  m = (\n    | l1  l1 | )`));
    assert.match(output, /:3:14: error: Variable 'l1' shadows another of the same name: {5}\| l1 {2}l1 \| \) \)/);
  });

  it('should allow the same names in different scopes', () => {
    newObject('| f | m: x = ( | l | [:x | | l | l := x ]. f := x ) f = ( ^ f ) ---- | f | f = ( ^ f )');
  });
});
