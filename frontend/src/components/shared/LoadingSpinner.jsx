import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ className = '' }) {
  return (
    <div className={`flex items-center justify-center min-h-[200px] ${className}`}>
      <Loader2 className="animate-spin text-brand-500" size={32} />
    </div>
  );
}
