import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Filter } from 'lucide-react';
import { SearchableCombobox, ComboboxOption } from '@/components/ui/searchable-combobox';

interface Filters {
  relation: string;
  year: string;
  event: string;
  tag: string;
}

interface FilterBarProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({ filters, onFiltersChange }) => {
  const relationOptions: ComboboxOption[] = [
    { value: 'Father', label: 'Father' },
    { value: 'Mother', label: 'Mother' },
    { value: 'Grandfather', label: 'Grandfather' },
    { value: 'Grandmother', label: 'Grandmother' },
    { value: 'Son', label: 'Son' },
    { value: 'Daughter', label: 'Daughter' },
    { value: 'Brother', label: 'Brother' },
    { value: 'Sister', label: 'Sister' },
    { value: 'Uncle', label: 'Uncle' },
    { value: 'Aunt', label: 'Aunt' },
    { value: 'Cousin', label: 'Cousin' },
    { value: 'Self', label: 'Self' },
  ];

  const eventOptions: ComboboxOption[] = [
    { value: 'Birth', label: 'Birth' },
    { value: 'Wedding', label: 'Wedding' },
    { value: 'Upanayan', label: 'Upanayan' },
    { value: 'Shraddh', label: 'Shraddh' },
    { value: 'Tripindi', label: 'Tripindi' },
    { value: 'Graduation', label: 'Graduation' },
    { value: 'Achievement', label: 'Achievement' },
    { value: 'Festival', label: 'Festival' },
    { value: 'Celebration', label: 'Celebration' },
    { value: 'Travel', label: 'Travel' },
    { value: 'Ceremony', label: 'Ceremony' },
    { value: 'Other', label: 'Other' },
  ];

  const tagOptions: ComboboxOption[] = [
    { value: 'ritual', label: 'Ritual' },
    { value: 'ceremony', label: 'Ceremony' },
    { value: 'celebration', label: 'Celebration' },
    { value: 'family', label: 'Family' },
    { value: 'wedding', label: 'Wedding' },
    { value: 'achievement', label: 'Achievement' },
    { value: 'education', label: 'Education' },
    { value: 'travel', label: 'Travel' },
    { value: 'festival', label: 'Festival' },
    { value: 'tradition', label: 'Tradition' },
  ];

  const currentYear = new Date().getFullYear();
  const yearOptions: ComboboxOption[] = Array.from({ length: 50 }, (_, i) => {
    const year = (currentYear - i).toString();
    return { value: year, label: year };
  });

  const updateFilter = (key: keyof Filters, value: string) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
  };

  const clearFilter = (key: keyof Filters) => {
    updateFilter(key, '');
  };

  const clearAllFilters = () => {
    onFiltersChange({
      relation: '',
      year: '',
      event: '',
      tag: ''
    });
  };

  const activeFiltersCount = Object.values(filters).filter(value => value !== '').length;

  return (
    <div className="space-y-3 mb-4">
      {/* Filter Controls */}
      <div className="flex flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filters:</span>
        </div>

        {/* Family Member Filter */}
        <SearchableCombobox
          options={relationOptions}
          value={filters.relation}
          onValueChange={(value) => updateFilter('relation', value)}
          placeholder="Family Member"
          searchPlaceholder="Search family members..."
          emptyText="No family member found."
          className="w-[180px]"
          enableTransliteration={true}
          transliterationLang="hi"
        />

        {/* Year Filter */}
        <SearchableCombobox
          options={yearOptions}
          value={filters.year}
          onValueChange={(value) => updateFilter('year', value)}
          placeholder="Year"
          searchPlaceholder="Search year..."
          emptyText="No year found."
          className="w-[140px]"
          enableTransliteration={false}
        />

        {/* Event Filter */}
        <SearchableCombobox
          options={eventOptions}
          value={filters.event}
          onValueChange={(value) => updateFilter('event', value)}
          placeholder="Event Type"
          searchPlaceholder="Search events..."
          emptyText="No event found."
          className="w-[160px]"
          enableTransliteration={true}
          transliterationLang="hi"
        />

        {/* Tag Filter */}
        <SearchableCombobox
          options={tagOptions}
          value={filters.tag}
          onValueChange={(value) => updateFilter('tag', value)}
          placeholder="Tag"
          searchPlaceholder="Search tags..."
          emptyText="No tag found."
          className="w-[140px]"
          enableTransliteration={true}
          transliterationLang="hi"
        />

        {/* Clear All Button */}
        {activeFiltersCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearAllFilters}
            className="text-muted-foreground"
          >
            Clear All ({activeFiltersCount})
          </Button>
        )}
      </div>

      {/* Active Filters Display */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {filters.relation && (
            <Badge variant="secondary" className="gap-1">
              Family: {filters.relation}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 hover:bg-transparent"
                onClick={() => clearFilter('relation')}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}
          
          {filters.year && (
            <Badge variant="secondary" className="gap-1">
              Year: {filters.year}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 hover:bg-transparent"
                onClick={() => clearFilter('year')}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}
          
          {filters.event && (
            <Badge variant="secondary" className="gap-1">
              Event: {filters.event}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 hover:bg-transparent"
                onClick={() => clearFilter('event')}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}
          
          {filters.tag && (
            <Badge variant="secondary" className="gap-1">
              Tag: {filters.tag}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 hover:bg-transparent"
                onClick={() => clearFilter('tag')}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}
        </div>
      )}
    </div>
  );
};

export default FilterBar;