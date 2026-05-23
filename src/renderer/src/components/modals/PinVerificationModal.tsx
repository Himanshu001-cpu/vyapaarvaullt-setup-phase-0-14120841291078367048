import { useState } from 'react';
import { AlertTriangle, Lock } from 'lucide-react';

export function PinVerificationModal({
  isOpen,
  onClose,
  onSuccess,
  actionName
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  actionName: string;
}) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleVerify = async () => {
    if (pin.length < 4) return;
    setIsLoading(true);
    setError('');

    try {
      const response = await window.api.auth.verifyPin({ pin });
      if (response.success && response.data?.success) {
         setPin('');
         onSuccess();
         onClose();
      } else {
         setError('Invalid PIN. Action denied.');
         setPin('');
      }
    } catch (e: any) {
      setError(e.message || 'Verification failed');
      setPin('');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md transition-all duration-300">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border bg-card p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-300">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 via-amber-500 to-red-500" />

        <div className="flex flex-col items-center text-center">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 mb-6">
            <Lock className="h-8 w-8 text-red-500" />
            <div className="absolute -bottom-1 -right-1 rounded-full bg-background border p-1 shadow-md">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </div>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-foreground mb-2">
            Security Verification
          </h2>

          <p className="text-muted-foreground text-sm leading-relaxed mb-6">
            You are attempting a high-risk action: <strong className="text-foreground">{actionName}</strong>. Please enter your PIN to continue.
          </p>

          <div className="w-full mb-6">
             {error && <div className="text-destructive text-sm mb-4 text-center">{error}</div>}
             <input
               type="password"
               value={pin}
               onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
               maxLength={6}
               placeholder="••••"
               className="w-full text-center tracking-[1em] text-2xl p-4 bg-input border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
               autoFocus
             />
          </div>

          <div className="flex w-full justify-end gap-3">
             <button
               onClick={onClose}
               className="px-4 py-2 border rounded-md hover:bg-muted text-sm font-medium transition-colors"
               disabled={isLoading}
             >
               Cancel
             </button>
             <button
               onClick={handleVerify}
               className="px-4 py-2 bg-destructive text-destructive-foreground rounded-md hover:opacity-90 text-sm font-medium transition-opacity"
               disabled={pin.length < 4 || isLoading}
             >
               {isLoading ? 'Verifying...' : 'Verify & Proceed'}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}
