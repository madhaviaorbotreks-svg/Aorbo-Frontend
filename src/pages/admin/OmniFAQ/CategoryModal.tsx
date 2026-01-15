
import React, { useState, useEffect, useMemo } from 'react';
import { Category, Audience } from '../../../Type/OmniFAQTypes';
import { Button, Modal } from './UI';
import { 
  Search, User, CreditCard, Shield, Briefcase, Percent, Wrench, Folder, 
  FileText, HelpCircle, Settings, ShoppingBag, Truck, Gift, Heart, Star, 
  Bell, Mail, Phone, MapPin, Calendar, Clock, Camera, Lock, LayoutGrid, 
  List, Tag, X, ChevronDown
} from 'lucide-react';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (category: Partial<Category>) => void;
  initialData?: Category | null;
  currentAudience: Audience;
}

// Icon mapping for the picker
const ICON_MAP: Record<string, React.ElementType> = {
  folder: Folder,
  user: User,
  'credit-card': CreditCard,
  shield: Shield,
  briefcase: Briefcase,
  percent: Percent,
  wrench: Wrench,
  'file-text': FileText,
  'help-circle': HelpCircle,
  settings: Settings,
  'shopping-bag': ShoppingBag,
  truck: Truck,
  gift: Gift,
  heart: Heart,
  star: Star,
  bell: Bell,
  mail: Mail,
  phone: Phone,
  'map-pin': MapPin,
  calendar: Calendar,
  clock: Clock,
  camera: Camera,
  lock: Lock,
  'layout-grid': LayoutGrid,
  list: List,
  tag: Tag
};

const AVAILABLE_ICONS = Object.keys(ICON_MAP);

 const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen, onClose, onSave, initialData, currentAudience
}) => {
  const [name, setName] = useState('');
  const [displayLimit, setDisplayLimit] = useState<number | ''>(5);
  const [color, setColor] = useState('blue');
  const [iconName, setIconName] = useState('folder');
  
  // Validation & UI States
  const [limitError, setLimitError] = useState('');
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [iconSearch, setIconSearch] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setDisplayLimit(initialData.display_limit);
      setColor(initialData.colors);
      setIconName(initialData.folder_name);
    } else {
      setName('');
      setDisplayLimit(5);
      setColor('blue');
      setIconName('folder');
    }
    setLimitError('');
    setShowIconPicker(false);
    setIconSearch('');
  }, [initialData, isOpen]);

  const handleSave = () => {
    // Final validation before save
    const limit = Number(displayLimit);
    if (limit < 1 || limit > 20) {
      setLimitError('Limit must be between 1 and 20');
      return;
    }

    onSave({
      id: initialData?.id,
      name,
      display_limit: limit,
      colors:color,
      folder_name: iconName,
      status: initialData ? initialData.isActive : 'ACTIVE' // Default active for new
    });
    onClose();
  };

  const handleLimitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    
    if (val === '') {
      setDisplayLimit('');
      setLimitError('Value is required');
      return;
    }

    const num = parseInt(val);
    if (isNaN(num)) return;

    setDisplayLimit(num);
    if (num < 1 || num > 20) {
      setLimitError('Limit must be between 1 and 20');
    } else {
      setLimitError('');
    }
  };

  const filteredIcons = useMemo(() => {
    return AVAILABLE_ICONS.filter(icon => icon.toLowerCase().includes(iconSearch.toLowerCase()));
  }, [iconSearch]);

  const SelectedIcon = ICON_MAP[iconName] || Folder;

  const colorMap: Record<string, string> = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    rose: 'bg-rose-500',
    amber: 'bg-amber-500',
    slate: 'bg-slate-500',
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Edit Category" : "New Category"}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} disabled={!name || !!limitError || displayLimit === ''}>
            {initialData ? "Save Changes" : "Create Category"}
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {/* Name Input */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Category Name</label>
          <input
            type="text"
            className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            placeholder="e.g., Account Settings"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Display Limit */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Display Limit (Top N)</label>
            <div className="relative">
              <input
                type="number"
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:ring-indigo-500 focus:border-indigo-500 transition-all ${limitError ? 'border-red-300 bg-red-50 focus:ring-red-200' : 'border-slate-300'}`}
                value={displayLimit}
                onChange={handleLimitChange}
                min="1"
                max="20"
              />
            </div>
            {limitError ? (
              <p className="text-xs text-red-500 mt-1">{limitError}</p>
            ) : (
              <p className="text-xs text-slate-500 mt-1">Max FAQs shown in app (1-20)</p>
            )}
          </div>

          {/* Color Picker */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Color Tag</label>
            <div className="flex gap-2 items-center h-[38px]">
              {Object.keys(colorMap).map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 rounded-full ${colorMap[c]} border-2 transition-all ${color === c ? 'border-slate-800 ring-2 ring-slate-200 scale-110' : 'border-transparent'} hover:opacity-80`}
                  title={c}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Icon Picker */}
        <div className="relative">
          <label className="block text-sm font-medium text-slate-700 mb-1">Category Icon</label>
          
          {!showIconPicker ? (
            <button
              type="button"
              onClick={() => setShowIconPicker(true)}
              className="w-full flex items-center justify-between px-3 py-2.5 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-md bg-slate-100 flex items-center justify-center text-slate-600 group-hover:text-indigo-600 transition-colors">
                  <SelectedIcon className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium text-slate-700 capitalize">{iconName.replace('-', ' ')}</span>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>
          ) : (
            <div className="border border-slate-200 rounded-xl shadow-lg bg-white p-3 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center gap-2 mb-3 border-b border-slate-100 pb-2">
                <Search className="w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search icons..." 
                  autoFocus
                  className="flex-1 text-sm bg-transparent border-none focus:ring-0 p-0 placeholder:text-slate-400"
                  value={iconSearch}
                  onChange={(e) => setIconSearch(e.target.value)}
                />
                <button onClick={() => setShowIconPicker(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="grid grid-cols-6 gap-2 max-h-[200px] overflow-y-auto custom-scrollbar p-1">
                {filteredIcons.map(iconKey => {
                  const IconComp = ICON_MAP[iconKey];
                  const isSelected = iconName === iconKey;
                  return (
                    <button
                      key={iconKey}
                      type="button"
                      onClick={() => { setIconName(iconKey); setShowIconPicker(false); }}
                      className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all gap-1 ${
                        isSelected 
                        ? 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200' 
                        : 'hover:bg-slate-50 text-slate-500 hover:text-slate-800'
                      }`}
                      title={iconKey}
                    >
                      <IconComp className="w-5 h-5" />
                    </button>
                  );
                })}
                {filteredIcons.length === 0 && (
                  <div className="col-span-6 text-center py-4 text-slate-400 text-xs">
                    No icons found matching "{iconSearch}"
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
export {CategoryModal} ;