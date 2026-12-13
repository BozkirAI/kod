import type { PythonRunResult, PythonTraceFrame, PythonVariable } from '../types';

type PyTokenType =
  | 'INDENT'
  | 'DEDENT'
  | 'NEWLINE'
  | 'EOF'
  | 'NAME'
  | 'NUMBER'
  | 'STRING'
  | 'FSTRING'
  | 'OP'
  | 'PUNCT';

interface PyToken {
  type: PyTokenType;
  value: string;
  line: number;
}

const PY_KEYWORDS = new Set([
  'def', 'return', 'if', 'elif', 'else', 'for', 'in', 'while',
  'break', 'continue', 'pass', 'and', 'or', 'not', 'is',
  'True', 'False', 'None', 'lambda'
]);

const TWO_CHAR_OPS = new Set([
  '==', '!=', '<=', '>=', '//', '**', '+=', '-=', '*=', '/=', '%=', '->'
]);
const THREE_CHAR_OPS = new Set(['//=', '**=']);

function tokenizePython(code: string): PyToken[] {
  const lines = code.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const tokens: PyToken[] = [];
  const indentStack: number[] = [0];
  let parenDepth = 0;

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const lineNum = lineIdx + 1;
    const raw = lines[lineIdx];

    // Check blank or comment-only line
    const stripped = raw.trim();
    if (stripped === '' || stripped.startsWith('#')) {
      continue;
    }

    // Handle indentation only when outside (), [], {}
    let col = 0;
    if (parenDepth === 0) {
      let indent = 0;
      while (col < raw.length && (raw[col] === ' ' || raw[col] === '\t')) {
        indent += raw[col] === '\t' ? 4 : 1;
        col++;
      }
      const top = indentStack[indentStack.length - 1];
      if (indent > top) {
        indentStack.push(indent);
        tokens.push({ type: 'INDENT', value: '', line: lineNum });
      } else if (indent < top) {
        while (indentStack.length > 1 && indentStack[indentStack.length - 1] > indent) {
          indentStack.pop();
          tokens.push({ type: 'DEDENT', value: '', line: lineNum });
        }
        if (indentStack[indentStack.length - 1] !== indent) {
          throw new PyError('Girinti (indentation) hizası tutarsız.', lineNum);
        }
      }
    }

    while (col < raw.length) {
      const ch = raw[col];
      if (ch === ' ' || ch === '\t') {
        col++;
        continue;
      }
      if (ch === '#') {
        break;
      }

      // f-string or regular string
      if (
        (ch === 'f' || ch === 'F') &&
        (raw[col + 1] === '"' || raw[col + 1] === "'")
      ) {
        col++;
        const quote = raw[col];
        col++;
        let str = '';
        let closed = false;
        while (col < raw.length) {
          if (raw[col] === '\\' && col + 1 < raw.length) {
            const esc = raw[col + 1];
            str += esc === 'n' ? '\n' : esc === 't' ? '\t' : esc;
            col += 2;
          } else if (raw[col] === quote) {
            col++;
            closed = true;
            break;
          } else {
            str += raw[col++];
          }
        }
        if (!closed) throw new PyError('Kapatılmamış f-string metni.', lineNum);
        tokens.push({ type: 'FSTRING', value: str, line: lineNum });
        continue;
      }

      if (ch === '"' || ch === "'") {
        const triple = raw.slice(col, col + 3) === ch.repeat(3);
        const quote = triple ? ch.repeat(3) : ch;
        col += quote.length;
        let str = '';
        let closed = false;
        while (col < raw.length) {
          if (!triple && raw[col] === '\\' && col + 1 < raw.length) {
            const esc = raw[col + 1];
            str += esc === 'n' ? '\n' : esc === 't' ? '\t' : esc === 'r' ? '\r' : esc;
            col += 2;
          } else if (raw.slice(col, col + quote.length) === quote) {
            col += quote.length;
            closed = true;
            break;
          } else {
            str += raw[col++];
          }
        }
        if (!closed) throw new PyError('Kapatılmamış metin (string) tırnağı.', lineNum);
        tokens.push({ type: 'STRING', value: str, line: lineNum });
        continue;
      }

      // Number
      if (/[0-9]/.test(ch)) {
        let num = '';
        while (col < raw.length && /[0-9._]/.test(raw[col])) {
          num += raw[col++];
        }
        tokens.push({ type: 'NUMBER', value: num.replace(/_/g, ''), line: lineNum });
        continue;
      }

      // Identifier / keyword
      if (/[A-Za-z_çğıöşüÇĞİÖŞÜ]/.test(ch)) {
        let name = '';
        while (col < raw.length && /[A-Za-z0-9_çğıöşüÇĞİÖŞÜ]/.test(raw[col])) {
          name += raw[col++];
        }
        tokens.push({ type: 'NAME', value: name, line: lineNum });
        continue;
      }

      // 3-char / 2-char operators
      const three = raw.slice(col, col + 3);
      if (THREE_CHAR_OPS.has(three)) {
        tokens.push({ type: 'OP', value: three, line: lineNum });
        col += 3;
        continue;
      }
      const two = raw.slice(col, col + 2);
      if (TWO_CHAR_OPS.has(two)) {
        tokens.push({ type: 'OP', value: two, line: lineNum });
        col += 2;
        continue;
      }

      if ('+-*/%=<>'.includes(ch)) {
        tokens.push({ type: 'OP', value: ch, line: lineNum });
        col++;
        continue;
      }

      if ('()[]{}:,.'.includes(ch)) {
        if ('([{'.includes(ch)) parenDepth++;
        if (')]}'.includes(ch)) parenDepth = Math.max(0, parenDepth - 1);
        tokens.push({ type: 'PUNCT', value: ch, line: lineNum });
        col++;
        continue;
      }

      throw new PyError(`Beklenmeyen karakter: "${ch}"`, lineNum);
    }

    if (parenDepth === 0) {
      tokens.push({ type: 'NEWLINE', value: '\n', line: lineNum });
    }
  }

  while (indentStack.length > 1) {
    indentStack.pop();
    tokens.push({ type: 'DEDENT', value: '', line: lines.length });
  }
  tokens.push({ type: 'EOF', value: '', line: lines.length });
  return tokens;
}

class PyError extends Error {
  line?: number;
  constructor(message: string, line?: number) {
    super(message);
    this.line = line;
  }
}

// AST nodes
type PyExpr =
  | { kind: 'num'; value: number; line: number }
  | { kind: 'str'; value: string; line: number }
  | { kind: 'fstr'; raw: string; line: number }
  | { kind: 'bool'; value: boolean; line: number }
  | { kind: 'none'; line: number }
  | { kind: 'name'; name: string; line: number }
  | { kind: 'list'; items: PyExpr[]; line: number }
  | { kind: 'tuple'; items: PyExpr[]; line: number }
  | { kind: 'dict'; entries: { key: PyExpr; value: PyExpr }[]; line: number }
  | { kind: 'listcomp'; expr: PyExpr; target: string; iter: PyExpr; cond?: PyExpr; line: number }
  | { kind: 'unary'; op: string; expr: PyExpr; line: number }
  | { kind: 'binary'; op: string; left: PyExpr; right: PyExpr; line: number }
  | { kind: 'ternary'; cond: PyExpr; thenExpr: PyExpr; elseExpr: PyExpr; line: number }
  | { kind: 'call'; callee: PyExpr; args: PyExpr[]; kwargs: { name: string; value: PyExpr }[]; line: number }
  | { kind: 'attr'; obj: PyExpr; attr: string; line: number }
  | { kind: 'index'; obj: PyExpr; index: PyExpr; line: number }
  | { kind: 'slice'; obj: PyExpr; start?: PyExpr; stop?: PyExpr; step?: PyExpr; line: number };

