import { BellRing, X } from 'lucide-react';
import { useState, useEffect } from 'react';

export const NotificationBanner = ({ message, type = 'warning', onClose, autoClose = 10000 }) => {
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        if (autoClose) {
            const timer = setTimeout(() => {
                setIsVisible(false);
                if (onClose) onClose();
            }, autoClose);
            return () => clearTimeout(timer);
        }
    }, [autoClose, onClose]);

    if (!isVisible) return null;

    const bgColors = {
        warning: 'bg-orange-500',
        emergency: 'bg-brand-red animate-pulse',
        success: 'bg-green-500',
        info: 'bg-brand-blue'
    };

    const bgColor = bgColors[type] || bgColors.warning;

    return (
        <div className={`${bgColor} text-white px-6 py-3 shadow-lg flex justify-between items-center fixed top-0 left-0 right-0 z-50`}>
            <div className="flex items-center gap-3">
                <BellRing className="w-5 h-5" />
                <span className="font-semibold tracking-wide text-sm md:text-base">{message}</span>
            </div>
            <button
                onClick={() => {
                    setIsVisible(false);
                    if (onClose) onClose();
                }}
                className="text-white hover:text-gray-200 transition-colors bg-white/20 hover:bg-white/30 rounded-full p-1"
            >
                <X className="w-5 h-5" />
            </button>
        </div>
    );
};
