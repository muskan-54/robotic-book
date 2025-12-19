import Database from 'better-sqlite3';
import path from 'path';

let db: any | null = null;

/**
 * SQLite Database Connection
 * Uses better-sqlite3 for synchronous database operations
 */

export function initializeDatabase(): any {
  if (db) {
    return db;
  }

  const dbPath = process.env.DATABASE_URL || 'robotics_book.db';

  // Extract filename if it's a file path
  const filename = dbPath.replace('sqlite:///', '').replace('sqlite://', '');

  db = new Database(filename);

  // Enable foreign keys
  db.pragma('foreign_keys = ON');

  console.log(`✅ Connected to SQLite database: ${filename}`);

  return db;
}

export function getDatabase(): any {
  if (!db) {
    return initializeDatabase();
  }
  return db;
}

export async function closeDatabase(): Promise<void> {
  if (db) {
    db.close();
    db = null;
    console.log('Database connection closed');
  }
}

/**
 * Query function for compatibility with existing code
 * Converts better-sqlite3 to async interface
 */
export async function query(
  text: string,
  params?: (string | number | boolean | null | undefined)[]
): Promise<any> {
  const database = getDatabase();

  try {
    // Prepare statement
    const stmt = database.prepare(text);

    if (!params || params.length === 0) {
      // SELECT query without params
      if (text.trim().toUpperCase().startsWith('SELECT')) {
        const rows = stmt.all();
        return { rows, rowCount: rows.length };
      }

      // INSERT/UPDATE/DELETE without params
      const result = stmt.run();
      return { rowCount: result.changes };
    }

    // Query with parameters
    if (text.trim().toUpperCase().startsWith('SELECT')) {
      const rows = stmt.all(...params);
      return { rows, rowCount: rows.length };
    }

    // INSERT/UPDATE/DELETE with parameters
    const result = stmt.run(...params);
    return { rows: result.changes > 0 ? [{ id: result.lastInsertRowid }] : [], rowCount: result.changes };
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

export async function getClient(): Promise<any> {
  return getDatabase();
}

/**
 * Health check
 */
export async function healthCheck(): Promise<boolean> {
  try {
    const database = getDatabase();
    const result = database.prepare('SELECT 1').get();
    return !!result;
  } catch (error) {
    console.error('Database health check failed:', error);
    return false;
  }
}

/**
 * Transaction support
 */
export function runInTransaction<T>(callback: () => T): T {
  const database = getDatabase();
  const transaction = database.transaction(callback);
  return transaction();
}

export default {
  initializeDatabase,
  getDatabase,
  closeDatabase,
  query,
  getClient,
  healthCheck,
  runInTransaction,
};