type PyStmt =
  | { kind: 'expr'; expr: PyExpr; line: number }
  | { kind: 'assign'; target: PyExpr; value: PyExpr; op?: string; line: number }
  | { kind: 'if'; branches: { cond: PyExpr; body: PyStmt[] }[]; elseBody?: PyStmt[]; line: number }
  | { kind: 'for'; targets: string[]; iter: PyExpr; body: PyStmt[]; line: number }
  | { kind: 'while'; cond: PyExpr; body: PyStmt[]; line: number }
  | { kind: 'def'; name: string; params: { name: string; defaultExpr?: PyExpr }[]; body: PyStmt[]; line: number }
  | { kind: 'return'; value?: PyExpr; line: number }
  | { kind: 'break'; line: number }
  | { kind: 'continue'; line: number }
  | { kind: 'pass'; line: number };

class PyParser {
  private tokens: PyToken[];
  private pos = 0;

  constructor(tokens: PyToken[]) {
    this.tokens = tokens;
  }

  private peek(offset = 0): PyToken {
    return this.tokens[this.pos + offset] ?? { type: 'EOF', value: '', line: 0 };
  }

  private consume(): PyToken {
    return this.tokens[this.pos++] ?? { type: 'EOF', value: '', line: 0 };
  }

  private match(type: PyTokenType, value?: string): boolean {
    const t = this.peek();
    if (t.type === type && (value === undefined || t.value === value)) {
      this.pos++;
      return true;
    }
    return false;
  }

  private expect(type: PyTokenType, value?: string): PyToken {
    const t = this.peek();
    if (t.type === type && (value === undefined || t.value === value)) {
      this.pos++;
      return t;
    }
    throw new PyError(
      `"${value ?? type}" beklendi, ancak "${t.value || t.type}" bulundu.`,
      t.line
    );
  }

  parseProgram(): PyStmt[] {
    const stmts: PyStmt[] = [];
    while (this.peek().type !== 'EOF') {
      if (this.match('NEWLINE')) continue;
      stmts.push(this.parseStmt());
    }
    return stmts;
  }

  private parseBlock(): PyStmt[] {
    this.expect('PUNCT', ':');
    if (this.peek().type !== 'NEWLINE') {
      // Single-line suite
      const single = this.parseSimpleStmt();
      this.match('NEWLINE');
      return [single];
    }
    this.expect('NEWLINE');
    this.expect('INDENT');
    const stmts: PyStmt[] = [];
    while (this.peek().type !== 'DEDENT' && this.peek().type !== 'EOF') {
      if (this.match('NEWLINE')) continue;
      stmts.push(this.parseStmt());
    }
    this.match('DEDENT');
    return stmts;
  }

  private parseStmt(): PyStmt {
    const t = this.peek();
    if (t.type === 'NAME') {
      if (t.value === 'if') return this.parseIf();
      if (t.value === 'for') return this.parseFor();
      if (t.value === 'while') return this.parseWhile();
      if (t.value === 'def') return this.parseDef();
    }
    const stmt = this.parseSimpleStmt();
    this.match('NEWLINE');
    return stmt;
  }

  private parseSimpleStmt(): PyStmt {
    const t = this.peek();
    if (t.type === 'NAME') {
      if (t.value === 'return') {
        this.consume();
        if (this.peek().type === 'NEWLINE' || this.peek().type === 'EOF' || this.peek().type === 'DEDENT') {
          return { kind: 'return', line: t.line };
        }
        return { kind: 'return', value: this.parseTupleOrExpr(), line: t.line };
      }
      if (t.value === 'break') {
        this.consume();
        return { kind: 'break', line: t.line };
      }
      if (t.value === 'continue') {
        this.consume();
        return { kind: 'continue', line: t.line };
      }
      if (t.value === 'pass') {
        this.consume();
        return { kind: 'pass', line: t.line };
      }
    }

    const left = this.parseTupleOrExpr();
    const next = this.peek();
    if (
      next.type === 'OP' &&
      ['=', '+=', '-=', '*=', '/=', '//=', '%=', '**='].includes(next.value)
    ) {
      const op = this.consume().value;
      const value = this.parseTupleOrExpr();
      return {
        kind: 'assign',
        target: left,
        value,
        op: op === '=' ? undefined : op,
        line: t.line
      };
    }
    return { kind: 'expr', expr: left, line: t.line };
  }

  private parseIf(): PyStmt {
    const line = this.expect('NAME', 'if').line;
    const branches: { cond: PyExpr; body: PyStmt[] }[] = [];
    const cond = this.parseExpr();
    const body = this.parseBlock();
    branches.push({ cond, body });

    while (this.peek().type === 'NAME' && this.peek().value === 'elif') {
      this.consume();
      const elifCond = this.parseExpr();
      const elifBody = this.parseBlock();
      branches.push({ cond: elifCond, body: elifBody });
    }

    let elseBody: PyStmt[] | undefined;
    if (this.peek().type === 'NAME' && this.peek().value === 'else') {
      this.consume();
      elseBody = this.parseBlock();
    }
    return { kind: 'if', branches, elseBody, line };
  }

  private parseFor(): PyStmt {
    const line = this.expect('NAME', 'for').line;
    const targets: string[] = [this.expect('NAME').value];
    while (this.match('PUNCT', ',')) {
      targets.push(this.expect('NAME').value);
    }
    this.expect('NAME', 'in');
    const iter = this.parseExpr();
    const body = this.parseBlock();
    return { kind: 'for', targets, iter, body, line };
  }

  private parseWhile(): PyStmt {
    const line = this.expect('NAME', 'while').line;
    const cond = this.parseExpr();
    const body = this.parseBlock();
    return { kind: 'while', cond, body, line };
  }

  private parseDef(): PyStmt {
    const line = this.expect('NAME', 'def').line;
    const name = this.expect('NAME').value;
    this.expect('PUNCT', '(');
    const params: { name: string; defaultExpr?: PyExpr }[] = [];
    if (!this.match('PUNCT', ')')) {
      do {
        const pName = this.expect('NAME').value;
        let defaultExpr: PyExpr | undefined;
        if (this.match('OP', '=')) {
          defaultExpr = this.parseExpr();
        }
        params.push({ name: pName, defaultExpr });
      } while (this.match('PUNCT', ','));
      this.expect('PUNCT', ')');
    }
    const body = this.parseBlock();
    return { kind: 'def', name, params, body, line };
  }

  private parseTupleOrExpr(): PyExpr {
    const first = this.parseExpr();
    if (this.peek().type === 'PUNCT' && this.peek().value === ',') {
      const items: PyExpr[] = [first];
      while (this.match('PUNCT', ',')) {
        if (
          this.peek().type === 'NEWLINE' ||
          this.peek().type === 'EOF' ||
          this.peek().type === 'OP'
        ) {
          break;
        }
        items.push(this.parseExpr());
      }
      return { kind: 'tuple', items, line: first.line };
    }
    return first;
  }

  parseExpr(): PyExpr {
    const expr = this.parseOr();
    if (this.peek().type === 'NAME' && this.peek().value === 'if') {
      const line = this.consume().line;
      const cond = this.parseOr();
      this.expect('NAME', 'else');
      const elseExpr = this.parseExpr();
      return { kind: 'ternary', cond, thenExpr: expr, elseExpr, line };
    }
    return expr;
  }

  private parseOr(): PyExpr {
    let left = this.parseAnd();
    while (this.peek().type === 'NAME' && this.peek().value === 'or') {
      const line = this.consume().line;
      const right = this.parseAnd();
      left = { kind: 'binary', op: 'or', left, right, line };
    }
    return left;
  }

