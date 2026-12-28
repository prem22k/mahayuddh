/**
 * Runs a reader's SQL inside their own browser, on a throwaway copy of the
 * lesson's tables. Nothing is sent anywhere, and a DELETE harms nothing: every
 * run starts from a fresh copy.
 *
 * shortcut: runs on the page's own thread, so a runaway recursive query would
 * freeze the reader's tab; move it to a worker if lessons ever need long queries.
 */
interface Statement {
  step(): boolean;
  get(): SqlValue[];
  getColumnNames(): string[];
}
interface Database {
  run(sql: string): void;
  iterateStatements(sql: string): Iterable<Statement>;
  close(): void;
}
type Engine = { Database: new () => Database };
declare global {
  interface Window {
    initSqlJs?: (config: { locateFile: (file: string) => string }) => Promise<Engine>;
  }
}

export type SqlValue = string | number | null;
export interface SqlResult {
  columns: string[];
  rows: SqlValue[][];
}

let engine: Promise<Engine> | null = null;

export function loadSqlEngine(): Promise<Engine> {
  engine ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "/sql/sql-wasm.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("The SQL engine didn't load. Check your connection and run it again."));
    document.head.append(script);
  })
    .then(() => window.initSqlJs!({ locateFile: (file) => `/sql/${file}` }))
    .catch((e) => {
      engine = null;
      throw e;
    });
  return engine;
}

/** The rows of the last statement that returns any, or null when none does (an UPDATE on its own). */
export async function runSql(setup: string, sql: string): Promise<SqlResult | null> {
  const { Database } = await loadSqlEngine();
  const db = new Database();
  try {
    db.run(setup);
    let last: SqlResult | null = null;
    for (const statement of db.iterateStatements(sql)) {
      const columns = statement.getColumnNames();
      const rows: SqlValue[][] = [];
      while (statement.step()) rows.push(statement.get());
      if (columns.length > 0) last = { columns, rows };
    }
    return last;
  } finally {
    db.close();
  }
}

/** The lesson's tables that `sql` reads or changes, their columns, and the columns that link them: "orders.student_id" to "students.id". */
export function tablesIn(setup: string, sql: string): { tables: { name: string; columns: string[] }[]; links: [string, string][] } {
  const used = [...setup.matchAll(/create table (\w+) ([^;]+);/gi)].filter(([, name]) =>
    new RegExp(`(?:from|join|into|update|references|,)\\s+${name}\\b`, "i").test(sql)
  );
  const tables = used.map(([, name, columns]) => ({ name, columns: [...columns.matchAll(/(\w+) (?:integer|text)\b/gi)].map(([, column]) => column) }));
  const links = used.flatMap(([, name, columns]) =>
    [...columns.matchAll(/(\w+) integer[^,]* references (\w+)\((\w+)\)/gi)]
      .filter(([, , other]) => tables.some((t) => t.name === other))
      .map(([, column, other, key]): [string, string] => [`${name}.${column}`, `${other}.${key}`])
  );
  return { tables, links };
}

/** SQLite's message, then what usually causes it. */
export function explainSqlError(message: string): string {
  const near = message.match(/near "(.+?)": syntax error/)?.[1];
  if (near) return `SQL got stuck at "${near}". Look at that word and the one before it: a spelling, a missing comma or a word in the wrong place.`;
  if (/incomplete input/.test(message)) return "The query stops too early. A quote or bracket may still be open.";
  const column = message.match(/no such column: (.+)/)?.[1];
  if (column) return `There's no column called ${column}. Check the spelling, and put text values inside 'single quotes'.`;
  const table = message.match(/no such table: (.+)/)?.[1];
  if (table) return `There's no table called ${table}. Check the spelling.`;
  if (/cannot start a transaction within/.test(message)) return "There's a BEGIN without its COMMIT. Write COMMIT; after the last change, or nothing is saved.";
  if (/no transaction is active/.test(message)) return "There's a COMMIT or ROLLBACK, but no BEGIN before it.";
  if (/ambiguous column name/.test(message)) return `${message}. Two tables have it, so write the table's name in front, like students.id.`;
  return message;
}

/** null when both give the same rows; otherwise what's different, in words. Column names don't matter. */
export function compareResults(got: SqlResult | null, want: SqlResult | null, ordered: boolean): string | null {
  if (!got) return "Your query didn't return any rows. It needs a SELECT.";
  if (!want) return null;
  if (got.columns.length !== want.columns.length)
    return `Your answer has ${got.columns.length} ${got.columns.length === 1 ? "column" : "columns"}. It should have ${want.columns.length}.`;
  if (got.rows.length !== want.rows.length)
    return `Your answer has ${got.rows.length} ${got.rows.length === 1 ? "row" : "rows"}. It should have ${want.rows.length}.`;
  const key = (r: SqlValue[]) => JSON.stringify(r.map((v) => (typeof v === "number" ? Math.round(v * 1e6) / 1e6 : v)));
  const [a, b] = [got.rows.map(key), want.rows.map(key)];
  if (a.every((r, i) => r === b[i])) return null;
  const sameSet = [...a].sort().join("\n") === [...b].sort().join("\n");
  if (sameSet) return ordered ? "Those are the right rows, in the wrong order." : null;
  return "You have the right number of rows, but some values are different.";
}
