import { initializeDatabase, sqlite } from '../database';
import { LoggingService } from './logging.service';
import { setAuthenticated } from '../ipc';
import * as crypto from 'crypto';
import { existsSync } from 'fs';
import { join } from 'path';
import { FileService } from './file.service';

let currentSessionKey: string | null = null;

export class AuthService {
  static async checkPinSet(): Promise<boolean> {
    const dbPath = join(FileService.getBasePath(), 'data', 'ledger.db');
    // If ledger.db exists, assume PIN is set since it's created during setup
    return existsSync(dbPath);
  }

  static async setupPin(pin: string): Promise<boolean> {
    const isSet = await this.checkPinSet();
    if (isSet) {
      throw new Error('PIN_ALREADY_SET');
    }

    const key = crypto.pbkdf2Sync(pin, 'vyapaar_salt', 100000, 32, 'sha256').toString('hex');
    currentSessionKey = key;
    initializeDatabase(key);

    setAuthenticated(true);
    LoggingService.info('auth_pin_setup');
    return true;
  }

  static async login(pin: string): Promise<boolean> {
    const isSet = await this.checkPinSet();
    if (!isSet) {
      throw new Error('PIN_NOT_SET');
    }

    try {
        const key = crypto.pbkdf2Sync(pin, 'vyapaar_salt', 100000, 32, 'sha256').toString('hex');
        initializeDatabase(key);
        currentSessionKey = key;

        setAuthenticated(true);
        LoggingService.info('auth_login_success');
        return true;
    } catch(e) {
        LoggingService.warn('auth_login_failed');
        return false;
    }
  }

  static async verifyPin(pin: string): Promise<boolean> {
     if (!currentSessionKey) return false;
     const attemptKey = crypto.pbkdf2Sync(pin, 'vyapaar_salt', 100000, 32, 'sha256').toString('hex');
     return attemptKey === currentSessionKey;
  }

  static async changePin(oldPin: string, newPin: string): Promise<boolean> {
    const isSet = await this.checkPinSet();
    if (!isSet) {
      throw new Error('PIN_NOT_SET');
    }

    const isValid = await this.verifyPin(oldPin);
    if (!isValid) {
        throw new Error('Old PIN is incorrect');
    }

    const newKey = crypto.pbkdf2Sync(newPin, 'vyapaar_salt', 100000, 32, 'sha256').toString('hex');
    sqlite.run(`PRAGMA rekey = '${newKey}'`);
    currentSessionKey = newKey;

    LoggingService.info('auth_pin_changed');
    return true;
  }

  static logout(): void {
    currentSessionKey = null;
  }
}
