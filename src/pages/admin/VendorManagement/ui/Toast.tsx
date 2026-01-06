
import React, { useEffect } from 'react';
import { CheckCircleIcon, XCircleIcon, AlertTriangleIcon } from '../icons';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
  message: string;
  type: ToastType;
  isVisible: boolean;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type, isVisible, onClose }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  const getIcon = () => {
    switch (type) {
      case 'success': return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'error': return <XCircleIcon className="h-5 w-5 text-red-500" />;
      case 'info': return <AlertTriangleIcon className="h-5 w-5 text-blue-500" />;
    }
  };

  const getStyles = () => {
     switch (type) {
      case 'success': return 'border-green-500 bg-green-50';
      case 'error': return 'border-red-500 bg-red-50';
      case 'info': return 'border-blue-500 bg-blue-50';
    }
  };

  return (
    <div className={`fixed bottom-4 right-4 z-50 flex items-center p-4 mb-4 rounded-lg border-l-4 shadow-lg transition-all transform duration-300 ease-in-out ${getStyles()} ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`}>
      <div className="inline-flex items-center justify-center flex-shrink-0 w-8 h-8 rounded-lg bg-white">
        {getIcon()}
      </div>
      <div className="ml-3 text-sm font-medium text-gray-800">{message}</div>
      <button onClick={onClose} className="ml-auto -mx-1.5 -my-1.5 bg-transparent text-gray-400 hover:text-gray-900 rounded-lg focus:ring-2 focus:ring-gray-300 p-1.5 inline-flex h-8 w-8 items-center justify-center" aria-label="Close">
        <XCircleIcon className="w-4 h-4" />
      </button>
    </div>
  );
};
