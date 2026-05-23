// src/main/database/migrate.ts
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { app } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { db, sqlite } from './index';
import { LoggingService } from '../services/logging.service';

export async function runMigrations(): Promise<void> {
  try {
    const migrationsFolder = app.isPackaged
      ? path.join(process.resourcesPath, 'drizzle')
      : path.join(__dirname, '../../../drizzle');

    if (!fs.existsSync(migrationsFolder)) {
      throw new Error(`Migrations folder not found: ${migrationsFolder}`);
    }

    // Run Drizzle migrations
    migrate(db, { migrationsFolder });

    // Apply custom FTS setup (idempotent)
    const ftsPath = path.join(migrationsFolder, '0003_fts_setup.sql');
    if (fs.existsSync(ftsPath)) {
      sqlite.exec(fs.readFileSync(ftsPath, 'utf8'));
    }

    LoggingService.info('migrations_applied', { path: migrationsFolder });
  } catch (err) {
    LoggingService.error('migration_failed', { error: String(err) });
    throw err;
  }
}
