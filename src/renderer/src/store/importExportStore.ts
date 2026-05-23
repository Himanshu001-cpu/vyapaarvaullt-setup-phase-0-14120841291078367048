import { create } from 'zustand';

interface ImportExportState {
  isImporting: boolean;
  isExporting: boolean;
  importData: (filePath: string, entityType: 'products' | 'transactions' | 'customers' | 'suppliers', mapping: Record<string, string>) => Promise<boolean>;
  exportData: (reportType: 'dailySales' | 'pendingBalance' | 'customerStatement' | 'monthlySummary') => Promise<boolean>;
}

export const useImportExportStore = create<ImportExportState>((set) => ({
  isImporting: false,
  isExporting: false,

  importData: async (filePath, entityType, columnMapping) => {
    set({ isImporting: true });
    try {
      const response = await window.api.importExport.importExcel({ filePath, entityType, columnMapping, skipInvalidRows: false });
      set({ isImporting: false });
      return response.success;
    } catch (e) {
      set({ isImporting: false });
      return false;
    }
  },

  exportData: async (reportType) => {
    set({ isExporting: true });
    try {
      const response = await window.api.importExport.exportExcel({ reportType });
      set({ isExporting: false });
      return response.success;
    } catch (e) {
      set({ isExporting: false });
      return false;
    }
  }
}));
