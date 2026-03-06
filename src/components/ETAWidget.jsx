import { Clock, Navigation } from 'lucide-react';

export const ETAWidget = ({ duration, distance }) => {
    return (
        <div className="bg-white rounded-xl shadow-md p-4 flex gap-4 border border-gray-100 items-center mt-4">
            <div className="bg-brand-blue/10 p-3 rounded-full shrink-0">
                <Clock className="w-8 h-8 text-brand-blue" />
            </div>
            <div className="flex-1">
                <h3 className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Estimated Arrival</h3>
                <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-gray-900">{duration || '--'}</span>
                </div>
            </div>
            <div className="border-l border-gray-100 pl-4">
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                    <Navigation className="w-4 h-4 text-brand-red" />
                    <span className="font-medium">{distance || '--'}</span>
                </div>
            </div>
        </div>
    );
};
