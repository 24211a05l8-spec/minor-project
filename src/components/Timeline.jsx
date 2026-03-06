import React from 'react';
import { CheckCircle2, CircleDashed } from 'lucide-react';

export const Timeline = ({ items }) => {
    return (
        <div className="flex flex-col space-y-4 pt-2">
            {items.map((item, index) => (
                <div key={index} className="flex relative">
                    {/* Vertical Line connecting timeline nodes */}
                    {index !== items.length - 1 && (
                        <div className={`absolute left-[11px] top-6 bottom-[-16px] w-[2px] ${item.completed ? 'bg-green-500' : 'bg-gray-200'} transition-colors duration-500`} />
                    )}

                    <div className="flex-shrink-0 z-10 pt-1">
                        {item.completed ? (
                            <CheckCircle2 className="w-6 h-6 text-green-500 bg-white rounded-full" />
                        ) : (
                            <CircleDashed className="w-6 h-6 text-gray-300 bg-white rounded-full" />
                        )}
                    </div>

                    <div className="ml-4 flex-1 pb-4">
                        <div className={`text-sm font-semibold ${item.completed ? 'text-green-700' : 'text-gray-600'}`}>
                            {item.title}
                        </div>
                        {item.description && (
                            <div className="text-xs text-gray-400 mt-1">
                                {item.description}
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};
