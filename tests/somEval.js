// @ts-check
import assert from 'node:assert/strict';
import { universe } from '../src/som/vm/Universe.js';
import { compileClassString } from '../src/som/compiler/SourcecodeCompiler.js';

universe.setAvoidExit(true);
universe.setupClassPath('core-lib/Smalltalk');
universe.initializeObjectSystem();

/** Compile a class with the given methods, and return a new instance of it. */
export function newObject(methods) {
  const clazz = compileClassString(`TestClass = ( ${methods} )`, null, universe);
  universe.setGlobal(clazz.getName(), clazz); // needed for super sends
  return universe.newInstance(clazz);
}

/** Send a message to the given SOM object. */
export function send(rcvr, selector, ...args) {
  return rcvr.send(selector, null, [rcvr, ...args]);
}

/** Evaluate a SOM expression, and return the resulting SOM object. */
export function evalSom(expression) {
  return send(newObject(`run = ( ^ ${expression} )`), 'run');
}

/** Evaluate a SOM expression, and return the result of sending it #asString. */
export function evalToString(expression) {
  return send(evalSom(expression), 'asString').getEmbeddedString();
}

/** Run the function, check that it exits with an error, and return the error output. */
export function getErrorOutput(t, fn) {
  let output = '';
  t.mock.method(universe, 'errorPrintln', (msg) => {
    output += msg;
  });

  let exitCode = null;
  try {
    fn();
  } catch (e) {
    if (!('getExitCode' in e)) {
      throw e;
    }
    exitCode = e.getExitCode();
  }
  assert.equal(exitCode, 1, `expected an error exit, but got ${exitCode}`);
  return output;
}
