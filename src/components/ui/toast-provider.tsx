"use client";

import { useState, useEffect } from "react";

type Toast = {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "destructive";
  duration?: number;
};

type ToastStore = {
  toasts: Toast[];
  add: (toast: Omit<Toast, "id">) => string;
  remove: (id: string) => void;
};

const ToastContext = React.createContext<ToastStore | undefined>(undefined);

export const useToast = (): ToastStore => {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};

const TOAST_TIMEOUT = 4000;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    toasts.forEach((toast) => {
      const timeout = setTimeout(() => {
        remove(toast.id);
      }, toast.duration ?? TOAST_TIMEOUT);
      return () => clearTimeout(timeout);
    });
  }, [toasts]);

  const add = (toast: Omit<Toast, "id">) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, ...toast }]);
    return id;
  };

  const remove = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return (
    <ToastContext.Provider value={{ toasts, add, remove }}>
      {children}
    </ToastContext.Provider>
  );
};

export function useToastHook() {
  const { add, remove } = useToast();

  const success = (title: string, description?: string, duration?: number) =>
    add({ title, description, variant: "default", duration });

  const error = (title: string, description?: string, duration?: number) =>
    add({ title, description, variant: "destructive", duration });

  const info = (title: string, description?: string, duration?: number) =>
    add({ title, description, variant: "default", duration });

  return { success, error, info };
}

function Toast({ toast }: { toast: Toast }) {
  const { title, description, variant = "default", duration = TOAST_TIMEOUT } = toast;

  return (
    <div
      id={`toast-${toast.id}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className`
        fixed bottom-4 right-4 flex w-full max-w-md space-y-2 z-50
        ${variant === "destructive"
          ? "right-4"
          : "left-4"}
      >
        <div className="px-4 py-3 rounded-xl text-sm font-medium shadow-lg transform transition-all duration-500" style={{ bg: variant === "destructive" ? "rgba(229, 62, 62, 0.95)" : "rgba(34, 197, 94, 0.95)" }}>
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              {variant === "destructive" ? (
                <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
              ) : (
                <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.94-9.14" />
                  <polyline points="22 4 12 14 8 14" />
                </svg>
              )}
            </div>
            <div>
              <p className="font-medium text-white">{title}</p>
              {description && <p className="text-white/90 text-sm">{description}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

Toast.displayName = "Toast";