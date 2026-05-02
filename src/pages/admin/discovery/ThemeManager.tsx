import {
    Archive,
    ChevronDown,
    Edit2,
    Plus,
    Search,
    Smartphone,
    X
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { homeThemesApi } from '../../../lib/discoveryApi';
import { HomeTheme, Status, ThemeType } from '../../../Type/DiscoveryTypes';
import { ImageUploadField } from '../../../components/discovery/ImageUploadField';

export const ThemeManager: React.FC = () => {
  const [themes, setThemes] = useState<HomeTheme[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch themes from API
  useEffect(() => {
    const fetchThemes = async () => {
      try {
        setLoading(true);
        const data = await homeThemesApi.getAll();
        setThemes(data);
      } catch (error) {
        console.error('Error fetching themes:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchThemes();
  }, []);

  const [filteredThemes, setFilteredThemes] = useState<HomeTheme[]>(themes);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [currentTheme, setCurrentTheme] = useState<Partial<HomeTheme> | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | Status>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | ThemeType>('ALL');

  // Filter logic
  React.useEffect(() => {
    let filtered = [...themes];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(t => 
        t.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(t => t.status === statusFilter);
    }

    // Apply type filter
    if (typeFilter !== 'ALL') {
      filtered = filtered.filter(t => t.type === typeFilter);
    }

    setFilteredThemes(filtered);
  }, [themes, searchQuery, statusFilter, typeFilter]);

  const handleCreateNew = () => {
    setCurrentTheme({
      name: '',
      type: ThemeType.SEASONAL,
      title: '',
      priority: 10,
      status: Status.DRAFT,
      start_date: '',
      end_date: ''
    });
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!currentTheme?.name || !currentTheme.start_date) {
      alert('Please fill in required fields');
      return;
    }
    
    try {
      if (currentTheme.id) {
        const response = await homeThemesApi.update(currentTheme.id, currentTheme);
        setThemes(prev => prev.map(t => t.id === currentTheme.id ? response.data : t));
      } else {
        const response = await homeThemesApi.create(currentTheme);
        setThemes(prev => [...prev, response.data]);
      }
      setIsEditing(false);
      setCurrentTheme(null);
    } catch (error) {
      console.error('Error saving theme:', error);
      alert('Failed to save theme. Please try again.');
    }
  };

  if (isEditing && currentTheme) {
    return (
      <div className="bg-white animate-in fade-in duration-300">
        <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
          <h2 className="text-lg font-bold text-slate-800">
            {currentTheme.id ? 'Edit Theme' : 'Create New Theme'}
          </h2>
          <div className="flex gap-2">
            <button 
              onClick={() => setIsEditing(false)} 
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-lg transition-colors border border-slate-200"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              className="px-4 py-2 text-sm bg-orange-600 text-white rounded-lg hover:bg-orange-700 shadow-sm transition-colors font-medium"
            >
              Save Theme
            </button>
          </div>
        </div>
        
        <div className="space-y-6">
          <div>
             <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Name *</label>
             <input 
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none"
                value={currentTheme.name}
                onChange={e => setCurrentTheme({...currentTheme, name: e.target.value})}
                placeholder="Theme name"
             />
          </div>

          <div>
             <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Title</label>
             <input 
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none"
                value={currentTheme.title}
                onChange={e => setCurrentTheme({...currentTheme, title: e.target.value})}
                placeholder="Display title"
             />
          </div>

          <div>
             <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Description</label>
             <textarea 
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none h-24"
                value={currentTheme.description || ''}
                onChange={e => setCurrentTheme({...currentTheme, description: e.target.value})}
                placeholder="Theme description"
             />
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
               <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Type</label>
               <select 
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg bg-white"
                  value={currentTheme.type}
                  onChange={e => setCurrentTheme({...currentTheme, type: e.target.value as ThemeType})}
               >
                 <option value={ThemeType.SEASONAL}>Seasonal</option>
                 <option value={ThemeType.CAMPAIGN}>Campaign</option>
                 <option value={ThemeType.PROMOTIONAL}>Promotional</option>
                 <option value={ThemeType.EVENT}>Event</option>
               </select>
             </div>
             <div>
               <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Priority</label>
               <input 
                  type="number"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  value={currentTheme.priority}
                  onChange={e => setCurrentTheme({...currentTheme, priority: parseInt(e.target.value)})}
               />
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
               <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Start Date *</label>
               <input 
                  type="date"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  value={currentTheme.start_date}
                  onChange={e => setCurrentTheme({...currentTheme, start_date: e.target.value})}
               />
             </div>
             <div>
               <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">End Date</label>
               <input 
                  type="date"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  value={currentTheme.end_date}
                  onChange={e => setCurrentTheme({...currentTheme, end_date: e.target.value})}
               />
             </div>
          </div>

          <div>
             <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Status</label>
             <select 
                className="w-full px-4 py-2 border border-slate-200 rounded-lg bg-white"
                value={currentTheme.status}
                onChange={e => setCurrentTheme({...currentTheme, status: e.target.value as Status})}
             >
               <option value={Status.DRAFT}>Draft</option>
               <option value={Status.ACTIVE}>Active</option>
               <option value={Status.SCHEDULED}>Scheduled</option>
               <option value={Status.ARCHIVED}>Archived</option>
             </select>
          </div>

          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
              <h3 className="text-sm font-bold text-slate-700 mb-4">Theme Assets</h3>
              <div className="space-y-4">
                  <ImageUploadField
                    label="Banner Image"
                    value={currentTheme.background_image || ''}
                    onChange={(url) => setCurrentTheme({...currentTheme, background_image: url})}
                    placeholder="https://example.com/banner.jpg"
                    helpText="Banner image for the theme"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Background Color</label>
                      <input 
                        type="color"
                        className="w-full px-3 py-2 border border-slate-300 rounded"
                        value={currentTheme.background_color || '#ffffff'}
                        onChange={e => setCurrentTheme({...currentTheme, background_color: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Text Color</label>
                      <input 
                        type="color"
                        className="w-full px-3 py-2 border border-slate-300 rounded"
                        value={currentTheme.text_color || '#000000'}
                        onChange={e => setCurrentTheme({...currentTheme, text_color: e.target.value})}
                      />
                    </div>
                  </div>
              </div>
          </div>
        </div>
      </div>
    );
  }

  // LIST VIEW
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
          <p className="text-slate-500">Loading themes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
         <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            <input 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               placeholder="Search themes..." 
               className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
            />
         </div>
         <div className="flex items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | Status)}
              className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value={Status.DRAFT}>Draft</option>
              <option value={Status.ACTIVE}>Active</option>
              <option value={Status.SCHEDULED}>Scheduled</option>
              <option value={Status.ARCHIVED}>Archived</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'ALL' | ThemeType)}
              className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <option value="ALL">All Types</option>
              <option value={ThemeType.SEASONAL}>Seasonal</option>
              <option value={ThemeType.CAMPAIGN}>Campaign</option>
              <option value={ThemeType.PROMOTIONAL}>Promotional</option>
              <option value={ThemeType.EVENT}>Event</option>
            </select>
            <button 
               onClick={handleCreateNew}
               className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 shadow-sm font-medium text-sm"
            >
               <Plus size={16} /> Create New Theme
            </button>
         </div>
      </div>

      {filteredThemes.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200">
          <p className="text-slate-500 text-sm">No themes found matching your filters.</p>
          <button 
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('ALL');
              setTypeFilter('ALL');
            }}
            className="mt-3 text-orange-600 text-sm font-medium hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Theme Name</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Date Range</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredThemes.map(theme => (
                <tr key={theme.id} className="hover:bg-slate-50 transition-colors bg-white">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
                         {theme.background_image && <img src={theme.background_image} className="w-full h-full object-cover" alt="" />}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900 text-sm">
                          {theme.name}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">{theme.title}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2.5 py-0.5 rounded text-xs font-semibold
                      ${theme.type === ThemeType.EVENT ? 'bg-orange-100 text-orange-800' : ''}
                      ${theme.type === ThemeType.CAMPAIGN ? 'bg-purple-100 text-purple-800' : ''}
                      ${theme.type === ThemeType.SEASONAL ? 'bg-blue-100 text-blue-800' : ''}
                      ${theme.type === ThemeType.PROMOTIONAL ? 'bg-green-100 text-green-800' : ''}
                    `}>
                      {theme.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                     <div className="flex items-center gap-2 text-sm text-slate-600">
                        <div className={`w-2 h-2 rounded-full 
                           ${theme.priority > 70 ? 'bg-red-500' : theme.priority > 40 ? 'bg-yellow-500' : 'bg-green-500'}
                        `}></div>
                        {theme.priority > 70 ? 'High' : theme.priority > 40 ? 'Medium' : 'Low'}
                     </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                     {theme.start_date && new Date(theme.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {theme.end_date && new Date(theme.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2.5 py-0.5 rounded text-xs font-bold
                      ${theme.status === Status.ACTIVE ? 'bg-green-100 text-green-700' : ''}
                      ${theme.status === Status.SCHEDULED ? 'bg-slate-100 text-slate-700' : ''}
                      ${theme.status === Status.DRAFT ? 'bg-yellow-100 text-yellow-700' : ''}
                    `}>
                      {theme.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 text-slate-400">
                       <button onClick={() => { setCurrentTheme(theme); setIsEditing(true); }} className="hover:text-orange-600 transition-colors">
                         <Edit2 size={16} />
                       </button>
                       <button onClick={async () => {
                         if (confirm('Are you sure you want to delete this theme?')) {
                           try {
                             await homeThemesApi.delete(theme.id);
                             setThemes(prev => prev.filter(t => t.id !== theme.id));
                           } catch (error) {
                             console.error('Error deleting theme:', error);
                             alert('Failed to delete theme. Please try again.');
                           }
                         }
                       }} className="hover:text-red-600 transition-colors">
                         <Archive size={16} />
                       </button>
                    </div>
                  </td>
                </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center pt-2">
         <span className="text-xs text-slate-500">Showing 1 to {filteredThemes.length} of {filteredThemes.length} results</span>
      </div>
        </>
      )}
    </div>
  );
};