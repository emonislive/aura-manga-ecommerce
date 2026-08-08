import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import { ShoppingBag, Heart, X, CheckCircle, AlertTriangle, ArrowRight } from "lucide-react";

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(({ title, message, image, type = "cart", actionLabel, onAction }) => {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setToasts((prev) => [...prev, { id, title, message, image, type, actionLabel, onAction }]);

    setTimeout(() => {
      removeToast(id);
    }, 4500);
  }, [removeToast]);

  const value = useMemo(() => ({ addToast, removeToast }), [addToast, removeToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Floating Toast Notification Container */}
      <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-[9999] flex flex-col gap-3 max-w-sm w-full pointer-events-none" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto text-zinc-100 border rounded-2xl p-4 shadow-2xl backdrop-blur-xl flex items-center gap-3 transform transition-all duration-300 animate-in fade-in slide-in-from-bottom-5 ${
              toast.type === "error"
                ? "bg-red-950/95 dark:bg-red-950/95 border-red-500/50"
                : "bg-zinc-900/95 dark:bg-zinc-900/95 border-amber-500/40"
            }`}
          >
            {toast.image ? (
              <img
                src={toast.image}
                alt=""
                className="w-12 h-12 rounded-xl object-cover border border-zinc-700/80 shrink-0"
                loading="lazy"
              />
            ) : (
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                toast.type === "error"
                  ? "bg-red-500/20 border-red-500/30 text-red-400"
                  : "bg-amber-500/20 border-amber-500/30 text-amber-400"
              }`}>
                {toast.type === "wishlist" ? (
                  <Heart className="w-5 h-5 fill-red-500 text-red-500" />
                ) : toast.type === "error" ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : (
                  <ShoppingBag className="w-5 h-5" />
                )}
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center gap-1.5">
                <CheckCircle className={`w-3.5 h-3.5 shrink-0 ${toast.type === "error" ? "text-red-400" : "text-emerald-400"}`} />
                <p className={`text-[10px] font-mono tracking-widest uppercase font-bold truncate ${toast.type === "error" ? "text-red-300" : "text-amber-400"}`}>
                  {toast.title}
                </p>
              </div>
              <p className="text-xs font-semibold text-zinc-100 truncate">{toast.message}</p>

              {toast.actionLabel && toast.onAction && (
                <button
                  onClick={() => {
                    toast.onAction();
                    removeToast(toast.id);
                  }}
                  className="mt-1 text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 flex items-center gap-1 transition"
                >
                  {toast.actionLabel} <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition shrink-0"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    return {
      addToast: () => {},
      removeToast: () => {},
    };
  }
  return context;
};