  private parseAnd(): PyExpr {
    let left = this.parseNot();
    while (this.peek().type === 'NAME' && this.peek().value === 'and') {
      const line = this.consume().line;
      const right = this.parseNot();
      left = { kind: 'binary', op: 'and', left, right, line };
    }
    return left;
  }

  private parseNot(): PyExpr {
    if (this.peek().type === 'NAME' && this.peek().value === 'not') {
      const line = this.consume().line;
      return { kind: 'unary', op: 'not', expr: this.parseNot(), line };
    }
    return this.parseComparison();
  }

  private parseComparison(): PyExpr {
    let left = this.parseAdd();
    while (true) {
      const t = this.peek();
      let op: string | null = null;
      if (t.type === 'OP' && ['==', '!=', '<', '<=', '>', '>='].includes(t.value)) {
        op = this.consume().value;
      } else if (t.type === 'NAME' && t.value === 'in') {
        this.consume();
        op = 'in';
      } else if (
        t.type === 'NAME' &&
        t.value === 'not' &&
        this.peek(1).type === 'NAME' &&
        this.peek(1).value === 'in'
      ) {
        this.consume();
        this.consume();
        op = 'not in';
      } else if (t.type === 'NAME' && t.value === 'is') {
        this.consume();
        if (this.peek().type === 'NAME' && this.peek().value === 'not') {
          this.consume();
          op = 'is not';
        } else {
          op = 'is';
        }
      }
      if (!op) break;
      const right = this.parseAdd();
      left = { kind: 'binary', op, left, right, line: t.line };
    }
    return left;
  }

  private parseAdd(): PyExpr {
    let left = this.parseMul();
    while (this.peek().type === 'OP' && (this.peek().value === '+' || this.peek().value === '-')) {
      const t = this.consume();
      left = { kind: 'binary', op: t.value, left, right: this.parseMul(), line: t.line };
    }
    return left;
  }

  private parseMul(): PyExpr {
    let left = this.parseUnary();
    while (
      this.peek().type === 'OP' &&
      ['*', '/', '//', '%'].includes(this.peek().value)
    ) {
      const t = this.consume();
      left = { kind: 'binary', op: t.value, left, right: this.parseUnary(), line: t.line };
    }
    return left;
  }

  private parseUnary(): PyExpr {
    const t = this.peek();
    if (t.type === 'OP' && (t.value === '-' || t.value === '+')) {
      this.consume();
      return { kind: 'unary', op: t.value, expr: this.parseUnary(), line: t.line };
    }
    return this.parsePower();
  }

  private parsePower(): PyExpr {
    let left = this.parsePostfix();
    if (this.peek().type === 'OP' && this.peek().value === '**') {
      const t = this.consume();
      const right = this.parseUnary();
      left = { kind: 'binary', op: '**', left, right, line: t.line };
    }
    return left;
  }

  private parsePostfix(): PyExpr {
    let expr = this.parsePrimary();
    while (true) {
      if (this.match('PUNCT', '(')) {
        const args: PyExpr[] = [];
        const kwargs: { name: string; value: PyExpr }[] = [];
        if (!this.match('PUNCT', ')')) {
          do {
            if (this.peek().type === 'PUNCT' && this.peek().value === ')') break;
            if (
              this.peek().type === 'NAME' &&
              this.peek(1).type === 'OP' &&
              this.peek(1).value === '='
            ) {
              const name = this.consume().value;
              this.consume();
              kwargs.push({ name, value: this.parseExpr() });
            } else {
              args.push(this.parseExpr());
            }
          } while (this.match('PUNCT', ','));
          this.expect('PUNCT', ')');
        }
        expr = { kind: 'call', callee: expr, args, kwargs, line: expr.line };
      } else if (this.match('PUNCT', '.')) {
        const attr = this.expect('NAME').value;
        expr = { kind: 'attr', obj: expr, attr, line: expr.line };
      } else if (this.match('PUNCT', '[')) {
        let start: PyExpr | undefined;
        let stop: PyExpr | undefined;
        let step: PyExpr | undefined;
        let isSlice = false;

        if (!this.match('PUNCT', ':')) {
          start = this.parseExpr();
          if (this.match('PUNCT', ':')) {
            isSlice = true;
          }
        } else {
          isSlice = true;
        }

        if (isSlice) {
          if (
            !(this.peek().type === 'PUNCT' && (this.peek().value === ':' || this.peek().value === ']'))
          ) {
            stop = this.parseExpr();
          }
          if (this.match('PUNCT', ':')) {
            if (!(this.peek().type === 'PUNCT' && this.peek().value === ']')) {
              step = this.parseExpr();
            }
          }
          this.expect('PUNCT', ']');
          expr = { kind: 'slice', obj: expr, start, stop, step, line: expr.line };
        } else {
          this.expect('PUNCT', ']');
          expr = { kind: 'index', obj: expr, index: start!, line: expr.line };
        }
      } else {
        break;
      }
    }
    return expr;
  }

  private parsePrimary(): PyExpr {
    const t = this.peek();
    if (t.type === 'NUMBER') {
      this.consume();
      return { kind: 'num', value: Number(t.value), line: t.line };
    }
    if (t.type === 'STRING') {
      this.consume();
      return { kind: 'str', value: t.value, line: t.line };
    }
    if (t.type === 'FSTRING') {
      this.consume();
      return { kind: 'fstr', raw: t.value, line: t.line };
    }
    if (t.type === 'NAME') {
      if (t.value === 'True') {
        this.consume();
        return { kind: 'bool', value: true, line: t.line };
      }
      if (t.value === 'False') {
        this.consume();
        return { kind: 'bool', value: false, line: t.line };
      }
      if (t.value === 'None') {
        this.consume();
        return { kind: 'none', line: t.line };
      }
      if (!PY_KEYWORDS.has(t.value)) {
        this.consume();
        return { kind: 'name', name: t.value, line: t.line };
      }
    }
    if (this.match('PUNCT', '(')) {
      if (this.match('PUNCT', ')')) {
        return { kind: 'tuple', items: [], line: t.line };
      }
      const first = this.parseExpr();
      if (this.match('PUNCT', ',')) {
        const items: PyExpr[] = [first];
        while (!(this.peek().type === 'PUNCT' && this.peek().value === ')')) {
          items.push(this.parseExpr());
          if (!this.match('PUNCT', ',')) break;
        }
        this.expect('PUNCT', ')');
        return { kind: 'tuple', items, line: t.line };
      }
      this.expect('PUNCT', ')');
      return first;
    }
    if (this.match('PUNCT', '[')) {
      if (this.match('PUNCT', ']')) {
        return { kind: 'list', items: [], line: t.line };
      }
      const first = this.parseExpr();
      if (this.peek().type === 'NAME' && this.peek().value === 'for') {
        this.consume();
        const target = this.expect('NAME').value;
        this.expect('NAME', 'in');
        const iter = this.parseOr();
        let cond: PyExpr | undefined;
        if (this.peek().type === 'NAME' && this.peek().value === 'if') {
          this.consume();
          cond = this.parseExpr();
        }
        this.expect('PUNCT', ']');
        return { kind: 'listcomp', expr: first, target, iter, cond, line: t.line };
      }
      const items: PyExpr[] = [first];
      while (this.match('PUNCT', ',')) {
        if (this.peek().type === 'PUNCT' && this.peek().value === ']') break;
        items.push(this.parseExpr());
      }
      this.expect('PUNCT', ']');
      return { kind: 'list', items, line: t.line };
    }
    if (this.match('PUNCT', '{')) {
      const entries: { key: PyExpr; value: PyExpr }[] = [];
      if (!this.match('PUNCT', '}')) {
        do {
          if (this.peek().type === 'PUNCT' && this.peek().value === '}') break;
          const key = this.parseExpr();
          this.expect('PUNCT', ':');
          const value = this.parseExpr();
          entries.push({ key, value });
        } while (this.match('PUNCT', ','));
        this.expect('PUNCT', '}');
      }
      return { kind: 'dict', entries, line: t.line };
    }

    throw new PyError(`Beklenmeyen ifade: "${t.value || t.type}"`, t.line);
  }
}

