import React, { useEffect } from 'react';
import { Notification, NotificationType } from '../../../Type/SupportDashboardTypes';
import { XIcon, ExclamationCircleIcon, ArrowRightCircleIcon, CheckCircleIcon, BellIcon } from './icons';

interface ToastProps {
    notification: Notification;
    onDismiss: (id: string) => void;
}

const NotificationIcon: React.FC<{ type: NotificationType }> = ({ type }) => {
    switch (type) {
        case NotificationType.Warning:
            return <ExclamationCircleIcon className="w-6 h-6 text-yellow-500" />;
        case NotificationType.Error:
            return <ExclamationCircleIcon className="w-6 h-6 text-red-500" />;
        case NotificationType.Info:
            return <ArrowRightCircleIcon className="w-6 h-6 text-blue-500" />;
        case NotificationType.Success:
            return <CheckCircleIcon className="w-6 h-6 text-green-500" />;
        default:
            return <BellIcon className="w-6 h-6 text-slate-500" />;
    }
};

const getBorderColor = (type: NotificationType) => {
    switch(type) {
        case NotificationType.Warning: return 'border-yellow-500';
        case NotificationType.Error: return 'border-red-500';
        case NotificationType.Info: return 'border-blue-500';
        case NotificationType.Success: return 'border-green-500';
        default: return 'border-slate-300';
    }
}

const Toast: React.FC<ToastProps> = ({ notification, onDismiss }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onDismiss(notification.id);
        }, 2000); // Auto-dismiss after 2 seconds

        return () => clearTimeout(timer);
    }, [notification.id, onDismiss]);

    return (
        <div 
            className={`max-w-sm w-full bg-white shadow-lg rounded-lg pointer-events-auto ring-1 ring-black ring-opacity-5 overflow-hidden border-l-4 ${getBorderColor(notification.type)} animate-pulseOutline`}
            role="alert"
        >
            <div className="p-4">
                <div className="flex items-start">
                    <div className="flex-shrink-0">
                        <NotificationIcon type={notification.type} />
                    </div>
                    <div className="ml-3 w-0 flex-1 pt-0.5">
                        <p className="text-sm font-medium text-slate-900">SLA Alert</p>
                        <p className="mt-1 text-sm text-slate-600">{notification.message}</p>
                    </div>
                    <div className="ml-4 flex-shrink-0 flex">
                        <button
                            onClick={() => onDismiss(notification.id)}
                            className="bg-white rounded-md inline-flex text-slate-400 hover:text-slate-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                        >
                            <span className="sr-only">Close</span>
                            <XIcon className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Toast;