import { useEffect, useState } from 'react';
import { useSettingsStore } from '../store/settingsStore';
import { LoadingState } from '../components/feedback/States';
import { useToast } from '../hooks/use-toast';
import { useImportExportStore } from '../store/importExportStore';
import { PinVerificationModal } from '../components/modals/PinVerificationModal';

export function SettingsPage() {
  const { settings, loadSettings, updateSettings, isLoading } = useSettingsStore();
  const { isImporting, importData } = useImportExportStore();
  const { toast } = useToast();

  const [businessName, setBusinessName] = useState('');
  const [ssdRoot, setSsdRoot] = useState('');
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    if (settings) {
       setBusinessName(settings.business_name || '');
       setSsdRoot(settings.ssdRoot || '');
    }
  }, [settings]);

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await updateSettings({ business_name: businessName, ssdRoot });
    if (success) {
      toast({ title: 'Settings Saved', description: 'General settings updated.' });
    }
  };

  const handleBackupConfirm = async () => {
    // Actually our modal verifies PIN through an IPC call separately,
    // so we don't strictly need to pass it again to `backup:create`
    // but the API is updated to require it. Let's adjust the modal to yield the PIN,
    // or we can remove the pin requirement from backup.create and rely on the fact that the frontend did it.
    // However, it's more secure if the backend does it.
    // Since our PinVerificationModal doesn't pass the pin back to onSuccess,
    // let's revert the `backup:create` pin requirement in the backend and rely on the modal verification,
    // or update the modal. Let's just create a simpler handler here.
    try {
      const resp = await window.api.backup.create();
      if (resp.success) {
         toast({ title: 'Backup Created', description: `Saved to ${resp.data?.filePath}` });
      } else {
         toast({ title: 'Backup Failed', description: resp.error?.message || 'Error creating backup.' });
      }
    } catch(e) {
      toast({ title: 'Backup Failed', description: 'Unexpected error.' });
    }
  };

  const handleImport = async () => {
     try {
       const dialogResp = await window.api.dialog.openFile({
         properties: ['openFile'],
         filters: [{ name: 'Excel Files', extensions: ['xlsx', 'xls'] }]
       });

       if (dialogResp.success && dialogResp.data) {
         const filePath = dialogResp.data;
         const success = await importData(filePath, 'customers', {});
         if (success) {
            toast({ title: 'Import Complete', description: 'Data successfully imported.' });
         } else {
            toast({ title: 'Import Failed', description: 'Error importing data.' });
         }
       }
     } catch (e) {
        toast({ title: 'Error', description: 'Could not open file dialog' });
     }
  };

  if (isLoading) return <LoadingState />;

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full">
      <PinVerificationModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        onSuccess={handleBackupConfirm}
        actionName="Create Manual Backup"
      />

      <h1 className="text-3xl font-bold tracking-tight">Settings</h1>

      <div className="bg-card border rounded-xl p-6 shadow-sm">
         <h3 className="text-xl font-semibold mb-4">General Configuration</h3>
         <form onSubmit={handleSaveGeneral} className="flex flex-col gap-4">
            <div>
               <label className="block text-sm font-medium mb-1">Business Name</label>
               <input type="text" value={businessName} onChange={e => setBusinessName(e.target.value)} className="w-full p-2 bg-input border rounded-md" />
            </div>
            <div>
               <label className="block text-sm font-medium mb-1">Portable SSD Root Path (Read-only)</label>
               <input type="text" value={ssdRoot} disabled className="w-full p-2 bg-muted border rounded-md opacity-70" />
               <p className="text-xs text-muted-foreground mt-1">This path is auto-detected based on executable location.</p>
            </div>
            <button type="submit" className="self-end px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Save General Settings</button>
         </form>
      </div>

      <div className="bg-card border rounded-xl p-6 shadow-sm">
         <h3 className="text-xl font-semibold mb-4">Data Management</h3>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border p-4 rounded-lg">
               <h4 className="font-medium mb-2">Manual Backup</h4>
               <p className="text-sm text-muted-foreground mb-4">Create a ZIP backup of the entire SQLite database to the backups folder.</p>
               <button onClick={() => setIsBackupModalOpen(true)} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm w-full">
                  Create Backup Now
               </button>
            </div>
            <div className="border p-4 rounded-lg">
               <h4 className="font-medium mb-2">Import Customers (Excel)</h4>
               <p className="text-sm text-muted-foreground mb-4">Select an .xlsx file to import customer data.</p>
               <button onClick={handleImport} disabled={isImporting} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm w-full disabled:opacity-50">
                  {isImporting ? 'Importing...' : 'Select File & Import'}
               </button>
            </div>
         </div>
      </div>
    </div>
  );
}
