import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import IconSelector from '@/components/ui/icon-selector';

const IconSelectorTest = () => {
  const [selectedIcon, setSelectedIcon] = React.useState('');

  return (
    <div className="p-8">
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Icon Selector Test</CardTitle>
        </CardHeader>
        <CardContent>
          <IconSelector
            value={selectedIcon}
            onChange={setSelectedIcon}
            placeholder="Choose an icon"
          />
          
          {selectedIcon && (
            <div className="mt-4 p-4 bg-muted rounded-md">
              <h3 className="font-medium mb-2">Selected Icon:</h3>
              <div className="flex items-center gap-2">
                {selectedIcon.startsWith('data:image/') || selectedIcon.startsWith('http') ? (
                  <img src={selectedIcon} alt="Custom icon" className="h-8 w-8 object-contain" />
                ) : (
                  <span className="text-2xl">{selectedIcon}</span>
                )}
                <span className="text-sm text-muted-foreground">
                  {selectedIcon.startsWith('data:image/') || selectedIcon.startsWith('http') 
                    ? 'Custom Upload' 
                    : 'Predefined Icon'
                  }
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default IconSelectorTest;








