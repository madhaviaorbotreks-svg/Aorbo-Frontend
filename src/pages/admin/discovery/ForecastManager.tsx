import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  CloudRain,
  Edit2,
  Image as ImageIcon,
  Leaf,
  MapPin,
  Plus,
  Save,
  Search,
  Smartphone,
  Snowflake,
  Sun,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { trekForecastApi } from '../../../lib/discoveryApi';
import { Season, Status, TrekForecast } from '../../../Type/DiscoveryTypes';
import { formatDateForInput } from '../../../lib/dateUtils';
import { ImageUploadField } from '../../../components/discovery/ImageUploadField';

export const ForecastManager: React.FC = () => {
  const [forecasts, setForecasts] = useState<TrekForecast[]>([]);
  const [loading, setLoading] = useState(true);
  const [filteredForecasts, setFilteredForecasts] = useState<TrekForecast[]>([]);
  const [view, setView] = useState<'LIST' | 'FORM'>('LIST');
  const [showPreview, setShowPreview] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [seasonFilter, setSeasonFilter] = useState<'ALL' | Season>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | Status>('ALL');
  const [formData, setFormData] = useState<Partial<TrekForecast>>({
    status: Status.DRAFT,
    season: Season.SUMMER,
    season_icon: 'sun',
    packing_tips: [],
    container_style: {
      width: 85,
      borderRadius: 20,
      backgroundColor: '#FFFFFF'
    },
    image_dimensions: {
      forecastWidth: 35,
      forecastHeight: 16,
      borderRadius: 10,
      iconWidth: 2.5,
      iconHeight: 2.5
    },
    text_styles: {
      titleFontSize: 11,
      normalFontSize: 9
    }
  });

  // Fetch forecasts from API
  useEffect(() => {
    const fetchForecasts = async () => {
      try {
        setLoading(true);
        const data = await trekForecastApi.getAll();
        setForecasts(data);
      } catch (error) {
        console.error('Error fetching forecasts:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchForecasts();
  }, []);
  const SeasonIcon = ({ season }: { season?: string }) => {
    switch(season) {
      case 'Winter': return <Snowflake size={20} className="text-blue-500" />;
      case 'Summer': return <Sun size={20} className="text-orange-500" />;
      case 'Monsoon': return <CloudRain size={20} className="text-indigo-500" />;
      default: return <Leaf size={20} className="text-green-500" />;
    }
  };

  // Filter logic
  React.useEffect(() => {
    let filtered = [...forecasts];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(f => 
        f.destination?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.region?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply season filter
    if (seasonFilter !== 'ALL') {
      filtered = filtered.filter(f => f.season === seasonFilter);
    }

    // Apply status filter
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(f => f.status === statusFilter);
    }

    setFilteredForecasts(filtered);
  }, [forecasts, searchQuery, seasonFilter, statusFilter]);

  const handleCreate = () => {
    setFormData({
      status: Status.DRAFT,
      season: Season.SUMMER,
      season_icon: 'sun',
      packing_tips: [],
      container_style: {
        width: 85,
        borderRadius: 20,
        backgroundColor: '#FFFFFF'
      },
      image_dimensions: {
        forecastWidth: 35,
        forecastHeight: 16,
        borderRadius: 10,
        iconWidth: 2.5,
        iconHeight: 2.5
      },
      text_styles: {
        titleFontSize: 11,
        normalFontSize: 9
      }
    });
    setView('FORM');
  };

  const handleEdit = (forecast: TrekForecast) => {
    setFormData(forecast);
    setView('FORM');
  };
  const handleSave = async () => {
    if (!formData.destination || !formData.region) {
      alert('Please fill in required fields');
      return;
    }

    try {
      if (formData.id) {
        await trekForecastApi.update(formData.id, formData);
        setForecasts(prev => prev.map(f => f.id === formData.id ? formData as TrekForecast : f));
      } else {
        const response = await trekForecastApi.create(formData);
        const newForecast: TrekForecast = response.data;
        setForecasts(prev => [...prev, newForecast]);
      }
      setView('LIST');
      setFormData({});
    } catch (error) {
      console.error('Error saving forecast:', error);
      alert('Failed to save forecast. Please try again.');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this forecast?')) {
      try {
        await trekForecastApi.delete(id);
        setForecasts(prev => prev.filter(f => f.id !== id));
      } catch (error) {
        console.error('Error deleting forecast:', error);
        alert('Failed to delete forecast. Please try again.');
      }
    }
  };

  if (view === 'FORM') {
    return (
      <div className="bg-white animate-in slide-in-from-right-4 duration-200">
        <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              {formData.id ? 'Edit' : 'Create'} Seasonal Forecast
            </h2>
            <p className="text-xs text-slate-500 mt-1">Weather forecast for trek destinations</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setShowPreview(!showPreview)} 
              className="flex items-center gap-2 px-4 py-2 text-sm border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
            >
              <Smartphone size={16} />
              {showPreview ? 'Hide' : 'Show'} Preview
            </button>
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
              Save Forecast
            </button>
          </div>
        </div>
        <div className="grid grid-cols-12 gap-6">
          {/* Form Section */}
          <div className={`${showPreview ? 'col-span-7' : 'col-span-12'} space-y-6`}>
            
            {/* Basic Information */}
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
              <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                <MapPin size={16} />
                Basic Information
              </h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Destination *</label>
                    <input 
                      value={formData.destination || ''}
                      onChange={e => setFormData({...formData, destination: e.target.value})}
                      placeholder="e.g., Rupin Pass"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Region *</label>
                    <input 
                      value={formData.region || ''}
                      onChange={e => setFormData({...formData, region: e.target.value})}
                      placeholder="e.g., Uttarakhand"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Season</label>
                    <select 
                      value={formData.season}
                      onChange={e => setFormData({...formData, season: e.target.value as Season})}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg bg-white"
                    >
                      <option value={Season.WINTER}>Winter</option>
                      <option value={Season.SUMMER}>Summer</option>
                      <option value={Season.MONSOON}>Monsoon</option>
                      <option value={Season.AUTUMN}>Autumn</option>
                      <option value={Season.SPRING}>Spring</option>
                    </select>
                  </div>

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
                      <option value={Status.SCHEDULED}>Scheduled</option>
                      <option value={Status.ARCHIVED}>Archived</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Start Date</label>
                    <input 
                      type="date"
                      value={formatDateForInput(formData.valid_from, 'date')}
                      onChange={e => setFormData({...formData, valid_from: e.target.value})}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">End Date</label>
                    <input 
                      type="date"
                      value={formatDateForInput(formData.valid_to, 'date')}
                      onChange={e => setFormData({...formData, valid_to: e.target.value})}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Weather Summary</label>
                  <textarea 
                    value={formData.weather_summary || ''}
                    onChange={e => setFormData({...formData, weather_summary: e.target.value})}
                    placeholder="Clear skies expected with occasional afternoon showers."
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg h-24"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Safety Advisory</label>
                  <textarea 
                    value={formData.safety_advisory || ''}
                    onChange={e => setFormData({...formData, safety_advisory: e.target.value})}
                    placeholder="Important safety information for trekkers"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg h-24"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Packing Tips (comma separated)</label>
                  <input 
                    value={formData.packing_tips?.join(', ') || ''}
                    onChange={e => setFormData({...formData, packing_tips: e.target.value.split(',').map(s => s.trim())})}
                    placeholder="Waterproof poncho, Fleece jacket, Sunscreen"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
            </div>
            {/* Image Configuration */}
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
              <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                <Upload size={16} />
                Image Configuration (Mobile App)
              </h3>
              
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-blue-800">
                  <strong>Seasonal Forecast Specs:</strong> Container: 85px width, 20px radius | Image: 35×16px, 10px radius | Icon: 2.5×2.5px
                </p>
              </div>
              
              <div className="space-y-4">
                <ImageUploadField
                  label="Forecast Image"
                  value={formData.forecast_image || ''}
                  onChange={(url) => setFormData({...formData, forecast_image: url})}
                  placeholder="https://example.com/forecast-image.jpg"
                  helpText="Recommended: 35×16px for mobile display"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input 
                    type="number"
                    value={formData.image_dimensions?.forecastWidth || 35}
                    onChange={e => setFormData({
                      ...formData, 
                      image_dimensions: {...formData.image_dimensions!, forecastWidth: parseInt(e.target.value)}
                    })}
                    placeholder="Width (px)"
                    className="px-3 py-1.5 border border-slate-200 rounded text-sm"
                  />
                  <input 
                    type="number"
                    value={formData.image_dimensions?.forecastHeight || 16}
                    onChange={e => setFormData({
                      ...formData, 
                      image_dimensions: {...formData.image_dimensions!, forecastHeight: parseInt(e.target.value)}
                    })}
                    placeholder="Height (px)"
                    className="px-3 py-1.5 border border-slate-200 rounded text-sm"
                  />
                  <input 
                    type="number"
                    value={formData.image_dimensions?.borderRadius || 10}
                    onChange={e => setFormData({
                      ...formData, 
                      image_dimensions: {...formData.image_dimensions!, borderRadius: parseInt(e.target.value)}
                    })}
                    placeholder="Radius (px)"
                    className="px-3 py-1.5 border border-slate-200 rounded text-sm"
                  />
                </div>

                <ImageUploadField
                  label="Icon Image"
                  value={formData.icon_image || ''}
                  onChange={(url) => setFormData({...formData, icon_image: url})}
                  placeholder="https://example.com/icon.png"
                  helpText="Recommended: 2.5×2.5px icon"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input 
                    type="number"
                    step="0.1"
                    value={formData.image_dimensions?.iconWidth || 2.5}
                    onChange={e => setFormData({
                      ...formData, 
                      image_dimensions: {...formData.image_dimensions!, iconWidth: parseFloat(e.target.value)}
                    })}
                    placeholder="Width (px)"
                    className="px-3 py-1.5 border border-slate-200 rounded text-sm"
                  />
                  <input 
                    type="number"
                    step="0.1"
                    value={formData.image_dimensions?.iconHeight || 2.5}
                    onChange={e => setFormData({
                      ...formData, 
                      image_dimensions: {...formData.image_dimensions!, iconHeight: parseFloat(e.target.value)}
                    })}
                    placeholder="Height (px)"
                    className="px-3 py-1.5 border border-slate-200 rounded text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Container & Text Styling */}
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
              <h3 className="text-sm font-bold text-slate-700 mb-4">Container & Text Styling</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Container Width (px)</label>
                  <input 
                    type="number"
                    value={formData.container_style?.width || 85}
                    onChange={e => setFormData({
                      ...formData, 
                      container_style: {...formData.container_style!, width: parseInt(e.target.value)}
                    })}
                    className="w-full px-3 py-2 border border-slate-200 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Border Radius (px)</label>
                  <input 
                    type="number"
                    value={formData.container_style?.borderRadius || 20}
                    onChange={e => setFormData({
                      ...formData, 
                      container_style: {...formData.container_style!, borderRadius: parseInt(e.target.value)}
                    })}
                    className="w-full px-3 py-2 border border-slate-200 rounded text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Title Font Size (px)</label>
                  <input 
                    type="number"
                    value={formData.text_styles?.titleFontSize || 11}
                    onChange={e => setFormData({
                      ...formData, 
                      text_styles: {...formData.text_styles!, titleFontSize: parseInt(e.target.value)}
                    })}
                    className="w-full px-3 py-2 border border-slate-200 rounded text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Normal Font Size (px)</label>
                  <input 
                    type="number"
                    value={formData.text_styles?.normalFontSize || 9}
                    onChange={e => setFormData({
                      ...formData, 
                      text_styles: {...formData.text_styles!, normalFontSize: parseInt(e.target.value)}
                    })}
                    className="w-full px-3 py-2 border border-slate-200 rounded text-sm"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Background Color</label>
                  <div className="flex gap-2">
                    <input 
                      type="color"
                      value={formData.container_style?.backgroundColor || '#FFFFFF'}
                      onChange={e => setFormData({
                        ...formData, 
                        container_style: {...formData.container_style!, backgroundColor: e.target.value}
                      })}
                      className="w-12 h-10 border border-slate-200 rounded cursor-pointer"
                    />
                    <input 
                      type="text"
                      value={formData.container_style?.backgroundColor || '#FFFFFF'}
                      onChange={e => setFormData({
                        ...formData, 
                        container_style: {...formData.container_style!, backgroundColor: e.target.value}
                      })}
                      className="flex-1 px-3 py-2 border border-slate-200 rounded text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Mobile Preview Section */}
          {showPreview && (
            <div className="col-span-5">
              <div className="sticky top-6">
                <div className="bg-slate-900 p-4 rounded-2xl">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-white text-sm font-bold flex items-center gap-2">
                      <Smartphone size={16} />
                      Mobile Preview
                    </h3>
                    <button 
                      onClick={() => setShowPreview(false)}
                      className="text-white/60 hover:text-white"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  
                  {/* Mobile Frame */}
                  <div className="bg-white rounded-3xl p-4 shadow-2xl" style={{width: '375px', height: '667px', overflow: 'auto'}}>
                    {/* Seasonal Forecast Card Preview */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-slate-500 mb-2">Seasonal Forecast Card</h4>
                      
                      {/* Scaled Preview */}
                      <div 
                        className="bg-white rounded-lg p-4 border border-slate-200 relative overflow-hidden"
                        style={{
                          width: `${(formData.container_style?.width || 85) * 3}px`,
                          borderRadius: `${formData.container_style?.borderRadius}px`,
                          backgroundColor: formData.container_style?.backgroundColor
                        }}
                      >
                        <div className="relative z-10">
                          <div className="flex items-start gap-3 mb-3">
                            {formData.icon_image && (
                              <img 
                                src={formData.icon_image} 
                                alt="Icon"
                                className="object-cover flex-shrink-0"
                                style={{
                                  width: `${(formData.image_dimensions?.iconWidth || 2.5) * 3}px`,
                                  height: `${(formData.image_dimensions?.iconHeight || 2.5) * 3}px`
                                }}
                              />
                            )}
                            <h3 
                              className="font-bold"
                              style={{
                                fontSize: `${(formData.text_styles?.titleFontSize || 11) * 3}px`,
                                lineHeight: '1.2'
                              }}
                            >
                              {formData.destination || 'Destination'}
                            </h3>
                          </div>
                          
                          {formData.forecast_image && (
                            <img 
                              src={formData.forecast_image} 
                              alt="Forecast"
                              className="object-cover mb-3"
                              style={{
                                width: `${(formData.image_dimensions?.forecastWidth || 35) * 3}px`,
                                height: `${(formData.image_dimensions?.forecastHeight || 16) * 3}px`,
                                borderRadius: `${formData.image_dimensions?.borderRadius}px`
                              }}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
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
          <p className="text-slate-500">Loading forecasts...</p>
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
              placeholder="Search region..."
            />
         </div>
         <div className="flex items-center gap-3">
            <select
              value={seasonFilter}
              onChange={(e) => setSeasonFilter(e.target.value as 'ALL' | Season)}
              className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <option value="ALL">All Seasons</option>
              <option value={Season.WINTER}>Winter</option>
              <option value={Season.SUMMER}>Summer</option>
              <option value={Season.MONSOON}>Monsoon</option>
              <option value={Season.SPRING}>Spring</option>
              <option value={Season.AUTUMN}>Autumn</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | Status)}
              className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <option value="ALL">All Status</option>
              <option value={Status.DRAFT}>Draft</option>
              <option value={Status.PUBLISHED}>Published</option>
              <option value={Status.ACTIVE}>Active</option>
              <option value={Status.SCHEDULED}>Scheduled</option>
              <option value={Status.ARCHIVED}>Archived</option>
            </select>
            <button onClick={handleCreate} className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 shadow-sm font-medium text-sm transition-colors">
               <Plus size={16} /> New Forecast
            </button>
         </div>
      </div>
      {filteredForecasts.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200">
          <p className="text-slate-500 text-sm">No forecasts found matching your filters.</p>
          <button 
            onClick={() => {
              setSearchQuery('');
              setSeasonFilter('ALL');
              setStatusFilter('ALL');
            }}
            className="mt-3 text-orange-600 text-sm font-medium hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredForecasts.map(fc => (
           <div key={fc.id} className="bg-white p-5 rounded-xl border border-slate-200 flex items-center justify-between hover:border-orange-200 transition-colors">
              <div className="flex items-center gap-5">
                 <div className="h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100">
                    <SeasonIcon season={fc.season} />
                 </div>
                 <div>
                    <h3 className="font-bold text-slate-900">{fc.destination}</h3>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                       <span className="flex items-center gap-1"><MapPin size={12}/> {fc.region}</span>
                       <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                       <span>{fc.season}</span>
                    </div>
                 </div>
              </div>

              <div className="hidden md:block w-1/3">
                 <p className="text-sm text-slate-600 truncate">{fc.weather_summary}</p>
              </div>

              <div className="flex items-center gap-4">
                 <span className={`px-2.5 py-0.5 rounded text-xs font-bold
                      ${fc.status === Status.ACTIVE ? 'bg-green-100 text-green-700' : 
                        fc.status === Status.PUBLISHED ? 'bg-blue-100 text-blue-700' :
                        fc.status === Status.SCHEDULED ? 'bg-orange-100 text-orange-700' :
                        fc.status === Status.ARCHIVED ? 'bg-red-100 text-red-700' :
                        'bg-slate-100 text-slate-600'}
                 `}>
                    {fc.status}
                 </span>
                 <button onClick={() => handleEdit(fc)} className="p-2 text-slate-400 hover:text-orange-600"><Edit2 size={16}/></button>
                 <button onClick={() => handleDelete(fc.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 size={16}/></button>
              </div>
           </div>
          ))}
        </div>
      )}
    </div>
  );
};