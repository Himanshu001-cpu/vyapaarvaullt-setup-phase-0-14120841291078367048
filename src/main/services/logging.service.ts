import log from 'electron-log';
import { FileService } from './file.service';
import { join } from 'path';

// Configure electron-log
log.transports.file.resolvePath = () => join(FileService.getLogsPath(), 'app.log');
log.transports.file.maxSize = 5 * 1024 * 1024; // 5MB
log.transports.file.format = '[{y}-{m}-{d} {h}:{i}:{s}.{ms}] [{level}] {text}';

// Automatically catch unhandled errors and write them to disk securely
log.catchErrors();

// Simple sanitizer to remove easily identifiable PII
const sanitizeData = (data: any) => {
  if (!data) return data;
  try {
    const stringified = JSON.stringify(data);
    // Naive phone number obfuscation for logs
    return stringified.replace(/(\+?\d{1,3}[-.\s]?)?(\d{10})/g, '***-***-****');
  } catch (e) {
    return '[Unserializable Data]';
  }
};

export class LoggingService {
  static info(event: string, details?: unknown) {
    log.info(event, sanitizeData(details));
  }

  static warn(event: string, details?: unknown) {
    log.warn(event, sanitizeData(details));
  }

  static error(event: string, details?: unknown, error?: Error) {
    if (error) {
      log.error(event, sanitizeData(details), error.message, error.stack);
    } else {
      log.error(event, sanitizeData(details));
    }
  }
}
