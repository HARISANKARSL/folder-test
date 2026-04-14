import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  MapPin,
  User,
  Sparkles,
  SlidersHorizontal,
  X,
  CalendarDays,
  Loader2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Religion } from "@/utils/religionData";
// Legacy types - kept for compatibility
type SacredLocation = any;
type RitualService = any;
import { heritageUserService, HeritageUser } from "@/api/heritageUserService";
import { locationService, Location } from "@/api/locationService";
import { ritualService, RitualType, RitualCategoryLookup } from "@/api/ritualService";
import { HeritageUsersGrid } from "@/components/ritual/HeritageUserCard";
import { ApiLocationsGrid } from "@/components/ritual/LocationCard";
import { ApiRitualsGrid } from "@/components/ritual/ApiRitualCard";
import HeritageUserDetailModal from "@/components/ritual/HeritageUserDetailModal";
import LocationDetailModal from "@/components/ritual/LocationDetailModal";
import ViewAllLocationsModal from "@/components/ritual/ViewAllLocationsModal";
import ViewAllGuidesModal from "@/components/ritual/ViewAllGuidesModal";
import ViewAllRitualsModal from "@/components/ritual/ViewAllRitualsModal";
import RitualDetailModal from "@/components/ritual/RitualDetailModal";
import { useToast } from "@/hooks/use-toast";

interface CelebrateCultureContentProps {
  userReligion: Religion;
  availableLocations: SacredLocation[];
  availableServices: RitualService[];
  serviceCategories: string[];
  onSelectLocation: (location: SacredLocation) => void;
  onBookService: (service: RitualService) => void;
  onBookFromApiLocation?: (location: Location) => void;
  onBookFromApiGuide?: (guide: HeritageUser) => void;
  onBookFromApiRitual?: (ritual: RitualType) => void;
}

