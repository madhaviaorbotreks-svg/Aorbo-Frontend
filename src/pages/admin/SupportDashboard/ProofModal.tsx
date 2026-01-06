import React from 'react';
import { XIcon } from './icons';

interface ProofModalProps {
  imageUrl: string;
  onClose: () => void;
}

const ProofModal: React.FC<ProofModalProps> = ({ imageUrl, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-[60] flex justify-center items-center p-4" onClick={onClose}>
      <div className="relative bg-white p-2 rounded-lg shadow-xl" onClick={e => e.stopPropagation()}>
        <img src={imageUrl} alt="Proof" className="max-w-[80vw] max-h-[80vh] object-contain rounded" />
        <button 
          onClick={onClose} 
          className="absolute -top-4 -right-4 bg-white rounded-full p-1.5 text-slate-600 hover:text-slate-900 shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-transform hover:scale-110"
          aria-label="Close image viewer"
        >
          <XIcon className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
};

export default ProofModal;
