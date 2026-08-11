import React, { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, X, Info, AlertOctagon } from 'lucide-react';

const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', duration = 4000) => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      removeToast(id);
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Aliases for convenience
  const success = useCallback((msg, dur) => addToast(msg, 'success', dur), [addToast]);
  const error = useCallback((msg, dur) => addToast(msg, 'error', dur), [addToast]);
  const info = useCallback((msg, dur) => addToast(msg, 'info', dur), [addToast]);
  const warning = useCallback((msg, dur) => addToast(msg, 'warning', dur), [addToast]);

  return (
    <ToastContext.Provider value={{ success, error, info, warning, addToast, removeToast }}>
      {children}
      
      {/* Toast Render Stack */}
      <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-3 max-w-md w-full sm:w-96 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <ToastItem key={toast.id} toast={toast} onClose={removeToast} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onClose }) {
  const { id, message, type } = toast;

  const config = {
    success: {
      bg: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800/30',
      text: 'text-emerald-800 dark:text-emerald-200',
      icon: CheckCircle2,
      progressColor: 'bg-emerald-500',
    },
    error: {
      bg: 'bg-rose-50 border-rose-200 dark:bg-rose-950/30 dark:border-rose-800/30',
      text: 'text-rose-800 dark:text-rose-200',
      icon: AlertOctagon,
      progressColor: 'bg-rose-500',
    },
    warning: {
      bg: 'bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800/30',
      text: 'text-amber-800 dark:text-amber-200',
      icon: AlertTriangle,
      progressColor: 'bg-amber-500',
    },
    info: {
      bg: 'bg-blue-50 border-blue-200 dark:bg-blue-950/30 dark:border-blue-800/30',
      text: 'text-blue-800 dark:text-blue-200',
      icon: Info,
      progressColor: 'bg-blue-500',
    },
  }[type];

  const IconComponent = config.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.15 } }}
      className={`pointer-events-auto border rounded-xl shadow-[0_10px_25px_rgba(0,0,0,0.08)] overflow-hidden ${config.bg} p-4 flex gap-3 items-start relative`}
    >
      <div className="flex-shrink-0 mt-0.5">
        <IconComponent className={`h-5 w-5 ${config.text}`} />
      </div>
      <div className="flex-grow pr-4">
        <p className={`text-sm font-semibold leading-snug ${config.text}`}>
          {message}
        </p>
      </div>
      <button
        onClick={() => onClose(id)}
        className={`flex-shrink-0 rounded-lg p-1 hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${config.text}`}
      >
        <X className="h-4 w-4" />
      </button>

      {/* Progress countdown indicator */}
      <motion.div
        initial={{ width: '100%' }}
        animate={{ width: '0%' }}
        transition={{ duration: 4, ease: 'linear' }}
        className={`absolute bottom-0 left-0 h-1 ${config.progressColor}`}
      />
    </motion.div>
  );
}