interface PyFunc {
  __pyFunc: true;
  name: string;
  params: { name: string; defaultExpr?: PyExpr }[];
  body: PyStmt[];
  closure: Env;
}

interface PyTuple {
  __pyTuple: true;
  items: PyVal[];
}

interface PyDict {
  __pyDict: true;
  map: Map<string, { key: PyVal; val: PyVal }>;
}

interface PyBuiltin {
  __pyBuiltin: true;
  name: string;
  fn: (args: PyVal[], kwargs: Record<string, PyVal>, line: number) => PyVal;
}

type PyVal = number | string | boolean | null | PyVal[] | PyTuple | PyDict | PyFunc | PyBuiltin;

class Env {
  values = new Map<string, PyVal>();
  parent?: Env;

  constructor(parent?: Env) {
    this.parent = parent;
  }

  get(name: string): PyVal | undefined {
    if (this.values.has(name)) return this.values.get(name);
    return this.parent?.get(name);
  }

  has(name: string): boolean {
    return this.values.has(name) || (this.parent?.has(name) ?? false);
  }

  set(name: string, val: PyVal): void {
    this.values.set(name, val);
  }
}

function isPyFunc(v: PyVal): v is PyFunc {
  return typeof v === 'object' && v !== null && '__pyFunc' in v;
}
function isPyTuple(v: PyVal): v is PyTuple {
  return typeof v === 'object' && v !== null && '__pyTuple' in v;
}
function isPyDict(v: PyVal): v is PyDict {
  return typeof v === 'object' && v !== null && '__pyDict' in v;
}
function isPyBuiltin(v: PyVal): v is PyBuiltin {
  return typeof v === 'object' && v !== null && '__pyBuiltin' in v;
}

function dictKey(k: PyVal): string {
  if (typeof k === 'string') return `s:${k}`;
  if (typeof k === 'number') return `n:${k}`;
  if (typeof k === 'boolean') return `b:${k}`;
  return `o:${formatPyValue(k)}`;
}

function isPyTruthy(v: PyVal): boolean {
  if (v === null || v === false || v === 0 || v === '') return false;
  if (Array.isArray(v)) return v.length > 0;
  if (isPyTuple(v)) return v.items.length > 0;
  if (isPyDict(v)) return v.map.size > 0;
  return true;
}

function pyTypeName(v: PyVal): string {
  if (v === null) return 'NoneType';
  if (typeof v === 'boolean') return 'bool';
  if (typeof v === 'number') return Number.isInteger(v) ? 'int' : 'float';
  if (typeof v === 'string') return 'str';
  if (Array.isArray(v)) return 'list';
  if (isPyTuple(v)) return 'tuple';
  if (isPyDict(v)) return 'dict';
  if (isPyFunc(v) || isPyBuiltin(v)) return 'function';
  return 'object';
}

function formatPyValue(v: PyVal, repr = false): string {
  if (v === null) return 'None';
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'string') return repr ? `'${v}'` : v;
  if (Array.isArray(v)) {
    return `[${v.map((x) => formatPyValue(x, true)).join(', ')}]`;
  }
  if (isPyTuple(v)) {
    const inner = v.items.map((x) => formatPyValue(x, true)).join(', ');
    return v.items.length === 1 ? `(${inner},)` : `(${inner})`;
  }
  if (isPyDict(v)) {
    const parts: string[] = [];
    for (const { key, val } of v.map.values()) {
      parts.push(`${formatPyValue(key, true)}: ${formatPyValue(val, true)}`);
    }
    return `{${parts.join(', ')}}`;
  }
  if (isPyFunc(v)) return `<function ${v.name}>`;
  if (isPyBuiltin(v)) return `<built-in ${v.name}>`;
  return String(v);
}

function pyEquals(a: PyVal, b: PyVal): boolean {
  if (a === b) return true;
  if (typeof a === 'boolean' && typeof b === 'number') return (a ? 1 : 0) === b;
  if (typeof a === 'number' && typeof b === 'boolean') return a === (b ? 1 : 0);
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, i) => pyEquals(item, b[i]));
  }
  if (isPyTuple(a) && isPyTuple(b)) {
    return a.items.length === b.items.length && a.items.every((item, i) => pyEquals(item, b.items[i]));
  }
  if (isPyDict(a) && isPyDict(b)) {
    if (a.map.size !== b.map.size) return false;
    for (const [k, entry] of a.map.entries()) {
      const other = b.map.get(k);
      if (!other || !pyEquals(entry.val, other.val)) return false;
    }
    return true;
  }
  return false;
}

function toIterable(v: PyVal, line: number): PyVal[] {
  if (Array.isArray(v)) return v;
  if (isPyTuple(v)) return v.items;
  if (typeof v === 'string') return Array.from(v);
  if (isPyDict(v)) return Array.from(v.map.values()).map((e) => e.key);
  throw new PyError(`"${pyTypeName(v)}" tipi üzerinde döngü kurulamaz.`, line);
}

class ReturnSignal {
  value: PyVal;
  constructor(value: PyVal) {
    this.value = value;
  }
}
class BreakSignal {}
class ContinueSignal {}

const MAX_STEPS = 50000;
const MAX_TRACE_FRAMES = 400;

