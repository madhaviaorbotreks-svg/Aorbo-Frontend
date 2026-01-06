import React from 'react';
import { Notification } from '../../../Type/SupportDashboardTypes';
import Toast from './Toast';

interface ToastContainerProps {
    toasts: Notification[];
    onDismiss: (id: string) => void;
}

const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
    return (
        <div className="fixed top-20 right-5 z-[100] w-full max-w-sm space-y-3">
            {toasts.slice(0, 3).map(toast => (
                <Toast key={toast.id} notification={toast} onDismiss={onDismiss} />
            ))}
        </div>
    );
};

export default ToastContainer;