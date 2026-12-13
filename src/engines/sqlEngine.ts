import type { SqlRow, SqlRunResult, SqlTraceStage, SqlValue } from '../types';
import { createInitialSqlTables } from './sqlDataset';

type TokenType = 'keyword' | 'ident' | 'number' | 'string' | 'op' | 'punct' | 'eof';

interface Token {
  type: TokenType;
  value: string;
  upper: string;
}

const KEYWORDS = new Set([
  'SELECT', 'DISTINCT', 'FROM', 'WHERE', 'AS', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL',
  'LIKE', 'BETWEEN', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'OUTER', 'CROSS', 'ON',
  'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'LIMIT', 'OFFSET',
  'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'TRUE', 'FALSE',
  'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE'
]);

const AGGREGATES = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']);

function tokenizeSql(sql: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const len = sql.length;

  while (i < len) {
    const ch = sql[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    // Line comment --
    if (ch === '-' && sql[i + 1] === '-') {
      while (i < len && sql[i] !== '\n') i++;
      continue;
    }
    // Block comment /* ... */
    if (ch === '/' && sql[i + 1] === '*') {
      i += 2;
      while (i < len && !(sql[i] === '*' && sql[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    // String literal '...'
    if (ch === "'") {
      let str = '';
      i++;
      while (i < len) {
        if (sql[i] === "'" && sql[i + 1] === "'") {
          str += "'";
          i += 2;
        } else if (sql[i] === "'") {
          i++;
          break;
        } else {
          str += sql[i++];
        }
      }
      tokens.push({ type: 'string', value: str, upper: str });
      continue;
    }
    // Quoted identifier "..." or `...`
    if (ch === '"' || ch === '`') {
      const quote = ch;
      let id = '';
      i++;
      while (i < len && sql[i] !== quote) {
        id += sql[i++];
      }
      if (sql[i] === quote) i++;
      tokens.push({ type: 'ident', value: id, upper: id.toUpperCase() });
      continue;
    }
    // Numbers
    if (/[0-9]/.test(ch)) {
      let num = '';
      while (i < len && /[0-9.]/.test(sql[i])) {
        num += sql[i++];
      }
      tokens.push({ type: 'number', value: num, upper: num });
      continue;
    }
    // Multi-char operators
    const two = sql.slice(i, i + 2);
    if (['!=', '<>', '<=', '>=', '||'].includes(two)) {
      tokens.push({ type: 'op', value: two, upper: two });
      i += 2;
      continue;
    }
    // Single-char operators
    if ('=<>+-*/%'.includes(ch)) {
      tokens.push({ type: 'op', value: ch, upper: ch });
      i++;
      continue;
    }
    // Punctuation
    if ('(),.;'.includes(ch)) {
      tokens.push({ type: 'punct', value: ch, upper: ch });
      i++;
      continue;
    }
    // Identifier / Keyword (supports Turkish letters)
    if (/[A-Za-z_çğıöşüÇĞİÖŞÜ]/.test(ch)) {
      let word = '';
      while (i < len && /[A-Za-z0-9_çğıöşüÇĞİÖŞÜ]/.test(sql[i])) {
        word += sql[i++];
      }
      const upper = word.toUpperCase();
      tokens.push({
        type: KEYWORDS.has(upper) ? 'keyword' : 'ident',
        value: word,
        upper
      });
      continue;
    }
    throw new Error(`Beklenmeyen karakter: "${ch}"`);
  }

  tokens.push({ type: 'eof', value: '', upper: '' });
  return tokens;
}

type Expr =
  | { kind: 'literal'; value: SqlValue }
  | { kind: 'star'; table?: string }
  | { kind: 'column'; table?: string; name: string }
  | { kind: 'unary'; op: string; expr: Expr }
  | { kind: 'binary'; op: string; left: Expr; right: Expr }
  | { kind: 'call'; name: string; distinct?: boolean; args: Expr[] }
  | { kind: 'in'; expr: Expr; list: Expr[]; not: boolean }
  | { kind: 'between'; expr: Expr; low: Expr; high: Expr; not: boolean }
  | { kind: 'isnull'; expr: Expr; not: boolean }
  | { kind: 'case'; branches: { when: Expr; then: Expr }[]; elseExpr?: Expr };

interface SelectItem {
  expr: Expr;
  alias?: string;
  rawLabel: string;
}

interface TableRef {
  table: string;
  alias: string;
}

interface JoinClause {
  type: 'INNER' | 'LEFT';
  ref: TableRef;
  on: Expr;
}

interface OrderByItem {
  expr: Expr;
  dir: 'ASC' | 'DESC';
}

interface SelectStmt {
  kind: 'select';
  distinct: boolean;
  items: SelectItem[];
  from?: TableRef;
  joins: JoinClause[];
  where?: Expr;
  groupBy: Expr[];
  having?: Expr;
  orderBy: OrderByItem[];
  limit?: number;
  offset?: number;
}

interface InsertStmt {
  kind: 'insert';
  table: string;
  columns?: string[];
  values: Expr[];
}

interface UpdateStmt {
  kind: 'update';
  table: string;
  assignments: { column: string; value: Expr }[];
  where?: Expr;
}

interface DeleteStmt {
  kind: 'delete';
  table: string;
  where?: Expr;
}

type Statement = SelectStmt | InsertStmt | UpdateStmt | DeleteStmt;

class SqlParser {
  private tokens: Token[];
  private pos = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(offset = 0): Token {
    return this.tokens[this.pos + offset] ?? { type: 'eof', value: '', upper: '' };
  }

  private consume(): Token {
    return this.tokens[this.pos++] ?? { type: 'eof', value: '', upper: '' };
  }

  private matchKeyword(kw: string): boolean {
    if (this.peek().type === 'keyword' && this.peek().upper === kw) {
      this.pos++;
      return true;
    }
    return false;
  }

  private expectKeyword(kw: string): void {
    if (!this.matchKeyword(kw)) {
      throw new Error(`"${kw}" anahtar kelimesi beklendi, ancak "${this.peek().value || 'sorgu sonu'}" bulundu.`);
    }
  }

  private matchPunct(p: string): boolean {
    if (this.peek().type === 'punct' && this.peek().value === p) {
      this.pos++;
      return true;
    }
    return false;
  }

  private expectPunct(p: string): void {
    if (!this.matchPunct(p)) {
      throw new Error(`"${p}" beklendi, ancak "${this.peek().value || 'sorgu sonu'}" bulundu.`);
    }
  }

  private expectIdent(): string {
    const t = this.peek();
    if (t.type === 'ident' || t.type === 'keyword') {
      this.pos++;
      return t.value;
    }
    throw new Error(`Tablo veya sütun adı beklendi, "${t.value || 'sorgu sonu'}" bulundu.`);
  }

  parse(): Statement {
    const first = this.peek();
    let stmt: Statement;
    if (first.upper === 'SELECT') {
      stmt = this.parseSelect();
    } else if (first.upper === 'INSERT') {
      stmt = this.parseInsert();
    } else if (first.upper === 'UPDATE') {
      stmt = this.parseUpdate();
    } else if (first.upper === 'DELETE') {
      stmt = this.parseDelete();
    } else {
      throw new Error(`Desteklenmeyen SQL ifadesi: "${first.value || 'boş sorgu'}". SELECT, INSERT, UPDATE veya DELETE kullanın.`);
    }
    while (this.matchPunct(';')) {
      // ignore trailing semicolons
    }
    if (this.peek().type !== 'eof') {
      throw new Error(`Sorgu sonunda beklenmeyen ifade: "${this.peek().value}"`);
    }
    return stmt;
  }

  private parseSelect(): SelectStmt {
    this.expectKeyword('SELECT');
    const distinct = this.matchKeyword('DISTINCT');

    const items: SelectItem[] = [];
    do {
      const startPos = this.pos;
      const expr = this.parseExpr();
      const rawLabel = this.tokens
        .slice(startPos, this.pos)
        .map((t) => t.value)
        .join('')
        .trim();
      let alias: string | undefined;
      if (this.matchKeyword('AS')) {
        alias = this.expectIdent();
      } else if (this.peek().type === 'ident') {
        alias = this.consume().value;
      }
      items.push({ expr, alias, rawLabel });
    } while (this.matchPunct(','));

    let from: TableRef | undefined;
    const joins: JoinClause[] = [];

    if (this.matchKeyword('FROM')) {
      from = this.parseTableRef();
      while (true) {
        let joinType: 'INNER' | 'LEFT' | null = null;
        if (this.matchKeyword('INNER')) {
          this.expectKeyword('JOIN');
          joinType = 'INNER';
        } else if (this.matchKeyword('LEFT')) {
          this.matchKeyword('OUTER');
          this.expectKeyword('JOIN');
          joinType = 'LEFT';
        } else if (this.matchKeyword('JOIN')) {
          joinType = 'INNER';
        }
        if (!joinType) break;
        const ref = this.parseTableRef();
        this.expectKeyword('ON');
        const on = this.parseExpr();
        joins.push({ type: joinType, ref, on });
      }
    }

    let where: Expr | undefined;
    if (this.matchKeyword('WHERE')) {
      where = this.parseExpr();
    }

    const groupBy: Expr[] = [];
    if (this.matchKeyword('GROUP')) {
      this.expectKeyword('BY');
      do {
        groupBy.push(this.parseExpr());
      } while (this.matchPunct(','));
    }

    let having: Expr | undefined;
    if (this.matchKeyword('HAVING')) {
      having = this.parseExpr();
    }

    const orderBy: OrderByItem[] = [];
    if (this.matchKeyword('ORDER')) {
      this.expectKeyword('BY');
      do {
        const expr = this.parseExpr();
        let dir: 'ASC' | 'DESC' = 'ASC';
        if (this.matchKeyword('DESC')) dir = 'DESC';
        else this.matchKeyword('ASC');
        orderBy.push({ expr, dir });
      } while (this.matchPunct(','));
    }

    let limit: number | undefined;
    let offset: number | undefined;
    if (this.matchKeyword('LIMIT')) {
      const t = this.consume();
      if (t.type !== 'number') throw new Error('LIMIT sonrasında sayısal değer yazılmalıdır.');
      limit = Math.max(0, Math.floor(Number(t.value)));
    }
    if (this.matchKeyword('OFFSET')) {
      const t = this.consume();
      if (t.type !== 'number') throw new Error('OFFSET sonrasında sayısal değer yazılmalıdır.');
      offset = Math.max(0, Math.floor(Number(t.value)));
    }

    return { kind: 'select', distinct, items, from, joins, where, groupBy, having, orderBy, limit, offset };
  }

  private parseTableRef(): TableRef {
    const table = this.expectIdent();
    let alias = table;
    if (this.matchKeyword('AS')) {
      alias = this.expectIdent();
    } else if (this.peek().type === 'ident') {
      alias = this.consume().value;
    }
    return { table: table.toLowerCase(), alias: alias.toLowerCase() };
  }

  private parseInsert(): InsertStmt {
    this.expectKeyword('INSERT');
    this.expectKeyword('INTO');
    const table = this.expectIdent().toLowerCase();
    let columns: string[] | undefined;
    if (this.matchPunct('(')) {
      columns = [];
      do {
        columns.push(this.expectIdent());
      } while (this.matchPunct(','));
      this.expectPunct(')');
    }
    this.expectKeyword('VALUES');
    this.expectPunct('(');
    const values: Expr[] = [];
    do {
      values.push(this.parseExpr());
    } while (this.matchPunct(','));
    this.expectPunct(')');
    return { kind: 'insert', table, columns, values };
  }

  private parseUpdate(): UpdateStmt {
    this.expectKeyword('UPDATE');
    const table = this.expectIdent().toLowerCase();
    this.expectKeyword('SET');
    const assignments: { column: string; value: Expr }[] = [];
    do {
      const column = this.expectIdent();
      const eq = this.consume();
      if (eq.value !== '=') throw new Error('UPDATE SET ifadesinde "=" beklendi.');
      const value = this.parseExpr();
      assignments.push({ column, value });
    } while (this.matchPunct(','));
    let where: Expr | undefined;
    if (this.matchKeyword('WHERE')) {
      where = this.parseExpr();
    }
    return { kind: 'update', table, assignments, where };
  }

  private parseDelete(): DeleteStmt {
    this.expectKeyword('DELETE');
    this.expectKeyword('FROM');
    const table = this.expectIdent().toLowerCase();
    let where: Expr | undefined;
    if (this.matchKeyword('WHERE')) {
      where = this.parseExpr();
    }
    return { kind: 'delete', table, where };
  }

  private parseExpr(): Expr {
    return this.parseOr();
  }

  private parseOr(): Expr {
    let left = this.parseAnd();
    while (this.matchKeyword('OR')) {
      const right = this.parseAnd();
      left = { kind: 'binary', op: 'OR', left, right };
    }
    return left;
  }

  private parseAnd(): Expr {
    let left = this.parseNot();
    while (this.matchKeyword('AND')) {
      const right = this.parseNot();
      left = { kind: 'binary', op: 'AND', left, right };
    }
    return left;
  }

  private parseNot(): Expr {
    if (this.matchKeyword('NOT')) {
      return { kind: 'unary', op: 'NOT', expr: this.parseNot() };
    }
    return this.parseComparison();
  }

  private parseComparison(): Expr {
    let left = this.parseAdditive();

    // IS [NOT] NULL
    if (this.matchKeyword('IS')) {
      const not = this.matchKeyword('NOT');
      this.expectKeyword('NULL');
      return { kind: 'isnull', expr: left, not };
    }

    // [NOT] IN / BETWEEN / LIKE
    const isNot = this.peek().upper === 'NOT' && ['IN', 'BETWEEN', 'LIKE'].includes(this.peek(1).upper);
    if (isNot) this.consume();

    if (this.matchKeyword('IN')) {
      this.expectPunct('(');
      const list: Expr[] = [];
      do {
        list.push(this.parseExpr());
      } while (this.matchPunct(','));
      this.expectPunct(')');
      return { kind: 'in', expr: left, list, not: isNot };
    }

    if (this.matchKeyword('BETWEEN')) {
      const low = this.parseAdditive();
      this.expectKeyword('AND');
      const high = this.parseAdditive();
      return { kind: 'between', expr: left, low, high, not: isNot };
    }

    if (this.matchKeyword('LIKE')) {
      const right = this.parseAdditive();
      const cmp: Expr = { kind: 'binary', op: 'LIKE', left, right };
      return isNot ? { kind: 'unary', op: 'NOT', expr: cmp } : cmp;
    }

    const op = this.peek();
    if (op.type === 'op' && ['=', '!=', '<>', '<', '<=', '>', '>='].includes(op.value)) {
      this.consume();
      const right = this.parseAdditive();
      left = { kind: 'binary', op: op.value, left, right };
    }

    return left;
  }

  private parseAdditive(): Expr {
    let left = this.parseMultiplicative();
    while (this.peek().type === 'op' && ['+', '-', '||'].includes(this.peek().value)) {
      const op = this.consume().value;
      const right = this.parseMultiplicative();
      left = { kind: 'binary', op, left, right };
    }
    return left;
  }

  private parseMultiplicative(): Expr {
    let left = this.parseUnary();
    while (this.peek().type === 'op' && ['*', '/', '%'].includes(this.peek().value)) {
      const op = this.consume().value;
      const right = this.parseUnary();
      left = { kind: 'binary', op, left, right };
    }
    return left;
  }

  private parseUnary(): Expr {
    if (this.peek().type === 'op' && (this.peek().value === '-' || this.peek().value === '+')) {
      const op = this.consume().value;
      return { kind: 'unary', op, expr: this.parseUnary() };
    }
    return this.parsePrimary();
  }

  private parsePrimary(): Expr {
    const t = this.peek();

    if (t.type === 'op' && t.value === '*') {
      this.consume();
      return { kind: 'star' };
    }
    if (t.type === 'number') {
      this.consume();
      return { kind: 'literal', value: Number(t.value) };
    }
    if (t.type === 'string') {
      this.consume();
      return { kind: 'literal', value: t.value };
    }
    if (t.type === 'keyword' && t.upper === 'NULL') {
      this.consume();
      return { kind: 'literal', value: null };
    }
    if (t.type === 'keyword' && (t.upper === 'TRUE' || t.upper === 'FALSE')) {
      this.consume();
      return { kind: 'literal', value: t.upper === 'TRUE' ? 1 : 0 };
    }
    if (t.type === 'keyword' && t.upper === 'CASE') {
      this.consume();
      const branches: { when: Expr; then: Expr }[] = [];
      while (this.matchKeyword('WHEN')) {
        const when = this.parseExpr();
        this.expectKeyword('THEN');
        const then = this.parseExpr();
        branches.push({ when, then });
      }
      let elseExpr: Expr | undefined;
      if (this.matchKeyword('ELSE')) {
        elseExpr = this.parseExpr();
      }
      this.expectKeyword('END');
      return { kind: 'case', branches, elseExpr };
    }
    if (this.matchPunct('(')) {
      const expr = this.parseExpr();
      this.expectPunct(')');
      return expr;
    }
    if (t.type === 'ident') {
      this.consume();
      // Function call
      if (this.matchPunct('(')) {
        const fnName = t.upper;
        let distinct = false;
        const args: Expr[] = [];
        if (!this.matchPunct(')')) {
          if (this.matchKeyword('DISTINCT')) {
            distinct = true;
          }
          do {
            args.push(this.parseExpr());
          } while (this.matchPunct(','));
          this.expectPunct(')');
        }
        return { kind: 'call', name: fnName, distinct, args };
      }
      // Qualified column or table.*
      if (this.matchPunct('.')) {
        if (this.peek().type === 'op' && this.peek().value === '*') {
          this.consume();
          return { kind: 'star', table: t.value.toLowerCase() };
        }
        const col = this.expectIdent();
        return { kind: 'column', table: t.value.toLowerCase(), name: col };
      }
      return { kind: 'column', name: t.value };
    }

    throw new Error(`İfade ayrıştırılamadı: "${t.value || 'sorgu sonu'}"`);
  }
}

interface ScopedRow {
  /** map of alias -> SqlRow (or null for unmatched LEFT JOIN) */
  sources: Record<string, SqlRow | null>;
  /** ordered table aliases */
  order: string[];
  /** computed alias values for ORDER BY / HAVING */
  computed?: Record<string, SqlValue>;
}

function exprContainsAggregate(expr: Expr): boolean {
  switch (expr.kind) {
    case 'call':
      if (AGGREGATES.has(expr.name)) return true;
      return expr.args.some(exprContainsAggregate);
    case 'binary':
      return exprContainsAggregate(expr.left) || exprContainsAggregate(expr.right);
    case 'unary':
    case 'isnull':
      return exprContainsAggregate(expr.expr);
    case 'in':
      return exprContainsAggregate(expr.expr) || expr.list.some(exprContainsAggregate);
    case 'between':
      return (
        exprContainsAggregate(expr.expr) ||
        exprContainsAggregate(expr.low) ||
        exprContainsAggregate(expr.high)
      );
    case 'case':
      return (
        expr.branches.some((b) => exprContainsAggregate(b.when) || exprContainsAggregate(b.then)) ||
        (expr.elseExpr ? exprContainsAggregate(expr.elseExpr) : false)
      );
    default:
      return false;
  }
}

function resolveColumn(row: ScopedRow, table: string | undefined, name: string): SqlValue {
  const lowerName = name.toLowerCase();
  if (!table && row.computed) {
    for (const key of Object.keys(row.computed)) {
      if (key.toLowerCase() === lowerName) {
        return row.computed[key];
      }
    }
  }
  if (table) {
    const src = row.sources[table.toLowerCase()];
    if (src === undefined) {
      throw new Error(`"${table}" tablosu veya takma adı FROM/JOIN içinde bulunamadı.`);
    }
    if (src === null) return null;
    for (const k of Object.keys(src)) {
      if (k.toLowerCase() === lowerName) return src[k];
    }
    throw new Error(`"${table}.${name}" sütunu bulunamadı.`);
  }
  let found: SqlValue | undefined;
  let matches = 0;
  for (const alias of row.order) {
    const src = row.sources[alias];
    if (!src) continue;
    for (const k of Object.keys(src)) {
      if (k.toLowerCase() === lowerName) {
        found = src[k];
        matches++;
        break;
      }
    }
  }
  if (matches === 0) {
    // Check if unmatched LEFT JOIN table owns the column name
    return null;
  }
  return found ?? null;
}

function sqlLikeMatch(value: SqlValue, pattern: SqlValue): boolean {
  if (value === null || pattern === null) return false;
  const text = String(value).toLocaleLowerCase('tr-TR');
  const pat = String(pattern).toLocaleLowerCase('tr-TR');
  const escaped = pat
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/%/g, '.*')
    .replace(/_/g, '.');
  return new RegExp(`^${escaped}$`, 'i').test(text);
}

function compareValues(a: SqlValue, b: SqlValue): number {
  if (a === b) return 0;
  if (a === null) return -1;
  if (b === null) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'tr-TR', { numeric: true });
}

function isTruthy(val: SqlValue): boolean {
  if (val === null || val === false || val === 0 || val === '') return false;
  return true;
}

function evalExpr(expr: Expr, row: ScopedRow, groupRows?: ScopedRow[]): SqlValue {
  switch (expr.kind) {
    case 'literal':
      return expr.value;
    case 'star':
      return '*';
    case 'column':
      return resolveColumn(row, expr.table, expr.name);
    case 'unary': {
      const v = evalExpr(expr.expr, row, groupRows);
      if (expr.op === 'NOT') return v === null ? null : !isTruthy(v);
      if (expr.op === '-') return v === null ? null : -Number(v);
      if (expr.op === '+') return v === null ? null : Number(v);
      return v;
    }
    case 'isnull': {
      const v = evalExpr(expr.expr, row, groupRows);
      return expr.not ? v !== null : v === null;
    }
    case 'in': {
      const target = evalExpr(expr.expr, row, groupRows);
      const matched = expr.list.some((item) => {
        const val = evalExpr(item, row, groupRows);
        return target !== null && val !== null && compareValues(target, val) === 0;
      });
      return expr.not ? !matched : matched;
    }
    case 'between': {
      const target = evalExpr(expr.expr, row, groupRows);
      const low = evalExpr(expr.low, row, groupRows);
      const high = evalExpr(expr.high, row, groupRows);
      if (target === null || low === null || high === null) return false;
      const inRange = compareValues(target, low) >= 0 && compareValues(target, high) <= 0;
      return expr.not ? !inRange : inRange;
    }
    case 'case': {
      for (const b of expr.branches) {
        if (isTruthy(evalExpr(b.when, row, groupRows))) {
          return evalExpr(b.then, row, groupRows);
        }
      }
      return expr.elseExpr ? evalExpr(expr.elseExpr, row, groupRows) : null;
    }
    case 'binary': {
      if (expr.op === 'AND') {
        return isTruthy(evalExpr(expr.left, row, groupRows)) && isTruthy(evalExpr(expr.right, row, groupRows));
      }
      if (expr.op === 'OR') {
        return isTruthy(evalExpr(expr.left, row, groupRows)) || isTruthy(evalExpr(expr.right, row, groupRows));
      }
      const l = evalExpr(expr.left, row, groupRows);
      const r = evalExpr(expr.right, row, groupRows);
      if (expr.op === 'LIKE') return sqlLikeMatch(l, r);
      if (expr.op === '||') return `${l ?? ''}${r ?? ''}`;
      if (l === null || r === null) {
        return false;
      }
      switch (expr.op) {
        case '=':
          return compareValues(l, r) === 0;
        case '!=':
        case '<>':
          return compareValues(l, r) !== 0;
        case '<':
          return compareValues(l, r) < 0;
        case '<=':
          return compareValues(l, r) <= 0;
        case '>':
          return compareValues(l, r) > 0;
        case '>=':
          return compareValues(l, r) >= 0;
        case '+':
          return Number(l) + Number(r);
        case '-':
          return Number(l) - Number(r);
        case '*':
          return Number(l) * Number(r);
        case '/':
          return Number(r) === 0 ? null : Number(l) / Number(r);
        case '%':
          return Number(r) === 0 ? null : Number(l) % Number(r);
        default:
          throw new Error(`Desteklenmeyen operatör: ${expr.op}`);
      }
    }
    case 'call': {
      const fn = expr.name;
      if (AGGREGATES.has(fn)) {
        const rows = groupRows ?? [row];
        if (fn === 'COUNT') {
          if (expr.args.length === 1 && expr.args[0].kind === 'star') {
            return rows.length;
          }
          const vals = rows
            .map((r) => evalExpr(expr.args[0], r))
            .filter((v) => v !== null && v !== undefined);
          if (expr.distinct) {
            return new Set(vals.map((v) => String(v))).size;
          }
          return vals.length;
        }
        const vals = rows
          .map((r) => evalExpr(expr.args[0], r))
          .filter((v): v is string | number | boolean => v !== null && v !== undefined);
        if (vals.length === 0) return null;
        if (fn === 'SUM') {
          return vals.reduce<number>((acc, v) => acc + Number(v), 0);
        }
        if (fn === 'AVG') {
          const sum = vals.reduce<number>((acc, v) => acc + Number(v), 0);
          return Math.round((sum / vals.length) * 100) / 100;
        }
        if (fn === 'MIN') {
          return vals.reduce((min, v) => (compareValues(v, min) < 0 ? v : min), vals[0]);
        }
        if (fn === 'MAX') {
          return vals.reduce((max, v) => (compareValues(v, max) > 0 ? v : max), vals[0]);
        }
      }

      const args = expr.args.map((a) => evalExpr(a, row, groupRows));
      switch (fn) {
        case 'UPPER':
          return args[0] === null ? null : String(args[0]).toLocaleUpperCase('tr-TR');
        case 'LOWER':
          return args[0] === null ? null : String(args[0]).toLocaleLowerCase('tr-TR');
        case 'LENGTH':
          return args[0] === null ? null : String(args[0]).length;
        case 'ABS':
          return args[0] === null ? null : Math.abs(Number(args[0]));
        case 'ROUND': {
          if (args[0] === null) return null;
          const decimals = args[1] !== undefined && args[1] !== null ? Number(args[1]) : 0;
          const factor = 10 ** decimals;
          return Math.round(Number(args[0]) * factor) / factor;
        }
        case 'COALESCE':
          return args.find((a) => a !== null && a !== undefined) ?? null;
        default:
          throw new Error(`Desteklenmeyen SQL fonksiyonu: ${fn}`);
      }
    }
  }
}

export class SqlDatabase {
  private tables: Record<string, SqlRow[]>;

  constructor(initialTables?: Record<string, SqlRow[]>) {
    this.tables = initialTables ? this.cloneTables(initialTables) : createInitialSqlTables();
  }

  private cloneTables(src: Record<string, SqlRow[]>): Record<string, SqlRow[]> {
    const out: Record<string, SqlRow[]> = {};
    for (const [k, rows] of Object.entries(src)) {
      out[k] = rows.map((r) => ({ ...r }));
    }
    return out;
  }

  reset(): void {
    this.tables = createInitialSqlTables();
  }

  getTableRows(name: string): SqlRow[] {
    return this.tables[name.toLowerCase()] ?? [];
  }

  getRowCounts(): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const [name, rows] of Object.entries(this.tables)) {
      counts[name] = rows.length;
    }
    return counts;
  }

  execute(sql: string, options?: { trace?: boolean }): SqlRunResult {
    const start = performance.now();
    try {
      const trimmed = sql.trim();
      if (!trimmed) {
        return {
          ok: false,
          columns: [],
          rows: [],
          error: 'Çalıştırılacak bir SQL sorgusu yazın.',
          durationMs: 0
        };
      }
      const tokens = tokenizeSql(trimmed);
      const stmt = new SqlParser(tokens).parse();

      if (stmt.kind === 'select') {
        const res = this.execSelect(stmt, Boolean(options?.trace));
        return { ...res, durationMs: Math.round((performance.now() - start) * 100) / 100 };
      }
      if (stmt.kind === 'insert') {
        const res = this.execInsert(stmt);
        return { ...res, durationMs: Math.round((performance.now() - start) * 100) / 100 };
      }
      if (stmt.kind === 'update') {
        const res = this.execUpdate(stmt);
        return { ...res, durationMs: Math.round((performance.now() - start) * 100) / 100 };
      }
      const res = this.execDelete(stmt);
      return { ...res, durationMs: Math.round((performance.now() - start) * 100) / 100 };
    } catch (err) {
      return {
        ok: false,
        columns: [],
        rows: [],
        error: err instanceof Error ? err.message : 'Bilinmeyen SQL hatası.',
        durationMs: Math.round((performance.now() - start) * 100) / 100
      };
    }
  }

  private getTableOrThrow(name: string): SqlRow[] {
    const tbl = this.tables[name.toLowerCase()];
    if (!tbl) {
      throw new Error(
        `"${name}" adlı tablo bulunamadı. Mevcut tablolar: ${Object.keys(this.tables).join(', ')}.`
      );
    }
    return tbl;
  }

  private flattenScopedRow(r: ScopedRow): SqlRow {
    const out: SqlRow = {};
    for (const alias of r.order) {
      const src = r.sources[alias];
      if (!src) continue;
      for (const [k, v] of Object.entries(src)) {
        const key = out[k] !== undefined ? `${alias}.${k}` : k;
        out[key] = v;
      }
    }
    return out;
  }

  private captureScopedStage(
    trace: SqlTraceStage[],
    stage: string,
    detail: string,
    scoped: ScopedRow[]
  ): void {
    const sample = scoped.slice(0, 4).map((r) => this.flattenScopedRow(r));
    const columns = sample[0] ? Object.keys(sample[0]) : [];
    trace.push({
      stage,
      detail,
      rowCount: scoped.length,
      columns,
      sampleRows: sample
    });
  }

  private execSelect(stmt: SelectStmt, captureTrace = false): Omit<SqlRunResult, 'durationMs'> {
    let scopedRows: ScopedRow[] = [];
    const tableOrder: string[] = [];
    const trace: SqlTraceStage[] = [];

    if (stmt.from) {
      const baseRows = this.getTableOrThrow(stmt.from.table);
      tableOrder.push(stmt.from.alias);
      scopedRows = baseRows.map((r) => ({
        sources: { [stmt.from!.alias]: r },
        order: [...tableOrder]
      }));
      if (captureTrace) {
        this.captureScopedStage(trace, 'FROM', `Ana tablo: ${stmt.from.table}`, scopedRows);
      }

      for (const join of stmt.joins) {
        const rightRows = this.getTableOrThrow(join.ref.table);
        const nextOrder = [...tableOrder, join.ref.alias];
        const nextScoped: ScopedRow[] = [];

        for (const left of scopedRows) {
          let matchedAny = false;
          for (const right of rightRows) {
            const candidate: ScopedRow = {
              sources: { ...left.sources, [join.ref.alias]: right },
              order: nextOrder
            };
            if (isTruthy(evalExpr(join.on, candidate))) {
              nextScoped.push(candidate);
              matchedAny = true;
            }
          }
          if (!matchedAny && join.type === 'LEFT') {
            nextScoped.push({
              sources: { ...left.sources, [join.ref.alias]: null },
              order: nextOrder
            });
          }
        }
        tableOrder.push(join.ref.alias);
        scopedRows = nextScoped;
        if (captureTrace) {
          this.captureScopedStage(
            trace,
            `${join.type} JOIN`,
            `${join.ref.table} birleştirildi`,
            scopedRows
          );
        }
      }
    } else {
      scopedRows = [{ sources: {}, order: [] }];
    }

    // WHERE
    if (stmt.where) {
      const before = scopedRows.length;
      scopedRows = scopedRows.filter((r) => isTruthy(evalExpr(stmt.where!, r)));
      if (captureTrace) {
        this.captureScopedStage(
          trace,
          'WHERE',
          `Satırlar filtrelendi (${before} → ${scopedRows.length})`,
          scopedRows
        );
      }
    }

    const hasAggregate =
      stmt.items.some((i) => exprContainsAggregate(i.expr)) ||
      (stmt.having ? exprContainsAggregate(stmt.having) : false);
    const isGrouped = stmt.groupBy.length > 0 || hasAggregate;

    interface ProjectedEntry {
      outputRow: SqlRow;
      orderContext: ScopedRow;
      groupRows?: ScopedRow[];
    }

    const entries: ProjectedEntry[] = [];
    const columnSet: string[] = [];
    const registerCol = (col: string) => {
      if (!columnSet.includes(col)) columnSet.push(col);
    };

    const projectGroup = (repRow: ScopedRow, groupRows?: ScopedRow[]): ProjectedEntry => {
      const outRow: SqlRow = {};
      const computed: Record<string, SqlValue> = {};

      for (const item of stmt.items) {
        if (item.expr.kind === 'star') {
          const targetAliases = item.expr.table ? [item.expr.table] : repRow.order;
          for (const alias of targetAliases) {
            const src = repRow.sources[alias];
            if (!src) continue;
            for (const [col, val] of Object.entries(src)) {
              const outName = outRow[col] !== undefined ? `${alias}.${col}` : col;
              outRow[outName] = val;
              computed[outName] = val;
              registerCol(outName);
            }
          }
        } else {
          const val = evalExpr(item.expr, repRow, groupRows);
          let colName = item.alias;
          if (!colName) {
            if (item.expr.kind === 'column') colName = item.expr.name;
            else colName = item.rawLabel;
          }
          outRow[colName] = val;
          computed[colName] = val;
          registerCol(colName);
        }
      }

      return {
        outputRow: outRow,
        orderContext: { ...repRow, computed },
        groupRows
      };
    };

    if (isGrouped) {
      const groups = new Map<string, ScopedRow[]>();
      if (stmt.groupBy.length === 0) {
        groups.set('__all__', scopedRows);
      } else {
        for (const r of scopedRows) {
          const key = JSON.stringify(stmt.groupBy.map((g) => evalExpr(g, r)));
          const arr = groups.get(key);
          if (arr) arr.push(r);
          else groups.set(key, [r]);
        }
      }

      const preHavingCount = groups.size;
      for (const grp of groups.values()) {
        if (grp.length === 0 && stmt.groupBy.length > 0) continue;
        const rep = grp[0] ?? { sources: {}, order: tableOrder };
        if (stmt.having && !isTruthy(evalExpr(stmt.having, rep, grp))) {
          continue;
        }
        entries.push(projectGroup(rep, grp));
      }
      if (captureTrace) {
        if (stmt.groupBy.length > 0) {
          trace.push({
            stage: 'GROUP BY',
            detail: `${preHavingCount} grup oluşturuldu`,
            rowCount: preHavingCount,
            columns: columnSet,
            sampleRows: entries.slice(0, 4).map((e) => e.outputRow)
          });
        }
        if (stmt.having) {
          trace.push({
            stage: 'HAVING',
            detail: `Grup filtresi (${preHavingCount} → ${entries.length})`,
            rowCount: entries.length,
            columns: columnSet,
            sampleRows: entries.slice(0, 4).map((e) => e.outputRow)
          });
        }
      }
    } else {
      for (const r of scopedRows) {
        entries.push(projectGroup(r));
      }
    }

    // Handle 0-row schema discovery for SELECT * or explicit columns
    if (columnSet.length === 0) {
      for (const item of stmt.items) {
        if (item.expr.kind === 'star' && stmt.from) {
          const sample = this.tables[stmt.from.table]?.[0];
          if (sample) Object.keys(sample).forEach(registerCol);
        } else {
          const colName =
            item.alias ?? (item.expr.kind === 'column' ? item.expr.name : item.rawLabel);
          registerCol(colName);
        }
      }
    }

    if (captureTrace) {
      trace.push({
        stage: 'SELECT',
        detail: `${columnSet.length} sütun seçildi`,
        rowCount: entries.length,
        columns: columnSet,
        sampleRows: entries.slice(0, 4).map((e) => e.outputRow)
      });
    }

    // ORDER BY
    if (stmt.orderBy.length > 0) {
      entries.sort((a, b) => {
        for (const ob of stmt.orderBy) {
          const va = evalExpr(ob.expr, a.orderContext, a.groupRows);
          const vb = evalExpr(ob.expr, b.orderContext, b.groupRows);
          const cmp = compareValues(va, vb);
          if (cmp !== 0) return ob.dir === 'DESC' ? -cmp : cmp;
        }
        return 0;
      });
      if (captureTrace) {
        trace.push({
          stage: 'ORDER BY',
          detail: `${stmt.orderBy.map((o) => o.dir).join(', ')} sıralaması`,
          rowCount: entries.length,
          columns: columnSet,
          sampleRows: entries.slice(0, 4).map((e) => e.outputRow)
        });
      }
    }

    let rows = entries.map((e) => e.outputRow);

    // DISTINCT
    if (stmt.distinct) {
      const before = rows.length;
      const seen = new Set<string>();
      rows = rows.filter((r) => {
        const key = JSON.stringify(columnSet.map((c) => r[c] ?? null));
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      if (captureTrace) {
        trace.push({
          stage: 'DISTINCT',
          detail: `Tekrarlar temizlendi (${before} → ${rows.length})`,
          rowCount: rows.length,
          columns: columnSet,
          sampleRows: rows.slice(0, 4)
        });
      }
    }

    // OFFSET & LIMIT
    const offset = stmt.offset ?? 0;
    if (stmt.limit !== undefined) {
      rows = rows.slice(offset, offset + stmt.limit);
      if (captureTrace) {
        trace.push({
          stage: 'LIMIT',
          detail: `En fazla ${stmt.limit} satır alındı`,
          rowCount: rows.length,
          columns: columnSet,
          sampleRows: rows.slice(0, 4)
        });
      }
    } else if (offset > 0) {
      rows = rows.slice(offset);
    }

    return { ok: true, columns: columnSet, rows, trace: captureTrace ? trace : undefined };
  }

  private execInsert(stmt: InsertStmt): Omit<SqlRunResult, 'durationMs'> {
    const table = this.getTableOrThrow(stmt.table);
    const sampleKeys = table[0] ? Object.keys(table[0]) : [];
    const cols = stmt.columns ?? sampleKeys;
    if (cols.length !== stmt.values.length) {
      throw new Error(`Sütun sayısı (${cols.length}) ile değer sayısı (${stmt.values.length}) eşleşmiyor.`);
    }
    const newRow: SqlRow = {};
    const emptyCtx: ScopedRow = { sources: {}, order: [] };
    cols.forEach((c, idx) => {
      newRow[c] = evalExpr(stmt.values[idx], emptyCtx);
    });
    table.push(newRow);
    return {
      ok: true,
      columns: [],
      rows: [],
      affectedRows: 1,
      message: `"${stmt.table}" tablosuna 1 kayıt eklendi.`
    };
  }

  private execUpdate(stmt: UpdateStmt): Omit<SqlRunResult, 'durationMs'> {
    const table = this.getTableOrThrow(stmt.table);
    let updated = 0;
    for (const row of table) {
      const ctx: ScopedRow = { sources: { [stmt.table]: row }, order: [stmt.table] };
      if (!stmt.where || isTruthy(evalExpr(stmt.where, ctx))) {
        for (const a of stmt.assignments) {
          row[a.column] = evalExpr(a.value, ctx);
        }
        updated++;
      }
    }
    return {
      ok: true,
      columns: [],
      rows: [],
      affectedRows: updated,
      message: `"${stmt.table}" tablosunda ${updated} kayıt güncellendi.`
    };
  }

  private execDelete(stmt: DeleteStmt): Omit<SqlRunResult, 'durationMs'> {
    const table = this.getTableOrThrow(stmt.table);
    const before = table.length;
    const kept = table.filter((row) => {
      if (!stmt.where) return false;
      const ctx: ScopedRow = { sources: { [stmt.table]: row }, order: [stmt.table] };
      return !isTruthy(evalExpr(stmt.where, ctx));
    });
    this.tables[stmt.table] = kept;
    const deleted = before - kept.length;
    return {
      ok: true,
      columns: [],
      rows: [],
      affectedRows: deleted,
      message: `"${stmt.table}" tablosundan ${deleted} kayıt silindi.`
    };
  }
}

export function runSqlQuery(sql: string, db?: SqlDatabase): SqlRunResult {
  const targetDb = db ?? new SqlDatabase();
  return targetDb.execute(sql);
}