export function runPythonOffline(
  code: string,
  stdinLines: string[] = [],
  options?: { trace?: boolean }
): PythonRunResult {
  const startTime = performance.now();
  const stdoutParts: string[] = [];
  const traceFrames: PythonTraceFrame[] = [];
  const enableTrace = Boolean(options?.trace);
  let steps = 0;
  let stdinIndex = 0;

  const tick = (line: number) => {
    steps++;
    if (steps > MAX_STEPS) {
      throw new PyError('Maksimum işlem adım sınırı aşıldı (sonsuz döngü kontrolü).', line);
    }
  };

  const globalEnv = new Env();

  const addBuiltin = (
    name: string,
    fn: (args: PyVal[], kwargs: Record<string, PyVal>, line: number) => PyVal
  ) => {
    globalEnv.set(name, { __pyBuiltin: true, name, fn });
  };

  addBuiltin('print', (args, kwargs) => {
    const sep = kwargs.sep !== undefined ? formatPyValue(kwargs.sep) : ' ';
    const end = kwargs.end !== undefined ? formatPyValue(kwargs.end) : '\n';
    stdoutParts.push(args.map((a) => formatPyValue(a)).join(sep) + end);
    return null;
  });

  addBuiltin('input', (args) => {
    if (args.length > 0) stdoutParts.push(formatPyValue(args[0]));
    return stdinLines[stdinIndex++] ?? '';
  });

  addBuiltin('len', (args, _, line) => {
    const a = args[0];
    if (typeof a === 'string' || Array.isArray(a)) return a.length;
    if (isPyTuple(a)) return a.items.length;
    if (isPyDict(a)) return a.map.size;
    throw new PyError(`len() fonksiyonu "${pyTypeName(a)}" tipi için kullanılamaz.`, line);
  });

  addBuiltin('range', (args, _, line) => {
    let start = 0;
    let stop = 0;
    let step = 1;
    if (args.length === 1) {
      stop = Number(args[0]);
    } else if (args.length === 2) {
      start = Number(args[0]);
      stop = Number(args[1]);
    } else if (args.length === 3) {
      start = Number(args[0]);
      stop = Number(args[1]);
      step = Number(args[2]);
    } else {
      throw new PyError('range() 1, 2 veya 3 argüman bekler.', line);
    }
    if (step === 0) throw new PyError('range() adım değeri 0 olamaz.', line);
    const out: number[] = [];
    if (step > 0) {
      for (let i = start; i < stop; i += step) {
        out.push(i);
        if (out.length > 10000) throw new PyError('range() boyutu çok büyük.', line);
      }
    } else {
      for (let i = start; i > stop; i += step) {
        out.push(i);
        if (out.length > 10000) throw new PyError('range() boyutu çok büyük.', line);
      }
    }
    return out;
  });

  addBuiltin('int', (args, _, line) => {
    if (args.length === 0) return 0;
    const v = args[0];
    if (typeof v === 'boolean') return v ? 1 : 0;
    const n = parseInt(String(v), 10);
    if (Number.isNaN(n)) throw new PyError(`"${v}" değeri int tipine çevrilemedi.`, line);
    return n;
  });

  addBuiltin('float', (args, _, line) => {
    if (args.length === 0) return 0.0;
    const n = Number(args[0]);
    if (Number.isNaN(n)) throw new PyError(`"${args[0]}" değeri float tipine çevrilemedi.`, line);
    return n;
  });

  addBuiltin('str', (args) => (args.length === 0 ? '' : formatPyValue(args[0])));
  addBuiltin('bool', (args) => (args.length === 0 ? false : isPyTruthy(args[0])));
  addBuiltin('abs', (args) => Math.abs(Number(args[0])));
  addBuiltin('round', (args) => {
    const n = Number(args[0]);
    const digits = args[1] !== undefined ? Number(args[1]) : 0;
    const f = 10 ** digits;
    return Math.round(n * f) / f;
  });
  addBuiltin('sum', (args, _, line) => {
    const arr = toIterable(args[0], line);
    const init = args[1] !== undefined ? Number(args[1]) : 0;
    return arr.reduce<number>((acc, x) => acc + Number(x), init);
  });
  addBuiltin('min', (args, _, line) => {
    const items = args.length === 1 ? toIterable(args[0], line) : args;
    if (items.length === 0) throw new PyError('min() boş dizi üzerinde çağrılamaz.', line);
    return items.reduce((m, x) => (x! < m! ? x : m), items[0]);
  });
  addBuiltin('max', (args, _, line) => {
    const items = args.length === 1 ? toIterable(args[0], line) : args;
    if (items.length === 0) throw new PyError('max() boş dizi üzerinde çağrılamaz.', line);
    return items.reduce((m, x) => (x! > m! ? x : m), items[0]);
  });
  addBuiltin('sorted', (args, kwargs, line) => {
    const items = [...toIterable(args[0], line)];
    const reverse = Boolean(kwargs.reverse);
    items.sort((a, b) => {
      if (typeof a === 'number' && typeof b === 'number') return a - b;
      return String(a).localeCompare(String(b), 'tr-TR');
    });
    if (reverse) items.reverse();
    return items;
  });
  addBuiltin('reversed', (args, _, line) => [...toIterable(args[0], line)].reverse());
  addBuiltin('list', (args, _, line) => (args.length === 0 ? [] : [...toIterable(args[0], line)]));
  addBuiltin('tuple', (args, _, line) => ({
    __pyTuple: true,
    items: args.length === 0 ? [] : [...toIterable(args[0], line)]
  }));
  addBuiltin('dict', () => ({ __pyDict: true, map: new Map() }));
  addBuiltin('set', (args, _, line) => {
    const items = args.length === 0 ? [] : toIterable(args[0], line);
    const seen = new Set<string>();
    const out: PyVal[] = [];
    for (const item of items) {
      const k = dictKey(item);
      if (!seen.has(k)) {
        seen.add(k);
        out.push(item);
      }
    }
    return out;
  });
  addBuiltin('enumerate', (args, _, line) => {
    const items = toIterable(args[0], line);
    const startIdx = args[1] !== undefined ? Number(args[1]) : 0;
    return items.map((item, idx) => ({ __pyTuple: true as const, items: [startIdx + idx, item] }));
  });
  addBuiltin('zip', (args, _, line) => {
    const lists = args.map((a) => toIterable(a, line));
    const minLen = Math.min(...lists.map((l) => l.length));
    const out: PyTuple[] = [];
    for (let i = 0; i < minLen; i++) {
      out.push({ __pyTuple: true, items: lists.map((l) => l[i]) });
    }
    return out;
  });
  addBuiltin('type', (args) => `<class '${pyTypeName(args[0] ?? null)}'>`);
  addBuiltin('all', (args, _, line) => toIterable(args[0], line).every(isPyTruthy));
  addBuiltin('any', (args, _, line) => toIterable(args[0], line).some(isPyTruthy));
  addBuiltin('ord', (args) => String(args[0]).charCodeAt(0));
  addBuiltin('chr', (args) => String.fromCharCode(Number(args[0])));

  const builtinNames = new Set(globalEnv.values.keys());

  const evalFString = (raw: string, env: Env, line: number): string => {
    let out = '';
    let i = 0;
    while (i < raw.length) {
      if (raw[i] === '{' && raw[i + 1] === '{') {
        out += '{';
        i += 2;
      } else if (raw[i] === '}' && raw[i + 1] === '}') {
        out += '}';
        i += 2;
      } else if (raw[i] === '{') {
        let depth = 1;
        let j = i + 1;
        while (j < raw.length && depth > 0) {
          if (raw[j] === '{') depth++;
          else if (raw[j] === '}') depth--;
          j++;
        }
        const inside = raw.slice(i + 1, j - 1);
        const colonIdx = inside.indexOf(':');
        const exprText = colonIdx !== -1 ? inside.slice(0, colonIdx) : inside;
        const fmtSpec = colonIdx !== -1 ? inside.slice(colonIdx + 1) : '';
        const exprTokens = tokenizePython(exprText);
        const exprAst = new PyParser(exprTokens).parseExpr();
        const val = evalExpr(exprAst, env);
        if (fmtSpec && fmtSpec.endsWith('f') && typeof val === 'number') {
          const dotMatch = /\.(\d+)f/.exec(fmtSpec);
          const decimals = dotMatch ? Number(dotMatch[1]) : 2;
          out += val.toFixed(decimals);
        } else {
          out += formatPyValue(val);
        }
        i = j;
      } else {
        out += raw[i++];
      }
    }
    void line;
    return out;
  };

  const applyBinary = (op: string, l: PyVal, r: PyVal, line: number): PyVal => {
    switch (op) {
      case '+':
        if (typeof l === 'string' && typeof r === 'string') return l + r;
        if (Array.isArray(l) && Array.isArray(r)) return [...l, ...r];
        if (typeof l === 'number' && typeof r === 'number') return l + r;
        throw new PyError(`"${pyTypeName(l)}" ve "${pyTypeName(r)}" toplama (+) ile birleştirilemez.`, line);
      case '-':
        return Number(l) - Number(r);
      case '*':
        if (typeof l === 'string' && typeof r === 'number') return l.repeat(Math.max(0, r));
        if (typeof l === 'number' && typeof r === 'string') return r.repeat(Math.max(0, l));
        if (Array.isArray(l) && typeof r === 'number') {
          const out: PyVal[] = [];
          for (let i = 0; i < r; i++) out.push(...l);
          return out;
        }
        return Number(l) * Number(r);
      case '/':
        if (Number(r) === 0) throw new PyError('Sıfıra bölme hatası (ZeroDivisionError).', line);
        return Number(l) / Number(r);
      case '//':
        if (Number(r) === 0) throw new PyError('Sıfıra bölme hatası (ZeroDivisionError).', line);
        return Math.floor(Number(l) / Number(r));
      case '%':
        if (Number(r) === 0) throw new PyError('Sıfıra mod alma hatası.', line);
        return ((Number(l) % Number(r)) + Number(r)) % Number(r);
      case '**':
        return Number(l) ** Number(r);
      case '==':
        return pyEquals(l, r);
      case '!=':
        return !pyEquals(l, r);
      case '<':
        return typeof l === 'string' && typeof r === 'string' ? l < r : Number(l) < Number(r);
      case '<=':
        return typeof l === 'string' && typeof r === 'string' ? l <= r : Number(l) <= Number(r);
      case '>':
        return typeof l === 'string' && typeof r === 'string' ? l > r : Number(l) > Number(r);
      case '>=':
        return typeof l === 'string' && typeof r === 'string' ? l >= r : Number(l) >= Number(r);
      case 'in':
        if (typeof r === 'string') return r.includes(String(l));
        if (Array.isArray(r)) return r.some((x) => pyEquals(x, l));
        if (isPyTuple(r)) return r.items.some((x) => pyEquals(x, l));
        if (isPyDict(r)) return r.map.has(dictKey(l));
        throw new PyError(`"in" operatörü "${pyTypeName(r)}" üzerinde kullanılamaz.`, line);
      case 'not in':
        return !applyBinary('in', l, r, line);
      case 'is':
        return l === r;
      case 'is not':
        return l !== r;
      default:
        throw new PyError(`Desteklenmeyen operatör: ${op}`, line);
    }
  };

  const getMethod = (obj: PyVal, attr: string, line: number): PyBuiltin => {
    if (typeof obj === 'string') {
      const strMethods: Record<string, (args: PyVal[]) => PyVal> = {
        lower: () => obj.toLocaleLowerCase('tr-TR'),
        upper: () => obj.toLocaleUpperCase('tr-TR'),
        strip: (a) => (a[0] ? obj.replace(new RegExp(`^[${String(a[0])}]+|[${String(a[0])}]+$`, 'g'), '') : obj.trim()),
        lstrip: () => obj.trimStart(),
        rstrip: () => obj.trimEnd(),
        split: (a) => (a.length === 0 ? obj.trim().split(/\s+/).filter(Boolean) : obj.split(String(a[0]))),
        join: (a) => toIterable(a[0], line).map((x) => formatPyValue(x)).join(obj),
        replace: (a) => obj.split(String(a[0])).join(String(a[1])),
        startswith: (a) => obj.startsWith(String(a[0])),
        endswith: (a) => obj.endsWith(String(a[0])),
        find: (a) => obj.indexOf(String(a[0])),
        count: (a) => (String(a[0]) ? obj.split(String(a[0])).length - 1 : obj.length + 1),
        isdigit: () => /^\d+$/.test(obj),
        isalpha: () => /^[A-Za-zçğıöşüÇĞİÖŞÜ]+$/.test(obj),
        capitalize: () => (obj ? obj[0].toLocaleUpperCase('tr-TR') + obj.slice(1).toLocaleLowerCase('tr-TR') : ''),
        title: () =>
          obj.replace(/\S+/g, (w) => w[0].toLocaleUpperCase('tr-TR') + w.slice(1).toLocaleLowerCase('tr-TR'))
      };
      if (strMethods[attr]) {
        return { __pyBuiltin: true, name: `str.${attr}`, fn: (args) => strMethods[attr](args) };
      }
    }

    if (Array.isArray(obj)) {
      const listMethods: Record<string, (args: PyVal[], kwargs: Record<string, PyVal>) => PyVal> = {
        append: (a) => {
          obj.push(a[0]);
          return null;
        },
        extend: (a) => {
          obj.push(...toIterable(a[0], line));
          return null;
        },
        pop: (a) => {
          if (obj.length === 0) throw new PyError('Boş listeden pop() yapılamaz.', line);
          if (a.length === 0) return obj.pop() ?? null;
          let idx = Number(a[0]);
          if (idx < 0) idx += obj.length;
          return obj.splice(idx, 1)[0] ?? null;
        },
        insert: (a) => {
          obj.splice(Number(a[0]), 0, a[1]);
          return null;
        },
        remove: (a) => {
          const idx = obj.findIndex((x) => pyEquals(x, a[0]));
          if (idx === -1) throw new PyError(`list.remove(x): ${formatPyValue(a[0])} listede yok.`, line);
          obj.splice(idx, 1);
          return null;
        },
        sort: (_a, kw) => {
          obj.sort((x, y) => {
            if (typeof x === 'number' && typeof y === 'number') return x - y;
            return String(x).localeCompare(String(y), 'tr-TR');
          });
          if (kw.reverse) obj.reverse();
          return null;
        },
        reverse: () => {
          obj.reverse();
          return null;
        },
        count: (a) => obj.filter((x) => pyEquals(x, a[0])).length,
        index: (a) => {
          const idx = obj.findIndex((x) => pyEquals(x, a[0]));
          if (idx === -1) throw new PyError(`${formatPyValue(a[0])} listede bulunamadı.`, line);
          return idx;
        },
        copy: () => [...obj],
        clear: () => {
          obj.length = 0;
          return null;
        }
      };
      if (listMethods[attr]) {
        return { __pyBuiltin: true, name: `list.${attr}`, fn: (args, kw) => listMethods[attr](args, kw) };
      }
    }

    if (isPyDict(obj)) {
      const dictMethods: Record<string, (args: PyVal[]) => PyVal> = {
        get: (a) => obj.map.get(dictKey(a[0]))?.val ?? (a[1] ?? null),
        keys: () => Array.from(obj.map.values()).map((e) => e.key),
        values: () => Array.from(obj.map.values()).map((e) => e.val),
        items: () =>
          Array.from(obj.map.values()).map((e) => ({ __pyTuple: true as const, items: [e.key, e.val] })),
        pop: (a) => {
          const k = dictKey(a[0]);
          const found = obj.map.get(k);
          if (!found) return a[1] ?? null;
          obj.map.delete(k);
          return found.val;
        },
        clear: () => {
          obj.map.clear();
          return null;
        },
        copy: () => ({ __pyDict: true, map: new Map(obj.map) })
      };
      if (dictMethods[attr]) {
        return { __pyBuiltin: true, name: `dict.${attr}`, fn: (args) => dictMethods[attr](args) };
      }
    }

    throw new PyError(`"${pyTypeName(obj)}" tipinde "${attr}" özelliği/metodu bulunamadı.`, line);
  };

  const evalExpr = (expr: PyExpr, env: Env): PyVal => {
    tick(expr.line);
    switch (expr.kind) {
      case 'num':
        return expr.value;
      case 'str':
        return expr.value;
      case 'fstr':
        return evalFString(expr.raw, env, expr.line);
      case 'bool':
        return expr.value;
      case 'none':
        return null;
      case 'name': {
        if (!env.has(expr.name)) {
          throw new PyError(`"${expr.name}" değişkeni tanımlı değil (NameError).`, expr.line);
        }
        return env.get(expr.name) ?? null;
      }
      case 'list':
        return expr.items.map((item) => evalExpr(item, env));
      case 'tuple':
        return { __pyTuple: true, items: expr.items.map((item) => evalExpr(item, env)) };
      case 'dict': {
        const map = new Map<string, { key: PyVal; val: PyVal }>();
        for (const e of expr.entries) {
          const k = evalExpr(e.key, env);
          const v = evalExpr(e.value, env);
          map.set(dictKey(k), { key: k, val: v });
        }
        return { __pyDict: true, map };
      }
      case 'listcomp': {
        const iter = toIterable(evalExpr(expr.iter, env), expr.line);
        const result: PyVal[] = [];
        for (const item of iter) {
          const compEnv = new Env(env);
          compEnv.set(expr.target, item);
          if (!expr.cond || isPyTruthy(evalExpr(expr.cond, compEnv))) {
            result.push(evalExpr(expr.expr, compEnv));
          }
        }
        return result;
      }
      case 'unary': {
        const val = evalExpr(expr.expr, env);
        if (expr.op === 'not') return !isPyTruthy(val);
        if (expr.op === '-') return -Number(val);
        if (expr.op === '+') return +Number(val);
        return val;
      }
      case 'ternary':
        return isPyTruthy(evalExpr(expr.cond, env))
          ? evalExpr(expr.thenExpr, env)
          : evalExpr(expr.elseExpr, env);
      case 'binary': {
        if (expr.op === 'and') {
          const l = evalExpr(expr.left, env);
          return isPyTruthy(l) ? evalExpr(expr.right, env) : l;
        }
        if (expr.op === 'or') {
          const l = evalExpr(expr.left, env);
          return isPyTruthy(l) ? l : evalExpr(expr.right, env);
        }
        const l = evalExpr(expr.left, env);
        const r = evalExpr(expr.right, env);
        return applyBinary(expr.op, l, r, expr.line);
      }
      case 'attr': {
        const obj = evalExpr(expr.obj, env);
        return getMethod(obj, expr.attr, expr.line);
      }
      case 'index': {
        const obj = evalExpr(expr.obj, env);
        const idx = evalExpr(expr.index, env);
        if (isPyDict(obj)) {
          const found = obj.map.get(dictKey(idx));
          if (!found) throw new PyError(`Sözlükte "${formatPyValue(idx)}" anahtarı yok (KeyError).`, expr.line);
          return found.val;
        }
        if (Array.isArray(obj) || typeof obj === 'string' || isPyTuple(obj)) {
          const list = isPyTuple(obj) ? obj.items : obj;
          let i = Number(idx);
          if (i < 0) i += list.length;
          if (i < 0 || i >= list.length) {
            throw new PyError(`İndeks aralık dışında (IndexError): ${idx}`, expr.line);
          }
          return list[i];
        }
        throw new PyError(`"${pyTypeName(obj)}" indekslenemez.`, expr.line);
      }
      case 'slice': {
        const obj = evalExpr(expr.obj, env);
        const isStr = typeof obj === 'string';
        const seq: PyVal[] = isStr
          ? Array.from(obj)
          : Array.isArray(obj)
            ? obj
            : isPyTuple(obj)
              ? obj.items
              : (() => {
                  throw new PyError(`"${pyTypeName(obj)}" dilimlenemez.`, expr.line);
                })();
        const len = seq.length;
        const step = expr.step ? Number(evalExpr(expr.step, env)) : 1;
        if (step === 0) throw new PyError('Dilim adım değeri 0 olamaz.', expr.line);

        let start: number;
        let stop: number;
        if (step > 0) {
          start = expr.start ? Number(evalExpr(expr.start, env)) : 0;
          stop = expr.stop ? Number(evalExpr(expr.stop, env)) : len;
          if (start < 0) start = Math.max(0, len + start);
          if (stop < 0) stop = Math.max(0, len + stop);
          start = Math.min(len, start);
          stop = Math.min(len, stop);
        } else {
          start = expr.start ? Number(evalExpr(expr.start, env)) : len - 1;
          stop = expr.stop ? Number(evalExpr(expr.stop, env)) : -len - 1;
          if (start < 0) start = len + start;
          if (expr.stop && stop < 0) stop = len + stop;
          start = Math.min(len - 1, start);
        }

        const out: PyVal[] = [];
        if (step > 0) {
          for (let i = start; i < stop; i += step) out.push(seq[i]);
        } else {
          for (let i = start; i > stop && i >= 0; i += step) out.push(seq[i]);
        }
        if (isStr) return out.join('');
        if (isPyTuple(obj)) return { __pyTuple: true, items: out };
        return out;
      }
      case 'call': {
        const callee = evalExpr(expr.callee, env);
        const args = expr.args.map((a) => evalExpr(a, env));
        const kwargs: Record<string, PyVal> = {};
        for (const kw of expr.kwargs) {
          kwargs[kw.name] = evalExpr(kw.value, env);
        }
        if (isPyBuiltin(callee)) {
          return callee.fn(args, kwargs, expr.line);
        }
        if (isPyFunc(callee)) {
          const fnEnv = new Env(callee.closure);
          for (let i = 0; i < callee.params.length; i++) {
            const p = callee.params[i];
            if (i < args.length) {
              fnEnv.set(p.name, args[i]);
            } else if (p.name in kwargs) {
              fnEnv.set(p.name, kwargs[p.name]);
            } else if (p.defaultExpr) {
              fnEnv.set(p.name, evalExpr(p.defaultExpr, callee.closure));
            } else {
              throw new PyError(
                `${callee.name}() fonksiyonu için "${p.name}" parametresi eksik.`,
                expr.line
              );
            }
          }
          try {
            execBlock(callee.body, fnEnv, callee.name);
            return null;
          } catch (sig) {
            if (sig instanceof ReturnSignal) return sig.value;
            throw sig;
          }
        }
        throw new PyError(`"${pyTypeName(callee)}" çağrılabilir bir fonksiyon değil.`, expr.line);
      }
    }
  };

  const assignTarget = (target: PyExpr, value: PyVal, env: Env, line: number) => {
    if (target.kind === 'name') {
      env.set(target.name, value);
      return;
    }
    if (target.kind === 'tuple') {
      const items = toIterable(value, line);
      if (items.length !== target.items.length) {
        throw new PyError('Çoklu atamada eleman sayıları eşleşmiyor.', line);
      }
      target.items.forEach((t, i) => assignTarget(t, items[i], env, line));
      return;
    }
    if (target.kind === 'index') {
      const obj = evalExpr(target.obj, env);
      const idx = evalExpr(target.index, env);
      if (Array.isArray(obj)) {
        let i = Number(idx);
        if (i < 0) i += obj.length;
        obj[i] = value;
        return;
      }
      if (isPyDict(obj)) {
        obj.map.set(dictKey(idx), { key: idx, val: value });
        return;
      }
    }
    throw new PyError('Bu ifadeye atama yapılamaz.', line);
  };

  const snapshotVars = (env: Env): PythonVariable[] => {
    const vars: PythonVariable[] = [];
    const seen = new Set<string>();
    let cur: Env | undefined = env;
    while (cur) {
      for (const [name, val] of cur.values.entries()) {
        if (builtinNames.has(name) || name.startsWith('_') || seen.has(name)) continue;
        seen.add(name);
        vars.push({
          name,
          type: pyTypeName(val),
          value: formatPyValue(val, typeof val === 'string')
        });
      }
      cur = cur.parent;
    }
    return vars;
  };

  const recordTrace = (line: number, scope: string, env: Env, note: string) => {
    if (!enableTrace || traceFrames.length >= MAX_TRACE_FRAMES) return;
    traceFrames.push({
      step: traceFrames.length + 1,
      line,
      scope,
      variables: snapshotVars(env),
      stdout: stdoutParts.join(''),
      note
    });
  };

  const execBlock = (stmts: PyStmt[], env: Env, scope = 'genel') => {
    for (const stmt of stmts) {
      tick(stmt.line);
      switch (stmt.kind) {
        case 'pass':
          recordTrace(stmt.line, scope, env, 'pass (boş adım)');
          break;
        case 'break':
          recordTrace(stmt.line, scope, env, 'break ile döngüden çıkıldı');
          throw new BreakSignal();
        case 'continue':
          recordTrace(stmt.line, scope, env, 'continue ile sonraki adıma geçildi');
          throw new ContinueSignal();
        case 'return': {
          const retVal = stmt.value ? evalExpr(stmt.value, env) : null;
          recordTrace(stmt.line, scope, env, `return → ${formatPyValue(retVal, true)}`);
          throw new ReturnSignal(retVal);
        }
        case 'expr':
          evalExpr(stmt.expr, env);
          recordTrace(stmt.line, scope, env, 'İfade çalıştırıldı');
          break;
        case 'assign': {
          let val = evalExpr(stmt.value, env);
          if (stmt.op) {
            const cur = evalExpr(stmt.target, env);
            const baseOp = stmt.op.slice(0, -1);
            val = applyBinary(baseOp, cur, val, stmt.line);
          }
          assignTarget(stmt.target, val, env, stmt.line);
          const targetLabel = stmt.target.kind === 'name' ? stmt.target.name : 'değer';
          recordTrace(stmt.line, scope, env, `${targetLabel} = ${formatPyValue(val, true)}`);
          break;
        }
        case 'if': {
          let executed = false;
          for (const b of stmt.branches) {
            const condVal = isPyTruthy(evalExpr(b.cond, env));
            recordTrace(
              b.cond.line,
              scope,
              env,
              `Koşul kontrolü: ${condVal ? 'Doğru (True)' : 'Yanlış (False)'}`
            );
            if (condVal) {
              execBlock(b.body, env, scope);
              executed = true;
              break;
            }
          }
          if (!executed && stmt.elseBody) {
            execBlock(stmt.elseBody, env, scope);
          }
          break;
        }
        case 'for': {
          const items = toIterable(evalExpr(stmt.iter, env), stmt.line);
          for (const item of items) {
            if (stmt.targets.length === 1) {
              env.set(stmt.targets[0], item);
            } else {
              const unpacked = toIterable(item, stmt.line);
              stmt.targets.forEach((name, idx) => env.set(name, unpacked[idx] ?? null));
            }
            recordTrace(
              stmt.line,
              scope,
              env,
              `for adımı: ${stmt.targets.join(', ')} = ${formatPyValue(item, true)}`
            );
            try {
              execBlock(stmt.body, env, scope);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (sig instanceof ContinueSignal) continue;
              throw sig;
            }
          }
          break;
        }
        case 'while': {
          while (true) {
            const condOk = isPyTruthy(evalExpr(stmt.cond, env));
            recordTrace(
              stmt.line,
              scope,
              env,
              `while koşulu: ${condOk ? 'Doğru (devam)' : 'Yanlış (çık)'}`
            );
            if (!condOk) break;
            tick(stmt.line);
            try {
              execBlock(stmt.body, env, scope);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (sig instanceof ContinueSignal) continue;
              throw sig;
            }
          }
          break;
        }
        case 'def': {
          env.set(stmt.name, {
            __pyFunc: true,
            name: stmt.name,
            params: stmt.params,
            body: stmt.body,
            closure: env
          });
          recordTrace(stmt.line, scope, env, `Fonksiyon tanımlandı: ${stmt.name}()`);
          break;
        }
      }
    }
  };

  const collectVariables = (): PythonVariable[] => snapshotVars(globalEnv);

  try {
    const tokens = tokenizePython(code);
    const ast = new PyParser(tokens).parseProgram();
    execBlock(ast, globalEnv, 'genel');
    return {
      ok: true,
      stdout: stdoutParts.join(''),
      variables: collectVariables(),
      trace: enableTrace ? traceFrames : undefined,
      engine: 'offline',
      durationMs: Math.round((performance.now() - startTime) * 100) / 100
    };
  } catch (err) {
    const pyErr = err instanceof PyError ? err : new PyError(err instanceof Error ? err.message : 'Python hatası');
    return {
      ok: false,
      stdout: stdoutParts.join(''),
      error: pyErr.line ? `Satır ${pyErr.line}: ${pyErr.message}` : pyErr.message,
      errorLine: pyErr.line,
      variables: collectVariables(),
      trace: enableTrace ? traceFrames : undefined,
      engine: 'offline',
      durationMs: Math.round((performance.now() - startTime) * 100) / 100
    };
  }
}

