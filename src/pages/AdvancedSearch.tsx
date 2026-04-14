import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TransliterateInput } from '@/components/ui/transliterate-input';
import { Badge } from '@/components/ui/badge';
import { Search as SearchIcon, ChevronLeft, ChevronRight, Loader2, Filter, Eye, X } from 'lucide-react';
import { IoFilter } from "react-icons/io5";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAuth } from '@/contexts/AuthContext';
import { documentMasterService, DocumentDetail } from '@/api/documentMasterService';
import { heritageService, type FilterSearchResult } from '@/api/heritageService';
import { useToast } from '@/hooks/use-toast';
import { getCacheKey, getFromCache, setToCache, clearCacheForContext } from '@/utils/filterCache';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Helper function to deduplicate filter options by name
const deduplicateByName = <T extends { name: string }>(items: T[]): T[] => {
  const seen = new Set<string>();
  return items.filter(item => {
    if (!item.name) return false;
    const normalizedName = item.name.trim().replace(/\s+/g, ' ').normalize('NFC').toLowerCase();
    if (!normalizedName || seen.has(normalizedName)) return false;
    seen.add(normalizedName);
    return true;
  });
};
import { BahiViewerLayout } from '@/components/heritage-guide/bahi-viewer/BahiViewerLayout';
import { SinglePageViewer } from '@/components/heritage-guide/bahi-viewer/SinglePageViewer';
import type { PageDetails } from '@/components/heritage-guide/bahi-viewer/FlipbookViewer';

// Updated pagination structure to match new API
interface NewPaginationInfo {
  totalGroups: number;
  totalDocuments: number;
  groupsPerPage: number;
  docsPerGroup: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

// Grouped result structure from new API
interface PageGroupResult {
  image_no: string;
  documents: DocumentDetail[];
}

// New API response structure
interface FilterSearchResponse {
  success: boolean;
  query: string | null;
  filters: Record<string, any>;
  pagination: NewPaginationInfo;
  nextSearchAfter?: {
    image_no: string;
  };
  groupedResults: PageGroupResult[];
}

const AdvancedSearch = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [allResults, setAllResults] = useState<DocumentDetail[]>([]); // Store current page results
  const [currentPage, setCurrentPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(0); // Track items per page from API

  // Server-side cursor-based pagination
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);
  const [nextSearchAfter, setNextSearchAfter] = useState<{ image_no: string } | null>(null);
  const [previousSearchAfter, setPreviousSearchAfter] = useState<{ image_no: string } | null>(null);

  // Filter states
  const [filterDistrict, setFilterDistrict] = useState('');
  const [filterVillageCity, setFilterVillageCity] = useState('');
  const [filterGotra, setFilterGotra] = useState('');
  const [filterCaste, setFilterCaste] = useState('');
  const [filterGivenName, setFilterGivenName] = useState('');
  const [filterSurname, setFilterSurname] = useState('');

  // Dropdown filter options from API
  const [districtOptions, setDistrictOptions] = useState<FilterSearchResult[]>([]);
  const [villageOptions, setVillageOptions] = useState<FilterSearchResult[]>([]);
  const [casteOptions, setCasteOptions] = useState<FilterSearchResult[]>([]);
  const [gotraOptions, setGotraOptions] = useState<FilterSearchResult[]>([]);

  // Filter dropdown visibility
  const [showDistrictDropdown, setShowDistrictDropdown] = useState(false);
  const [showVillageDropdown, setShowVillageDropdown] = useState(false);
  const [showCasteDropdown, setShowCasteDropdown] = useState(false);
  const [showGotraDropdown, setShowGotraDropdown] = useState(false);

  // Filter loading states
  const [isLoadingDistricts, setIsLoadingDistricts] = useState(false);
  const [isLoadingVillages, setIsLoadingVillages] = useState(false);
  const [isLoadingCastes, setIsLoadingCastes] = useState(false);
  const [isLoadingGotras, setIsLoadingGotras] = useState(false);

  // Refs for filter containers (for click-outside)
  const districtRef = useRef<HTMLDivElement>(null);
  const villageRef = useRef<HTMLDivElement>(null);
  const casteRef = useRef<HTMLDivElement>(null);
  const gotraRef = useRef<HTMLDivElement>(null);

  // Ref to track clear filters action
  const clearFiltersRef = useRef(false);
  // Ref to track if filter selection triggered the change (vs typing)
  const filterSelectionRef = useRef(false);

  // Viewer states
  const [showViewer, setShowViewer] = useState(false);
  const [showSinglePage, setShowSinglePage] = useState(false);
  const [singlePageData, setSinglePageData] = useState<{
    imageUrl: string;
    title: string;
    pageInfo?: string;
    isTextType?: boolean;
    textData?: string;
    pageDetails?: PageDetails;
  } | null>(null);
  const [selectedBook, setSelectedBook] = useState<{
    id: string;
    title: string;
    district: string;
    village: string;
    caste: string;
    year: number;
    state: string;
    pages: number;
    status: string;
    pagesData?: any[];
    initialPage?: number;
  } | null>(null);

