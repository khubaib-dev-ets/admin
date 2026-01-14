import React from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

const PremiumModal = ({
    show,
    onClose,
    title,
    message,
    type = 'info',
    confirmText = 'OK',
    onConfirm
}) => {
    if (!show) return null;

    const icons = {
        success: <CheckCircle className="w-12 h-12 text-emerald-500" />,
        error: <AlertCircle className="w-12 h-12 text-rose-500" />,
        warning: <AlertTriangle className="w-12 h-12 text-amber-500" />,
        info: <Info className="w-12 h-12 text-blue-500" />
    };

    const colors = {
        success: 'from-emerald-500 to-teal-600',
        error: 'from-rose-500 to-red-600',
        warning: 'from-amber-400 to-orange-500',
        info: 'from-blue-500 to-indigo-600'
    };

    const handleConfirm = () => {
        if (onConfirm) onConfirm();
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/60 backdrop-blur-sm transition-all duration-300">
            <div className="bg-white rounded-[32px] w-full max-w-sm shadow-2xl overflow-hidden transform transition-all animate-in fade-in zoom-in duration-300">
                <div className="relative p-8 text-center">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X size={20} />
                    </button>

                    <div className="flex justify-center mb-6">
                        <div className="p-4 bg-gray-50 rounded-full">
                            {icons[type] || icons.info}
                        </div>
                    </div>

                    <h3 className="text-2xl font-bold text-[#154270] mb-3">
                        {title}
                    </h3>
                    <p className="text-gray-500 text-sm leading-relaxed px-4">
                        {message}
                    </p>
                </div>

                <div className="p-6 bg-gray-50 border-t border-gray-100">
                    <button
                        onClick={handleConfirm}
                        className={`w-full py-4 rounded-2xl bg-gradient-to-r ${colors[type] || colors.info} text-white font-bold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all`}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PremiumModal;
