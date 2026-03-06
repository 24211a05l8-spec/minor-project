import { AlertTriangle, Clock, MapPin, CheckCircle } from 'lucide-react';

export const EmergencyCard = ({ emergency, onAction, actionLabel, role }) => {
    const { id, hospitalId, driverName, status, startedAt } = emergency;

    const isActive = status === 'active';

    return (
        <div className={`bg-white rounded-xl shadow-md border-l-4 p-5 ${isActive ? 'border-brand-red' : 'border-green-500'} flex justify-between items-center transition-all hover:shadow-lg`}>
            <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                    {isActive ? (
                        <AlertTriangle className="text-brand-red w-5 h-5 animate-pulse" />
                    ) : (
                        <CheckCircle className="text-green-500 w-5 h-5" />
                    )}
                    <span className={`font-bold uppercase tracking-wider text-sm ${isActive ? 'text-brand-red' : 'text-green-600'}`}>
                        {isActive ? 'Active Emergency' : 'Completed'}
                    </span>
                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-md max-w-min block ml-2">ID: {id}</span>
                </div>

                <div className="grid grid-cols-2 gap-y-2 text-sm text-gray-700 mt-3">
                    <div className="flex items-center gap-2">
                        <MapPin className="text-gray-400 w-4 h-4" />
                        <span className="font-medium">Dest: {hospitalId}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-gray-400 font-semibold w-4 h-4 text-center">DR</span>
                        <span>{driverName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 col-span-2 mt-1">
                        <Clock className="w-4 h-4" />
                        <span>Started: {new Date(startedAt).toLocaleTimeString()}</span>
                    </div>
                </div>
            </div>

            {actionLabel && isActive && (
                <div className="ml-4 pl-4 border-l border-gray-100">
                    <button
                        onClick={() => onAction(id)}
                        className="bg-brand-red hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg shadow-sm transition-colors text-sm whitespace-nowrap"
                    >
                        {actionLabel}
                    </button>
                </div>
            )}
        </div>
    );
};
