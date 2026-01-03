import React from 'react';
import { TrekSubmission } from '../../../Type/personalizeTrekTypes';

interface TrekTableProps {
  submissions: TrekSubmission[];
  onOpenDeal: (submission: TrekSubmission) => void;
}

const CopyIcon: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-4 w-4 inline-block ml-2 text-gray-400 group-hover:text-blue-600 transition-colors"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
    />
  </svg>
);

const TrekTable: React.FC<TrekTableProps> = ({ submissions, onOpenDeal }) => {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  };

  const formatDate = (dateString: string) => {
     const date = new Date(dateString);
     return date.toLocaleDateString('en-GB');
  };

  return (
    <div className="bg-white border border-gray-200">
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              {['SUBMITTED AT', 'USER DETAILS', 'CONTACT', 'TREK DETAILS', 'PREFERRED DATE', ''].map((header) => (
                <th key={header} scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200 border-r last:border-r-0">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white">
            {submissions.map((submission) => (
              <tr key={submission.id} className="border-b border-gray-200 last:border-b-0">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 border-r border-gray-200">{submission.submittedAt}</td>
                <td className="px-6 py-4 whitespace-nowrap border-r border-gray-200">
                  <div className="font-bold text-gray-800">{submission.user.name}, {submission.user.age}, {submission.user.gender}</div>
                  <div className="text-sm text-blue-600 font-medium">{submission.user.id}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm border-r border-gray-200">
                  <div className="flex items-center group cursor-pointer" onClick={() => copyToClipboard(submission.contact.phone)}>
                    {submission.contact.phone} <CopyIcon />
                  </div>
                  <div className="flex items-center group cursor-pointer mt-1" onClick={() => copyToClipboard(submission.contact.email)}>
                    {submission.contact.email} <CopyIcon />
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap border-r border-gray-200">
                  <div className="font-bold text-gray-800">{submission.trekDetails.from} to {submission.trekDetails.to}</div>
                  <div className="text-sm text-gray-500">From {submission.trekDetails.state}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 border-r border-gray-200">{formatDate(submission.preferredDate)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    onClick={() => onOpenDeal(submission)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all"
                  >
                    Deal
                  </button>
                </td>
              </tr>
            ))}
            {submissions.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-10 text-gray-500">
                  No submissions found for this vendor's region.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TrekTable;