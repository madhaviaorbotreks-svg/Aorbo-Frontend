import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Upload, Search, X } from 'lucide-react';

// Icon library with 100+ nature, trek, and environment icons
const ICON_LIBRARY = {
  mountain: '🏔️', peak: '⛰️', hills: '🌄', valley: '🏞️', forest: '🌲', trees: '🌳', 
  leaf: '🍃', leaves: '🍂', flower: '🌸', flowers: '🌺', rose: '🌹', tulip: '🌷',
  sunflower: '🌻', cactus: '🌵', palm: '🌴', bamboo: '🎋', herb: '🌿', clover: '🍀',
  mushroom: '🍄', acorn: '🌰', pine: '🌲', oak: '🌳', maple: '🍁', cherry: '🌸',
  spring: '🌸', summer: '☀️', autumn: '🍂', winter: '❄️', monsoon: '🌧️', rain: '🌦️',
  snow: '❄️', snowflake: '❄️', ice: '🧊', frost: '❄️', wind: '💨', storm: '⛈️',
  sun: '☀️', moon: '🌙', stars: '⭐', cloud: '☁️', clouds: '☁️', rainbow: '🌈',
  lightning: '⚡', thunder: '⛈️', tornado: '🌪️', fog: '🌫️', mist: '🌫️',
  water: '💧', wave: '🌊', river: '🏞️', lake: '🏞️', ocean: '🌊', waterfall: '🌊',
  stream: '🏞️', pond: '🏞️', spring_water: '💧', drop: '💧', splash: '💦',
  bird: '🐦', eagle: '🦅', owl: '🦉', butterfly: '🦋', bee: '🐝', ladybug: '🐞',
  spider: '🕷️', ant: '🐜', caterpillar: '🐛', dragonfly: '🦗', cricket: '🦗',
  deer: '🦌', rabbit: '🐰', squirrel: '🐿️', fox: '🦊', bear: '🐻', wolf: '🐺',
  fish: '🐟', whale: '🐋', dolphin: '🐬', turtle: '🐢', frog: '🐸', snake: '🐍',
  backpack: '🎒', tent: '⛺', campfire: '🔥', compass: '🧭', map: '🗺️', flag: '🚩',
  rope: '🪢', anchor: '⚓', binoculars: '🔭', telescope: '🔭', camera: '📷',
  hiking: '🥾', boots: '🥾', hat: '🎩', cap: '🧢', sunglasses: '🕶️',
  heart: '🤍', hearts: '💕', love: '💖', romance: '💗', passion: '💘',
  climbing: '🧗', skiing: '⛷️', snowboarding: '🏂', cycling: '🚴', running: '🏃',
  swimming: '🏊', surfing: '🏄', sailing: '⛵', kayaking: '🛶', rafting: '🚣',
  knife: '🔪', axe: '🪓', hammer: '🔨', wrench: '🔧', screwdriver: '🪛',
  flashlight: '🔦', lantern: '🏮', torch: '🔥', candle: '🕯️', match: '🔥',
  apple: '🍎', banana: '🍌', orange: '🍊', grapes: '🍇', berries: '🫐',
  nuts: '🥜', seeds: '🌰', bread: '🍞', sandwich: '🥪', energy: '⚡',
  car: '🚗', bus: '🚌', truck: '🚚', motorcycle: '🏍️', bicycle: '🚲',
  train: '🚂', plane: '✈️', helicopter: '🚁', boat: '⛵', ship: '🚢',
  phone: '📱', radio: '📻', gps: '📍', satellite: '🛰️',
  signal: '📶', wifi: '📶', battery: '🔋', power: '⚡',
  star: '⭐', diamond: '💎', gem: '💎', crystal: '🔮', magic: '✨',
  sparkle: '✨', shine: '✨', bright: '☀️', light: '💡'
};

