import { LoggingService } from './logging.service';
import ExcelJS from 'exceljs';
import { db } from '../database';
import { parties, products } from '../database/schema';

export class ImportService {
  static async importExcel(filePath: string, entityType: string, columnMapping: Record<string, string>) {
    try {
      LoggingService.info('import_started', { filePath, entityType });

      const workbookReader = new ExcelJS.stream.xlsx.WorkbookReader(filePath, {
        sharedStrings: 'cache',
        worksheets: 'emit'
      });

      let imported = 0;
      let skipped = 0;
      const errors: any[] = [];
      let batch: any[] = [];

      const insertBatch = async () => {
         if (batch.length === 0) return;
         const currentBatch = [...batch];
         batch = [];

         await db.transaction(async (tx: any) => {
             if (entityType === 'customers' || entityType === 'suppliers') {
                 await tx.insert(parties).values(currentBatch);
             } else if (entityType === 'products') {
                 await tx.insert(products).values(currentBatch);
             }
         });
      };

      for await (const worksheet of workbookReader) {
        let isFirstRow = true;
        let headers: any = [];

        for await (const row of worksheet) {
          if (isFirstRow) {
             headers = row.values;
             isFirstRow = false;
             continue;
          }

          const rowData: any = {};
          if (Array.isArray(row.values)) {
             row.values.forEach((val: any, index: number) => {
                if (headers[index]) {
                   rowData[headers[index]] = val;
                }
             });
          }

          try {
            if (entityType === 'customers' || entityType === 'suppliers') {
               const name = rowData[columnMapping['name'] || 'Name'];
               const phone = rowData[columnMapping['phone'] || 'Phone']?.toString();

               if (!name) {
                   skipped++;
                   errors.push({ row: row.number, reason: 'Missing Name' });
                   continue;
               }

               batch.push({
                   name,
                   phone,
                   type: entityType === 'customers' ? 'customer' : 'supplier'
               });
               imported++;
            } else if (entityType === 'products') {
               const name = rowData[columnMapping['name'] || 'Name'];
               const sku = rowData[columnMapping['sku'] || 'SKU']?.toString();
               const purchase_price = Number(rowData[columnMapping['purchase_price'] || 'Purchase Price'] || 0);
               const selling_price = Number(rowData[columnMapping['selling_price'] || 'Selling Price'] || 0);

               if (!name) {
                   skipped++;
                   errors.push({ row: row.number, reason: 'Missing Name' });
                   continue;
               }

               batch.push({
                   name,
                   sku,
                   purchase_price,
                   selling_price,
                   base_unit_id: 1 // Default
               });
               imported++;
            }

            if (batch.length >= 1000) {
               await insertBatch();
            }
          } catch (e: any) {
             skipped++;
             errors.push({ row: row.number, reason: e.message });
          }
        }

        // Read only first worksheet as in original logic
        break;
      }

      if (batch.length > 0) {
         await insertBatch();
      }

      LoggingService.info('import_completed', { imported, skipped, errors });
      return { imported, skipped, errors };
    } catch (e: any) {
       LoggingService.error('import_failed', { filePath }, e);
       throw new Error('IMPORT_FAILED');
    }
  }
}
