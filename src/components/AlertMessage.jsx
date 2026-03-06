import { AlertCircle, CheckCircle } from 'lucide-react';

export const AlertMessage = ({ type = 'error', message }) => {
    const isError = type === 'error';
    return (
        <div className={`flex items-center p-4 mb-4 text-sm rounded-lg ${isError ? 'text-red-800 bg-red-50 border border-red-200' : 'text-green-800 bg-green-50 border border-green-200'
            }`}>
            {isError ? <AlertCircle className="w-5 h-5 mr-3 shrink-0" /> : <CheckCircle className="w-5 h-5 mr-3 shrink-0" />}
            <span className="font-medium">{message}</span>
        </div>
    );
};
