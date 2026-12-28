/*
 * Copyright (c) 2014 Stefan Marr, mail@stefan-marr.de
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */
// @ts-check

import { intOrBigInt } from '../../lib/platform.js';

import { SBigInteger, SInteger } from '../vmobjects/numbers.js';
import { Primitives } from './Primitives.js';

import { universe } from '../vm/Universe.js';
import { SString } from '../vmobjects/SString.js';
import { notYetImplemented } from '../../lib/assert.js';

function toNumber(val) {
  if (val instanceof SBigInteger) {
    return Number(val.getEmbeddedBigInteger());
  }
  return val.getEmbeddedInteger();
}

function toBigInt(val) {
  if (val instanceof SBigInteger) {
    return val.getEmbeddedBigInteger();
  }
  return BigInt(val.getEmbeddedInteger());
}

function _asString(_frame, args) {
  return args[0].primAsString();
}

/** The square root rounded down, using Newton's method. */
function bigIntSqrt(val) {
  let x = 1n << BigInt(Math.ceil(val.toString(2).length / 2));
  while (true) {
    const next = (x + val / x) / 2n;
    if (next >= x) {
      return x;
    }
    x = next;
  }
}

function _sqrt(_frame, args) {
  const rcvr = args[0];

  if (rcvr instanceof SBigInteger) {
    const val = rcvr.getEmbeddedBigInteger();
    if (val > 0n) {
      const root = bigIntSqrt(val);
      if (root * root === val) {
        return intOrBigInt(root, universe);
      }
    }
    return universe.newDouble(Math.sqrt(Number(val)));
  }

  const res = Math.sqrt(rcvr.getEmbeddedInteger());
  if (res === Math.floor(res)) {
    return universe.newInteger(Math.floor(res));
  }
  return universe.newDouble(res);
}

function _atRandom(_frame, args) {
  return universe.newInteger(Math.floor(args[0].getEmbeddedInteger() * Math.random()));
}

function _plus(_frame, args) {
  return args[0].primAdd(args[1]);
}

function _minus(_frame, args) {
  return args[0].primSubtract(args[1]);
}

function _mult(_frame, args) {
  return args[0].primMultiply(args[1]);
}

function _doubleDiv(_frame, args) {
  return args[0].primDoubleDiv(args[1]);
}

function _intDiv(_frame, args) {
  return args[0].primIntDiv(args[1]);
}

function _mod(_frame, args) {
  return args[0].primModulo(args[1]);
}

function _and(_frame, args) {
  return args[0].primAnd(args[1]);
}

function _equals(_frame, args) {
  return args[0].primEquals(args[1]);
}

function _equalsEquals(_frame, args) {
  return args[0].primEquals(args[1]);
}

function _lessThan(_frame, args) {
  return args[0].primLessThan(args[1]);
}

function _lessThanOrEqual(_frame, args) {
  const isLess = args[0].primLessThan(args[1]);
  return isLess === universe.trueObject ? isLess : args[0].primEquals(args[1]);
}

function _greaterThanOrEqual(_frame, args) {
  return args[0].primLessThan(args[1]) === universe.trueObject ? universe.falseObject : universe.trueObject;
}

function _greaterThan(_frame, args) {
  if (args[0].primLessThan(args[1]) === universe.trueObject) {
    return universe.falseObject;
  }
  return args[0].primEquals(args[1]) === universe.trueObject ? universe.falseObject : universe.trueObject;
}

function _fromString(_frame, args) {
  const param = args[1];
  if (!(param instanceof SString)) {
    return universe.nilObject;
  }

  const i = BigInt(param.getEmbeddedString());
  return intOrBigInt(i, universe);
}

function _leftShift(_frame, args) {
  const r = toNumber(args[1]);
  if (r < 0) {
    universe.errorExit('Negative shift.');
  }

  if (args[0] instanceof SInteger && r < 32) {
    // the result is exact, because it has at most 31 significant bits
    return intOrBigInt(args[0].getEmbeddedInteger() * 2 ** r, universe);
  }

  let result;
  try {
    result = toBigInt(args[0]) << BigInt(r);
  } catch (e) {
    if (e instanceof RangeError) {
      universe.errorExit('Shift too big.');
    }
    throw e;
  }
  return intOrBigInt(result, universe);
}

