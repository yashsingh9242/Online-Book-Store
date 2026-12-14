import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-slate ${
        fullScreen ? 'min-h-[60vh]' : 'py-16'
      }`}
    >
      <Loader2 className="h-7 w-7 animate-spin text-navy" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
