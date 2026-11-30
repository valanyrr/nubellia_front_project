import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function Notice({ notice, onClose }) {
  if (!notice) return null;
  const success = notice.type === 'success';
  return (
    <div className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${success ? 'border-green-200 bg-green-50 text-green-800' : 'border-red-200 bg-red-50 text-red-700'}`} role="alert">
      {success ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> : <AlertCircle size={18} className="mt-0.5 shrink-0" />}
      <span className="flex-1">{notice.message}</span>
      {onClose && <button onClick={onClose} aria-label="Cerrar"><X size={16} /></button>}
    </div>
  );
}
