import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '../../utils/format';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
              ? AlertCircle
              : Info;

        return (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-lg border backdrop-blur-md animate-fade-in',
              toast.type === 'success' && 'bg-[#FFF9F3]/95 border-[#A9B9A1] text-[#28232A]',
              toast.type === 'error' && 'bg-[#FFF9F3]/95 border-[#9E2A45]/40 text-[#28232A]',
              toast.type === 'info' && 'bg-[#EEE5F5]/95 border-[#54264F]/25 text-[#28232A]'
            )}
          >
            <Icon
              className={cn(
                'w-5 h-5 shrink-0 mt-0.5',
                toast.type === 'success' && 'text-[#586B51]',
                toast.type === 'error' && 'text-[#9E2A45]',
                toast.type === 'info' && 'text-[#54264F]'
              )}
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#28232A]">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#5C535F] mt-0.5 leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-full text-[#5C535F] hover:text-[#28232A] hover:bg-[#54264F]/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
