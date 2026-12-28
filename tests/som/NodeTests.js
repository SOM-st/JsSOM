import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { newObject, send } from '../somEval.js';
import { universe } from '../../src/som/vm/Universe.js';
import { Node } from '../../src/som/interpreter/Node.js';
import { LiteralNode } from '../../src/som/interpreter/LiteralNode.js';
import { SClass } from '../../src/som/vmobjects/SClass.js';
import { SMethod } from '../../src/som/vmobjects/SInvokable.js';

/** Check all nodes below parent, including the ones in nested block methods. Returns the number of nodes. */
function checkChildren(parent) {
  let count = 0;
  for (const [prop, value] of Object.entries(parent)) {
    if (prop === 'parent') {
      continue;
    }

    if (value instanceof SMethod) {
      count += checkChildren(value);
      continue;
    }

    for (const child of Array.isArray(value) ? value : [value]) {
      if (child instanceof Node) {
        const name = `${parent.constructor.name}.${prop}`;
        assert.match(prop, Array.isArray(value) ? /^children_/ : /^child_/, `${name} is not named as child`);
        assert.equal(child.parent, parent, `${name} has the wrong parent`);
        count += 1 + checkChildren(child);
      }
    }
  }
  return count;
}

function checkMethods(clazz) {
  let count = 0;
  for (const method of clazz.getInstanceInvokables().getIndexableFields()) {
    if (method instanceof SMethod) {
      count += checkChildren(method);
    }
  }
  return count;
}

function checkClass(clazz) {
  return checkMethods(clazz) + checkMethods(clazz.getClass());
}

function getBody(obj, selector) {
  return obj.getClass().lookupInvokable(universe.symbolFor(selector)).child_body;
}

describe('NodeTests', () => {
  it('should set the parent of all nodes in the core library', () => {
    let count = 0;
    for (const assoc of Object.values(universe.globals)) {
      if (assoc.getValue() instanceof SClass) {
        count += checkClass(assoc.getValue());
      }
    }
    assert.ok(count > 1000, `only found ${count} nodes`);
  });

  it('should set the parent for all kinds of nodes, also after execution', () => {
    const obj = newObject(`
      | field |
      arg: a = ( | l | l := a. field := l. a := field. ^ a )
      nonLocal = ( #(1 2) do: [:e | field := e. [ ^ e ] value ]. ^ nil )
      superSend = ( super hashcode. ^ super == nil )
      control: b = ( b ifTrue: [ nil ] ifFalse: [ false ]. ^ b and: [ b or: [ true ] ] )
      global = ( nil. true. ^ [ nil ] value )
      empty = ( )`);
    checkClass(obj.getClass());

    send(obj, 'arg:', universe.nilObject);
    send(obj, 'nonLocal');
    send(obj, 'superSend');
    send(obj, 'control:', universe.trueObject);
    send(obj, 'control:', universe.falseObject);
    send(obj, 'global');
    send(obj, 'empty');
    checkClass(obj.getClass());
  });

  it('should be possible to replace the body of a method repeatedly', () => {
    const obj = newObject('test = ( ^ 1 )');

    for (let i = 2; i < 4; i += 1) {
      getBody(obj, 'test').replace(new LiteralNode(universe.newInteger(i), null));
      assert.equal(send(obj, 'test').getEmbeddedInteger(), i);
    }
  });

  it('should be possible to replace a node in a sequence', () => {
    const obj = newObject('test = ( 1. ^ 2 )');

    getBody(obj, 'test').children_exprs[1].replace(new LiteralNode(universe.newInteger(3), null));
    assert.equal(send(obj, 'test').getEmbeddedInteger(), 3);
  });

  it('should fail to replace a node without parent', () => {
    const node = new LiteralNode(universe.nilObject, null);
    assert.throws(() => node.replace(new LiteralNode(universe.nilObject, null)));
  });
});
