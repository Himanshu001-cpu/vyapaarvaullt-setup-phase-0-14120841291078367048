import { ApiResponse } from '../main/types';

import { CreatePartyInput, UpdatePartyInput, GetPartyInput, SearchPartyInput, ListPartyInput } from '../shared/schemas/party.schema';
import { CreateCategoryInput, UpdateCategoryInput, CreateUnitInput, UpdateUnitInput, CreateConversionInput, CreateProductInput, UpdateProductInput, AdjustStockInput, GetByIdInput, SearchProductInput, ListProductInput, GetMovementsInput } from '../shared/schemas/inventory.schema';
import { CreateInvoiceInput, VoidInvoiceInput, GetInvoiceInput, GeneratePdfInput, ListInvoiceInput, SearchInvoiceInput } from '../shared/schemas/invoice.schema';
import { CreateTransactionInput, UpdateTransactionInput, GetTransactionInput, ListTransactionInput, SearchTransactionInput } from '../shared/schemas/transaction.schema';
import { GlobalSearchInput } from '../shared/schemas/search.schema';
import { ImportExcelInput, ExportExcelInput } from '../shared/schemas/import-export.schema';
import { LoginInput, SetupPinInput, ChangePinInput } from '../shared/schemas/auth.schema';
import { UpdateSettingsInput } from '../shared/schemas/settings.schema';

declare global {
  interface Window {
    api: {
      auth: {
        checkPinSet: () => Promise<ApiResponse<{ isPinSet: boolean }>>;
        setupPin: (data: SetupPinInput) => Promise<ApiResponse<{ success: boolean }>>;
        login: (data: LoginInput) => Promise<ApiResponse<{ authenticated: boolean }>>;
        changePin: (data: ChangePinInput) => Promise<ApiResponse<{ success: boolean }>>;
        validateSession: () => Promise<ApiResponse<{ isValid: boolean }>>;
      };
      settings: {
        getAll: () => Promise<ApiResponse<Record<string, string>>>;
        update: (data: UpdateSettingsInput) => Promise<ApiResponse<{ success: boolean }>>;
      };
      backup: {
        create: () => Promise<ApiResponse<{ filePath: string }>>;
      };
      audit: {
        list: () => Promise<ApiResponse<any[]>>;
      };
      party: {
        create: (data: CreatePartyInput) => Promise<ApiResponse<{ id: number }>>;
        update: (data: UpdatePartyInput) => Promise<ApiResponse<{ success: boolean }>>;
        delete: (data: { id: number }) => Promise<ApiResponse<{ success: boolean }>>;
        restore: (data: { id: number }) => Promise<ApiResponse<{ success: boolean }>>;
        get: (data: GetPartyInput) => Promise<ApiResponse<any>>;
        search: (data: SearchPartyInput) => Promise<ApiResponse<any[]>>;
        list: (data: ListPartyInput) => Promise<ApiResponse<{ data: any[], total: number, page: number, pageSize: number }>>;
      };
      category: {
        create: (data: CreateCategoryInput) => Promise<ApiResponse<{ id: number }>>;
        update: (data: UpdateCategoryInput) => Promise<ApiResponse<{ success: boolean }>>;
        delete: (data: { id: number }) => Promise<ApiResponse<{ success: boolean }>>;
        list: () => Promise<ApiResponse<any[]>>;
      };
      unit: {
        create: (data: CreateUnitInput) => Promise<ApiResponse<{ id: number }>>;
        update: (data: UpdateUnitInput) => Promise<ApiResponse<{ success: boolean }>>;
        delete: (data: { id: number }) => Promise<ApiResponse<{ success: boolean }>>;
        list: () => Promise<ApiResponse<any[]>>;
      };
      conversion: {
        create: (data: CreateConversionInput) => Promise<ApiResponse<{ id: number }>>;
        delete: (data: { id: number }) => Promise<ApiResponse<{ success: boolean }>>;
        list: (data: { id: number }) => Promise<ApiResponse<any[]>>;
      };
      inventory: {
        create: (data: CreateProductInput) => Promise<ApiResponse<{ id: number }>>;
        update: (data: UpdateProductInput) => Promise<ApiResponse<{ success: boolean }>>;
        delete: (data: { id: number }) => Promise<ApiResponse<{ success: boolean }>>;
        restore: (data: { id: number }) => Promise<ApiResponse<{ success: boolean }>>;
        adjust: (data: AdjustStockInput) => Promise<ApiResponse<{ newQuantity: number }>>;
        list: (data: ListProductInput) => Promise<ApiResponse<{ data: any[], total: number, page: number, pageSize: number }>>;
        search: (data: SearchProductInput) => Promise<ApiResponse<any[]>>;
        lowStock: () => Promise<ApiResponse<any[]>>;
        movements: (data: GetMovementsInput) => Promise<ApiResponse<{ data: any[], total: number, page: number, pageSize: number }>>;
      };
      transaction: {
        create: (data: CreateTransactionInput) => Promise<ApiResponse<{ id: number }>>;
        update: (data: UpdateTransactionInput) => Promise<ApiResponse<{ success: boolean }>>;
        delete: (data: { id: number }) => Promise<ApiResponse<{ success: boolean }>>;
        list: (data: ListTransactionInput) => Promise<ApiResponse<{ data: any[], total: number, page: number, pageSize: number }>>;
        search: (data: SearchTransactionInput) => Promise<ApiResponse<any[]>>;
      };
      invoice: {
        create: (data: CreateInvoiceInput) => Promise<ApiResponse<{ invoiceId: number, invoiceNumber: string }>>;
        void: (data: VoidInvoiceInput) => Promise<ApiResponse<{ success: boolean }>>;
        get: (data: GetInvoiceInput) => Promise<ApiResponse<any>>;
        list: (data: ListInvoiceInput) => Promise<ApiResponse<{ data: any[], total: number, page: number, pageSize: number }>>;
        search: (data: SearchInvoiceInput) => Promise<ApiResponse<any[]>>;
        generatePdf: (data: GeneratePdfInput) => Promise<ApiResponse<{ filePath: string }>>;
      };
      analytics: {
        dashboard: () => Promise<ApiResponse<any>>;
      };
      search: {
        global: (data: GlobalSearchInput) => Promise<ApiResponse<any[]>>;
      };
      importExport: {
        importExcel: (data: ImportExcelInput) => Promise<ApiResponse<any>>;
        exportExcel: (data: ExportExcelInput) => Promise<ApiResponse<any>>;
      };
      undo: {
        perform: (data: { auditLogId: number }) => Promise<ApiResponse<{ success: boolean }>>;
        history: (data?: { limit?: number }) => Promise<ApiResponse<any[]>>;
      };
      dialog: {
        openFile: (options: any) => Promise<ApiResponse<string | null>>;
        saveFile: (options: any) => Promise<ApiResponse<string | null>>;
      };
      onStorageStatus: (callback: (status: any) => void) => () => void;
    }
  }
}
export {}