const CelebrateCultureContent: React.FC<CelebrateCultureContentProps> = ({
  userReligion,
  availableLocations,
  onSelectLocation,
  onBookFromApiLocation,
  onBookFromApiGuide,
  onBookFromApiRitual,
}) => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    ritual: "",
    location: "",
    guide: "",
  });
  const [selectedServiceCategory, setSelectedServiceCategory] = useState<string | null>(null);

  const [heritageUsers, setHeritageUsers] = useState<HeritageUser[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);

  const [apiLocations, setApiLocations] = useState<Location[]>([]);
  const [isLoadingLocations, setIsLoadingLocations] = useState(false);
  const [locationsError, setLocationsError] = useState<string | null>(null);

  const [apiRitualTypes, setApiRitualTypes] = useState<RitualType[]>([]);
  const [apiRitualCategories, setApiRitualCategories] = useState<RitualCategoryLookup[]>([]);
  const [isLoadingRituals, setIsLoadingRituals] = useState(false);
  const [ritualsError, setRitualsError] = useState<string | null>(null);

  // Detail modal state
  const [selectedHeritageUser, setSelectedHeritageUser] = useState<HeritageUser | null>(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [selectedApiLocation, setSelectedApiLocation] = useState<Location | null>(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  const [isViewAllLocationsOpen, setIsViewAllLocationsOpen] = useState(false);
  const [isViewAllGuidesOpen, setIsViewAllGuidesOpen] = useState(false);
  const [isViewAllRitualsOpen, setIsViewAllRitualsOpen] = useState(false);

  const [selectedRitualForDetails, setSelectedRitualForDetails] = useState<RitualType | null>(null);
  const [isRitualDetailModalOpen, setIsRitualDetailModalOpen] = useState(false);

  // Fetch heritage users from API
  const fetchHeritageUsers = useCallback(async () => {
    setIsLoadingUsers(true);
    setUsersError(null);
    try {
      const response = await heritageUserService.getHeritageUsers({ size: 50 });
      if (response.status === 'SUCCESS' && response.data) {
        // Filter out disabled users
        const activeUsers = response.data.filter(user => !user.isDisabled && !user.isDeleted);
        setHeritageUsers(activeUsers);
      } else {
        setUsersError(response.message || "Failed to load heritage users");
      }
    } catch (error: any) {
      console.error("Error fetching heritage users:", error);
      setUsersError("Failed to load heritage users");
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  const fetchLocations = useCallback(async () => {
    setIsLoadingLocations(true);
    setLocationsError(null);
    try {
      const response = await locationService.getLocations({ size: 50 });
      if (response.status === 'SUCCESS' && response.data) {
        const activeLocations = response.data.filter(loc => loc.isActive);
        setApiLocations(activeLocations);
      } else {
        setLocationsError(response.message || "Failed to load locations");
      }
    } catch (error: any) {
      console.error("Error fetching locations:", error);
      setLocationsError("Failed to load locations");
    } finally {
      setIsLoadingLocations(false);
    }
  }, []);

  const fetchRituals = useCallback(async () => {
    setIsLoadingRituals(true);
    setRitualsError(null);
    try {
      const [typesResponse, categoriesResponse] = await Promise.all([
        ritualService.getRitualTypes({ size: 50, isActive: true }),
        ritualService.getRitualCategoriesLookup(),
      ]);

      if (typesResponse.status === 'SUCCESS' && typesResponse.data) {
        setApiRitualTypes(typesResponse.data);
      } else {
        setRitualsError(typesResponse.message || "Failed to load rituals");
      }

      if (categoriesResponse.status === 'SUCCESS' && categoriesResponse.data) {
        setApiRitualCategories(categoriesResponse.data);
      }
    } catch (error: any) {
      console.error("Error fetching rituals:", error);
      setRitualsError("Failed to load rituals");
    } finally {
      setIsLoadingRituals(false);
    }
  }, []);

  useEffect(() => {
    fetchHeritageUsers();
    fetchLocations();
    fetchRituals();
  }, [fetchHeritageUsers, fetchLocations, fetchRituals]);

  // Handle search
  const handleSearch = () => {
    setSearchQuery(searchInput.trim().toLowerCase());
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // Clear all filters and search
  const clearFilters = () => {
    setSearchQuery("");
    setSearchInput("");
    setFilters({ ritual: "", location: "", guide: "" });
    setSelectedServiceCategory(null);
  };

  // Check if any filters or search are active
  const hasActiveFilters = searchQuery || filters.ritual || filters.location || filters.guide;

  // Get unique location names for filter dropdown (from API locations)
  const locationOptions = useMemo(() => {
    const apiLocationNames = apiLocations.map(l => l.name);
    return [...new Set(apiLocationNames)].sort();
  }, [apiLocations]);

  // Get unique guide names for filter dropdown (from API heritage users)
  const guideOptions = useMemo(() => {
    const apiGuides = heritageUsers.map(u => u.name);
    return [...new Set(apiGuides)].sort();
  }, [heritageUsers]);

  const filteredApiRituals = useMemo(() => {
    let filtered = apiRitualTypes;

    if (searchQuery) {
      filtered = filtered.filter(ritual =>
        ritual.name.toLowerCase().includes(searchQuery) ||
        ritual.description?.toLowerCase().includes(searchQuery) ||
        ritual.category?.name?.toLowerCase().includes(searchQuery)
      );
    }

    if (filters.ritual) {
      filtered = filtered.filter(ritual =>
        ritual.category?.id === filters.ritual
      );
    }

    if (selectedServiceCategory) {
      filtered = filtered.filter(ritual => ritual.category?.id === selectedServiceCategory);
    }

    return filtered;
  }, [apiRitualTypes, searchQuery, filters.ritual, selectedServiceCategory]);

  // Filter heritage users from API based on search and filters
  const filteredHeritageUsers = useMemo(() => {
    let filtered = heritageUsers;

    // Apply search query
    if (searchQuery) {
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(searchQuery) ||
        user.email?.toLowerCase().includes(searchQuery) ||
        user.firstName?.toLowerCase().includes(searchQuery) ||
        user.lastName?.toLowerCase().includes(searchQuery) ||
        user.religion?.toLowerCase().includes(searchQuery)
      );
    }

    // Apply guide filter
    if (filters.guide) {
      filtered = filtered.filter(user =>
        user.name === filters.guide
      );
    }

    // Show all guides regardless of religion (no religion filtering)

    return filtered;
  }, [heritageUsers, searchQuery, filters.guide, userReligion]);

  // Handle heritage user selection - open detail modal
  const handleSelectHeritageUser = (user: HeritageUser) => {
    setSelectedHeritageUser(user);
    setIsUserModalOpen(true);
  };

  // Close user modal
  const handleCloseUserModal = () => {
    setIsUserModalOpen(false);
    setSelectedHeritageUser(null);
  };

  // Filter API locations based on search
  const filteredApiLocations = useMemo(() => {
    let filtered = apiLocations;

    // Apply search query
    if (searchQuery) {
      filtered = filtered.filter(location =>
        location.name.toLowerCase().includes(searchQuery) ||
        location.address?.toLowerCase().includes(searchQuery) ||
        location.description?.toLowerCase().includes(searchQuery) ||
        location.districtName?.toLowerCase().includes(searchQuery) ||
        location.stateName?.toLowerCase().includes(searchQuery)
      );
    }

    // Apply location filter (if selecting from dropdown)
    if (filters.location) {
      filtered = filtered.filter(location =>
        location.name === filters.location
      );
    }

    return filtered;
  }, [apiLocations, searchQuery, filters.location]);

  // Handle API location selection - open detail modal
  const handleSelectApiLocation = (location: Location) => {
    setSelectedApiLocation(location);
    setIsLocationModalOpen(true);
  };

  // Close location modal
  const handleCloseLocationModal = () => {
    setIsLocationModalOpen(false);
    setSelectedApiLocation(null);
  };

  const handleBookRitualFromLocation = (location: Location) => {
    handleCloseLocationModal();
    setIsViewAllLocationsOpen(false);

    if (onBookFromApiLocation) {
      onBookFromApiLocation(location);
    } else {
      const matchingStaticLocation = availableLocations.find(
        l => l.name.toLowerCase() === location.name.toLowerCase()
      );
      if (matchingStaticLocation) {
        onSelectLocation(matchingStaticLocation);
      } else {
        toast({
          title: "Book Ritual",
          description: `Booking ritual at ${location.name}`,
        });
      }
    }
  };

  const handleViewRitualDetails = (ritual: RitualType) => {
    setSelectedRitualForDetails(ritual);
    setIsRitualDetailModalOpen(true);
  };

  const handleCloseRitualDetailModal = () => {
    setIsRitualDetailModalOpen(false);
    setSelectedRitualForDetails(null);
  };

  const handleBookApiRitual = (ritual: RitualType) => {
    handleCloseRitualDetailModal();
    setIsViewAllRitualsOpen(false);
    if (onBookFromApiRitual) {
      onBookFromApiRitual(ritual);
    } else {
      toast({
        title: "Book Ritual",
        description: `Booking ${ritual.name}`,
      });
      navigate('/my-rituals');
    }
  };

  return (
    <div className="flex-1 min-w-0 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Explore & Book</h1>
          <p className="text-xs sm:text-sm text-gray-500">Discover sacred places, rituals & heritage guides</p>
        </div>
        <div className="hidden lg:block">
          <button
            onClick={() => navigate('/my-rituals')}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-md hover:shadow-lg transition-all"
          >
            <CalendarDays className="w-4 h-4" />
            <span className="text-sm font-medium">My Bookings</span>
          </button>
        </div>
      </div>

      {/* Search Bar with Filter Toggle */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <div className="flex gap-2 mb-3">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 z-10" />
            <input
              type="text"
              placeholder="Search locations, rituals, or guides..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              onBlur={handleSearch}
              className="pl-11 pr-4 py-2.5 w-full bg-white border border-gray-200 rounded-lg text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:border-gray-300"
            />
          </div>

          {/* Search Button */}
          <Button
            onClick={handleSearch}
            size="default"
            className="h-10 px-4 bg-primary hover:bg-primary/70 rounded-lg border border-gray-200 text-white"
          >
            <Search className="h-4 w-4" />
          </Button>

          {/* Filter Toggle Button */}
          <Button
            variant={showFilters ? "default" : "outline"}
            size="default"
            onClick={() => setShowFilters(!showFilters)}
            className={`h-10 px-3 sm:px-4 focus-visible:ring-0 focus-visible:ring-offset-0 transition-all flex-shrink-0 ${
              showFilters
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "bg-white hover:bg-gray-50 border border-gray-200"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4 sm:mr-2" />
            <span className="text-sm font-medium hidden sm:inline">
              {showFilters ? "Hide Filters" : "Show Filters"}
            </span>
            {hasActiveFilters && !showFilters && (
              <span className="ml-1.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
            )}
          </Button>

          {/* Clear Button */}
          {hasActiveFilters && (
            <Button
              variant="outline"
              size="default"
              onClick={clearFilters}
              className="h-10 px-3 sm:px-4 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 hover:text-destructive hover:border-destructive transition-colors"
            >
              <X className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Clear</span>
            </Button>
          )}
        </div>

        {/* Filters Row - Collapsible */}
        {showFilters && (
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 animate-in slide-in-from-top-2 duration-200">
            {/* Ritual Category Filter */}
            <Select
              value={filters.ritual || "all"}
              onValueChange={(value) => setFilters({ ...filters, ritual: value === "all" ? "" : value })}
            >
              <SelectTrigger className="w-full sm:flex-1 h-10 bg-white hover:bg-gray-50 border border-gray-200 focus-visible:ring-0 focus-visible:ring-offset-0">
                <Sparkles className="h-4 w-4 mr-2 text-orange-500" />
                <SelectValue placeholder="Ritual Category" />
              </SelectTrigger>
              <SelectContent className="max-h-[300px]">
                <SelectItem value="all">All Rituals</SelectItem>
                {apiRitualCategories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Location Filter */}
            <Select
              value={filters.location || "all"}
              onValueChange={(value) => setFilters({ ...filters, location: value === "all" ? "" : value })}
            >
              <SelectTrigger className="w-full sm:flex-1 h-10 bg-white hover:bg-gray-50 border border-gray-200 focus-visible:ring-0 focus-visible:ring-offset-0">
                <MapPin className="h-4 w-4 mr-2 text-blue-500" />
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent className="max-h-[300px]">
                <SelectItem value="all">All Locations</SelectItem>
                {locationOptions.map((location) => (
                  <SelectItem key={location} value={location}>
                    {location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Heritage Guide Filter */}
            <Select
              value={filters.guide || "all"}
              onValueChange={(value) => setFilters({ ...filters, guide: value === "all" ? "" : value })}
            >
              <SelectTrigger className="w-full sm:flex-1 h-10 bg-white hover:bg-gray-50 border border-gray-200 focus-visible:ring-0 focus-visible:ring-offset-0">
                <User className="h-4 w-4 mr-2 text-amber-500" />
                <SelectValue placeholder="Heritage Guide" />
              </SelectTrigger>
              <SelectContent className="max-h-[300px]">
                <SelectItem value="all">All Guides</SelectItem>
                {guideOptions.map((guide) => (
                  <SelectItem key={guide} value={guide}>
                    {guide}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Sacred Locations Section */}
      <div id="sacred-locations" className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 scroll-mt-20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Sacred Locations</h2>
              <p className="text-sm text-gray-500">
                {filteredApiLocations.length} places to explore
                {isLoadingLocations && " (loading...)"}
              </p>
            </div>
          </div>
          {locationsError && (
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchLocations}
              className="text-blue-600 text-xs"
            >
              Retry
            </Button>
          )}
        </div>

        {isLoadingLocations ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            <span className="ml-3 text-gray-500">Loading locations...</span>
          </div>
        ) : (
          <>
            {/* Display API Locations */}
            {filteredApiLocations.length > 0 && (
              <div>
                <ApiLocationsGrid
                  locations={filteredApiLocations.slice(0, 6)}
                  onSelect={handleSelectApiLocation}
                  columns={3}
                  compact={true}
                />
                {filteredApiLocations.length > 6 && (
                  <div className="mt-4 text-center">
                    <Button
                      variant="link"
                      size="sm"
                      className="text-blue-600"
                      onClick={() => setIsViewAllLocationsOpen(true)}
                    >
                      View All {filteredApiLocations.length} Locations →
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Empty State */}
            {filteredApiLocations.length === 0 && (
              <div className="text-center py-8">
                <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">
                  {locationsError ? locationsError : "No locations match your search"}
                </p>
                {hasActiveFilters && (
                  <Button variant="link" onClick={clearFilters} className="text-blue-500 text-sm mt-2">
                    Clear filters
                  </Button>
                )}
                {locationsError && (
                  <Button variant="link" onClick={fetchLocations} className="text-blue-500 text-sm mt-2 ml-2">
                    Try again
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Book Rituals Section */}
      <div id="available-rituals" className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 scroll-mt-20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Book Rituals</h2>
              <p className="text-sm text-gray-500">
                {filteredApiRituals.length} rituals available
                {isLoadingRituals && " (loading...)"}
              </p>
            </div>
          </div>
          {ritualsError && (
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchRituals}
              className="text-orange-600 text-xs"
            >
              Retry
            </Button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => setSelectedServiceCategory(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              selectedServiceCategory === null
                ? 'bg-orange-500 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All
          </button>
          {apiRitualCategories.slice(0, 4).map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedServiceCategory(category.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                selectedServiceCategory === category.id
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        {isLoadingRituals ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
            <span className="ml-3 text-gray-500">Loading rituals...</span>
          </div>
        ) : filteredApiRituals.length > 0 ? (
          <>
            <ApiRitualsGrid
              rituals={filteredApiRituals.slice(0, 6)}
              onSelect={handleViewRitualDetails}
              columns={2}
              compact={true}
            />

            {filteredApiRituals.length > 6 && (
              <div className="mt-4 text-center">
                <Button
                  variant="link"
                  size="sm"
                  className="text-orange-600"
                  onClick={() => setIsViewAllRitualsOpen(true)}
                >
                  View All {filteredApiRituals.length} Rituals →
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-8">
            <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">
              {ritualsError ? ritualsError : "No rituals match your search"}
            </p>
            {hasActiveFilters && (
              <Button variant="link" onClick={clearFilters} className="text-orange-500 text-sm mt-2">
                Clear filters
              </Button>
            )}
            {ritualsError && (
              <Button variant="link" onClick={fetchRituals} className="text-orange-500 text-sm mt-2 ml-2">
                Try again
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Heritage Guides Section */}
      <div id="heritage-guides" className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 scroll-mt-20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
              <User className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Heritage Guides</h2>
              <p className="text-sm text-gray-500">
                {filteredHeritageUsers.length} guides available
                {isLoadingUsers && " (loading...)"}
              </p>
            </div>
          </div>
          {usersError && (
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchHeritageUsers}
              className="text-orange-600 text-xs"
            >
              Retry
            </Button>
          )}
        </div>

        {isLoadingUsers ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
            <span className="ml-3 text-gray-500">Loading heritage guides...</span>
          </div>
        ) : (
          <>
            {/* Display Heritage Users from API */}
            {filteredHeritageUsers.length > 0 && (
              <div>
                <HeritageUsersGrid
                  users={filteredHeritageUsers.slice(0, 6)}
                  onSelect={handleSelectHeritageUser}
                  columns={2}
                  compact={true}
                />
                {filteredHeritageUsers.length > 6 && (
                  <div className="mt-3 text-center">
                    <Button
                      variant="link"
                      size="sm"
                      className="text-orange-600"
                      onClick={() => setIsViewAllGuidesOpen(true)}
                    >
                      View All {filteredHeritageUsers.length} Heritage Guides →
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Empty State */}
            {filteredHeritageUsers.length === 0 && (
              <div className="text-center py-8">
                <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">
                  {usersError ? usersError : "No guides match your search"}
                </p>
                {hasActiveFilters && (
                  <Button variant="link" onClick={clearFilters} className="text-orange-500 text-sm mt-2">
                    Clear filters
                  </Button>
                )}
                {usersError && (
                  <Button variant="link" onClick={fetchHeritageUsers} className="text-orange-500 text-sm mt-2 ml-2">
                    Try again
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Heritage User Detail Modal */}
      <HeritageUserDetailModal
        isOpen={isUserModalOpen}
        onClose={handleCloseUserModal}
        user={selectedHeritageUser}
      />

      {/* Location Detail Modal */}
      <LocationDetailModal
        isOpen={isLocationModalOpen}
        onClose={handleCloseLocationModal}
        location={selectedApiLocation}
        onBookRitual={handleBookRitualFromLocation}
      />

      {/* View All Locations Modal */}
      <ViewAllLocationsModal
        isOpen={isViewAllLocationsOpen}
        onClose={() => setIsViewAllLocationsOpen(false)}
        locations={filteredApiLocations}
        isLoading={isLoadingLocations}
        onSelectLocation={handleSelectApiLocation}
        onBookRitual={handleBookRitualFromLocation}
      />

      {/* View All Guides Modal */}
      <ViewAllGuidesModal
        isOpen={isViewAllGuidesOpen}
        onClose={() => setIsViewAllGuidesOpen(false)}
        guides={filteredHeritageUsers}
        isLoading={isLoadingUsers}
        onSelectGuide={handleSelectHeritageUser}
      />

      {/* View All Rituals Modal */}
      <ViewAllRitualsModal
        isOpen={isViewAllRitualsOpen}
        onClose={() => setIsViewAllRitualsOpen(false)}
        rituals={filteredApiRituals}
        isLoading={isLoadingRituals}
        onSelectRitual={handleBookApiRitual}
        onViewRitualDetails={handleViewRitualDetails}
      />

      {/* Ritual Detail Modal */}
      <RitualDetailModal
        isOpen={isRitualDetailModalOpen}
        onClose={handleCloseRitualDetailModal}
        ritual={selectedRitualForDetails}
        onBookRitual={handleBookApiRitual}
      />
    </div>
  );
};

export default CelebrateCultureContent;
