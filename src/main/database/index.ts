import pkg from '@journeyapps/sqlcipher';
const { Database } = pkg;
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';
import { join } from 'path';
import { mkdirSync, existsSync } from 'fs';
import { FileService } from '../services/file.service';

let dbInstance: any = null;
export let sqlite: any = null;
export let dbPath = '';

export function closeDatabase() {
    if (sqlite) {
        try {
            sqlite.close();
        } catch(e) {}
        sqlite = null;
        dbInstance = null;
    }
}

export function initializeDatabase(derivedKey: string | null = null) {
  closeDatabase();

  const basePath = FileService.getBasePath();
  const dataPath = join(basePath, 'data');

  if (!existsSync(dataPath)) {
    mkdirSync(dataPath, { recursive: true });
  }

  dbPath = join(dataPath, 'ledger.db');

  sqlite = new Database(dbPath);

  if (derivedKey) {
     sqlite.run(`PRAGMA key = '${derivedKey}'`);
  }

  // Verify key works
  sqlite.exec('SELECT count(*) FROM sqlite_master;');

  sqlite.pragma('journal_mode = WAL');
  sqlite.pragma('foreign_keys = ON');

  dbInstance = drizzle(sqlite as any, { schema });
}

export const db = new Proxy({} as any, {
  get: (_, prop) => {
    if (!dbInstance) {
      throw new Error("Database not initialized yet.");
    }
    return dbInstance[prop];
  }
});
