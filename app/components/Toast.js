'use client';
import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { ProductIcon } from './AppIcons';

const ToastContext = createContext(null);

let toastId = 0;

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'success', duration = 3000) => {
        const id = ++toastId;
        setToasts(prev => [...prev.slice(-2), { id, message, type }]); // Max 3 toasts
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, duration);
    }, []);

    const toast = useCallback({
        success: (msg) => addToast(msg, 'success'),
        error: (msg) => addToast(msg, 'error'),
        info: (msg) => addToast(msg, 'info'),
        fp: (amount) => addToast(`+${amount} Focus Points earned!`, 'fp'),
    }, [addToast]);

    // Fix: toast needs to be a plain object, not useCallback result
    const toastObj = {
        success: (msg) => addToast(msg, 'success'),
        error: (msg) => addToast(msg, 'error'),
        info: (msg) => addToast(msg, 'info'),
        fp: (amount) => addToast(`+${amount} Focus Points earned!`, 'fp'),
    };

    return (
        <ToastContext.Provider value={toastObj}>
            {children}
            {toasts.length > 0 && (
                <div className="toast-container">
                    {toasts.map(t => (
                        <div key={t.id} className={`toast toast-${t.type}`}>
                            <span className="toast-icon">
                                <ProductIcon name={t.type === 'success' ? 'checkCircle' : t.type === 'error' ? 'warning' : t.type === 'fp' ? 'star' : 'info'} size={20} />
                            </span>
                            <span className="toast-message">{t.message}</span>
                        </div>
                    ))}
                </div>
            )}
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        // Graceful fallback if not wrapped in provider
        return {
            success: () => {},
            error: () => {},
            info: () => {},
            fp: () => {},
        };
    }
    return context;
}
