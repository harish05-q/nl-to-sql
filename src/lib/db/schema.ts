// ============================================================
// Schema Introspection — Read DB structure dynamically
// ============================================================
import { getDatabase } from './connection';
import type { DatabaseSchema, TableSchema, ColumnSchema } from '@/types';

export function getDatabaseSchema(): DatabaseSchema {
  const db = getDatabase();

  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
    .all() as { name: string }[];

  const schema: DatabaseSchema = {
    tables: tables.map((t) => getTableSchema(t.name)),
  };

  return schema;
}

function getTableSchema(tableName: string): TableSchema {
  const db = getDatabase();

  const columns = db.prepare(`PRAGMA table_info('${tableName}')`).all() as {
    cid: number;
    name: string;
    type: string;
    notnull: number;
    pk: number;
  }[];

  const foreignKeys = db.prepare(`PRAGMA foreign_key_list('${tableName}')`).all() as {
    table: string;
    from: string;
    to: string;
  }[];

  const fkMap = new Map<string, { table: string; column: string }>();
  foreignKeys.forEach((fk) => {
    fkMap.set(fk.from, { table: fk.table, column: fk.to });
  });

  const columnSchemas: ColumnSchema[] = columns.map((col) => ({
    name: col.name,
    type: col.type || 'TEXT',
    nullable: col.notnull === 0,
    primaryKey: col.pk === 1,
    foreignKey: fkMap.get(col.name),
  }));

  return {
    name: tableName,
    columns: columnSchemas,
  };
}

/** Format schema as a string for AI prompt context */
export function getSchemaAsText(): string {
  const schema = getDatabaseSchema();
  let text = '';

  for (const table of schema.tables) {
    text += `TABLE: ${table.name}\n`;
    text += `COLUMNS:\n`;
    for (const col of table.columns) {
      let line = `  - ${col.name} (${col.type})`;
      if (col.primaryKey) line += ' [PRIMARY KEY]';
      if (!col.nullable && !col.primaryKey) line += ' [NOT NULL]';
      if (col.foreignKey) line += ` [FK → ${col.foreignKey.table}.${col.foreignKey.column}]`;
      text += line + '\n';
    }
    text += '\n';
  }

  return text;
}
