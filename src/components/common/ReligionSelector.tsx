import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useReligion, Religion } from '@/contexts/ReligionContext';
import { useThemeColors } from '@/hooks/useThemeColors';

interface ReligionOption {
  id: Religion;
  name: string;
  icon: string;
  description: string;
}

const religionOptions: ReligionOption[] = [
  { id: 'hindu', name: 'Hindu', icon: '', description: 'Sanatana Dharma traditions' },
  { id: 'muslim', name: 'Muslim', icon: '', description: 'Islamic faith and heritage' },
  { id: 'sikh', name: 'Sikh', icon: '', description: 'Sikh Dharma and Guru teachings' },
  { id: 'christian', name: 'Christian', icon: '', description: 'Christian faith and traditions' },
  { id: 'buddhist', name: 'Buddhist', icon: '', description: 'Buddhist teachings and heritage' },
  { id: 'jain', name: 'Jain', icon: '', description: 'Jain philosophy and traditions' },
  { id: 'parsi', name: 'Parsi', icon: '', description: 'Zoroastrian faith and culture' },
  { id: 'tribal', name: 'Tribal', icon: '', description: 'Indigenous traditions and wisdom' },
  { id: 'bahai', name: "Bahá'í", icon: '', description: 'Unity in diversity and service' },
];

interface ReligionSelectorProps {
  className?: string;
  showDescription?: boolean;
}

const ReligionSelector: React.FC<ReligionSelectorProps> = ({ 
  className = '', 
  showDescription = true 
}) => {
  const { religion, setReligion, adaptation } = useReligion();
  
  // Apply theme colors when religion changes
  useThemeColors(religion);

  const currentReligion = religionOptions.find(r => r.id === religion);

  const handleReligionChange = (newReligion: Religion) => {
    setReligion(newReligion);
    
    // Optional: Show toast notification
    // toast({
    //   title: "Religion Updated",
    //   description: `Switched to ${religionOptions.find(r => r.id === newReligion)?.name} portal`,
    // });
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">
          Select Your Faith
        </label>
        {currentReligion && (
          <Badge variant="outline" className="text-xs">
            Current
          </Badge>
        )}
      </div>
      
      <Select
        value={religion}
        onValueChange={handleReligionChange}
        aria-label="Select your religion"
        aria-describedby="religion-help"
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Choose your faith">
            {currentReligion && currentReligion.name}
          </SelectValue>
        </SelectTrigger>
        
        <SelectContent>
          {religionOptions.map((option) => (
            <SelectItem
              key={option.id}
              value={option.id}
              aria-label={`${option.name} - ${option.description}`}
            >
              <div className="flex flex-col py-1">
                <span className="font-medium">{option.name}</span>
                {showDescription && (
                  <span className="text-xs text-foreground/70">
                    {option.description}
                  </span>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Help text for screen readers */}
      <p id="religion-help" className="sr-only">
        Selecting your religion will customize the interface, terminology, and content 
        to match your faith traditions. This affects dashboard widgets, ceremony names, 
        and cultural adaptations throughout the application.
      </p>

      {/* Current adaptation display */}
      {adaptation && (
        <div className="mt-2 p-2 bg-secondary/30 rounded-lg">
          <p className="text-sm text-foreground font-medium">{adaptation.greeting}</p>
          <div className="text-xs text-muted-foreground mt-1 space-y-1">
            <p>Family Tree: {adaptation.terminology.familyTree}</p>
            <p>Religious Guide: {adaptation.terminology.religiousGuide}</p>
            <p>Ceremonies: {adaptation.terminology.ceremony}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReligionSelector;