import React, { useState } from 'react';
import { ReactTransliterate } from 'react-transliterate';
import 'react-transliterate/dist/index.css';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Languages, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TransliterateInputProps {
  value: string;
  onChange: (value: string) => void;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  onClear?: () => void; // Called when clear button is clicked
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  defaultHindiMode?: boolean; // Enable Hindi mode by default
  showClearButton?: boolean; // Show clear button when value exists
}

export const TransliterateInput: React.FC<TransliterateInputProps> = ({
  value,
  onChange,
  onKeyDown,
  onClear,
  placeholder = 'Search...',
  className,
  disabled = false,
  defaultHindiMode = true, // Hindi mode enabled by default
  showClearButton = true // Show clear button by default
}) => {
  const [isHindiMode, setIsHindiMode] = useState(defaultHindiMode);

  const toggleHindiMode = () => {
    setIsHindiMode(!isHindiMode);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onChange('');
    if (onClear) {
      onClear();
    }
  };

  return (
    <div className="relative flex items-center w-full">
      {isHindiMode ? (
        <div className="flex-1 relative">
          <ReactTransliterate
            value={value}
            onChangeText={(text) => onChange(text)}
            lang="hi"
            enabled={isHindiMode}
            placeholder={placeholder}
            className={cn(
              'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
              className
            )}
            onKeyDown={onKeyDown}
            disabled={disabled}
            containerClassName="w-full"
            // Custom styles for suggestions dropdown
            renderComponent={(props) => (
              <div className="relative w-full">
                <input {...props} />
              </div>
            )}
          />
        </div>
      ) : (
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className={className}
          disabled={disabled}
        />
      )}

      {/* Clear Button - shown when value exists */}
      {showClearButton && value && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-16 h-6 w-6 flex items-center justify-center rounded-full hover:bg-gray-200 z-10"
          title="Clear"
        >
          <X className="h-4 w-4 text-gray-400 hover:text-gray-600" />
        </button>
      )}

      {/* Toggle Button */}
      <Button
        type="button"
        variant={isHindiMode ? 'glassmorphic' : 'glassmorphic'}
        size="sm"
        onClick={toggleHindiMode}
        className={cn(
          'absolute right-2 h-7 px-2 z-10',
          isHindiMode ? 'bg-teal-700 hover:bg-teal-700 text-white rounded-xl' : 'bg-background border-gray-300 hover:bg-gray-100'
        )}
        title={isHindiMode ? 'Switch to English' : 'Switch to Hindi'}
      >
        <Languages className="h-4 w-4" />
        <span className="ml-1 text-xs font-medium">
          {isHindiMode ? 'हि' : 'En'}
        </span>
      </Button>
    </div>
  );
};
