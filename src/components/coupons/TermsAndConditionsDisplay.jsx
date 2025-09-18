import React from 'react';

/**
 * Component to display terms and conditions as bullet points
 * Handles both array format (new) and string format (legacy)
 */
export function TermsAndConditionsDisplay({ terms, className = "" }) {
  if (!terms || (Array.isArray(terms) && terms.length === 0)) {
    return null;
  }

  // Handle both array and string formats
  const termsList = Array.isArray(terms) ? terms : [terms];

  return (
    <ul className={`text-sm space-y-1 ${className}`}>
      {termsList.map((term, index) => (
        <li key={index} className="flex items-start">
          <span className="text-gray-500 mr-2 mt-0.5">•</span>
          <span>{term}</span>
        </li>
      ))}
    </ul>
  );
}
