import React, { useState } from 'react';
import { ReactTransliterate } from 'react-transliterate';
import 'react-transliterate/dist/index.css';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Languages } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TransliterateTextareaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  defaultHindiMode?: boolean;
  rows?: number;
}

export const TransliterateTextarea: React.FC<TransliterateTextareaProps> = ({
  value,
  onChange,
  placeholder = 'Enter text...',
  className,
  disabled = false,
  defaultHindiMode = true,
  rows = 8
}) => {
  const [isHindiMode, setIsHindiMode] = useState(defaultHindiMode);

  const toggleHindiMode = () => {
    setIsHindiMode(!isHindiMode);
  };

  return (
    <div className="relative w-full">
      {isHindiMode ? (
        <ReactTransliterate
          value={value}
          onChangeText={(text) => onChange(text)}
          lang="hi"
          enabled={isHindiMode}
          placeholder={placeholder}
          disabled={disabled}
          containerClassName="w-full"
          renderComponent={(props) => (
            <textarea
              {...props}
              rows={rows}
              className={cn(
                'flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none',
                className
              )}
            />
          )}
        />
      ) : (
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={className}
          disabled={disabled}
          rows={rows}
        />
      )}

      {/* Toggle Button */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={toggleHindiMode}
        className={cn(
          'absolute top-2 right-2 h-7 px-2 z-10',
          isHindiMode ? 'bg-teal-700 hover:bg-teal-600 text-white border-teal-700' : 'bg-background border-gray-300 hover:bg-gray-100'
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
