import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Filter, X, Search, Loader2 } from 'lucide-react';

interface FilterSidebarProps {
  filters: {
    fatherName: string;
    grandfatherName: string;
    otherKnownMember: string;
    gotra: string;
    ritualDate: string;
    whoseRitual: string;
    ritualType: string;
  };
  onFiltersChange: (filters: FilterSidebarProps['filters']) => void;
  onSearch?: () => void;
  isSearching?: boolean;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  filters,
  onFiltersChange,
  onSearch,
  isSearching = false
}) => {
  const updateFilter = (key: keyof typeof filters, value: string) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const clearFilter = (key: keyof typeof filters) => {
    onFiltersChange({ ...filters, [key]: '' });
  };

  const clearAllFilters = () => {
    onFiltersChange({
      fatherName: '',
      grandfatherName: '',
      otherKnownMember: '',
      gotra: '',
      ritualDate: '',
      whoseRitual: '',
      ritualType: ''
    });
    // Trigger search to reset results when clearing all filters
    if (onSearch) {
      setTimeout(() => onSearch(), 0);
    }
  };

  const handleSearch = () => {
    if (onSearch) {
      onSearch();
    }
  };

  // Handle Enter key in inputs to trigger search
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && onSearch) {
      onSearch();
    }
  };

  const activeFilters = Object.entries(filters).filter(([_, value]) => value !== '');

  return (
    <div className="w-80 border-r bg-card p-3 flex-shrink-0">
      <Card className="shadow-none border-0">
        <CardHeader className="pb-2 px-3 pt-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Filter className="h-4 w-4" />
            Search Filters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 px-3 pb-3">
          {/* Father's Name */}
          <div className="space-y-1">
            <label className="text-xs font-medium">Father's Name</label>
            <Input
              placeholder="Enter father's name..."
              value={filters.fatherName}
              onChange={(e) => updateFilter('fatherName', e.target.value)}
              onKeyDown={handleKeyDown}
              className="h-8 text-sm"
            />
          </div>

          {/* Grandfather's Name */}
          <div className="space-y-1">
            <label className="text-xs font-medium">Grandfather's Name</label>
            <Input
              placeholder="Enter grandfather's name..."
              value={filters.grandfatherName}
              onChange={(e) => updateFilter('grandfatherName', e.target.value)}
              onKeyDown={handleKeyDown}
              className="h-8 text-sm"
            />
          </div>

          {/* Other Known Member */}
          <div className="space-y-1">
            <label className="text-xs font-medium">Other Known Member</label>
            <Input
              placeholder="Enter other family member name..."
              value={filters.otherKnownMember}
              onChange={(e) => updateFilter('otherKnownMember', e.target.value)}
              onKeyDown={handleKeyDown}
              className="h-8 text-sm"
            />
          </div>

          {/* Gotra */}
          <div className="space-y-1">
            <label className="text-xs font-medium">Gotra</label>
            <Input
              placeholder="Enter gotra..."
              value={filters.gotra}
              onChange={(e) => updateFilter('gotra', e.target.value)}
              onKeyDown={handleKeyDown}
              className="h-8 text-sm"
            />
          </div>

          {/* Date of Ritual */}
          <div className="space-y-1">
            <label className="text-xs font-medium">Date of Ritual (Estimated)</label>
            <Input
              type="date"
              value={filters.ritualDate}
              onChange={(e) => updateFilter('ritualDate', e.target.value)}
              onKeyDown={handleKeyDown}
              className="h-8 text-sm"
            />
          </div>

          {/* Whose Ritual */}
          <div className="space-y-1">
            <label className="text-xs font-medium">Whose Ritual</label>
            <Input
              placeholder="Enter name for whom ritual was..."
              value={filters.whoseRitual}
              onChange={(e) => updateFilter('whoseRitual', e.target.value)}
              onKeyDown={handleKeyDown}
              className="h-8 text-sm"
            />
          </div>

          {/* Ritual Type */}
          <div className="space-y-1">
            <label className="text-xs font-medium">Ritual Type</label>
            <Select value={filters.ritualType} onValueChange={(value) => updateFilter('ritualType', value)}>
              <SelectTrigger className="h-8 text-sm">
                <SelectValue placeholder="Select ritual type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="asthi-visarjan">Asthi Visarjan</SelectItem>
                <SelectItem value="pind-daan">Pind Daan</SelectItem>
                <SelectItem value="kumbh-bali">Kumbh Bali</SelectItem>
                <SelectItem value="narayan-bali">Narayan Bali</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Search Button */}
          {onSearch && (
            <Button
              className="w-full bg-teal-700 hover:bg-teal-800 h-9"
              onClick={handleSearch}
              disabled={isSearching}
            >
              {isSearching ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Search in Book
                </>
              )}
            </Button>
          )}

          {/* Active Filters */}
          {activeFilters.length > 0 && (
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium">Active Filters</label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAllFilters}
                  className="text-xs h-5 px-1"
                >
                  Clear All
                </Button>
              </div>
              <div className="flex flex-wrap gap-1">
                {activeFilters.map(([key, value]) => (
                  <Badge
                    key={key}
                    variant="secondary"
                    className="flex items-center gap-1 text-xs py-0"
                  >
                    {key}: {value}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 hover:bg-transparent"
                      onClick={() => clearFilter(key as keyof typeof filters)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Quick Search Suggestions */}
          <div className="space-y-1">
            <label className="text-xs font-medium">Quick Search</label>
            <div className="grid grid-cols-2 gap-1">
              <Button
                variant="outline"
                size="sm"
                className="text-xs h-7"
                onClick={() => updateFilter('fatherName', 'Ram Kishore')}
              >
                Ram Kishore
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-xs h-7"
                onClick={() => updateFilter('gotra', 'Bharadwaj')}
              >
                Bharadwaj
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};