function _bitXor(_frame, args) {
  const right = args[1];
  const left = args[0];

  if (left instanceof SInteger && right instanceof SInteger) {
    return universe.newInteger(left.getEmbeddedInteger() ^ right.getEmbeddedInteger());
  }

  if (left instanceof SInteger && right instanceof SBigInteger) {
    return intOrBigInt(BigInt(left.getEmbeddedInteger()) ^ right.getEmbeddedBigInteger(), universe);
  }

  if (left instanceof SBigInteger && right instanceof SBigInteger) {
    return intOrBigInt(left.getEmbeddedBigInteger() ^ right.getEmbeddedBigInteger(), universe);
  }

  if (left instanceof SBigInteger && right instanceof SInteger) {
    return intOrBigInt(left.getEmbeddedBigInteger() ^ BigInt(right.getEmbeddedInteger()), universe);
  }

  return notYetImplemented();
}

function _rem(_frame, args) {
  const [left, right] = args;
  if (right instanceof SInteger && right.getEmbeddedInteger() === 0) {
    universe.errorExit('Division by zero.');
  }
  if (left instanceof SInteger && right instanceof SInteger) {
    return universe.newInteger(left.getEmbeddedInteger() % right.getEmbeddedInteger());
  }
  return intOrBigInt(toBigInt(left) % toBigInt(right), universe);
}

function _as32BitUnsignedValue(_frame, args) {
  return args[0].prim32BitUnsignedValue();
}

function _as32BitSignedValue(_frame, args) {
  return args[0].prim32BitSignedValue();
}

/** Negative numbers are treated as 64-bit integers, as in other SOM implementations. */
function _unsignedRightShift(_frame, args) {
  const right = toNumber(args[1]);
  if (right < 0) {
    universe.errorExit('Negative shift.');
  }

  if (args[0] instanceof SInteger && args[0].getEmbeddedInteger() >= 0) {
    return universe.newInteger(right > 31 ? 0 : args[0].getEmbeddedInteger() >>> right);
  }

  const left = toBigInt(args[0]);
  if (right === 0) {
    return args[0];
  }
  return intOrBigInt((left < 0n ? BigInt.asUintN(64, left) : left) >> BigInt(right), universe);
}

function _asDouble(_frame, args) {
  return universe.newDouble(toNumber(args[0]));
}

class IntegerPrimitives extends Primitives {
  installPrimitives() {
    this.installInstancePrimitive('asString', _asString);
    this.installInstancePrimitive('sqrt', _sqrt);
    this.installInstancePrimitive('atRandom', _atRandom);
    this.installInstancePrimitive('+', _plus);
    this.installInstancePrimitive('-', _minus);
    this.installInstancePrimitive('*', _mult);
    this.installInstancePrimitive('//', _doubleDiv);
    this.installInstancePrimitive('/', _intDiv);
    this.installInstancePrimitive('%', _mod);
    this.installInstancePrimitive('&', _and);
    this.installInstancePrimitive('=', _equals);
    this.installInstancePrimitive('==', _equalsEquals, true);
    this.installInstancePrimitive('<', _lessThan);
    this.installInstancePrimitive('<=', _lessThanOrEqual);
    this.installInstancePrimitive('>=', _greaterThanOrEqual);
    this.installInstancePrimitive('>', _greaterThan);
    this.installInstancePrimitive('<<', _leftShift);
    this.installInstancePrimitive('bitXor:', _bitXor);
    this.installInstancePrimitive('rem:', _rem);
    this.installInstancePrimitive('>>>', _unsignedRightShift);

    this.installInstancePrimitive('as32BitUnsignedValue', _as32BitUnsignedValue);
    this.installInstancePrimitive('as32BitSignedValue', _as32BitSignedValue);

    this.installInstancePrimitive('asDouble', _asDouble);

    this.installClassPrimitive('fromString:', _fromString);
  }
}

export const prims = IntegerPrimitives;
