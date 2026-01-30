
import React, { useState, useRef, useEffect } from 'react';
import { ChevronDownIcon } from "./Icons";

interface Operator {
  id: string;
  name: string;
}

interface OperatorFilterProps {
  operators: Operator[];
  selectedOperatorId: string;
  onSelect: (id: string) => void;
}

const OperatorFilter: React.FC<OperatorFilterProps> = ({ operators, selectedOperatorId, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedName = selectedOperatorId === 'all' 
    ? 'All Operators' 
    : operators.find(o => o.id === selectedOperatorId)?.name || 'Unknown Operator';

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-4 bg-gray-950/40 border border-gray-800/60 rounded-2xl px-6 py-3 min-w-[220px] transition-all hover:bg-gray-800/40 backdrop-blur-md group"
      >
        <div className="flex flex-col items-start">
            <span className="text-[9px] font-black text-gray-500 uppercase tracking-[0.2em] mb-0.5">Filter by</span>
            <span className="text-[10px] font-black text-white uppercase tracking-[0.15em] whitespace-nowrap group-hover:text-cyan-400 transition-colors">
                {selectedName}
            </span>
        </div>
        <div className={`ml-auto transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
            <ChevronDownIcon />
        </div>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-full min-w-[240px] bg-[#0a0c10] border border-gray-800/80 rounded-[1.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.9)] z-[100] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div className="max-h-[300px] overflow-y-auto py-2 scrollbar-thin scrollbar-thumb-gray-800">
            <button
              onClick={() => { onSelect('all'); setIsOpen(false); }}
              className={`w-full text-left px-6 py-3 text-[10px] font-black uppercase tracking-widest transition-colors ${selectedOperatorId === 'all' ? 'text-cyan-400 bg-cyan-400/5' : 'text-gray-400 hover:text-white hover:bg-gray-800/40'}`}
            >
              All Operators
            </button>
            <div className="h-px bg-gray-800/50 my-1 mx-4"></div>
            {operators.map((op) => (
              <button
                key={op.id}
                onClick={() => { onSelect(op.id); setIsOpen(false); }}
                className={`w-full text-left px-6 py-3 text-[10px] font-black uppercase tracking-widest transition-colors ${selectedOperatorId === op.id ? 'text-cyan-400 bg-cyan-400/5' : 'text-gray-400 hover:text-white hover:bg-gray-800/40'}`}
              >
                {op.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default OperatorFilter;