// Optional lazy Pyodide CDN bridge (never bundled in initial JS!)
interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: { set: (k: string, v: unknown) => void };
}

let pyodidePromise: Promise<PyodideInstance> | null = null;

export async function loadPyodideRuntime(): Promise<PyodideInstance> {
  if (pyodidePromise) return pyodidePromise;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('Pyodide yalnızca tarayıcı ortamında yüklenebilir.');
  }
  const win = window as unknown as {
    loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideInstance>;
  };
  const baseUrl = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';

  pyodidePromise = new Promise<PyodideInstance>((resolve, reject) => {
    const boot = () => {
      if (!win.loadPyodide) {
        reject(new Error('Pyodide başlatıcısı yüklenemedi.'));
        return;
      }
      win.loadPyodide({ indexURL: baseUrl }).then(resolve).catch(reject);
    };
    if (win.loadPyodide) {
      boot();
      return;
    }
    const script = document.createElement('script');
    script.src = `${baseUrl}pyodide.js`;
    script.async = true;
    script.onload = boot;
    script.onerror = () => {
      pyodidePromise = null;
      reject(new Error('Pyodide CDN erişilemedi (çevrimdışı motor kullanılacak).'));
    };
    document.head.appendChild(script);
  });

  return pyodidePromise;
}

