import {
    ChevronDown,
    Clock,
    Edit2,
    Image as ImageIcon,
    Plus,
    Save,
    Search,
    Smartphone,
    Trash2,
    Upload,
    X
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { discoveryContentApi } from '../../../lib/discoveryApi';
import { DiscoveryContent, Status } from '../../../Type/DiscoveryTypes';
import { formatDateForInput } from '../../../lib/dateUtils';
import { ImageUploadField } from '../../../components/discovery/ImageUploadField';

interface Props {
  category: 'WhatsNew' | 'TopTreks' | 'TrekShorts';
  title: string;
}

export const ContentManagerEnhanced: React.FC<Props> = ({ category, title }) => {
  const [contents, setContents] = useState<DiscoveryContent[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch content from API
  useEffect(() => {
    const fetchContent = async () => {
      try {
        setLoading(true);
        const data = await discoveryContentApi.getAll(category);
        setContents(data);
      } catch (error) {
        console.error('Error fetching content:', error);
        // Set empty array as fallback for auth errors
        setContents([]);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [category]);

  const [filteredContents, setFilteredContents] = useState<DiscoveryContent[]>(contents);
  const [view, setView] = useState<'LIST' | 'FORM'>('LIST');
  const [showPreview, setShowPreview] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | Status>('ALL');
  const [sortOrder, setSortOrder] = useState<'latest' | 'oldest' | 'priority'>('latest');
  
  const getDefaultFormData = () => {
    const baseData = {
      category,
      status: Status.DRAFT,
      priority: 1,
    };

    return baseData;
  };

  const [formData, setFormData] = useState<Partial<DiscoveryContent>>(getDefaultFormData());

  // Filter and sort logic
  React.useEffect(() => {
    let filtered = [...contents];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(c => 
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(c => c.status === statusFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      if (sortOrder === 'latest') {
        return (b.priority || 0) - (a.priority || 0);
      } else if (sortOrder === 'oldest') {
        return (a.priority || 0) - (b.priority || 0);
      } else if (sortOrder === 'priority') {
        return (a.priority || 0) - (b.priority || 0);
      }
      return 0;
    });

    setFilteredContents(filtered);
  }, [contents, searchQuery, statusFilter, sortOrder]);

  const handleCreate = () => {
    setFormData(getDefaultFormData());
    setView('FORM');
  };

  const handleEdit = (content: DiscoveryContent) => {
    setFormData(content);
    setView('FORM');
  };

  const handleSave = async () => {
    if (!formData.title) {
      alert('Please fill in required fields');
      return;
    }

    try {
      if (formData.id) {
        const response = await discoveryContentApi.update(formData.id, formData);
        setContents(prev => prev.map(c => c.id === formData.id ? response.data : c));
      } else {
        const response = await discoveryContentApi.create(formData);
        setContents(prev => [...prev, response.data]);
      }
      setView('LIST');
      setFormData(getDefaultFormData());
    } catch (error) {
      console.error('Error saving content:', error);
      alert('Failed to save content. Please try again.');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this content?')) {
      try {
        await discoveryContentApi.delete(id);
        setContents(prev => prev.filter(c => c.id !== id));
      } catch (error) {
        console.error('Error deleting content:', error);
        alert('Failed to delete content. Please try again.');
      }
    }
  };

  if (view === 'FORM') {
    return (
      <div className="bg-white animate-in slide-in-from-right-4 duration-200">
        <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              {formData.id ? 'Edit' : 'Create'} {title} Content
            </h2>
            <p className="text-xs text-slate-500 mt-1">Content will be displayed in mobile app</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setView('LIST')} 
              className="px-4 py-2 text-sm border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2 text-sm bg-orange-600 text-white rounded-lg hover:bg-orange-700"
            >
              <Save size={16} />
              Save Content
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {/* Basic Information */}
          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
            <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
              <ImageIcon size={16} />
              Basic Information
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Title *</label>
                <input 
                  value={formData.title || ''}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  placeholder="e.g., Variety of Treks"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Description</label>
                <textarea 
                  value={formData.description || ''}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  placeholder="Content description"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg h-32"
                />
              </div>

              <ImageUploadField
                label="Image"
                value={formData.image_url || ''}
                onChange={(url) => setFormData({...formData, image_url: url})}
                placeholder="https://example.com/image.jpg"
                helpText="Main image for the content"
              />

              {category === 'TrekShorts' && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Video URL</label>
                  <input 
                    value={formData.video_url || ''}
                    onChange={e => setFormData({...formData, video_url: e.target.value})}
                    placeholder="https://example.com/video.mp4"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  />
                  <p className="mt-1 text-xs text-slate-500">Video URL for Trek Shorts</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Trek ID (Optional)</label>
                  <input 
                    type="number"
                    value={formData.trek_id || ''}
                    onChange={e => setFormData({...formData, trek_id: parseInt(e.target.value) || undefined})}
                    placeholder="Link to trek"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Priority</label>
                  <input 
                    type="number"
                    value={formData.priority || 1}
                    onChange={e => setFormData({...formData, priority: parseInt(e.target.value)})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Publishing Settings */}
          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
            <h3 className="text-sm font-bold text-slate-700 mb-4">Publishing Settings</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Status</label>
                <select 
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value as Status})}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value={Status.DRAFT}>Draft</option>
                  <option value={Status.PUBLISHED}>Published</option>
                  <option value={Status.ACTIVE}>Active</option>
                  <option value={Status.ARCHIVED}>Archived</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Priority Order</label>
                <input 
                  type="number"
                  value={formData.priority || 1}
                  onChange={e => setFormData({...formData, priority: parseInt(e.target.value)})}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Published At</label>
                <input 
                  type="datetime-local"
                  value={formatDateForInput(formData.published_at, 'datetime-local')}
                  onChange={e => setFormData({...formData, published_at: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Expires At</label>
                <input 
                  type="datetime-local"
                  value={formatDateForInput(formData.expires_at, 'datetime-local')}
                  onChange={e => setFormData({...formData, expires_at: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                />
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
          <p className="text-slate-500">Loading content...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
          <input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
            placeholder="Search content..."
          />
        </div>
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | Status)}
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <option value="ALL">All Status</option>
            <option value={Status.DRAFT}>Draft</option>
            <option value={Status.PUBLISHED}>Published</option>
            <option value={Status.ACTIVE}>Active</option>
            <option value={Status.ARCHIVED}>Archived</option>
          </select>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'latest' | 'oldest' | 'priority')}
            className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <option value="latest">Latest First</option>
            <option value="oldest">Oldest First</option>
            <option value="priority">By Priority</option>
          </select>
          <button 
            onClick={handleCreate} 
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 shadow-sm font-medium text-sm transition-colors"
          >
            <Plus size={16} /> Create Content
          </button>
        </div>
      </div>

      {filteredContents.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200">
          <p className="text-slate-500 text-sm">No content found matching your filters.</p>
          <button 
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('ALL');
            }}
            className="mt-3 text-orange-600 text-sm font-medium hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredContents.map(item => (
          <div key={item.id} className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-orange-200 hover:shadow-md transition-all">
            <div className="h-48 bg-slate-100 relative">
              {item.image_url && <img src={item.image_url} className="w-full h-full object-cover" alt="" />}
              <div className="absolute top-3 left-3 flex gap-2">
                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide bg-white/90 backdrop-blur-sm shadow-sm
                  ${item.status === Status.ACTIVE ? 'bg-green-100 text-green-700' : 
                    item.status === Status.PUBLISHED ? 'bg-blue-100 text-blue-700' :
                    item.status === Status.SCHEDULED ? 'bg-orange-100 text-orange-700' :
                    item.status === Status.ARCHIVED ? 'bg-red-100 text-red-700' :
                    'bg-slate-100 text-slate-600'}
                `}>
                  {item.status}
                </span>
              </div>
            </div>
            <div className="p-5">
              <h3 className="font-bold text-slate-900 mb-1 truncate">{item.title}</h3>
              <p className="text-sm text-slate-500 line-clamp-2 mb-4 h-10">{item.description}</p>
              
              <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                <div className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock size={12} /> Priority: {item.priority}
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleEdit(item)}
                    className="p-1.5 text-slate-400 hover:text-orange-600 transition-colors"
                  >
                    <Edit2 size={16}/>
                  </button>
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 size={16}/>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        </div>
      )}
    </div>
  );
};