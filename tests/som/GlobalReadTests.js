import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { newObject, send } from '../somEval.js';
import { universe } from '../../src/som/vm/Universe.js';

describe('GlobalReadTests', () => {
  for (const [position, body] of [
    ['as only expression', '^ MyGlobal'],
    ['in a sequence', '1 + 1. ^ MyGlobal']
  ]) {
    it(`should look up a global by name only once ${position}`, (t) => {
      universe.setGlobal(universe.symbolFor('MyGlobal'), universe.newInteger(1));
      const obj = newObject(`read = ( ${body} )`);
      const lookup = t.mock.method(universe, 'getGlobalsAssociation');

      for (let i = 0; i < 3; i += 1) {
        assert.equal(send(obj, 'read').getEmbeddedInteger(), 1);
      }
      assert.equal(lookup.mock.callCount(), 1);
    });
  }

  it('should see changes to a global after it was cached', () => {
    const name = universe.symbolFor('ChangingGlobal');
    const obj = newObject('read = ( ^ ChangingGlobal )');

    universe.setGlobal(name, universe.newInteger(1));
    assert.equal(send(obj, 'read').getEmbeddedInteger(), 1);

    universe.setGlobal(name, universe.newInteger(2));
    assert.equal(send(obj, 'read').getEmbeddedInteger(), 2);
  });

  it('should not cache an unknown global', () => {
    const obj = newObject('read = ( ^ LateGlobal ) unknownGlobal: name = ( ^ #unknown )');
    assert.equal(send(obj, 'read').getString(), 'unknown');

    universe.setGlobal(universe.symbolFor('LateGlobal'), universe.newInteger(3));
    assert.equal(send(obj, 'read').getEmbeddedInteger(), 3);
  });
});
