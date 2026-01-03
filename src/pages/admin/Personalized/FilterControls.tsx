import React from 'react';

interface FilterControlsProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  genderFilter: 'All' | 'Male' | 'Female' | 'Other';
  setGenderFilter: (gender: 'All' | 'Male' | 'Female' | 'Other') => void;
}

const FilterControls: React.FC<FilterControlsProps> = ({ searchTerm, setSearchTerm, genderFilter, setGenderFilter }) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
      <div className="w-full sm:w-1/2 lg:w-1/3 relative">
        <input
          type="text"
          placeholder="Search by Name, ID, or Location..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <SearchIcon />
        </div>
      </div>
      <div className="w-full sm:w-auto">
        <select
          value={genderFilter}
          onChange={(e) => setGenderFilter(e.target.value as 'All' | 'Male' | 'Female' | 'Other')}
          className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="All">All Genders</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
      </div>
    </div>
  );
};

const SearchIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);


export default FilterControls;