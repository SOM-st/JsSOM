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
import { Sym } from '../som/compiler/Symbol.js';

export class IllegalStateException {
  constructor(msg) {
    this.msg = msg;

    // Use V8's native method if available, otherwise fallback
    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, IllegalStateException);
    } else {
      this.stack = new Error().stack;
    }
  }

  getMessage() {
    return this.msg;
  }
}

function printableSymbol(sym) {
  return sym === Sym.Integer || sym === Sym.Double || sym >= Sym.STString;
}

export class ParseError {
  constructor(message, expected, parser) {
    this.message = message;
    this.expected = expected;

    this.sourceCoordinate = parser.getCoordinate();
    this.text = parser.getText();
    this.currentLine = parser.getLexer().getCurrentLine();
    this.fileName = parser.getFileName();
    this.found = parser.getSym();
  }

  expectedSymbolAsString() {
    return Sym.toString(this.expected);
  }

  toString() {
    let msg = `%(file)s:%(line)d:%(column)d: error: ${this.message}`;
    let foundStr;
    if (printableSymbol(this.found)) {
      foundStr = `${Sym.toString(this.found)} (${this.text})`;
    } else {
      foundStr = Sym.toString(this.found);
    }
    msg += `: ${this.currentLine}`;
    const expectedStr = this.expectedSymbolAsString();

    msg = msg.replace('%(file)s', this.fileName);
    msg = msg.replace('%(line)d', this.sourceCoordinate.startLine);
    msg = msg.replace('%(column)d', this.sourceCoordinate.startColumn);
    msg = msg.replace('%(expected)s', expectedStr);
    msg = msg.replace('%(found)s', foundStr);
    return msg;
  }
}

export class ParseErrorWithSymbolList extends ParseError {
  expectedSymbolAsString() {
    let sb = '';
    let deliminator = '';

    for (const s of this.expected) {
      sb += deliminator;
      sb += s;
      deliminator = ', ';
    }
    return sb;
  }
}

export class RuntimeException {
  constructor(msg) {
    this.msg = msg;

    // Use V8's native method if available, otherwise fallback
    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, RuntimeException);
    } else {
      this.stack = new Error().stack;
    }
  }

  getMessage() {
    return this.msg;
  }
}