const IconSelector = ({ 
  value = '', 
  onChange, 
  placeholder = "Select an icon",
  className = "",
  disabled = false 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTab, setSelectedTab] = useState('all');

  const filteredIcons = Object.entries(ICON_LIBRARY).filter(([name, icon]) => 
    name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    icon.includes(searchTerm)
  );

  const iconCategories = {
    all: filteredIcons,
    environment: filteredIcons.filter(([name]) => 
      ['mountain', 'peak', 'hills', 'valley', 'forest', 'trees', 'leaf', 'leaves', 'flower', 'flowers', 'rose', 'tulip', 'sunflower', 'cactus', 'palm', 'bamboo', 'herb', 'clover', 'mushroom', 'acorn', 'pine', 'oak', 'maple', 'cherry'].includes(name)
    ),
    seasons: filteredIcons.filter(([name]) => 
      ['spring', 'summer', 'autumn', 'winter', 'monsoon', 'rain', 'snow', 'snowflake', 'ice', 'frost', 'wind', 'storm'].includes(name)
    ),
    animals: filteredIcons.filter(([name]) => 
      ['bird', 'eagle', 'owl', 'butterfly', 'bee', 'ladybug', 'spider', 'ant', 'caterpillar', 'dragonfly', 'cricket', 'deer', 'rabbit', 'squirrel', 'fox', 'bear', 'wolf', 'fish', 'whale', 'dolphin', 'turtle', 'frog', 'snake'].includes(name)
    ),
    trekking: filteredIcons.filter(([name]) => 
      ['backpack', 'tent', 'campfire', 'compass', 'map', 'flag', 'rope', 'anchor', 'binoculars', 'telescope', 'camera', 'hiking', 'boots', 'hat', 'cap', 'sunglasses'].includes(name)
    ),
    adventure: filteredIcons.filter(([name]) => 
      ['climbing', 'skiing', 'snowboarding', 'cycling', 'running', 'swimming', 'surfing', 'sailing', 'kayaking', 'rafting'].includes(name)
    )
  };

  const handleIconSelect = (iconName, iconEmoji) => {
    onChange(iconEmoji);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Instead of converting to base64, pass the file object
      onChange(file);
      setIsOpen(false);
    }
  };

  const getCurrentIcon = () => {
    if (!value) return null;
    
    // Check if it's a file object
    if (value instanceof File) {
      return { type: 'file', value: value };
    }
    
    const iconEntry = Object.entries(ICON_LIBRARY).find(([name, emoji]) => emoji === value);
    if (iconEntry) {
      return { type: 'emoji', value: value, name: iconEntry[0] };
    }
    
    if (value.startsWith('data:image/')) {
      return { type: 'image', value: value };
    }
    
    if (value.startsWith('http')) {
      return { type: 'url', value: value };
    }
    
    return { type: 'unknown', value: value };
  };

  const currentIcon = getCurrentIcon();

  return (
    <div className={`space-y-2 ${className}`}>
      <Label>Icon Image</Label>
      
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="w-full justify-start"
            disabled={disabled}
          >
            {currentIcon ? (
              <div className="flex items-center gap-2">
                {currentIcon.type === 'emoji' ? (
                  <span className="text-lg">{currentIcon.value}</span>
                ) : currentIcon.type === 'file' ? (
                  <div className="h-4 w-4 bg-gray-200 rounded flex items-center justify-center">
                    <span className="text-xs">📁</span>
                  </div>
                ) : (
                  <img 
                    src={currentIcon.value} 
                    alt="Selected icon" 
                    className="h-4 w-4 object-contain"
                  />
                )}
                <span className="truncate">
                  {currentIcon.type === 'emoji' ? currentIcon.name : 
                   currentIcon.type === 'file' ? currentIcon.value.name : 'Custom Icon'}
                </span>
              </div>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
          </Button>
        </DialogTrigger>
        
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Choose Icon</DialogTitle>
          </DialogHeader>
          
          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="environment">Nature</TabsTrigger>
              <TabsTrigger value="seasons">Seasons</TabsTrigger>
              <TabsTrigger value="trekking">Trekking</TabsTrigger>
              <TabsTrigger value="animals">Animals</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search icons..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <ScrollArea className="h-64">
                <div className="grid grid-cols-8 gap-2 p-2">
                  {iconCategories.all.map(([name, emoji]) => (
                    <Button
                      key={name}
                      variant="ghost"
                      size="sm"
                      className="h-12 w-12 p-0 hover:bg-muted"
                      onClick={() => handleIconSelect(name, emoji)}
                      title={name}
                    >
                      <span className="text-lg">{emoji}</span>
                    </Button>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="environment" className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search nature icons..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <ScrollArea className="h-64">
                <div className="grid grid-cols-8 gap-2 p-2">
                  {iconCategories.environment.map(([name, emoji]) => (
                    <Button
                      key={name}
                      variant="ghost"
                      size="sm"
                      className="h-12 w-12 p-0 hover:bg-muted"
                      onClick={() => handleIconSelect(name, emoji)}
                      title={name}
                    >
                      <span className="text-lg">{emoji}</span>
                    </Button>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="seasons" className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search season icons..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <ScrollArea className="h-64">
                <div className="grid grid-cols-8 gap-2 p-2">
                  {iconCategories.seasons.map(([name, emoji]) => (
                    <Button
                      key={name}
                      variant="ghost"
                      size="sm"
                      className="h-12 w-12 p-0 hover:bg-muted"
                      onClick={() => handleIconSelect(name, emoji)}
                      title={name}
                    >
                      <span className="text-lg">{emoji}</span>
                    </Button>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="trekking" className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search trekking icons..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <ScrollArea className="h-64">
                <div className="grid grid-cols-8 gap-2 p-2">
                  {iconCategories.trekking.map(([name, emoji]) => (
                    <Button
                      key={name}
                      variant="ghost"
                      size="sm"
                      className="h-12 w-12 p-0 hover:bg-muted"
                      onClick={() => handleIconSelect(name, emoji)}
                      title={name}
                    >
                      <span className="text-lg">{emoji}</span>
                    </Button>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="animals" className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search animal icons..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <ScrollArea className="h-64">
                <div className="grid grid-cols-8 gap-2 p-2">
                  {iconCategories.animals.map(([name, emoji]) => (
                    <Button
                      key={name}
                      variant="ghost"
                      size="sm"
                      className="h-12 w-12 p-0 hover:bg-muted"
                      onClick={() => handleIconSelect(name, emoji)}
                      title={name}
                    >
                      <span className="text-lg">{emoji}</span>
                    </Button>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
          
          <div className="border-t pt-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Or Upload Custom Icon</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  className="flex-1"
                />
                <Button variant="outline" size="sm">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Upload an icon image (max 5MB). Supported formats: JPG, PNG, WebP
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {currentIcon && (
        <div className="mt-2">
          <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
            {currentIcon.type === 'emoji' ? (
              <span className="text-lg">{currentIcon.value}</span>
            ) : currentIcon.type === 'file' ? (
              <div className="h-6 w-6 bg-gray-200 rounded flex items-center justify-center">
                <span className="text-sm">📁</span>
              </div>
            ) : (
              <img 
                src={currentIcon.value} 
                alt="Selected icon" 
                className="h-6 w-6 object-contain"
              />
            )}
            <span className="text-sm text-muted-foreground">
              {currentIcon.type === 'emoji' ? currentIcon.name : 
               currentIcon.type === 'file' ? currentIcon.value.name : 'Custom Icon'}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange('')}
              className="ml-auto h-6 w-6 p-0"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )}
      
      <p className="text-xs text-muted-foreground">
        Choose from 100+ predefined icons or upload your own
      </p>
    </div>
  );
};

export default IconSelector;
