import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Search, Filter, Clock, Star, Sparkles, X } from 'lucide-react';

interface AdvancedSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSearch: (criteria: SearchCriteria) => void;
}

interface SearchCriteria {
  name?: string;
  gotra?: string;
  region?: string;
  birthYear?: string;
  occupation?: string;
  relatives?: string;
  caste?: string;
  village?: string;
  district?: string;
}

const AdvancedSearchModal = ({ isOpen, onClose, onSearch }: AdvancedSearchModalProps) => {
  const { toast } = useToast();
  const [criteria, setCriteria] = useState<SearchCriteria>({});
  const [recentSearches] = useState([
    { query: "Sharma + Bharadwaj + Delhi", count: 15 },
    { query: "Ram + Varanasi + 1950-1960", count: 8 },
    { query: "Teacher + Kashyap", count: 12 },
  ]);
  
  const [popularSearches] = useState([
    { query: "Sharma + Bharadwaj", count: 234 },
    { query: "Gupta + Delhi", count: 189 },
    { query: "Singh + Punjab", count: 156 },
  ]);

  const [suggestions] = useState([
    "Sharma", "Gupta", "Singh", "Kumar", "Devi", "Ram", "Krishna", "Sita",
    "Delhi", "Mumbai", "Varanasi", "Haridwar", "Allahabad", "Ujjain"
  ]);

  const handleInputChange = (field: keyof SearchCriteria, value: string) => {
    setCriteria(prev => ({ ...prev, [field]: value }));
  };

  const handleSearch = () => {
    onSearch(criteria);
    toast({
      title: "Searching...",
      description: "Finding matches across your family tree",
    });
    onClose();
  };

  const handleQuickSearch = (query: string) => {
    // Parse quick search and populate criteria
    const parts = query.split(' + ');
    const newCriteria: SearchCriteria = {};
    
    parts.forEach(part => {
      if (part.includes('-')) {
        newCriteria.birthYear = part;
      } else if (['Delhi', 'Mumbai', 'Varanasi', 'Haridwar'].includes(part)) {
        newCriteria.region = part;
      } else if (['Bharadwaj', 'Kashyap', 'Gautam', 'Vashisht'].includes(part)) {
        newCriteria.gotra = part;
      } else {
        newCriteria.name = part;
      }
    });
    
    setCriteria(newCriteria);
  };

  const getSuggestions = (value: string) => {
    return suggestions.filter(s => 
      s.toLowerCase().includes(value.toLowerCase())
    ).slice(0, 5);
  };

  const clearCriteria = () => {
    setCriteria({});
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            Advanced Family Search
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Search Form */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="criteria" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="criteria">Search Criteria</TabsTrigger>
                <TabsTrigger value="combined">Combined Search</TabsTrigger>
              </TabsList>

              <TabsContent value="criteria" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Filter className="w-5 h-5" />
                      Advanced Filters
                      {/* <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearCriteria}
                        className="ml-auto"
                      >
                        <X className="w-4 h-4" />
                        Clear
                      </Button> */}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">Name</label>
                        <Input
                          placeholder="Enter name..."
                          value={criteria.name || ''}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                        />
                        {criteria.name && getSuggestions(criteria.name).length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1">
                            {getSuggestions(criteria.name).map(suggestion => (
                              <Badge
                                key={suggestion}
                                variant="outline"
                                className="cursor-pointer text-xs"
                                onClick={() => handleInputChange('name', suggestion)}
                              >
                                {suggestion}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium mb-2 block">Birth Year</label>
                        <Input
                          placeholder="e.g., 1950 or 1940-1960"
                          value={criteria.birthYear || ''}
                          onChange={(e) => handleInputChange('birthYear', e.target.value)}
                        />
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium mb-2 block">Gotra</label>
                        <Select value={criteria.gotra || ''} onValueChange={(value) => handleInputChange('gotra', value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Gotra..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="bharadwaj">Bharadwaj</SelectItem>
                            <SelectItem value="kashyap">Kashyap</SelectItem>
                            <SelectItem value="gautam">Gautam</SelectItem>
                            <SelectItem value="vashisht">Vashisht</SelectItem>
                            <SelectItem value="atri">Atri</SelectItem>
                            <SelectItem value="jamadagni">Jamadagni</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium mb-2 block">Occupation</label>
                        <Select value={criteria.occupation || ''} onValueChange={(value) => handleInputChange('occupation', value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select occupation..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="teacher">Teacher</SelectItem>
                            <SelectItem value="farmer">Farmer</SelectItem>
                            <SelectItem value="merchant">Merchant</SelectItem>
                            <SelectItem value="priest">Priest</SelectItem>
                            <SelectItem value="government">Government Service</SelectItem>
                            <SelectItem value="business">Business</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium mb-2 block">Village/City</label>
                        <Input
                          placeholder="Enter village or city..."
                          value={criteria.village || ''}
                          onChange={(e) => handleInputChange('village', e.target.value)}
                        />
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium mb-2 block">District/Region</label>
                        <Input
                          placeholder="Enter district..."
                          value={criteria.district || ''}
                          onChange={(e) => handleInputChange('district', e.target.value)}
                        />
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium mb-2 block">Caste</label>
                        <Input
                          placeholder="Enter caste..."
                          value={criteria.caste || ''}
                          onChange={(e) => handleInputChange('caste', e.target.value)}
                        />
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium mb-2 block">Known Relatives</label>
                        <Input
                          placeholder="Enter relative names..."
                          value={criteria.relatives || ''}
                          onChange={(e) => handleInputChange('relatives', e.target.value)}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="combined" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Combined Search Query</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <Input
                        placeholder="e.g., Ram + Sharma + Bharadwaj + Delhi + 1950-1960"
                        className="text-lg"
                      />
                      <p className="text-sm text-muted-foreground">
                        Use '+' to combine multiple criteria. The search will find matches 
                        containing all specified terms.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline">Name + Surname</Badge>
                        <Badge variant="outline">Gotra + Region</Badge>
                        <Badge variant="outline">Year Range</Badge>
                        <Badge variant="outline">Occupation</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Recent & Popular Searches */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Recent Searches
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {recentSearches.map((search, index) => (
                  <div
                    key={index}
                    className="p-2 hover:bg-muted rounded cursor-pointer"
                    onClick={() => handleQuickSearch(search.query)}
                  >
                    <p className="text-sm font-medium">{search.query}</p>
                    <p className="text-xs text-muted-foreground">{search.count} results</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Star className="w-5 h-5" />
                  Popular Searches
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {popularSearches.map((search, index) => (
                  <div
                    key={index}
                    className="p-2 hover:bg-muted rounded cursor-pointer"
                    onClick={() => handleQuickSearch(search.query)}
                  >
                    <p className="text-sm font-medium">{search.query}</p>
                    <p className="text-xs text-muted-foreground">{search.count} total matches</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Search Tips
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>• Use year ranges like "1940-1960" for broader matches</p>
                <p>• Combine multiple criteria for precise results</p>
                <p>• Try phonetic variations of names</p>
                <p>• Search by occupation or known relatives</p>
                <p>• Include ancestral village names</p>
              </CardContent>
            </Card>
          </div>
        </div>

        <Separator />

        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Search className="w-4 h-4" />
            Advanced search with phonetic matching enabled
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSearch}>
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdvancedSearchModal;