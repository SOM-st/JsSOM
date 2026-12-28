// @ts-check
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
