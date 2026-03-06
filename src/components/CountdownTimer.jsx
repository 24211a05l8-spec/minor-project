import React, { useState, useEffect } from 'react';
import { Timer } from 'lucide-react';

export const CountdownTimer = ({ initialMinutes, onFinish }) => {
    const [seconds, setSeconds] = useState(initialMinutes * 60);

    useEffect(() => {
        if (seconds <= 0) {
            onFinish && onFinish();
            return;
        }

        const interval = setInterval(() => {
            setSeconds(prev => prev - 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [seconds, onFinish]);

    const displayMinutes = Math.floor(seconds / 60);
    const displaySeconds = seconds % 60;

    return (
        <div className="flex flex-col items-center justify-center p-4 bg-gradient-to-br from-red-50 to-white shadow-inner rounded-xl border border-red-100">
            <div className="flex items-center text-red-500 mb-2">
                <Timer className="w-6 h-6 animate-pulse" />
                <span className="ml-2 font-semibold uppercase tracking-wider text-sm">Estimated Arrival</span>
            </div>
            <div className="text-5xl font-mono font-bold text-gray-800 tabular-nums">
                {String(displayMinutes).padStart(2, '0')}:{String(displaySeconds).padStart(2, '0')}
            </div>
        </div>
    );
};
