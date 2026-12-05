import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { X } from 'lucide-react';
import { clearToast } from '../store/slices/uiSlice';

export function Toast() {
  const dispatch = useDispatch();
  const toast = useSelector((state) => state.ui.toast);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => dispatch(clearToast()), 3200);
    return () => clearTimeout(timer);
  }, [toast, dispatch]);

  if (!toast) return null;

  return (
    <div className="fixed bottom-20 right-4 z-50 flex items-center gap-3 rounded-lg border border-[#2f2f2f] bg-[#202020] px-4 py-2.5 text-sm text-[#f1f1f1] shadow-lg md:bottom-5">
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={() => dispatch(clearToast())}
        className="text-[#aaaaaa] hover:text-white"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
