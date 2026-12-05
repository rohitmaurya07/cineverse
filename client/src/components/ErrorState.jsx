import { AlertTriangle, RotateCcw } from 'lucide-react';

export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-[#2d1e1b] bg-[#181312] px-6 py-10 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#f2542d]/15 text-[#f2542d]">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h3 className="text-base font-medium text-[#f1f1f1]">{title}</h3>
      {message && <p className="mt-1 max-w-lg text-sm text-[#aaaaaa]">{message}</p>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#242424] px-4 py-2 text-sm font-medium text-[#f1f1f1] transition hover:bg-[#303030]"
        >
          <RotateCcw className="h-4 w-4" />
          Try again
        </button>
      )}
    </div>
  );
}
