import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export const Timeline = ({ items }) => {
    return (
        <div className="flex flex-col space-y-0 pt-1 px-1">
            {items.map((item, index) => {
                const isActive  = !item.completed && index === items.findIndex(i => !i.completed);
                const isDone    = item.completed;
                const isLast    = index === items.length - 1;

                return (
                    <div key={index} className="flex relative group">
                        {/* Connecting vertical line */}
                        {!isLast && (
                            <div
                                className="absolute left-[11px] top-7 bottom-0 w-[2px] transition-all duration-700"
                                style={{
                                    background: isDone
                                        ? 'linear-gradient(to bottom, rgba(0,255,179,0.6), rgba(0,255,179,0.1))'
                                        : 'rgba(255,255,255,0.05)',
                                }}
                            />
                        )}

                        {/* Node icon */}
                        <div className="flex-shrink-0 z-10 pt-1">
                            {isDone ? (
                                <div
                                    className="w-6 h-6 rounded-full flex items-center justify-center"
                                    style={{
                                        background: 'rgba(0,255,179,0.15)',
                                        border: '1px solid rgba(0,255,179,0.5)',
                                        boxShadow: '0 0 10px rgba(0,255,179,0.2)',
                                    }}
                                >
                                    <CheckCircle2 className="w-3.5 h-3.5" style={{ color: '#00ffb3' }} />
                                </div>
                            ) : isActive ? (
                                <div className="relative w-6 h-6 flex items-center justify-center">
                                    {/* Pulse ring */}
                                    <div
                                        className="absolute inset-0 rounded-full"
                                        style={{
                                            border: '1px solid rgba(0,255,179,0.5)',
                                            animation: 'ping 1.5s ease-out infinite',
                                        }}
                                    />
                                    <div
                                        className="w-6 h-6 rounded-full flex items-center justify-center"
                                        style={{
                                            background: 'rgba(255,170,0,0.12)',
                                            border: '1px solid rgba(255,170,0,0.5)',
                                        }}
                                    >
                                        <div
                                            className="w-2 h-2 rounded-full"
                                            style={{ background: '#ffaa00', boxShadow: '0 0 6px #ffaa00' }}
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div
                                    className="w-6 h-6 rounded-full flex items-center justify-center"
                                    style={{
                                        background: 'rgba(255,255,255,0.03)',
                                        border: '1px solid rgba(255,255,255,0.08)',
                                    }}
                                >
                                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.2)' }} />
                                </div>
                            )}
                        </div>

                        {/* Text content */}
                        <div className="ml-4 flex-1 pb-7">
                            <div
                                className="text-xs font-bold tracking-wide transition-colors duration-300"
                                style={{
                                    fontFamily: '"Space Grotesk", sans-serif',
                                    color: isDone     ? 'rgba(0,255,179,0.9)'
                                         : isActive   ? 'rgba(255,170,0,0.9)'
                                         : 'rgba(255,255,255,0.25)',
                                }}
                            >
                                {item.title}
                            </div>
                            {item.description && (
                                <div
                                    className="text-[10px] mt-0.5 leading-relaxed"
                                    style={{
                                        fontFamily: '"DM Mono", monospace',
                                        color: isDone     ? 'rgba(0,255,179,0.45)'
                                             : isActive   ? 'rgba(255,170,0,0.5)'
                                             : 'rgba(255,255,255,0.15)',
                                    }}
                                >
                                    {item.description}
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
