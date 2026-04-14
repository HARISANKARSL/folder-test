import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search as SearchIcon, Filter, BookOpen, Users, Calendar, Eye } from 'lucide-react';
import { MIUICard, MIUICardHeader, MIUICardContent, MIUICardActions, MIUIIconContainer } from '@/components/dashboard/MIUICard';
import ResponsiveGrid from '@/components/ui/ResponsiveGrid';

const MIUISearch = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const searchResults = [
    {
      type: 'bahi',
      title: 'Dashashwamedh Bahi 1978',
      match: 'Page 89 - Rajkumar Gupta',
      date: '1978-03-15',
      content: 'Pitru Paksha ceremony recorded for Rajkumar Gupta family'
    },
    {
      type: 'ritual',
      title: 'Griha Pravesh - Sharma Family',
      match: 'Anita Sharma',
      date: '2024-01-12',
      content: 'House warming ceremony with full traditional rituals'
    },
    {
      type: 'yajman',
      title: 'Vikash Singh',
      match: 'Complete Profile',
      date: '2024-01-10',
      content: '3 rituals performed, 2 family members in records'
    }
  ];

  const recentSearches = [
    'Rajkumar Gupta',
    'Pitru Paksha 2023',
    'Manikarnika Records',
    'Singh Family Lineage'
  ];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'bahi':
        return <BookOpen className="h-4 w-4" />;
      case 'ritual':
        return <Calendar className="h-4 w-4" />;
      case 'yajman':
        return <Users className="h-4 w-4" />;
      default:
        return <SearchIcon className="h-4 w-4" />;
    }
  };

  const getTypeBadge = (type: string) => {
    const colors = {
      bahi: 'bg-primary/10 text-primary-foreground border-primary/30',
      ritual: 'bg-success/10 text-success-foreground border-success/30',
      yajman: 'bg-[#468b78]/10 text-accent-foreground border-accent/30'
    };
    return colors[type as keyof typeof colors] || 'bg-secondary/30 text-foreground border-border';
  };

  const getTypeIconVariant = (type: string) => {
    switch (type) {
      case 'bahi':
        return 'primary';
      case 'ritual':
        return 'success';
      case 'yajman':
        return 'accent';
      default:
        return 'primary';
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Search Header */}
      <MIUICard variant="filled">
        <MIUICardHeader>
          <MIUIIconContainer>
            <SearchIcon className="h-6 w-6" />
          </MIUIIconContainer>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold">Search Heritage Records</h2>
            <p className="text-sm text-muted-foreground">Find across Bahis, Rituals, and Yajmans</p>
          </div>
        </MIUICardHeader>
        <MIUICardContent>
          <div className="space-y-4">
            <div className="flex gap-2 sm:gap-4">
              <div className="flex-1 relative">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search across Bahis, Rituals, and Yajmans..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button className="flex-shrink-0">
                <SearchIcon className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Search</span>
              </Button>
            </div>

            <div className="flex gap-2 flex-wrap">
              <Button
                size="sm"
                variant={activeFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setActiveFilter('all')}
              >
                All Results
              </Button>
              <Button
                size="sm"
                variant={activeFilter === 'bahi' ? 'default' : 'outline'}
                onClick={() => setActiveFilter('bahi')}
              >
                <BookOpen className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Bahis</span>
              </Button>
              <Button
                size="sm"
                variant={activeFilter === 'ritual' ? 'default' : 'outline'}
                onClick={() => setActiveFilter('ritual')}
              >
                <Calendar className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Rituals</span>
              </Button>
              <Button
                size="sm"
                variant={activeFilter === 'yajman' ? 'default' : 'outline'}
                onClick={() => setActiveFilter('yajman')}
              >
                <Users className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Yajmans</span>
              </Button>
            </div>
          </div>
        </MIUICardContent>
      </MIUICard>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 lg:gap-6">
        {/* Search Results */}
        <div className="lg:col-span-3 space-y-4">
          <MIUICard variant="filled">
            <MIUICardHeader>
              <MIUIIconContainer variant="primary">
                <SearchIcon className="h-5 w-5" />
              </MIUIIconContainer>
              <div>
                <h3 className="text-lg font-semibold">Search Results</h3>
                <p className="text-sm text-muted-foreground">
                  {searchResults.filter(result => activeFilter === 'all' || result.type === activeFilter).length} results found
                </p>
              </div>
            </MIUICardHeader>
            <MIUICardContent>
              <div className="space-y-3">
                {searchResults
                  .filter(result => activeFilter === 'all' || result.type === activeFilter)
                  .map((result, index) => (
                    <MIUICard key={index} variant="outlined" interactive className="p-4">
                      <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                        <MIUIIconContainer variant={getTypeIconVariant(result.type)}>
                          {getTypeIcon(result.type)}
                        </MIUIIconContainer>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                            <h4 className="font-semibold text-sm sm:text-base truncate">{result.title}</h4>
                            <Badge className={`${getTypeBadge(result.type)} border text-xs self-start`}>
                              {result.type}
                            </Badge>
                          </div>
                          <p className="text-sm font-medium text-primary mb-1">
                            Match: {result.match}
                          </p>
                          <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                            {result.content}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {result.date}
                          </p>
                        </div>
                        <Button size="sm" variant="outline" className="self-start flex-shrink-0">
                          <Eye className="h-4 w-4 mr-2" />
                          <span className="hidden sm:inline">View</span>
                        </Button>
                      </div>
                    </MIUICard>
                  ))}
              </div>
            </MIUICardContent>
          </MIUICard>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Recent Searches */}
          <MIUICard variant="filled">
            <MIUICardHeader>
              <MIUIIconContainer variant="accent">
                <SearchIcon className="h-4 w-4" />
              </MIUIIconContainer>
              <div>
                <h3 className="text-base font-semibold">Recent Searches</h3>
              </div>
            </MIUICardHeader>
            <MIUICardContent>
              <div className="space-y-2">
                {recentSearches.map((search, index) => (
                  <button
                    key={index}
                    className="w-full text-left p-2 text-sm hover:bg-secondary/30 rounded-lg transition-colors truncate"
                    onClick={() => setSearchQuery(search)}
                  >
                    {search}
                  </button>
                ))}
              </div>
            </MIUICardContent>
          </MIUICard>

          {/* Quick Filters */}
          <MIUICard variant="filled">
            <MIUICardHeader>
              <MIUIIconContainer variant="success">
                <Filter className="h-4 w-4" />
              </MIUIIconContainer>
              <div>
                <h3 className="text-base font-semibold">Quick Filters</h3>
              </div>
            </MIUICardHeader>
            <MIUICardContent>
              <div className="space-y-3">
                <div>
                  <h5 className="font-medium mb-2 text-sm">Time Period</h5>
                  <div className="space-y-1">
                    <Button size="sm" variant="ghost" className="w-full justify-start text-xs">
                      Last 7 days
                    </Button>
                    <Button size="sm" variant="ghost" className="w-full justify-start text-xs">
                      This month
                    </Button>
                    <Button size="sm" variant="ghost" className="w-full justify-start text-xs">
                      This year
                    </Button>
                  </div>
                </div>
                
                <div>
                  <h5 className="font-medium mb-2 text-sm">Ritual Type</h5>
                  <div className="space-y-1">
                    <Button size="sm" variant="ghost" className="w-full justify-start text-xs">
                      Pitru Paksha
                    </Button>
                    <Button size="sm" variant="ghost" className="w-full justify-start text-xs">
                      Griha Pravesh
                    </Button>
                    <Button size="sm" variant="ghost" className="w-full justify-start text-xs">
                      Mundan
                    </Button>
                  </div>
                </div>
              </div>
            </MIUICardContent>
          </MIUICard>

          {/* Search Tips */}
          <MIUICard variant="filled">
            <MIUICardHeader>
              <MIUIIconContainer variant="warning">
                <BookOpen className="h-4 w-4" />
              </MIUIIconContainer>
              <div>
                <h3 className="text-base font-semibold">Search Tips</h3>
              </div>
            </MIUICardHeader>
            <MIUICardContent>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>• Use quotes for exact phrases</p>
                <p>• Use * for partial matches</p>
                <p>• Search by caste, location, or year</p>
                <p>• Combine filters for precise results</p>
              </div>
            </MIUICardContent>
          </MIUICard>
        </div>
      </div>
    </div>
  );
};

export default MIUISearch;