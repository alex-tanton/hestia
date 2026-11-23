import { createContext, useContext, useState, type ReactElement, type ReactNode } from 'react';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastAction {
  label: string;
  onAction: () => void;
}

export interface ToastInput {
  variant: ToastVariant;
  message: string;
  action?: ToastAction;
}

const ToastContext = createContext<((toast: ToastInput) => void) | null>(null);

const noop = (): void => {
  // no-op fallback when used outside provider
};

export function useToast(): (toast: ToastInput) => void {
  const ctx = useContext(ToastContext);
  return ctx ?? noop;
}

export function ToastProvider({ children }: { children: ReactNode }): ReactElement {
  const [toasts, setToasts] = useState<ToastInput[]>([]);

  const showToast = (toast: ToastInput): void => {
    setToasts((prev) => [...prev, toast]);
  };

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
          {toasts.map((t, idx) => (
            <div key={idx} className="bg-neutral-900 text-white px-4 py-2 rounded text-sm shadow">
              {t.message}
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}
