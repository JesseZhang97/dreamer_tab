import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { ToastContainer } from '@/components/ui/Toast';
import { createId } from '@/lib/utils';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone?: 'default' | 'danger';
}

interface ToastContextValue {
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: PropsWithChildren) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const next = {
      id: createId(),
      ...toast,
    };

    setToasts((current) => [...current, next]);
  }, []);

  useEffect(() => {
    if (toasts.length === 0) return;
    const timeoutId = window.setTimeout(() => {
      setToasts((current) => current.slice(1));
    }, 3400);

    return () => window.clearTimeout(timeoutId);
  }, [toasts]);

  const value = useMemo(
    () => ({
      toasts,
      pushToast,
      dismissToast,
    }),
    [dismissToast, pushToast, toasts],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
}

export function useToastContext() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToastContext must be used inside ToastProvider');
  }

  return context;
}