  // Current page results for display
  const currentResults = allResults;

  // Calculate starting index for row numbering
  // Using itemsPerPage from the current page, we estimate the starting number
  const startingRowNumber = itemsPerPage > 0 ? (currentPage - 1) * itemsPerPage + 1 : 1;

  // Compute which columns have data and should be visible
  const visibleColumns = useMemo(() => {
    const hasData = (field: keyof DocumentDetail) =>
      currentResults.some(result => result[field] && String(result[field]).trim() !== '');

    return {
      given_name: hasData('given_name'),
      surname: hasData('surname'),
      relation: hasData('relation'),
      gender: hasData('gender'),
      district: hasData('district'),
      village: hasData('village'),
      gotra: hasData('gotra'),
      caste: hasData('caste'),
      ritual_name_1: hasData('ritual_name_1'),
      date_of_ritual: hasData('date_of_ritual'),
      document_name: currentResults.some(result =>
        (result.document_name_field && String(result.document_name_field).trim() !== '') ||
        (result.document_name && String(result.document_name).trim() !== '')
      ),
    };
  }, [currentResults]);

  // Perform search with cursor-based pagination
  const handleSearch = useCallback(async (direction: 'next' | 'prev' | 'initial' = 'initial') => {
    setIsSearching(true);

    // Only reset page on initial search
    if (direction === 'initial') {
      setCurrentPage(1);
      setNextSearchAfter(null);
      setPreviousSearchAfter(null);
    }

    try {
      // Build request params with individual filter parameters
      const params: any = {};

      // Add search query if present
      if (searchQuery) {
        params.q = searchQuery;
      }

      // Add filter parameters separately (not combined in q)
      if (filterDistrict) {
        params.district = filterDistrict;
      }
      if (filterVillageCity) {
        params.village = filterVillageCity;
      }
      if (filterGotra) {
        params.gotra = filterGotra;
      }
      if (filterCaste) {
        params.caste = filterCaste;
      }
      if (filterGivenName) {
        params.given_name = filterGivenName;
      }
      if (filterSurname) {
        params.surname = filterSurname;
      }

      // Set limit to 10 results per page
      params.limit = 10;

      // Add search_after or search_before based on direction
      if (direction === 'next' && nextSearchAfter) {
        params.search_after = JSON.stringify(nextSearchAfter);
      } else if (direction === 'prev' && previousSearchAfter) {
        params.search_before = JSON.stringify(previousSearchAfter);
      }

      const response = await documentMasterService.searchDocumentDetailsWithFilter(params);

      if (response.success && response.data) {
        const apiResponse = response.data as any as FilterSearchResponse;

        // Flatten grouped results into single array for table display
        const flattenedResults: DocumentDetail[] = [];
        if (apiResponse.groupedResults && Array.isArray(apiResponse.groupedResults)) {
          apiResponse.groupedResults.forEach(group => {
            if (group.documents && Array.isArray(group.documents)) {
              flattenedResults.push(...group.documents);
            }
          });
        }

        setAllResults(flattenedResults);

        // Update pagination state
        const pagination = apiResponse.pagination;
        setTotalResults(pagination?.totalDocuments || flattenedResults.length);
        setTotalPages(pagination?.totalPages || 1);
        setItemsPerPage(flattenedResults.length); // Store current page items count
        setHasNextPage(pagination?.hasNext || false);
        setHasPreviousPage(pagination?.hasPrevious || false);
        setNextSearchAfter(response.data.nextSearchAfter || null);
        setPreviousSearchAfter(response.data.previousSearchAfter || null);

        // Update current page number
        if (direction === 'next') {
          setCurrentPage(prev => prev + 1);
        } else if (direction === 'prev') {
          setCurrentPage(prev => Math.max(1, prev - 1));
        }

        if (flattenedResults.length === 0) {
          toast({
            title: 'No Results',
            description: 'No records found. The database may be empty.',
          });
        } else if (direction === 'initial' && (searchQuery || filterDistrict || filterVillageCity || filterGotra || filterCaste || filterGivenName || filterSurname)) {
          toast({
            title: 'Search Complete',
            description: `Found ${pagination?.totalDocuments || flattenedResults.length} results`,
          });
        }
      } else {
        setAllResults([]);
        setTotalResults(0);
        setHasNextPage(false);
        setHasPreviousPage(false);
        toast({
          title: 'No Data',
          description: 'No data returned from the server',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Search Failed',
        description: error.message || 'Failed to perform search',
        variant: 'destructive',
      });
      setAllResults([]);
      setTotalResults(0);
      setHasNextPage(false);
      setHasPreviousPage(false);
    } finally {
      setIsSearching(false);
    }
  }, [searchQuery, filterDistrict, filterVillageCity, filterGotra, filterCaste, filterGivenName, filterSurname, nextSearchAfter, previousSearchAfter, toast]);

  const handleClearFilters = () => {
    // Mark that clear filters was triggered
    clearFiltersRef.current = true;
    setSearchQuery('');
    setFilterDistrict('');
    setFilterVillageCity('');
    setFilterGotra('');
    setFilterCaste('');
    setFilterGivenName('');
    setFilterSurname('');
    setCurrentPage(1);
    setNextSearchAfter(null);
    setPreviousSearchAfter(null);
    // Clear dropdown options
    setDistrictOptions([]);
    setVillageOptions([]);
    setCasteOptions([]);
    setGotraOptions([]);
    setShowDistrictDropdown(false);
    setShowVillageDropdown(false);
    setShowCasteDropdown(false);
    setShowGotraDropdown(false);
    // Search will be triggered by useEffect when state updates
  };

  const handleNextPage = () => {
    if (hasNextPage) {
      handleSearch('next');
    }
  };

  const handlePreviousPage = () => {
    if (hasPreviousPage) {
      handleSearch('prev');
    }
  };

  // Handle viewing a document - uses s3_image directly in centered viewer
  const handleViewDocument = (result: DocumentDetail) => {
    // Check if this is a text type document
    const isTextType = result.type === 'text';

    // Convert DocumentDetail to PageDetails format
    const pageDetails: PageDetails = {
      image_no: result.image_no,
      documents: [{
        _id: result._id,
        master_id: result.master_id,
        document_name: result.document_name,
        zip_name: result.zip_name,
        feature: result.feature,
        purohit_id: result.purohit_id,
        purohit_name: result.purohit_name,
        image_no: result.image_no,
        document_name_field: result.document_name_field,
        document_number: result.document_number,
        folio_number: result.folio_number,
        s3_image_thumb: result.s3_image_thumb,
        s3_image: result.s3_image,
        district: result.district,
        tehsil: result.tehsil,
        station: result.station,
        postoffice: result.postoffice,
        pincode: result.pincode,
        village_city: (result as any).village_city || result.village,
        place: result.place,
        kul_devta: result.kul_devta,
        gotra: result.gotra,
        caste: result.caste,
        sub_caste: result.sub_caste,
        given_name: result.given_name,
        surname: result.surname,
        relation: result.relation,
        family_id: result.family_id,
        gender: result.gender,
        date_of_ritual: result.date_of_ritual,
        ritual_name_1: result.ritual_name_1,
        whose_ritual_1: result.whose_ritual_1,
        ritual_name_2: result.ritual_name_2,
        whose_ritual_2: result.whose_ritual_2,
        contact_number_1: result.contact_number_1,
        contact_number_2: result.contact_number_2,
      }]
    };

    // Create single page data for centered viewing
    const pageData = {
      imageUrl: result.s3_image, // Use the full image URL directly
      title: result.document_name || result.document_name_field || 'Document Page',
      pageInfo: result.image_no ? `Image: ${result.image_no}` : undefined,
      isTextType: isTextType,
      textData: isTextType ? result.data : undefined,
      pageDetails: pageDetails
    };

    setSinglePageData(pageData);
    setShowSinglePage(true);
  };

  const handleCloseSinglePage = () => {
    setShowSinglePage(false);
    setSinglePageData(null);
  };

  const handleBackToSearch = () => {
    setShowViewer(false);
    setSelectedBook(null);
  };

  // Fetch ALL filter data on page load and store in localStorage (using centralized cache utility)
  useEffect(() => {
    const fetchAllFilters = async () => {
      // Helper to extract results from API response (handles both response structures)
      const extractResults = (res: any) => {
        return res?.results || res?.data?.results || [];
      };

      const districtKey = getCacheKey('districts', 'advsearch');
      const villageKey = getCacheKey('villages', 'advsearch');
      const casteKey = getCacheKey('castes', 'advsearch');
      const gotraKey = getCacheKey('gotras', 'advsearch');

      // Check cache first
      let cachedDistricts = getFromCache(districtKey);
      let cachedVillages = getFromCache(villageKey);
      let cachedCastes = getFromCache(casteKey);
      let cachedGotras = getFromCache(gotraKey);

      // Fetch districts if not cached
      if (!cachedDistricts) {
        setIsLoadingDistricts(true);
        try {
          const res: any = await heritageService.searchDistricts({});
          if (res.success) {
            cachedDistricts = extractResults(res);
            if (cachedDistricts && cachedDistricts.length > 0) {
              setToCache(districtKey, cachedDistricts);
            }
          }
        } catch (e) {
          console.error('Failed to fetch districts:', e);
        } finally {
          setIsLoadingDistricts(false);
        }
      }
      setDistrictOptions(deduplicateByName(cachedDistricts || []));

      // Fetch villages if not cached
      if (!cachedVillages) {
        setIsLoadingVillages(true);
        try {
          const res: any = await heritageService.searchVillages({});
          if (res.success) {
            cachedVillages = extractResults(res);
            if (cachedVillages && cachedVillages.length > 0) {
              setToCache(villageKey, cachedVillages);
            }
          }
        } catch (e) {
          console.error('Failed to fetch villages:', e);
        } finally {
          setIsLoadingVillages(false);
        }
      }
      setVillageOptions(deduplicateByName(cachedVillages || []));

      // Fetch castes if not cached
      if (!cachedCastes) {
        setIsLoadingCastes(true);
        try {
          const res: any = await heritageService.searchCastes({});
          if (res.success) {
            cachedCastes = extractResults(res);
            if (cachedCastes && cachedCastes.length > 0) {
              setToCache(casteKey, cachedCastes);
            }
          }
        } catch (e) {
          console.error('Failed to fetch castes:', e);
        } finally {
          setIsLoadingCastes(false);
        }
      }
      setCasteOptions(deduplicateByName(cachedCastes || []));

      // Fetch gotras if not cached
      if (!cachedGotras) {
        setIsLoadingGotras(true);
        try {
          const res: any = await heritageService.searchGotras({});
          if (res.success) {
            cachedGotras = extractResults(res);
            if (cachedGotras && cachedGotras.length > 0) {
              setToCache(gotraKey, cachedGotras);
            }
          }
        } catch (e) {
          console.error('Failed to fetch gotras:', e);
        } finally {
          setIsLoadingGotras(false);
        }
      }
      setGotraOptions(deduplicateByName(cachedGotras || []));
    };

    fetchAllFilters();

    // Cleanup: Clear filter cache when component unmounts (leaving the page)
    return () => {
      clearCacheForContext('advsearch');
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Populate villages filtered by selected district (from cached data, no API call)
  const populateVillagesForDistrict = useCallback((district: string) => {
    const allVillages = getFromCache(getCacheKey('villages', 'advsearch')) || [];
    if (!district) {
      setVillageOptions(deduplicateByName(allVillages));
      return;
    }
    const filtered = allVillages.filter((v: any) => v.district === district);
    setVillageOptions(deduplicateByName(filtered));
  }, []);

  // Populate castes filtered by selected district+village (from cached data, no API call)
  const populateCastesForSelection = useCallback((district: string, village: string) => {
    const allCastes = getFromCache(getCacheKey('castes', 'advsearch')) || [];
    if (!district && !village) {
      setCasteOptions(deduplicateByName(allCastes));
      return;
    }
    let filtered = allCastes;
    if (district) {
      filtered = filtered.filter((c: any) => c.district === district);
    }
    if (village) {
      filtered = filtered.filter((c: any) => c.village === village);
    }
    setCasteOptions(deduplicateByName(filtered));
  }, []);

  // Populate gotras filtered by selected district+village+caste (from cached data, no API call)
  const populateGotrasForSelection = useCallback((district: string, village: string, caste: string) => {
    const allGotras = getFromCache(getCacheKey('gotras', 'advsearch')) || [];
    if (!district && !village && !caste) {
      setGotraOptions(deduplicateByName(allGotras));
      return;
    }
    let filtered = allGotras;
    if (district) {
      filtered = filtered.filter((g: any) => g.district === district);
    }
    if (village) {
      filtered = filtered.filter((g: any) => g.village === village);
    }
    if (caste) {
      filtered = filtered.filter((g: any) => g.caste === caste);
    }
    setGotraOptions(deduplicateByName(filtered));
  }, []);

  // Filter from cached data based on user input (local filtering)
  const filterDistrictsFromCache = useCallback((query: string) => {
    const cached = getFromCache(getCacheKey('districts', 'advsearch')) || [];
    if (!query.trim()) {
      setDistrictOptions(deduplicateByName(cached));
    } else {
      const filtered = cached.filter((item: FilterSearchResult) =>
        item.name.toLowerCase().includes(query.toLowerCase())
      );
      setDistrictOptions(deduplicateByName(filtered));
    }
  }, []);

  const filterVillagesFromCache = useCallback((query: string) => {
    const allVillages = getFromCache(getCacheKey('villages', 'advsearch')) || [];
    // First filter by selected district
    let filtered = allVillages;
    if (filterDistrict) {
      filtered = filtered.filter((v: any) => v.district === filterDistrict);
    }
    // Then filter by search query
    if (query.trim()) {
      filtered = filtered.filter((item: FilterSearchResult) =>
        item.name.toLowerCase().includes(query.toLowerCase())
      );
    }
    setVillageOptions(deduplicateByName(filtered));
  }, [filterDistrict]);

  const filterCastesFromCache = useCallback((query: string) => {
    const allCastes = getFromCache(getCacheKey('castes', 'advsearch')) || [];
    // If cache is empty, don't filter - show nothing (data not loaded yet)
    if (allCastes.length === 0) {
      setCasteOptions([]);
      return;
    }
    let filtered = allCastes;
    // Only filter by district/village if the caste data has those fields
    if (filterDistrict && filtered.some((c: any) => c.district)) {
      filtered = filtered.filter((c: any) => c.district === filterDistrict);
    }
    if (filterVillageCity && filtered.some((c: any) => c.village)) {
      filtered = filtered.filter((c: any) => c.village === filterVillageCity);
    }
    if (query.trim()) {
      filtered = filtered.filter((item: FilterSearchResult) =>
        item.name.toLowerCase().includes(query.toLowerCase())
      );
    }
    // If filtering results in empty, show all castes instead
    if (filtered.length === 0 && (filterDistrict || filterVillageCity)) {
      filtered = allCastes;
      if (query.trim()) {
        filtered = filtered.filter((item: FilterSearchResult) =>
          item.name.toLowerCase().includes(query.toLowerCase())
        );
      }
    }
    setCasteOptions(deduplicateByName(filtered));
  }, [filterDistrict, filterVillageCity]);

  const filterGotrasFromCache = useCallback((query: string) => {
    const allGotras = getFromCache(getCacheKey('gotras', 'advsearch')) || [];
    // If cache is empty, don't filter - show nothing (data not loaded yet)
    if (allGotras.length === 0) {
      setGotraOptions([]);
      return;
    }
    let filtered = allGotras;
    // Only filter by district/village/caste if the gotra data has those fields
    if (filterDistrict && filtered.some((g: any) => g.district)) {
      filtered = filtered.filter((g: any) => g.district === filterDistrict);
    }
    if (filterVillageCity && filtered.some((g: any) => g.village)) {
      filtered = filtered.filter((g: any) => g.village === filterVillageCity);
    }
    if (filterCaste && filtered.some((g: any) => g.caste)) {
      filtered = filtered.filter((g: any) => g.caste === filterCaste);
    }
    if (query.trim()) {
      filtered = filtered.filter((item: FilterSearchResult) =>
        item.name.toLowerCase().includes(query.toLowerCase())
      );
    }
    // If filtering results in empty, show all gotras instead
    if (filtered.length === 0 && (filterDistrict || filterVillageCity || filterCaste)) {
      filtered = allGotras;
      if (query.trim()) {
        filtered = filtered.filter((item: FilterSearchResult) =>
          item.name.toLowerCase().includes(query.toLowerCase())
        );
      }
    }
    setGotraOptions(deduplicateByName(filtered));
  }, [filterDistrict, filterVillageCity, filterCaste]);

  // Filter input handlers - filter from cache (no API calls) with backspace detection
  const handleDistrictInputChange = useCallback((value: string) => {
    const wasNotEmpty = filterDistrict !== '';
    setFilterDistrict(value);
    setShowDistrictDropdown(true);
    filterDistrictsFromCache(value);
    // If cleared via backspace, trigger search
    if (value === '' && wasNotEmpty) {
      filterSelectionRef.current = true;
      setFilterVillageCity('');
      setFilterCaste('');
      setFilterGotra('');
    }
  }, [filterDistrictsFromCache, filterDistrict]);

  const handleVillageInputChange = useCallback((value: string) => {
    const wasNotEmpty = filterVillageCity !== '';
    setFilterVillageCity(value);
    setShowVillageDropdown(true);
    filterVillagesFromCache(value);
    // If cleared via backspace, trigger search
    if (value === '' && wasNotEmpty) {
      filterSelectionRef.current = true;
      setFilterCaste('');
      setFilterGotra('');
    }
  }, [filterVillagesFromCache, filterVillageCity]);

  const handleCasteInputChange = useCallback((value: string) => {
    const wasNotEmpty = filterCaste !== '';
    setFilterCaste(value);
    setShowCasteDropdown(true);
    filterCastesFromCache(value);
    // If cleared via backspace, trigger search
    if (value === '' && wasNotEmpty) {
      filterSelectionRef.current = true;
      setFilterGotra('');
    }
  }, [filterCastesFromCache, filterCaste]);

  const handleGotraInputChange = useCallback((value: string) => {
    const wasNotEmpty = filterGotra !== '';
    setFilterGotra(value);
    setShowGotraDropdown(true);
    filterGotrasFromCache(value);
    // If cleared via backspace, trigger search
    if (value === '' && wasNotEmpty) {
      filterSelectionRef.current = true;
    }
  }, [filterGotrasFromCache, filterGotra]);

  // Clear handlers for TransliterateInput onClear callback
  const handleDistrictClear = useCallback(() => {
    filterSelectionRef.current = true;
    setFilterVillageCity('');
    setFilterCaste('');
    setFilterGotra('');
    setShowDistrictDropdown(false);
  }, []);

  const handleVillageClear = useCallback(() => {
    filterSelectionRef.current = true;
    setFilterCaste('');
    setFilterGotra('');
    setShowVillageDropdown(false);
  }, []);

  const handleCasteClear = useCallback(() => {
    filterSelectionRef.current = true;
    setFilterGotra('');
    setShowCasteDropdown(false);
  }, []);

  const handleGotraClear = useCallback(() => {
    filterSelectionRef.current = true;
    setShowGotraDropdown(false);
  }, []);

  // Select option from dropdown - triggers search and populates dependent filters from cache (no API calls)
  const selectDistrictOption = (option: FilterSearchResult) => {
    filterSelectionRef.current = true;
    setFilterDistrict(option.name);
    setShowDistrictDropdown(false);
    // Clear dependent filters
    setFilterVillageCity('');
    setFilterCaste('');
    setFilterGotra('');
    // Populate dependent filters from cached data (no API call)
    populateVillagesForDistrict(option.name);
    populateCastesForSelection(option.name, '');
    populateGotrasForSelection(option.name, '', '');
  };

  const selectVillageOption = (option: FilterSearchResult) => {
    filterSelectionRef.current = true;
    setFilterVillageCity(option.name);
    setShowVillageDropdown(false);
    // Clear dependent filters
    setFilterCaste('');
    setFilterGotra('');
    // Populate dependent filters from cached data (no API call)
    populateCastesForSelection(filterDistrict, option.name);
    populateGotrasForSelection(filterDistrict, option.name, '');
  };

  const selectCasteOption = (option: FilterSearchResult) => {
    filterSelectionRef.current = true;
    setFilterCaste(option.name);
    setShowCasteDropdown(false);
    // Clear dependent filter
    setFilterGotra('');
    // Populate gotras from cached data (no API call)
    populateGotrasForSelection(filterDistrict, filterVillageCity, option.name);
  };

  const selectGotraOption = (option: FilterSearchResult) => {
    filterSelectionRef.current = true;
    setFilterGotra(option.name);
    setShowGotraDropdown(false);
  };

  // Trigger search when a filter option is selected from dropdown
  useEffect(() => {
    if (filterSelectionRef.current) {
      filterSelectionRef.current = false;
      handleSearch('initial');
    }
  }, [filterDistrict, filterVillageCity, filterCaste, filterGotra]); // eslint-disable-line react-hooks/exhaustive-deps

  // Check if any filters are active
  const hasActiveFilters = filterDistrict || filterVillageCity || filterGotra || filterCaste || filterGivenName || filterSurname || searchQuery;

  // Click outside handler to close filter dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (districtRef.current && !districtRef.current.contains(event.target as Node)) {
        setShowDistrictDropdown(false);
      }
      if (villageRef.current && !villageRef.current.contains(event.target as Node)) {
        setShowVillageDropdown(false);
      }
      if (casteRef.current && !casteRef.current.contains(event.target as Node)) {
        setShowCasteDropdown(false);
      }
      if (gotraRef.current && !gotraRef.current.contains(event.target as Node)) {
        setShowGotraDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Load all data on mount
  useEffect(() => {
    handleSearch('initial');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  // Reload data when clear filters is triggered and all fields are empty
  useEffect(() => {
    const allFieldsEmpty =
      !searchQuery &&
      !filterDistrict &&
      !filterVillageCity &&
      !filterGotra &&
      !filterCaste &&
      !filterGivenName &&
      !filterSurname;

    // If clear filters was triggered and all fields are now empty, reload all data
    if (clearFiltersRef.current && allFieldsEmpty) {
      clearFiltersRef.current = false;
      handleSearch('initial');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, filterDistrict, filterVillageCity, filterGotra, filterCaste, filterGivenName, filterSurname]);

  // If single page viewer is active, show it with black background
  if (showSinglePage && singlePageData) {
    return (
      <SinglePageViewer
        imageUrl={singlePageData.imageUrl}
        title={singlePageData.title}
        pageInfo={singlePageData.pageInfo}
        onClose={handleCloseSinglePage}
        isTextType={singlePageData.isTextType}
        textData={singlePageData.textData}
        pageDetails={singlePageData.pageDetails}
      />
    );
  }

  // If viewer is active, show it instead of search results
  if (showViewer && selectedBook) {
    return <BahiViewerLayout onBackToBooks={handleBackToSearch} selectedBook={selectedBook} />;
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="rounded-lg  p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-primary/10 rounded-lg">
            <SearchIcon className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Advanced Search</h1>
            <p className="text-sm text-muted-foreground">
              Search across all heritage records with advanced filters
            </p>
          </div>
        </div>

        {/* Search Bar */}
        {/* <div className="flex gap-3 mb-4">
          <div className="flex-1 relative">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
            <TransliterateInput
              placeholder="Search by name, place, or keywords..."
              value={searchQuery}
              onChange={(value) => setSearchQuery(value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch('initial')}
              className="pl-10 pr-20 h-10 bg-white border-gray-300"
            />
          </div>
          <Button
            onClick={() => handleSearch('initial')}
            disabled={isSearching}
            className="h-10 px-6 bg-teal-700 hover:bg-teal-800 text-white"
          >
            {isSearching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
              </>
            ) : (
              <>
                <SearchIcon className="h-4 w-4" />
              </>
            )}
          </Button>
        </div> */}

        {/* Filters */}
        {/* <details className="group">
          <summary className="flex items-center gap-2 cursor-pointer text-sm font-medium py-2">
            <IoFilter className="h-4 w-4" />
            Advanced Filters
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  handleClearFilters();
                }}
                className="ml-2 h-6 px-2 flex items-center gap-1"
              >
                <X className="h-3 w-3" />
                Clear
              </Button>
            )}
            <span className="text-muted-foreground ml-auto group-open:rotate-90 transition-transform">▶</span>
          </summary>
        </details> */}
          <div className="flex flex-wrap items-end gap-4 mt-4 pt-4">
            {/* District Filter with dropdown */}
            <div className="relative flex-1 min-w-[180px]" ref={districtRef}>
              <label className="text-xs font-medium text-gray-500 mb-1 block">District</label>
              <div className="relative" onFocus={() => { setShowDistrictDropdown(true); filterDistrictsFromCache(filterDistrict); }}>
                <TransliterateInput
                  value={filterDistrict}
                  onChange={handleDistrictInputChange}
                  onClear={handleDistrictClear}
                  placeholder="Search district..."
                  className="h-10 w-full bg-white border border-gray-300 rounded-lg text-sm pr-20"
                />
              </div>
              {showDistrictDropdown && (isLoadingDistricts || districtOptions.length > 0) && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {isLoadingDistricts ? (
                    <div className="px-3 py-3 text-sm text-gray-500 text-center">
                      <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
                      Loading...
                    </div>
                  ) : (
                    districtOptions.map((option) => (
                      <div
                        key={option._id}
                        className="px-3 py-2 text-sm cursor-pointer hover:bg-teal-50 hover:text-teal-700"
                        onClick={() => selectDistrictOption(option)}
                      >
                        {option.name}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Village Filter with dropdown */}
            <div className="relative flex-1 min-w-[180px]" ref={villageRef}>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Village/City</label>
              <div className="relative" onFocus={() => { setShowVillageDropdown(true); filterVillagesFromCache(filterVillageCity); }}>
                <TransliterateInput
                  value={filterVillageCity}
                  onChange={handleVillageInputChange}
                  onClear={handleVillageClear}
                  placeholder="Search village..."
                  className="h-10 w-full bg-white border border-gray-300 rounded-lg text-sm pr-20"
                />
              </div>
              {showVillageDropdown && (isLoadingVillages || villageOptions.length > 0) && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {isLoadingVillages ? (
                    <div className="px-3 py-3 text-sm text-gray-500 text-center">
                      <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
                      Loading...
                    </div>
                  ) : (
                    villageOptions.map((option) => (
                      <div
                        key={option._id}
                        className="px-3 py-2 text-sm cursor-pointer hover:bg-teal-50 hover:text-teal-700"
                        onClick={() => selectVillageOption(option)}
                      >
                        {option.name}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Caste Filter with dropdown */}
            <div className="relative flex-1 min-w-[180px]" ref={casteRef}>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Caste</label>
              <div className="relative" onFocus={() => { setShowCasteDropdown(true); filterCastesFromCache(filterCaste); }}>
                <TransliterateInput
                  value={filterCaste}
                  onChange={handleCasteInputChange}
                  onClear={handleCasteClear}
                  placeholder="Search caste..."
                  className="h-10 w-full bg-white border border-gray-300 rounded-lg text-sm pr-20"
                />
              </div>
              {showCasteDropdown && (isLoadingCastes || casteOptions.length > 0) && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {isLoadingCastes ? (
                    <div className="px-3 py-3 text-sm text-gray-500 text-center">
                      <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
                      Loading...
                    </div>
                  ) : (
                    casteOptions.map((option) => (
                      <div
                        key={option._id}
                        className="px-3 py-2 text-sm cursor-pointer hover:bg-teal-50 hover:text-teal-700"
                        onClick={() => selectCasteOption(option)}
                      >
                        {option.name}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Gotra/Subcaste Filter with dropdown */}
            <div className="relative flex-1 min-w-[180px]" ref={gotraRef}>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Subcaste/Gotra</label>
              <div className="relative" onFocus={() => { setShowGotraDropdown(true); filterGotrasFromCache(filterGotra); }}>
                <TransliterateInput
                  value={filterGotra}
                  onChange={handleGotraInputChange}
                  onClear={handleGotraClear}
                  placeholder="Search gotra..."
                  className="h-10 w-full bg-white border border-gray-300 rounded-lg text-sm pr-20"
                />
              </div>
              {showGotraDropdown && (isLoadingGotras || gotraOptions.length > 0) && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {isLoadingGotras ? (
                    <div className="px-3 py-3 text-sm text-gray-500 text-center">
                      <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
                      Loading...
                    </div>
                  ) : (
                    gotraOptions.map((option) => (
                      <div
                        key={option._id}
                        className="px-3 py-2 text-sm cursor-pointer hover:bg-teal-50 hover:text-teal-700"
                        onClick={() => selectGotraOption(option)}
                      >
                        {option.name}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Given Name - plain input */}
            {/* <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Given Name</label>
              <TransliterateInput
                placeholder="Search given name..."
                value={filterGivenName}
                onChange={(value) => setFilterGivenName(value)}
                className="h-10 w-full bg-white border border-gray-300 rounded-lg text-sm"
              />
            </div> */}

            {/* Surname - plain input */}
            {/* <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Surname</label>
              <TransliterateInput
                placeholder="Search surname..."
                value={filterSurname}
                onChange={(value) => setFilterSurname(value)}
                className="h-10 w-full bg-white border border-gray-300 rounded-lg text-sm"
              />
            </div> */}

            {/* Clear Button - inline with filters */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearFilters}
              className="h-10 px-4 flex items-center gap-1"
            >
              <X className="h-4 w-4" />
              Clear
            </Button>
          </div>
        {/* </details> */}
      </div>

      {/* Results Count */}
      {/* {totalResults > 0 && (
        <div className="flex items-center justify-between bg-card rounded-lg border p-4">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-sm">
              {totalResults} results
            </Badge>
            {searchQuery && (
              <span className="text-sm text-muted-foreground">
                for "{searchQuery}"
              </span>
            )}
          </div>
          <div className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </div>
        </div>
      )} */}

      {/* Results Table with Pagination Container */}
      <div className="bg-card rounded-lg border overflow-hidden mt-6 min-h-[550px] flex flex-col">
        {isSearching ? (
          <div className="flex-1 flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : currentResults.length > 0 ? (
          <>
            <div className="overflow-x-auto flex-1">
              <Table>
                <TableHeader className="bg-green-50">
                  <TableRow className="hover:bg-green-50">
                    <TableHead className="w-[80px] font-semibold text-gray-900">#</TableHead>
                    {visibleColumns.given_name && <TableHead className="font-semibold text-gray-900">Given Name</TableHead>}
                    {visibleColumns.surname && <TableHead className="font-semibold text-gray-900">Surname</TableHead>}
                    {visibleColumns.relation && <TableHead className="font-semibold text-gray-900">Relation</TableHead>}
                    {visibleColumns.gender && <TableHead className="font-semibold text-gray-900">Gender</TableHead>}
                    {visibleColumns.district && <TableHead className="font-semibold text-gray-900">District</TableHead>}
                    {visibleColumns.village && <TableHead className="font-semibold text-gray-900">Village/City</TableHead>}
                    {visibleColumns.gotra && <TableHead className="font-semibold text-gray-900">Gotra</TableHead>}
                    {visibleColumns.caste && <TableHead className="font-semibold text-gray-900">Caste</TableHead>}
                    {visibleColumns.ritual_name_1 && <TableHead className="font-semibold text-gray-900">Ritual</TableHead>}
                    {visibleColumns.date_of_ritual && <TableHead className="font-semibold text-gray-900">Date</TableHead>}
                    {visibleColumns.document_name && <TableHead className="font-semibold text-gray-900">Document</TableHead>}
                    <TableHead className="w-[80px] font-semibold text-gray-900">View</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentResults.map((result, index) => (
                    <TableRow
                      key={result._id || index}
                      className="cursor-pointer hover:bg-teal-50/50 transition-colors"
                      onClick={() => handleViewDocument(result)}
                      title="Click to view page in flipbook"
                    >
                      <TableCell className="font-medium">
                        <Badge variant="outline" className="bg-white text-gray-900 border-gray-300 font-medium">
                          {startingRowNumber + index}
                        </Badge>
                      </TableCell>
                      {visibleColumns.given_name && <TableCell className="font-medium text-gray-900">{result.given_name || '-'}</TableCell>}
                      {visibleColumns.surname && <TableCell className="text-gray-900">{result.surname || '-'}</TableCell>}
                      {visibleColumns.relation && <TableCell className="text-sm text-gray-900">{result.relation || '-'}</TableCell>}
                      {visibleColumns.gender && <TableCell className="text-sm text-gray-900">{result.gender || '-'}</TableCell>}
                      {visibleColumns.district && <TableCell className="text-gray-900">{result.district || '-'}</TableCell>}
                      {visibleColumns.village && <TableCell className="text-gray-900">{result.village || '-'}</TableCell>}
                      {visibleColumns.gotra && <TableCell className="text-gray-900">{result.gotra || '-'}</TableCell>}
                      {visibleColumns.caste && <TableCell className="text-gray-900">{result.caste || '-'}</TableCell>}
                      {visibleColumns.ritual_name_1 && <TableCell className="text-sm text-gray-900">{result.ritual_name_1 || '-'}</TableCell>}
                      {visibleColumns.date_of_ritual && <TableCell className="text-sm text-gray-900 whitespace-nowrap">{result.date_of_ritual || '-'}</TableCell>}
                      {visibleColumns.document_name && <TableCell className="text-sm text-gray-900">{result.document_name_field || result.document_name || '-'}</TableCell>}
                      <TableCell>
                        <Eye className="h-4 w-4 text-teal-600" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {/* Pagination inside the card - stays at bottom */}
            <div className="flex items-center justify-center gap-2 border-t bg-gray-50 p-4 mt-auto">
              {(hasPreviousPage === true || currentPage > 1) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePreviousPage}
                  disabled={isSearching || currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
              )}

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  Page {currentPage}
                </span>
                {totalPages > 1 && (
                  <span className="text-sm text-muted-foreground">
                    of {totalPages}
                  </span>
                )}
                <span className="text-sm text-muted-foreground">
                  • {totalResults} results found
                </span>
              </div>

              {(hasNextPage === true || currentPage < totalPages) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNextPage}
                  disabled={isSearching || currentPage >= totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
            <SearchIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Results Found</h3>
            <p className="text-sm text-muted-foreground">
              {searchQuery || filterDistrict || filterVillageCity || filterGotra || filterCaste || filterGivenName || filterSurname
                ? 'No results found matching your search criteria. Try adjusting your filters.'
                : 'No records available in the system.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdvancedSearch;
