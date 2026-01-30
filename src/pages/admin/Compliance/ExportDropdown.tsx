import React, { useState, useRef, useEffect } from 'react';
import {
  DownloadIcon,
  ChevronDownIcon,
  SgstIcon,
  TdsIcon,
} from "./Icons";


interface ExportDropdownProps {
  onExportCsv: () => void;
}

const ExportDropdown: React.FC<ExportDropdownProps> = ({ onExportCsv }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePrint = () => {
    window.print();
    setIsOpen(false);
  };

  const handleComingSoon = (format: string) => {
    alert(`${format} export is coming soon!`);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-center bg-cyan-600 hover:bg-cyan-700 text-white font-semibold px-4 py-2 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-cyan-500"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <DownloadIcon />
        <span className="mx-2">Export</span>
        <ChevronDownIcon />
      </button>
      
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-2xl z-50 overflow-hidden">
          <ul className="py-1">
            <li>
              <button onClick={() => { onExportCsv(); setIsOpen(false); }} className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 transition-colors">
                <DownloadIcon /> <span className="ml-2">Export as CSV</span>
              </button>
            </li>
             <li>
              <button onClick={() => handleComingSoon('PDF')} className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 opacity-50 cursor-not-allowed transition-colors">
                <SgstIcon /> <span className="ml-2">Export as PDF</span>
              </button>
            </li>
            <li>
              <button onClick={handlePrint} className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 transition-colors">
                <TdsIcon /> <span className="ml-2">Print</span>
              </button>
            </li>
             <li>
              <button onClick={() => handleComingSoon('DOCS')} className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 opacity-50 cursor-not-allowed transition-colors">
                <SgstIcon /> <span className="ml-2">Export as DOCS</span>
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default ExportDropdown;