export async function runPythonCode(
  code: string,
  options?: { preferPyodide?: boolean; stdinLines?: string[] }
): Promise<PythonRunResult> {
  if (options?.preferPyodide) {
    const start = performance.now();
    try {
      const py = await loadPyodideRuntime();
      const wrapper = `
import io, json, sys, builtins
_buf = io.StringIO()
_old_stdout = sys.stdout
_stdin_lines = ${JSON.stringify(options.stdinLines ?? [])}
_stdin_idx = 0
def _mock_input(prompt=""):
    global _stdin_idx
    if prompt:
        _buf.write(str(prompt))
    val = _stdin_lines[_stdin_idx] if _stdin_idx < len(_stdin_lines) else ""
    _stdin_idx += 1
    return val
_old_input = builtins.input
builtins.input = _mock_input
sys.stdout = _buf
_ns = {}
_err = None
try:
    exec(${JSON.stringify(code)}, _ns)
except Exception as e:
    _err = f"{type(e).__name__}: {e}"
finally:
    sys.stdout = _old_stdout
    builtins.input = _old_input
_vars = []
for _k, _v in _ns.items():
    if not _k.startswith('_') and not callable(_v):
        _vars.append({"name": _k, "type": type(_v).__name__, "value": repr(_v)})
json.dumps({"stdout": _buf.getvalue(), "error": _err, "variables": _vars})
`;
      const rawJson = String(await py.runPythonAsync(wrapper));
      const parsed = JSON.parse(rawJson) as {
        stdout: string;
        error: string | null;
        variables: PythonVariable[];
      };
      return {
        ok: !parsed.error,
        stdout: parsed.stdout,
        error: parsed.error ?? undefined,
        variables: parsed.variables,
        engine: 'pyodide',
        durationMs: Math.round((performance.now() - start) * 100) / 100
      };
    } catch {
      return runPythonOffline(code, options?.stdinLines);
    }
  }
  return runPythonOffline(code, options?.stdinLines);
}
