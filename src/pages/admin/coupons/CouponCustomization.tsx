import React, { useState } from 'react';
import { Palette, Type, Maximize, Sparkles, RefreshCcw, Image as ImageIcon, Trash2, Info } from 'lucide-react';
import { CouponStyling, DEFAULT_COUPON_STYLING } from '../../../Type/CouponTypes';

const ensureHex = (color: string) => {
  if (!color) return '#000000';
  if (color.startsWith('#')) return color;
  
  if (color.startsWith('rgb')) {
    const values = color.match(/\d+/g);
    if (values && values.length >= 3) {
      const r = Number.parseInt(values[0]).toString(16).padStart(2, '0');
      const g = Number.parseInt(values[1]).toString(16).padStart(2, '0');
      const b = Number.parseInt(values[2]).toString(16).padStart(2, '0');
      return `#${r}${g}${b}`.toUpperCase();
    }
  }
  return '#000000';
};

const TabButton = ({ id, activeTab, setActiveTab, icon: Icon, label }: { id: any, activeTab: any, setActiveTab: any, icon: any, label: string }) => (
  <button
    onClick={() => setActiveTab(id)}
    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
      activeTab === id 
        ? 'bg-orange-500 text-white shadow-md' 
        : 'bg-white text-gray-500 hover:bg-gray-100 border border-gray-100'
    }`}
  >
    <Icon size={16} />
    {label}
  </button>
);

const ColorInput = ({ label, value, onChange, fallback = '#FFFFFF' }: any) => (
  <div className="space-y-1">
    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-tight">{label}</label>
    <div className="flex items-center gap-2">
      <div className="relative w-8 h-8 rounded-lg overflow-hidden border border-gray-200 cursor-pointer shadow-sm group">
        <input
          type="color"
          value={ensureHex(value || fallback)}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer scale-150"
        />
        <div className="w-full h-full" style={{ backgroundColor: value || fallback }}></div>
      </div>
      <input 
        type="text" 
        value={value || ''} 
        onChange={(e) => onChange(e.target.value)}
        className="text-xs font-mono uppercase bg-transparent w-20 p-1 border-b border-gray-200 focus:border-orange-500 outline-none"
      />
    </div>
  </div>
);

interface CouponCustomizationProps {
  styling: CouponStyling;
  onStylingChange: (styling: CouponStyling) => void;
  couponCode: string;
  discountValue: number;
  discountMode: string;
}

export const CouponCustomization: React.FC<CouponCustomizationProps> = ({
  styling,
  onStylingChange,
  couponCode,
  discountValue,
  discountMode
}) => {
  const [activeTab, setActiveTab] = useState<'colors' | 'dimensions' | 'effects'>('colors');

  const updateColors = (key: string, value: string | number) => {
    onStylingChange({
      ...styling,
      colors: { ...styling.colors, [key]: value }
    });
  };

  const updateDimensions = (key: string, value: number) => {
    onStylingChange({
      ...styling,
      dimensions: { ...styling.dimensions, [key]: value }
    });
  };

  const updateEffect = (key: string, value: any) => {
    onStylingChange({
      ...styling,
      [key]: value
    });
  };

  const resetToDefault = () => {
    onStylingChange(DEFAULT_COUPON_STYLING);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <TabButton id="colors" activeTab={activeTab} setActiveTab={setActiveTab} icon={Palette} label="Colors" />
          <TabButton id="dimensions" activeTab={activeTab} setActiveTab={setActiveTab} icon={Maximize} label="Size" />
          <TabButton id="effects" activeTab={activeTab} setActiveTab={setActiveTab} icon={Sparkles} label="Effects" />
        </div>
        <button 
          onClick={resetToDefault}
          className="p-2 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-full transition-colors group"
          title="Reset to Default"
        >
          <RefreshCcw size={18} className="group-active:rotate-180 transition-transform duration-500" />
        </button>
      </div>

      <div className="bg-white/50 backdrop-blur-sm rounded-2xl border border-gray-100 py-6 px-6 shadow-sm">
        {/* Colors Tab */}
        {activeTab === 'colors' && (
          <div className="space-y-6 animate-fadeIn">
            <section>
              <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                <div className="w-1 h-3 bg-orange-500 rounded-full"></div> Background & Gradients
              </h4>
              <div className="grid grid-cols-2 gap-6">
                <ColorInput label="Primary BG" value={styling.colors.primaryBgColor} onChange={(val: any) => updateColors('primaryBgColor', val)} />
                <ColorInput label="Secondary BG" value={styling.colors.secondaryBgColor} onChange={(val: any) => updateColors('secondaryBgColor', val)} />
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-2">Gradient Angle ({styling.colors.gradientAngle}°)</label>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    value={styling.colors.gradientAngle || 135}
                    onChange={(e) => updateColors('gradientAngle', Number.parseInt(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
                  />
                </div>
              </div>
            </section>

            <section>
              <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                <div className="w-1 h-3 bg-blue-500 rounded-full"></div> Typography Colors
              </h4>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                <ColorInput label="Title" value={styling.colors.titleColor} onChange={(val: any) => updateColors('titleColor', val)} />
                <ColorInput label="Subtitle" value={styling.colors.subtitleColor} onChange={(val: any) => updateColors('subtitleColor', val)} />
                <ColorInput label="Coupon Code" value={styling.colors.codeColor} onChange={(val: any) => updateColors('codeColor', val)} />
                <ColorInput label="Side Text" value={styling.colors.sideTextColor} onChange={(val: any) => updateColors('sideTextColor', val)} />
                <ColorInput label="Discount" value={styling.colors.discountValueColor} onChange={(val: any) => updateColors('discountValueColor', val)} />
                <ColorInput label="Offer Text" value={styling.colors.offerTextColor} onChange={(val: any) => updateColors('offerTextColor', val)} />
              </div>
            </section>

            <section>
              <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                <div className="w-1 h-3 bg-purple-500 rounded-full"></div> UI Accents & Branding
              </h4>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                <ColorInput label="Container" value={styling.colors.codeContainerBg} onChange={(val: string) => updateColors('codeContainerBg', val)} />
                <ColorInput label="Border" value={styling.colors.borderColor} onChange={(val: string) => updateColors('borderColor', val)} />
                <ColorInput label="Accent" value={styling.colors.accentColor} onChange={(val: string) => updateColors('accentColor', val)} />
                <ColorInput label="Shadow Color" value={styling.shadowColor} onChange={(val: string) => updateEffect('shadowColor', val)} />
              </div>
            </section>
          </div>
        )}

        {/* Dimensions Tab */}
        {activeTab === 'dimensions' && (
          <div className="space-y-6 animate-fadeIn">
            <section>
              <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                <div className="w-1 h-3 bg-green-500 rounded-full"></div> Ticket Sizing
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ticketWidth" className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Width ({styling.dimensions.ticketWidth}px)</label>
                  <input
                    id="ticketWidth"
                    type="number"
                    min="200"
                    max="600"
                    value={styling.dimensions.ticketWidth}
                    onChange={(e) => updateDimensions('ticketWidth', Number.parseInt(e.target.value))}
                    className="w-full text-sm p-2 border border-gray-100 rounded-lg focus:ring-1 focus:ring-orange-500 outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ticketHeight" className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Height ({styling.dimensions.ticketHeight}px)</label>
                  <input
                    id="ticketHeight"
                    type="number"
                    min="100"
                    max="400"
                    value={styling.dimensions.ticketHeight || 180}
                    onChange={(e) => updateDimensions('ticketHeight', Number.parseInt(e.target.value))}
                    className="w-full text-sm p-2 border border-gray-100 rounded-lg focus:ring-1 focus:ring-orange-500 outline-none"
                  />
                </div>
              </div>
            </section>

            <section>
              <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                <div className="w-1 h-3 bg-indigo-500 rounded-full"></div> Dynamic Font Sizing
              </h4>
              <div className="space-y-4">
                {[
                  { label: 'Title Size', key: 'titleFontSize', min: 6, max: 20 },
                  { label: 'Subtitle Size', key: 'subtitleFontSize', min: 6, max: 16 },
                  { label: 'Code Size', key: 'codeFontSize', min: 8, max: 18 },
                  { label: 'Discount Value', key: 'discountValueFontSize', min: 10, max: 24 },
                ].map((row) => (
                  <div key={row.key}>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[10px] font-bold text-gray-500 uppercase">{row.label}</label>
                      <span className="text-[10px] font-mono text-orange-500">{styling.dimensions[row.key as keyof typeof styling.dimensions]}pt</span>
                    </div>
                    <input
                      type="range"
                      min={row.min}
                      max={row.max}
                      step="0.5"
                      value={styling.dimensions[row.key as keyof typeof styling.dimensions]}
                      onChange={(e) => updateDimensions(row.key, Number.parseFloat(e.target.value))}
                      className="w-full h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-orange-500"
                    />
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                <div className="w-1 h-3 bg-yellow-500 rounded-full"></div> Advanced Layout
              </h4>
              <div className="space-y-4">
                {[
                  { label: 'Corner Radius', key: 'cornerRadius', min: 0, max: 50 },
                  { label: 'Padding', key: 'padding', min: 0, max: 40 },
                  { label: 'Cutout Size', key: 'sideCircleDiameter', min: 10, max: 60 },
                  { label: 'Side Text Pos', key: 'sideTextPosition', min: -50, max: 50 },
                ].map((row) => (
                  <div key={row.key}>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[10px] font-bold text-gray-500 uppercase">{row.label}</label>
                      <span className="text-[10px] font-mono text-yellow-600">{styling.dimensions[row.key as keyof typeof styling.dimensions]}px</span>
                    </div>
                    <input
                      type="range"
                      min={row.min}
                      max={row.max}
                      value={styling.dimensions[row.key as keyof typeof styling.dimensions]}
                      onChange={(e) => updateDimensions(row.key, Number.parseInt(e.target.value))}
                      className="w-full h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Effects Tab */}
        {activeTab === 'effects' && (
          <div className="space-y-6 animate-fadeIn">
            <section>
              <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Type size={14} className="text-indigo-500" /> Typography & Weight
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fontFamilySel" className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Font Family</label>
                  <select
                    id="fontFamilySel"
                    value={styling.fontFamily}
                    onChange={(e) => updateEffect('fontFamily', e.target.value)}
                    className="w-full text-sm p-2 border border-gray-100 rounded-lg outline-none focus:ring-1 focus:ring-orange-500"
                  >
                    <option value="Poppins, sans-serif">Poppins</option>
                    <option value="Inter, system-ui, sans-serif">Inter</option>
                    <option value="Roboto, sans-serif">Roboto</option>
                    <option value="'Archivo Black', sans-serif">Archivo Black</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="fontWeightSel" className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Weight</label>
                  <select
                    id="fontWeightSel"
                    value={styling.fontWeight}
                    onChange={(e) => updateEffect('fontWeight', e.target.value)}
                    className="w-full text-sm p-2 border border-gray-100 rounded-lg outline-none focus:ring-1 focus:ring-orange-500 text-capitalize"
                  >
                    <option value="light">Light</option>
                    <option value="normal">Normal</option>
                    <option value="medium">Medium</option>
                    <option value="semibold">Semibold</option>
                    <option value="bold">Bold</option>
                  </select>
                </div>
              </div>
            </section>

            <section className="bg-orange-50/50 p-4 rounded-xl border border-orange-100/50">
              <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                <ImageIcon size={14} className="text-orange-500" /> Brand Identity (Logo)
              </h4>
              <div className="space-y-4">
                <div className="flex items-center justify-center border-2 border-dashed border-gray-200 rounded-xl p-4 transition-colors hover:border-orange-200 bg-white">
                  {styling.imageUrl ? (
                    <div className="relative group">
                      <img src={styling.imageUrl} alt="Logo" className="h-16 w-32 object-contain" />
                      <button 
                        onClick={() => updateEffect('imageUrl', '')}
                        className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center gap-2 cursor-pointer w-full">
                      <div className="p-3 bg-orange-50 rounded-full text-orange-500">
                        <ImageIcon size={20} />
                      </div>
                      <span className="text-xs font-bold text-gray-500">Click to upload Logo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => updateEffect('imageUrl', reader.result as string);
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[10px] font-bold">URL</span>
                  <input
                    type="text"
                    value={styling.imageUrl || ''}
                    onChange={(e) => updateEffect('imageUrl', e.target.value)}
                    placeholder="https://..."
                    className="w-full text-xs pl-12 pr-4 py-2 bg-white border border-gray-100 rounded-lg outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
              </div>
            </section>

            <section className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="patternType" className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Background Pattern</label>
                <select
                  id="patternType"
                  value={styling.pattern}
                  onChange={(e) => updateEffect('pattern', e.target.value)}
                  className="w-full text-sm p-2 border border-blue-100 bg-blue-50/30 rounded-lg outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="none">None</option>
                  <option value="dots">Polka Dots</option>
                  <option value="stripes">Diagonal Stripes</option>
                  <option value="waves">Ocean Waves</option>
                  <option value="grid">Tech Grid</option>
                </select>
              </div>
              <div>
                <label htmlFor="animationType" className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Animation Effect</label>
                <select
                  id="animationType"
                  value={styling.animationType}
                  onChange={(e) => updateEffect('animationType', e.target.value)}
                  className="w-full text-sm p-2 border border-purple-100 bg-purple-50/30 rounded-lg outline-none focus:ring-1 focus:ring-purple-500"
                >
                  <option value="none">Static</option>
                  <option value="pulse">Soft Pulse</option>
                  <option value="bounce">Bounce Playful</option>
                  <option value="glow">Inner Glow</option>
                </select>
              </div>
            </section>

            <section className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label htmlFor="range-pattern-opacity" className="text-[10px] font-bold text-gray-500 uppercase">Pattern Opacity</label>
                    <span className="text-[10px] font-mono text-blue-600">{Math.round((styling.patternOpacity || 0.1) * 100)}%</span>
                  </div>
                  <input
                    id="range-pattern-opacity"
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={styling.patternOpacity || 0.1}
                    onChange={(e) => updateEffect('patternOpacity', Number.parseFloat(e.target.value))}
                    className="w-full h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label htmlFor="range-shadow-blur" className="text-[10px] font-bold text-gray-500 uppercase">Shadow Blur</label>
                    <span className="text-[10px] font-mono text-purple-600">{styling.shadowBlur || 10}px</span>
                  </div>
                  <input
                    id="range-shadow-blur"
                    type="range"
                    min="0"
                    max="50"
                    value={styling.shadowBlur || 10}
                    onChange={(e) => updateEffect('shadowBlur', Number.parseInt(e.target.value))}
                    className="w-full h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />
                </div>
            </section>
          </div>
        )}
      </div>

      <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100/50 flex gap-3">
        <Info size={16} className="text-blue-500 shrink-0 mt-0.5" />
        <p className="text-[11px] text-blue-700 leading-relaxed font-medium">
          Changes are reflected instantly in the design preview on the right. Styles will be persisted as part of the coupon's dynamic configuration.
        </p>
      </div>
    </div>
  );
};
