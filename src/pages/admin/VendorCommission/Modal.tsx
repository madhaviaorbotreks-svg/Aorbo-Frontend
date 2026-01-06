
import React, { ReactNode } from 'react';

interface ModalProps {
  onClose: () => void;
  children: ReactNode;
  title: string;
  size?: 'default' | 'wide' | 'full';
}

const Modal: React.FC<ModalProps> = ({ onClose, children, title, size = 'default' }) => {
  const sizeClasses = {
    default: 'max-w-2xl',
    wide: 'max-w-5xl',
    full: 'w-full h-full max-w-none rounded-none m-0',
  };

  const containerClasses = size === 'full' 
    ? 'fixed inset-0 bg-white z-50 flex flex-col modal-content-animate'
    : `bg-white rounded-lg shadow-xl w-full ${sizeClasses[size]} z-10 modal-content-animate flex flex-col max-h-[90vh]`;

  const backdropClasses = size === 'full'
    ? '' // No backdrop needed for full screen
    : 'fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 modal-backdrop-animate';

  if (size === 'full') {
      return (
        <div className={containerClasses} role="dialog" aria-modal="true">
            <div className="flex-shrink-0 flex justify-between items-center p-4 border-b border-slate-200 bg-white">
            <h2 className="text-xl font-semibold text-slate-800">
                {title}
            </h2>
            <button
                id="modal-close-button"
                onClick={onClose}
                className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-100 transition-colors"
                aria-label="Close modal"
            >
                <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
                >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                ></path>
                </svg>
            </button>
            </div>
            <div className="p-6 overflow-y-auto flex-grow bg-slate-50">{children}</div>
        </div>
      )
  }

  return (
    <div
      className={backdropClasses}
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true"
    >
      <div className="absolute inset-0" onClick={onClose}></div>
      <div className={containerClasses}>
        <div className="flex-shrink-0 flex justify-between items-center p-4 border-b border-slate-200">
          <h2 id="modal-title" className="text-xl font-semibold text-slate-800">
            {title}
          </h2>
          <button
            id="modal-close-button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
            aria-label="Close modal"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              ></path>
            </svg>
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export default Modal;