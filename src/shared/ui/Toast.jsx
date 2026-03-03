import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, X, AlertCircle, Info } from 'lucide-react';
import { cn } from '../lib/utils';
import { useUIStore } from '../model/uiStore';

export function ToastContainer() {
    const toasts = useUIStore((state) => state.toasts);
    const removeToast = useUIStore((state) => state.removeToast);

    return createPortal(
        <div
            className="fixed top-0 left-0 right-0 p-4 z-[1000] flex flex-col items-center gap-2 pointer-events-none"
            style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
        >
            {toasts.map((toast) => (
                <Toast key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
            ))}
        </div>,
        document.body
    );
}

function Toast({ message, type, onClose }) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        requestAnimationFrame(() => setIsVisible(true));
    }, []);

    const handleClose = () => {
        setIsVisible(false);
        setTimeout(onClose, 300);
    };

    const iconMap = {
        success: <Check size={14} strokeWidth={3} />,
        error: <X size={14} strokeWidth={3} />,
        warning: <AlertCircle size={14} strokeWidth={2} />,
        info: <Info size={14} strokeWidth={2} />
    };

    // Obsidian style: black glass, minimal color — only the indicator dot carries type color
    const dotColorMap = {
        success: 'bg-emerald-400',
        error: 'bg-red-500',
        warning: 'bg-amber-400',
        info: 'bg-violet-400'
    };

    const borderMap = {
        success: 'border-l-4 border-l-emerald-400',
        error: 'border-l-4 border-l-color-error',
        warning: 'border-l-4 border-l-amber-400',
        info: 'border-l-4 border-l-color-info'
    };

    return (
        <div
            onClick={handleClose}
            className={cn(
                "flex items-center gap-3 px-5 py-3 rounded-2xl font-['Outfit'] text-sm font-medium",
                "cosmic-surface",
                "transform transition-all duration-300 ease-out cursor-pointer pointer-events-auto",
                "min-w-[180px] max-w-[320px] justify-center text-white/90",
                borderMap[type] || borderMap.info,
                isVisible ? "translate-y-0 opacity-100 scale-100" : "-translate-y-4 opacity-0 scale-95"
            )}
        >
            {/* Type indicator dot */}
            <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", dotColorMap[type] || dotColorMap.info)} />
            <div className="shrink-0 text-white/50">{iconMap[type]}</div>
            <span className="tracking-wide">{message}</span>
        </div>
    );
}
