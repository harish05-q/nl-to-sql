// ============================================================
// Database Connection — SQLite Singleton
// ============================================================
import Database from 'better-sqlite3';
import path from 'path';
import { seedDatabase } from './seed';

let db: Database.Database | null = null;
let readonlyDb: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (!db) {
    const dbPath = path.join(process.cwd(), 'demo.db');
    db = new Database(dbPath);
    
    // Enable WAL mode for better performance
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    
    // Initialize and seed if tables don't exist
    const tables = db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='users'"
    ).get();
    
    if (!tables) {
      seedDatabase(db);
    }
  }
  return db;
}

export function getReadonlyDatabase(): Database.Database {
  if (!readonlyDb) {
    const dbPath = path.join(process.cwd(), 'demo.db');
    readonlyDb = new Database(dbPath, { readonly: true });
  }
  return readonlyDb;
}
