import React, { useState } from 'react';
import { DotsHorizontalIcon } from './icons';

interface ExpandableTextProps {
  text: string;
  maxLength?: number;
}

const ExpandableText: React.FC<ExpandableTextProps> = ({ text, maxLength = 60 }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!text) {
      return null;
  }
  
  if (isExpanded || text.length <= maxLength) {
    return <p className="whitespace-pre-wrap">{text}</p>;
  }

  const handleExpand = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setIsExpanded(true);
  };
  
  return (
    <div className="flex items-start">
      <p className="whitespace-pre-wrap">{`${text.substring(0, maxLength)}...`}</p>
      <button onClick={handleExpand} className="ml-1 text-slate-500 hover:text-slate-800 flex-shrink-0 pt-1">
          <span className="sr-only">Show more</span>
          <DotsHorizontalIcon className="w-5 h-5" />
      </button>
    </div>
  );
};

export default ExpandableText;