import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Search, Loader2, BookOpen, FileText, ChevronRight, ChevronLeft, X } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { BahiViewerLayout } from './bahi-viewer/BahiViewerLayout';
import { SinglePageViewer } from './bahi-viewer/SinglePageViewer';
import type { PageDetails } from './bahi-viewer/FlipbookViewer';
import { TransliterateInput } from '@/components/ui/transliterate-input';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Bookshelf, { type BahiBook } from './bookshelf/Bookshelf';
import { documentMasterService, type DocumentMaster, type DocumentDetail, type UniqueDocumentInfo } from '@/api/documentMasterService';
import { heritageService, type FilterSearchResult } from '@/api/heritageService';
import { showErrorToast } from '@/utils/toastUtils';
import { getCacheKey, getFromCache, setToCache, clearCacheForContext } from '@/utils/filterCache';
import { IoFilter } from "react-icons/io5";

// Helper function to convert DocumentMaster to BahiBook format
const convertDocumentToBahiBook = (doc: DocumentMaster): BahiBook => {
  // Use the first page's thumbnail as cover (0th page from S3)
  const coverUrl = doc.pages.length > 0 ? doc.pages[0].s3_thumb_url : '/book-covers/default.jpg';

  // Map status to BahiBook status type
  const status: 'completed' | 'partial' | 'processing' =
    doc.status === 'Completed' || doc.status === 'Processed' ? 'completed' :
    doc.status === 'Processing' ? 'processing' :
    doc.status === 'Failed' ? 'partial' : 'partial';

  return {
    id: doc._id,
    title: doc.document_name,
    location: {
      state: '',
      district: '',
      village: ''
    },
    caste: '',
    year: undefined, // Don't show year since it's not in API response
    pages: doc.pages.length,
    status,
    coverUrl,
    // Store the full document data for later use (includes all pages with S3 URLs!)
    documentData: doc
  };
};

// Helper function to deduplicate filter options by name
// Handles Hindi text, invisible characters, and whitespace variations
const deduplicateByName = <T extends { name: string }>(items: T[]): T[] => {
  const seen = new Set<string>();
  return items.filter(item => {
    if (!item.name) return false;
    // Normalize: trim, collapse whitespace, normalize unicode, lowercase
    const normalizedName = item.name
      .trim()
      .replace(/\s+/g, ' ')           // Collapse multiple spaces to single space
      .normalize('NFC')                // Normalize unicode characters
      .toLowerCase();
    if (!normalizedName || seen.has(normalizedName)) {
      return false;
    }
    seen.add(normalizedName);
    return true;
  });
};

// Grouped search results by page
interface PageSearchResult {
  pageNumber: number;
  bookName: string;
  masterId: string;
  matchCount: number;
  thumbnailUrl: string;
  imageNo: string; // Full image_no for matching with pages array
  results: DocumentDetail[];
}

const BahiBooks: React.FC = () => {
  const [showViewer, setShowViewer] = useState(false);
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
    initialPage?: number; // For direct page navigation from search
  } | null>(null);

  // Single page viewer state
  const [showSinglePage, setShowSinglePage] = useState(false);
  const [singlePageData, setSinglePageData] = useState<{
    imageUrl: string;
    title: string;
    pageInfo?: string;
    pageDetails?: PageDetails;
  } | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [selectedVillage, setSelectedVillage] = useState<string>('');
  const [selectedCaste, setSelectedCaste] = useState<string>('');
  const [selectedGotra, setSelectedGotra] = useState<string>('');

  // Filter options from API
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

  // API state
  const [documents, setDocuments] = useState<DocumentMaster[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [apiError, setApiError] = useState<string | null>(null);

  // Search results state (for wildcard search across all books)
  const [allSearchResults, setAllSearchResults] = useState<PageSearchResult[]>([]); // All results from API
  const [groupedSearchResults, setGroupedSearchResults] = useState<PageSearchResult[]>([]); // Current page results
  const [isSearchingPages, setIsSearchingPages] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Filtered books state (when only filters are applied, shows book names instead of pages)
  const [filteredBooks, setFilteredBooks] = useState<UniqueDocumentInfo[]>([]);
  const [showFilteredBooks, setShowFilteredBooks] = useState(false);

  // Split view state (book on left, pages on right)
  const [showSplitView, setShowSplitView] = useState(false);
  const [selectedFilteredBook, setSelectedFilteredBook] = useState<UniqueDocumentInfo | null>(null);
  const [filteredBookPages, setFilteredBookPages] = useState<PageSearchResult[]>([]);
  const [isLoadingFilteredPages, setIsLoadingFilteredPages] = useState(false);
  const [filteredPagesTotal, setFilteredPagesTotal] = useState(0);
  // Pagination state for filtered book pages (cursor-based like BahiViewerLayout)
  const [filteredPagesCurrentPage, setFilteredPagesCurrentPage] = useState(1);
  const [filteredPagesTotalPages, setFilteredPagesTotalPages] = useState(1);
  const [filteredPagesHasNext, setFilteredPagesHasNext] = useState(false);
  const [filteredPagesHasPrevious, setFilteredPagesHasPrevious] = useState(false);
  const [filteredPagesNextCursor, setFilteredPagesNextCursor] = useState<{ image_no: string } | null>(null);
  const [filteredPagesPrevCursor, setFilteredPagesPrevCursor] = useState<{ image_no: string } | null>(null);
  // All matching books for left side (from filter API without master_id)
  const [splitViewBooks, setSplitViewBooks] = useState<UniqueDocumentInfo[]>([]);
  const [isLoadingSplitViewBooks, setIsLoadingSplitViewBooks] = useState(false);

  // Pagination for search results (server-side pagination with cursors)
  const [searchCurrentPage, setSearchCurrentPage] = useState(1);
  const [searchResultsPerPage, setSearchResultsPerPage] = useState(18); // Updated from API response
  const [searchTotalResults, setSearchTotalResults] = useState(0);
  const [totalGroups, setTotalGroups] = useState(0);
  const [searchTotalPages, setSearchTotalPages] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);
  const [nextSearchAfter, setNextSearchAfter] = useState<{ image_no: string } | null>(null);
  const [previousSearchAfter, setPreviousSearchAfter] = useState<{ image_no: string } | null>(null);

  // Intersection Observer ref
  const observerTarget = useRef<HTMLDivElement>(null);

  // Ref to track if initial load is done (to skip triggering search on mount)
  const isInitialMount = useRef(true);
  // Ref to track if filter selection triggered the change (vs typing)
  const filterSelectionRef = useRef(false);

  // Fetch documents from API
  const fetchDocuments = useCallback(async (
    page: number = 1,
    reset: boolean = false,
    queryOverride?: string,
    districtOverride?: string,
    villageOverride?: string,
    casteOverride?: string,
    gotraOverride?: string
  ) => {
    if (reset) {
      setIsLoading(true);
      setApiError(null);
    } else {
      setIsLoadingMore(true);
    }

    try {
      // Use overrides if provided, otherwise use current state values
      // This prevents async state issues when clearing search
      const effectiveQuery = queryOverride !== undefined ? queryOverride : searchQuery;
      const effectiveDistrict = districtOverride !== undefined ? districtOverride : selectedDistrict;
      const effectiveVillage = villageOverride !== undefined ? villageOverride : selectedVillage;
      const effectiveCaste = casteOverride !== undefined ? casteOverride : selectedCaste;
      const effectiveGotra = gotraOverride !== undefined ? gotraOverride : selectedGotra;

      // Build search parameters according to API specification:
      // - API requires 'q' parameter to always be present
      // - Default: Show ALL bahi books (use wildcard for q)
      // - If status filter is selected, use q=<status>&fields=status
      // - If text search is provided, use q=<searchQuery> (searches all fields)
      const params: any = {
        feature: 'bahi',    // Always 'bahi' to ensure bahi books are visible
      };

      // For wildcard search - always use q=Processed&fields=status
      params.q = 'Processed';
      params.fields = 'status';

      // Add filters if selected
      if (effectiveDistrict) {
        params.district = effectiveDistrict;
      }
      if (effectiveVillage) {
        params.village = effectiveVillage;
      }
      if (effectiveCaste) {
        params.caste = effectiveCaste;
      }
      if (effectiveGotra) {
        params.gotra = effectiveGotra;
      }

      const response = await documentMasterService.searchDocuments(params);

      if (response.success && response.data) {
        const newDocuments = response.data.results;

        if (reset) {
          setDocuments(newDocuments);
        } else {
          setDocuments(prev => [...prev, ...newDocuments]);
        }

        setCurrentPage(page);
        setHasMore(response.data.pagination.hasNext);
        setTotalCount(response.data.pagination.total);
        setApiError(null);
      } else {
        throw new Error(response.message || 'API returned unsuccessful response');
      }
    } catch (error: any) {
      // Parse and create user-friendly error message
      let errorMessage = 'Unable to load bahi books';
      let errorTitle = 'Failed to load bahi books';

      // Check for API error response first (highest priority)
      if (error?.response?.data?.error) {
        // API returned an error object - use it directly
        errorMessage = error.response.data.error;
        errorTitle = 'API Error';
      } else if (error?.response?.data?.message) {
        // Alternative error format
        errorMessage = error.response.data.message;
        errorTitle = 'API Error';
      } else if (error?.response?.status) {
        // HTTP status errors
        const status = error.response.status;
        if (status === 400) {
          errorMessage = 'Bad request. Please check your search parameters.';
        } else if (status === 401 || status === 403) {
          errorMessage = 'Authentication failed. Please log in again.';
        } else if (status === 404) {
          errorMessage = 'Service not found. Please contact support.';
        } else if (status === 500) {
          errorMessage = 'Server error. Please try again later.';
        } else {
          errorMessage = `Server returned error code: ${status}`;
        }
      } else if (error?.message) {
        // Generic error messages
        if (error.message.includes('Network Error') || error.message.includes('ECONNREFUSED') || error.message.includes('ECONNRESET')) {
          errorMessage = 'Unable to connect to server. Please check your internet connection.';
        } else if (error.message.includes('timeout')) {
          errorMessage = 'Request timed out. Please try again.';
        } else {
          errorMessage = error.message;
        }
      }

      setApiError(errorMessage);

      // Show error toast with parsed message (single toast at a time)
      showErrorToast(errorTitle, {
        description: errorMessage,
        duration: 6000
      });
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [searchQuery, selectedStatus, selectedDistrict, selectedVillage, selectedCaste, selectedGotra]);

  // Initial load and auto-fetch when status filter changes
  useEffect(() => {
    fetchDocuments(1, true);
  }, [selectedStatus]); // eslint-disable-line react-hooks/exhaustive-deps

  // Trigger dynamic search when filters change (not on initial mount)
  // COMMENTED: Now search is only triggered when user SELECTS from dropdown, not while typing
  // useEffect(() => {
  //   if (isInitialMount.current) {
  //     isInitialMount.current = false;
  //     return;
  //   }
  //   // Only trigger if at least one filter is selected
  //   if (selectedDistrict || selectedVillage || selectedCaste || selectedGotra) {
  //     handleWildcardSearch('initial');
  //   }
  // }, [selectedDistrict, selectedVillage, selectedCaste, selectedGotra]); // eslint-disable-line react-hooks/exhaustive-deps

  // Trigger search ONLY when user selects from dropdown (not while typing)
  useEffect(() => {
    if (filterSelectionRef.current) {
      filterSelectionRef.current = false;
      handleWildcardSearch('initial');
    }
  }, [selectedDistrict, selectedVillage, selectedCaste, selectedGotra]); // eslint-disable-line react-hooks/exhaustive-deps

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading && !isLoadingMore) {
          fetchDocuments(currentPage + 1, false);
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, isLoading, isLoadingMore, currentPage, fetchDocuments]);

  // Convert documents to BahiBook format
  const bahiBooks = useMemo(() => {
    return documents.map(convertDocumentToBahiBook);
  }, [documents]);

  // Fetch ALL filter data on page load and store in localStorage (using centralized cache utility)
  useEffect(() => {
    const fetchAllFilters = async () => {
      // Helper to extract results from API response (handles both response structures)
      const extractResults = (res: any) => {
        return res?.results || res?.data?.results || [];
      };

      const districtKey = getCacheKey('districts', 'books');
      const villageKey = getCacheKey('villages', 'books');
      const casteKey = getCacheKey('castes', 'books');
      const gotraKey = getCacheKey('gotras', 'books');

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
      clearCacheForContext('books');
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Populate villages filtered by selected district (from cached data, no API call)
  const populateVillagesForDistrict = useCallback((district: string) => {
    const allVillages = getFromCache(getCacheKey('villages', 'books')) || [];
    if (!district) {
      setVillageOptions(deduplicateByName(allVillages));
      return;
    }
    const filtered = allVillages.filter((v: any) => v.district === district);
    setVillageOptions(deduplicateByName(filtered));
  }, []);

  // Populate castes filtered by selected district+village (from cached data, no API call)
  const populateCastesForSelection = useCallback((district: string, village: string) => {
    const allCastes = getFromCache(getCacheKey('castes', 'books')) || [];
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
    const allGotras = getFromCache(getCacheKey('gotras', 'books')) || [];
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

  // Filter from cached data based on user input (local filtering)
  const filterDistrictsFromCache = useCallback((query: string) => {
    const cached = getFromCache(getCacheKey('districts', 'books')) || [];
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
    const allVillages = getFromCache(getCacheKey('villages', 'books')) || [];
    // First filter by selected district
    let filtered = allVillages;
    if (selectedDistrict) {
      filtered = filtered.filter((v: any) => v.district === selectedDistrict);
    }
    // Then filter by search query
    if (query.trim()) {
      filtered = filtered.filter((item: FilterSearchResult) =>
        item.name.toLowerCase().includes(query.toLowerCase())
      );
    }
    setVillageOptions(deduplicateByName(filtered));
  }, [selectedDistrict]);

  const filterCastesFromCache = useCallback((query: string) => {
    const allCastes = getFromCache(getCacheKey('castes', 'books')) || [];
    // If cache is empty, don't filter - show nothing (data not loaded yet)
    if (allCastes.length === 0) {
      setCasteOptions([]);
      return;
    }
    let filtered = allCastes;
    // Only filter by district/village if the caste data has those fields
    if (selectedDistrict && filtered.some((c: any) => c.district)) {
      filtered = filtered.filter((c: any) => c.district === selectedDistrict);
    }
    if (selectedVillage && filtered.some((c: any) => c.village)) {
      filtered = filtered.filter((c: any) => c.village === selectedVillage);
    }
    if (query.trim()) {
      filtered = filtered.filter((item: FilterSearchResult) =>
        item.name.toLowerCase().includes(query.toLowerCase())
      );
    }
    // If filtering results in empty, show all castes instead
    if (filtered.length === 0 && (selectedDistrict || selectedVillage)) {
      filtered = allCastes;
      if (query.trim()) {
        filtered = filtered.filter((item: FilterSearchResult) =>
          item.name.toLowerCase().includes(query.toLowerCase())
        );
      }
    }
    setCasteOptions(deduplicateByName(filtered));
  }, [selectedDistrict, selectedVillage]);

  const filterGotrasFromCache = useCallback((query: string) => {
    const allGotras = getFromCache(getCacheKey('gotras', 'books')) || [];
    // If cache is empty, don't filter - show nothing (data not loaded yet)
    if (allGotras.length === 0) {
      setGotraOptions([]);
      return;
    }
    let filtered = allGotras;
    // Only filter by district/village/caste if the gotra data has those fields
    if (selectedDistrict && filtered.some((g: any) => g.district)) {
      filtered = filtered.filter((g: any) => g.district === selectedDistrict);
    }
    if (selectedVillage && filtered.some((g: any) => g.village)) {
      filtered = filtered.filter((g: any) => g.village === selectedVillage);
    }
    if (selectedCaste && filtered.some((g: any) => g.caste)) {
      filtered = filtered.filter((g: any) => g.caste === selectedCaste);
    }
    if (query.trim()) {
      filtered = filtered.filter((item: FilterSearchResult) =>
        item.name.toLowerCase().includes(query.toLowerCase())
      );
    }
    // If filtering results in empty, show all gotras instead
    if (filtered.length === 0 && (selectedDistrict || selectedVillage || selectedCaste)) {
      filtered = allGotras;
      if (query.trim()) {
        filtered = filtered.filter((item: FilterSearchResult) =>
          item.name.toLowerCase().includes(query.toLowerCase())
        );
      }
    }
    setGotraOptions(deduplicateByName(filtered));
  }, [selectedDistrict, selectedVillage, selectedCaste]);

  // COMMENTED: Old API-calling functions - now using local filtering from cache
  // const fetchDistricts = useCallback(async (query: string) => { ... }, []);
  // const fetchVillages = useCallback(async (query: string) => { ... }, [selectedDistrict]);
  // const fetchCastes = useCallback(async (query: string) => { ... }, [selectedDistrict, selectedVillage]);
  // const fetchGotras = useCallback(async (query: string) => { ... }, [selectedDistrict, selectedVillage, selectedCaste]);

  // Focus handlers - filter from cache when input is focused
  const handleDistrictFocus = useCallback(() => {
    setShowDistrictDropdown(true);
    filterDistrictsFromCache(selectedDistrict);
  }, [selectedDistrict, filterDistrictsFromCache]);

  const handleVillageFocus = useCallback(() => {
    setShowVillageDropdown(true);
    filterVillagesFromCache(selectedVillage);
  }, [selectedVillage, filterVillagesFromCache]);

  const handleCasteFocus = useCallback(() => {
    setShowCasteDropdown(true);
    filterCastesFromCache(selectedCaste);
  }, [selectedCaste, filterCastesFromCache]);

  const handleGotraFocus = useCallback(() => {
    setShowGotraDropdown(true);
    filterGotrasFromCache(selectedGotra);
  }, [selectedGotra, filterGotrasFromCache]);

  // Filter input handlers - filter from cache (no API calls)
  const handleDistrictInputChange = useCallback((value: string) => {
    const wasNotEmpty = selectedDistrict !== '';
    setSelectedDistrict(value);
    setShowDistrictDropdown(true);
    filterDistrictsFromCache(value);
    // If cleared via backspace, trigger search
    if (value === '' && wasNotEmpty) {
      filterSelectionRef.current = true;
      setSelectedVillage('');
      setSelectedCaste('');
      setSelectedGotra('');
    }
  }, [filterDistrictsFromCache, selectedDistrict]);

  const handleVillageInputChange = useCallback((value: string) => {
    const wasNotEmpty = selectedVillage !== '';
    setSelectedVillage(value);
    setShowVillageDropdown(true);
    filterVillagesFromCache(value);
    // If cleared via backspace, trigger search
    if (value === '' && wasNotEmpty) {
      filterSelectionRef.current = true;
      setSelectedCaste('');
      setSelectedGotra('');
    }
  }, [filterVillagesFromCache, selectedVillage]);

  const handleCasteInputChange = useCallback((value: string) => {
    const wasNotEmpty = selectedCaste !== '';
    setSelectedCaste(value);
    setShowCasteDropdown(true);
    filterCastesFromCache(value);
    // If cleared via backspace, trigger search
    if (value === '' && wasNotEmpty) {
      filterSelectionRef.current = true;
      setSelectedGotra('');
    }
  }, [filterCastesFromCache, selectedCaste]);

  const handleGotraInputChange = useCallback((value: string) => {
    const wasNotEmpty = selectedGotra !== '';
    setSelectedGotra(value);
    setShowGotraDropdown(true);
    filterGotrasFromCache(value);
    // If cleared via backspace, trigger search
    if (value === '' && wasNotEmpty) {
      filterSelectionRef.current = true;
    }
  }, [filterGotrasFromCache, selectedGotra]);

  // Clear handlers for TransliterateInput onClear callback
  const handleDistrictClear = useCallback(() => {
    filterSelectionRef.current = true;
    setSelectedVillage('');
    setSelectedCaste('');
    setSelectedGotra('');
    setShowDistrictDropdown(false);
  }, []);

  const handleVillageClear = useCallback(() => {
    filterSelectionRef.current = true;
    setSelectedCaste('');
    setSelectedGotra('');
    setShowVillageDropdown(false);
  }, []);

  const handleCasteClear = useCallback(() => {
    filterSelectionRef.current = true;
    setSelectedGotra('');
    setShowCasteDropdown(false);
  }, []);

  const handleGotraClear = useCallback(() => {
    filterSelectionRef.current = true;
    setShowGotraDropdown(false);
  }, []);

  // Select option from dropdown - triggers search and populates dependent filters from cache (no API calls)
  const selectDistrictOption = (option: FilterSearchResult) => {
    filterSelectionRef.current = true;
    setSelectedDistrict(option.name);
    setShowDistrictDropdown(false);
    // Clear dependent filters when district changes
    setSelectedVillage('');
    setSelectedCaste('');
    setSelectedGotra('');
    // Populate dependent filters from cached data (no API call)
    populateVillagesForDistrict(option.name);
    populateCastesForSelection(option.name, '');
    populateGotrasForSelection(option.name, '', '');
  };

  const selectVillageOption = (option: FilterSearchResult) => {
    filterSelectionRef.current = true;
    setSelectedVillage(option.name);
    setShowVillageDropdown(false);
    // Clear dependent filters when village changes
    setSelectedCaste('');
    setSelectedGotra('');
    // Populate dependent filters from cached data (no API call)
    populateCastesForSelection(selectedDistrict, option.name);
    populateGotrasForSelection(selectedDistrict, option.name, '');
  };

  const selectCasteOption = (option: FilterSearchResult) => {
    filterSelectionRef.current = true;
    setSelectedCaste(option.name);
    setShowCasteDropdown(false);
    // Clear dependent filter when caste changes
    setSelectedGotra('');
    // Populate gotras from cached data (no API call)
    populateGotrasForSelection(selectedDistrict, selectedVillage, option.name);
  };

  const selectGotraOption = (option: FilterSearchResult) => {
    filterSelectionRef.current = true;
    setSelectedGotra(option.name);
    setShowGotraDropdown(false);
  };

  // Wildcard search across all books - uses backend pagination with cursors
  const handleWildcardSearch = useCallback(async (direction: 'next' | 'prev' | 'initial' = 'initial') => {
    // Check if there's any search criteria (query or filters)
    const hasSearchQuery = searchQuery.trim();
    const hasFilters = selectedDistrict || selectedVillage || selectedCaste || selectedGotra;
    const hasSearchCriteria = hasSearchQuery || hasFilters;

    if (!hasSearchCriteria) {
      setShowSearchResults(false);
      setShowFilteredBooks(false);
      setGroupedSearchResults([]);
      setFilteredBooks([]);
      setSearchTotalPages(1);
      setTotalGroups(0);
      setHasNextPage(false);
      setHasPreviousPage(false);
      setNextSearchAfter(null);
      setPreviousSearchAfter(null);
      fetchDocuments(1, true, '');
      return;
    }

    setIsSearchingPages(true);

    try {
      // Build request params with separate filter parameters
      const params: any = {
        q: searchQuery.trim() || undefined,
        district: selectedDistrict || undefined,
        village: selectedVillage || undefined,
        caste: selectedCaste || undefined,
        gotra: selectedGotra || undefined,
      };

      // Add search_after or search_before based on direction
      if (direction === 'next' && nextSearchAfter) {
        params.search_after = JSON.stringify(nextSearchAfter);
      } else if (direction === 'prev' && previousSearchAfter) {
        params.search_before = JSON.stringify(previousSearchAfter);
      }

      // If only filters are applied (no search query), show books instead of pages
      if (!hasSearchQuery && hasFilters) {
        setShowFilteredBooks(true);
        setShowSearchResults(false);

        const response = await documentMasterService.searchBooksWithFilter(params);

        if (!response.success || !response.data) {
          setFilteredBooks([]);
          setSearchTotalResults(0);
          setHasNextPage(false);
          setHasPreviousPage(false);
          return;
        }

        const uniqueBooks = response.data.uniqueDocumentNames || [];
        const pagination = response.data.pagination;

        setFilteredBooks(uniqueBooks);
        setSearchTotalResults(pagination?.totalDocuments || uniqueBooks.length);
        setTotalGroups(pagination?.totalGroups || uniqueBooks.length);
        setSearchTotalPages(pagination?.totalPages || 1);
        setHasNextPage(pagination?.hasNext || false);
        setHasPreviousPage(pagination?.hasPrevious || false);
        setNextSearchAfter(response.data.nextSearchAfter || null);
        setPreviousSearchAfter(response.data.previousSearchAfter || null);

        // Update current page number
        if (direction === 'next') {
          setSearchCurrentPage(prev => prev + 1);
        } else if (direction === 'prev') {
          setSearchCurrentPage(prev => Math.max(1, prev - 1));
        } else {
          setSearchCurrentPage(1);
        }
        return;
      }

      // If search query is provided, show page results (existing logic)
      setShowSearchResults(true);
      setShowFilteredBooks(false);

      const response = await documentMasterService.searchDocumentDetailsWithFilter(params);

      if (!response.success || !response.data) {
        setGroupedSearchResults([]);
        setSearchTotalResults(0);
        setHasNextPage(false);
        setHasPreviousPage(false);
        return;
      }

      // Backend now returns grouped results - no need for frontend grouping!
      const groupedResults = response.data.groupedResults || [];
      const pagination = response.data.pagination;

      // Handle empty results (no matches found)
      if (groupedResults.length === 0) {
        setGroupedSearchResults([]);
        setSearchTotalResults(0);
        setTotalGroups(0);
        setHasNextPage(false);
        setHasPreviousPage(false);
        return;
      }

      // Convert backend grouped format to PageSearchResult format
      const pageResults: PageSearchResult[] = groupedResults
        .filter(group => group.documents && group.documents.length > 0) // Filter out empty groups
        .map(group => {
          const firstDoc = group.documents[0];
          const imageNo = group.image_no || '';
          const pageMatch = imageNo.match(/(\d+)$/);
          const pageNum = pageMatch ? parseInt(pageMatch[1], 10) : 1;

          return {
            pageNumber: pageNum,
            bookName: firstDoc?.document_name || 'Unknown Book',
            masterId: firstDoc?.master_id || '',
            matchCount: group.documents.length, // Highlight count = number of records on this page
            thumbnailUrl: firstDoc?.s3_image_thumb || '',
            imageNo: imageNo, // Store full image_no for matching with pages array
            results: group.documents
          };
        });

      // Count total result entries
      const totalEntries = pageResults.reduce((sum, page) => sum + page.matchCount, 0);

      // Update results and pagination state
      setGroupedSearchResults(pageResults);
      setSearchTotalResults(totalEntries);
      setTotalGroups(pagination?.totalGroups || 0);
      setSearchTotalPages(pagination?.totalPages || 1);

      // Update results per page from API response
      if (pagination?.groupsPerPage) {
        setSearchResultsPerPage(pagination.groupsPerPage);
      }

      // Update pagination cursors
      setHasNextPage(pagination?.hasNext || false);
      setHasPreviousPage(pagination?.hasPrevious || false);
      setNextSearchAfter(response.data.nextSearchAfter || null);
      setPreviousSearchAfter(response.data.previousSearchAfter || null);

      // Update current page number
      if (direction === 'next') {
        setSearchCurrentPage(prev => prev + 1);
      } else if (direction === 'prev') {
        setSearchCurrentPage(prev => Math.max(1, prev - 1));
      } else {
        setSearchCurrentPage(1);
      }
    } catch (error: any) {
      showErrorToast('Search failed', {
        description: error?.message || 'Unable to search. Please try again.'
      });
      setGroupedSearchResults([]);
      setFilteredBooks([]);
      setSearchTotalResults(0);
      setHasNextPage(false);
      setHasPreviousPage(false);
    } finally {
      setIsSearchingPages(false);
    }
  }, [searchQuery, selectedDistrict, selectedVillage, selectedCaste, selectedGotra, nextSearchAfter, previousSearchAfter, fetchDocuments]);

  // Open a specific page from search results in single page viewer
  const handleOpenPageFromSearch = useCallback(async (searchResult: PageSearchResult) => {
    try {
      // Use the thumbnail URL from the search result directly
      // The search results already contain the s3_image_thumb from the first document
      // We can use this or fetch the full image

      const firstResult = searchResult.results[0];

      if (firstResult && firstResult.s3_image) {
        // Convert search results to PageDetails format
        const pageDetails: PageDetails = {
          image_no: searchResult.imageNo,
          documents: searchResult.results.map(doc => ({
            _id: doc._id,
            master_id: doc.master_id,
            document_name: doc.document_name,
            zip_name: doc.zip_name,
            feature: doc.feature,
            purohit_id: doc.purohit_id,
            purohit_name: doc.purohit_name,
            image_no: doc.image_no,
            document_name_field: doc.document_name_field,
            document_number: doc.document_number,
            folio_number: doc.folio_number,
            s3_image_thumb: doc.s3_image_thumb,
            s3_image: doc.s3_image,
            district: doc.district,
            tehsil: doc.tehsil,
            station: doc.station,
            postoffice: doc.postoffice,
            pincode: doc.pincode,
            village_city: (doc as any).village_city || doc.village,
            place: doc.place,
            kul_devta: doc.kul_devta,
            gotra: doc.gotra,
            caste: doc.caste,
            sub_caste: doc.sub_caste,
            given_name: doc.given_name,
            surname: doc.surname,
            relation: doc.relation,
            family_id: doc.family_id,
            gender: doc.gender,
            date_of_ritual: doc.date_of_ritual,
            ritual_name_1: doc.ritual_name_1,
            whose_ritual_1: doc.whose_ritual_1,
            ritual_name_2: doc.ritual_name_2,
            whose_ritual_2: doc.whose_ritual_2,
            contact_number_1: doc.contact_number_1,
            contact_number_2: doc.contact_number_2,
          }))
        };

        // Use the s3_image directly from the search result
        setSinglePageData({
          imageUrl: firstResult.s3_image,
          title: searchResult.bookName,
          pageInfo: `Page ${searchResult.pageNumber} • ${searchResult.matchCount} result${searchResult.matchCount > 1 ? 's' : ''} found`,
          pageDetails: pageDetails
        });
        setShowSinglePage(true);
      } else {
        showErrorToast('Unable to open page', {
          description: 'Image not available for this page.'
        });
      }
    } catch (error) {
      showErrorToast('Unable to open page', {
        description: 'Failed to load the page. Please try again.'
      });
    }
  }, []);

  const handleOpenViewer = (book: BahiBook, initialFilters?: { district?: string; village?: string; caste?: string; gotra?: string }) => {
    // Convert new BahiBook format to legacy format expected by viewer
    // IMPORTANT: Pass the full documentData which includes pages array with S3 URLs
    const legacyBook: any = {
      id: book.id,
      title: book.title,
      district: book.location.district,
      village: book.location.village || '',
      caste: book.caste || '',
      year: book.year || 0,
      state: book.location.state,
      pages: book.pages || 0,
      status: book.status,
      // Pass the pages array from the API response (contains s3_image_url and s3_thumb_url)
      pagesData: book.documentData?.pages || []
    };
    // Pass initial filters if provided (for filtered book view)
    if (initialFilters) {
      legacyBook.initialFilters = initialFilters;
    }
    setSelectedBook(legacyBook);
    setShowViewer(true);
  };

  const handleBackToBooks = () => {
    setShowViewer(false);
    setSelectedBook(null);
    setShowSearchResults(false);
    setShowFilteredBooks(false);
  };

  // Fetch all matching books using filter API WITHOUT master_id (for left side)
  const fetchBooksForSplitView = async () => {
    setIsLoadingSplitViewBooks(true);

    try {
      const params: any = {
        district: selectedDistrict || undefined,
        village: selectedVillage || undefined,
        caste: selectedCaste || undefined,
        gotra: selectedGotra || undefined,
      };

      const response = await documentMasterService.searchBooksWithFilter(params);

      if (response.success && response.data) {
        const uniqueBooks = (response.data as any).uniqueDocumentNames || [];
        setSplitViewBooks(uniqueBooks);
      }
    } catch (error) {
      console.error('Failed to load books:', error);
    } finally {
      setIsLoadingSplitViewBooks(false);
    }
  };

  // Fetch pages for a selected filtered book using filter API WITH master_id (for right side)
  // Supports cursor-based pagination like BahiViewerLayout
  const fetchPagesForFilteredBook = async (book: UniqueDocumentInfo, direction: 'next' | 'prev' | 'initial' = 'initial') => {
    setIsLoadingFilteredPages(true);

    // Reset on initial load
    if (direction === 'initial') {
      setFilteredBookPages([]);
      setFilteredPagesCurrentPage(1);
      setFilteredPagesNextCursor(null);
      setFilteredPagesPrevCursor(null);
    }

    try {
      const params: any = {
        master_id: book.master_id,
        district: selectedDistrict || undefined,
        village: selectedVillage || undefined,
        caste: selectedCaste || undefined,
        gotra: selectedGotra || undefined,
      };

      // Add cursor for pagination
      if (direction === 'next' && filteredPagesNextCursor) {
        params.search_after = JSON.stringify(filteredPagesNextCursor);
      } else if (direction === 'prev' && filteredPagesPrevCursor) {
        params.search_before = JSON.stringify(filteredPagesPrevCursor);
      }

      const response = await documentMasterService.searchDocumentDetailsWithFilter(params);

      if (response.success && response.data) {
        const groupedResults = response.data.groupedResults || [];
        const pagination = response.data.pagination;

        // Convert to PageSearchResult format
        const pageResults: PageSearchResult[] = groupedResults
          .filter(group => group.documents && group.documents.length > 0)
          .map(group => {
            const firstDoc = group.documents[0];
            const imageNo = group.image_no || '';
            const pageMatch = imageNo.match(/(\d+)$/);
            const pageNum = pageMatch ? parseInt(pageMatch[1], 10) : 1;

            return {
              pageNumber: pageNum,
              bookName: firstDoc?.document_name || book.document_name,
              masterId: book.master_id,
              matchCount: group.documents.length,
              thumbnailUrl: firstDoc?.s3_image_thumb || '',
              imageNo: imageNo,
              results: group.documents
            };
          });

        setFilteredBookPages(pageResults);
        setFilteredPagesTotal(pagination?.totalGroups || pageResults.length);
        setFilteredPagesTotalPages(pagination?.totalPages || 1);
        setFilteredPagesHasNext(pagination?.hasNext || false);
        setFilteredPagesHasPrevious(pagination?.hasPrevious || false);

        // Update cursors for next/prev navigation
        setFilteredPagesNextCursor(response.data.nextSearchAfter || null);
        setFilteredPagesPrevCursor(response.data.previousSearchAfter || null);

        // Update current page based on direction
        if (direction === 'next') {
          setFilteredPagesCurrentPage(prev => prev + 1);
        } else if (direction === 'prev') {
          setFilteredPagesCurrentPage(prev => Math.max(1, prev - 1));
        }
      }
    } catch (error) {
      showErrorToast('Failed to load pages', {
        description: 'Unable to load pages for this book.'
      });
    } finally {
      setIsLoadingFilteredPages(false);
    }
  };

  // Open a book from filtered results - show split view with book on left, pages on right
  const handleOpenBookFromFilter = (book: UniqueDocumentInfo) => {
    setSelectedFilteredBook(book);
    setShowSplitView(true);
    // Call both APIs:
    // 1. Filter API without master_id - get all matching books for left side
    fetchBooksForSplitView();
    // 2. Filter API with master_id - get pages for selected book on right side
    fetchPagesForFilteredBook(book, 'initial');
  };

  // Select a different book from the left side list
  const handleSelectBookInSplitView = (book: UniqueDocumentInfo) => {
    setSelectedFilteredBook(book);
    fetchPagesForFilteredBook(book, 'initial');
  };

  // Pagination handlers for filtered pages in split view
  const handleFilteredPagesNextPage = () => {
    if (filteredPagesHasNext && selectedFilteredBook) {
      fetchPagesForFilteredBook(selectedFilteredBook, 'next');
    }
  };

  const handleFilteredPagesPreviousPage = () => {
    if (filteredPagesHasPrevious && selectedFilteredBook) {
      fetchPagesForFilteredBook(selectedFilteredBook, 'prev');
    }
  };

  // Ref to track if filter selection triggered the change in split view
  const splitViewFilterSelectionRef = useRef(false);

  // Re-fetch both books and pages when filters change in split view (triggered by dropdown selection)
  useEffect(() => {
    if (showSplitView && splitViewFilterSelectionRef.current) {
      splitViewFilterSelectionRef.current = false;
      // Re-fetch books list (left side)
      fetchBooksForSplitView();
      // Re-fetch pages for selected book (right side)
      if (selectedFilteredBook) {
        fetchPagesForFilteredBook(selectedFilteredBook, 'initial');
      }
    }
  }, [selectedDistrict, selectedVillage, selectedCaste, selectedGotra, showSplitView, selectedFilteredBook]); // eslint-disable-line react-hooks/exhaustive-deps

  // Close split view and go back to filtered books list
  const handleCloseSplitView = () => {
    setShowSplitView(false);
    setSelectedFilteredBook(null);
    setFilteredBookPages([]);
    setSplitViewBooks([]);
  };

  // Open page in flipbook viewer from split view (consistent with BookTile behavior)
  const handleOpenPageFromSplitView = (page: PageSearchResult) => {
    if (selectedFilteredBook) {
      // Find the index of the clicked page in filteredBookPages array
      const pageIndex = filteredBookPages.findIndex(p => p.imageNo === page.imageNo);
      const initialPageIndex = pageIndex >= 0 ? pageIndex + 1 : 1; // +1 because flipbook uses 1-indexed initialPage

      // Build a book object compatible with BahiViewerLayout
      const legacyBook: any = {
        id: selectedFilteredBook.master_id,
        title: selectedFilteredBook.document_name,
        district: selectedDistrict || '',
        village: selectedVillage || '',
        caste: selectedCaste || '',
        year: 0,
        state: '',
        pages: filteredBookPages.length, // Use filtered pages count, not total
        status: 'completed',
        // Pass pages data from filtered results for flipbook
        pagesData: filteredBookPages.map(p => ({
          s3_image_url: p.results[0]?.s3_image || '',
          s3_thumb_url: p.thumbnailUrl || '',
          image_no: p.imageNo
        })),
        // Set initial page to the INDEX in filtered pages (1-indexed for flipbook)
        initialPage: initialPageIndex,
        // Start directly in flipbook mode - no intermediate step
        initialFlipbookMode: true,
        // Pass current filters
        initialFilters: {
          district: selectedDistrict || undefined,
          village: selectedVillage || undefined,
          caste: selectedCaste || undefined,
          gotra: selectedGotra || undefined,
        },
        // Pass page details data for the Details sidebar
        pageDetailsData: filteredBookPages.map(p => ({
          image_no: p.imageNo,
          documents: p.results || []
        }))
      };
      setSelectedBook(legacyBook);
      setShowViewer(true);
    }
  };

  const handleCloseSinglePage = () => {
    setShowSinglePage(false);
    setSinglePageData(null);
  };

  // Clear search results when search query is cleared
  const handleSearchQueryChange = (value: string) => {
    setSearchQuery(value);
    if (!value.trim()) {
      setShowSearchResults(false);
      setShowFilteredBooks(false);
      setGroupedSearchResults([]);
      setFilteredBooks([]);
      setSearchCurrentPage(1);
      setSearchTotalResults(0);
      setTotalGroups(0);
      setSearchTotalPages(1);
      setHasNextPage(false);
      setHasPreviousPage(false);
      setNextSearchAfter(null);
      setPreviousSearchAfter(null);
      // Reload books when search is cleared - pass empty string explicitly to avoid async state issue
      fetchDocuments(1, true, '');
    }
  };

  // Handle pagination for search results (server-side cursor-based pagination)
  const handleSearchNextPage = () => {
    if (hasNextPage) {
      handleWildcardSearch('next');
    }
  };

  const handleSearchPreviousPage = () => {
    if (hasPreviousPage) {
      handleWildcardSearch('prev');
    }
  };

  // Clear all filters
  const handleClearFilters = useCallback(() => {
    setSelectedDistrict('');
    setSelectedVillage('');
    setSelectedCaste('');
    setSelectedGotra('');
    setSearchQuery('');
    // Close all dropdowns
    setShowDistrictDropdown(false);
    setShowVillageDropdown(false);
    setShowCasteDropdown(false);
    setShowGotraDropdown(false);
    // Don't clear options - they will be refetched when input is focused
    setShowSearchResults(false);
    setShowFilteredBooks(false);
    setGroupedSearchResults([]);
    setFilteredBooks([]);
    setSearchCurrentPage(1);
    setSearchTotalResults(0);
    setTotalGroups(0);
    setSearchTotalPages(1);
    setHasNextPage(false);
    setHasPreviousPage(false);
    setNextSearchAfter(null);
    setPreviousSearchAfter(null);
    // Close split view if open
    setShowSplitView(false);
    setSelectedFilteredBook(null);
    setFilteredBookPages([]);
    setSplitViewBooks([]);
    // Fetch all documents with wildcard q=* - pass empty string explicitly
    fetchDocuments(1, true, '');
  }, [fetchDocuments]);

  // Check if any filters are active
  const hasActiveFilters = searchQuery.trim() || selectedDistrict || selectedVillage || selectedCaste || selectedGotra;

  // If single page viewer is active, show it with black background
  if (showSinglePage && singlePageData) {
    return (
      <SinglePageViewer
        imageUrl={singlePageData.imageUrl}
        title={singlePageData.title}
        pageInfo={singlePageData.pageInfo}
        onClose={handleCloseSinglePage}
        pageDetails={singlePageData.pageDetails}
      />
    );
  }

  // Always render with consistent hook calls
  if (showViewer) {
    return <BahiViewerLayout onBackToBooks={handleBackToBooks} selectedBook={selectedBook} />;
  }

  // Split view - book on left, pages on right (when opening from filtered books)
  if (showSplitView && selectedFilteredBook) {
    return (
      <div className="flex flex-col h-screen bg-surface">
        {/* Header with back button */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-white">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={handleCloseSplitView}>
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back to Books
            </Button>
          </div>
        </div>

        {/* Filter Section - same as main page */}
        <div className="px-6 py-4 bg-white border-b overflow-x-auto">
          <div className="flex flex-wrap items-end gap-4">
            {/* District Filter */}
            <div className="relative flex-1 min-w-[180px]" ref={districtRef}>
              <label className="text-xs font-medium text-gray-500 mb-1 block">District</label>
              <div onFocus={handleDistrictFocus}>
                <TransliterateInput
                  value={selectedDistrict}
                  onChange={handleDistrictInputChange}
                  onClear={() => {
                    splitViewFilterSelectionRef.current = true;
                    setSelectedVillage('');
                    setSelectedCaste('');
                    setSelectedGotra('');
                    setShowDistrictDropdown(false);
                  }}
                  placeholder="Select district..."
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
                        onClick={() => {
                          splitViewFilterSelectionRef.current = true;
                          selectDistrictOption(option);
                        }}
                      >
                        {option.name}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Village Filter */}
            <div className="relative flex-1 min-w-[180px]" ref={villageRef}>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Village</label>
              <div onFocus={handleVillageFocus}>
                <TransliterateInput
                  value={selectedVillage}
                  onChange={handleVillageInputChange}
                  onClear={() => {
                    splitViewFilterSelectionRef.current = true;
                    setSelectedCaste('');
                    setSelectedGotra('');
                    setShowVillageDropdown(false);
                  }}
                  placeholder="Select village..."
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
                        onClick={() => {
                          splitViewFilterSelectionRef.current = true;
                          selectVillageOption(option);
                        }}
                      >
                        {option.name}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Caste Filter */}
            <div className="relative flex-1 min-w-[180px]" ref={casteRef}>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Caste</label>
              <div onFocus={handleCasteFocus}>
                <TransliterateInput
                  value={selectedCaste}
                  onChange={handleCasteInputChange}
                  onClear={() => {
                    splitViewFilterSelectionRef.current = true;
                    setSelectedGotra('');
                    setShowCasteDropdown(false);
                  }}
                  placeholder="Select caste..."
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
                        onClick={() => {
                          splitViewFilterSelectionRef.current = true;
                          selectCasteOption(option);
                        }}
                      >
                        {option.name}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Subcaste/Gotra Filter */}
            <div className="relative flex-1 min-w-[180px]" ref={gotraRef}>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Subcaste/Gotra</label>
              <div onFocus={handleGotraFocus}>
                <TransliterateInput
                  value={selectedGotra}
                  onChange={handleGotraInputChange}
                  onClear={() => {
                    splitViewFilterSelectionRef.current = true;
                    setShowGotraDropdown(false);
                  }}
                  placeholder="Select subcaste/gotra..."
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
                        onClick={() => {
                          splitViewFilterSelectionRef.current = true;
                          selectGotraOption(option);
                        }}
                      >
                        {option.name}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Clear Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                splitViewFilterSelectionRef.current = true;
                setSelectedDistrict('');
                setSelectedVillage('');
                setSelectedCaste('');
                setSelectedGotra('');
              }}
              className="h-10 px-4 flex items-center gap-1"
            >
              <X className="h-4 w-4" />
              Clear
            </Button>
          </div>
        </div>

        {/* Split content - Books list on left, Pages on right */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left side - All matching books */}
          <div className="w-80 border-r bg-white flex flex-col">
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-semibold text-sm text-gray-700">
                Matching Books
                {splitViewBooks.length > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {splitViewBooks.length}
                  </Badge>
                )}
              </h3>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {isLoadingSplitViewBooks ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : splitViewBooks.length > 0 ? (
                splitViewBooks.map((book, index) => (
                  <div
                    key={`${book.master_id}-${index}`}
                    className={`p-3 rounded-lg cursor-pointer transition-all ${
                      selectedFilteredBook?.master_id === book.master_id
                        ? 'bg-teal-100 border-2 border-teal-500'
                        : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                    }`}
                    onClick={() => handleSelectBookInSplitView(book)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        selectedFilteredBook?.master_id === book.master_id
                          ? 'bg-teal-200'
                          : 'bg-white'
                      }`}>
                        <BookOpen className={`h-5 w-5 ${
                          selectedFilteredBook?.master_id === book.master_id
                            ? 'text-teal-700'
                            : 'text-gray-500'
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium truncate ${
                          selectedFilteredBook?.master_id === book.master_id
                            ? 'text-teal-800'
                            : 'text-gray-700'
                        }`}>
                          {book.document_name}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500 text-sm">
                  No books found
                </div>
              )}
            </div>
          </div>

          {/* Right side - Pages grid */}
          <div className="flex-1 flex flex-col overflow-hidden bg-gray-50 relative">
            <div className="flex-1 overflow-y-auto p-6 pb-20">
              {isLoadingFilteredPages ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <span className="ml-2 text-muted-foreground">Loading pages...</span>
                </div>
              ) : filteredBookPages.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {filteredBookPages.map((page, index) => (
                    <Card
                      key={`${page.masterId}-${page.pageNumber}-${index}`}
                      className="hover:shadow-lg hover:border-teal-500 transition-all cursor-pointer group overflow-hidden"
                      onClick={() => handleOpenPageFromSplitView(page)}
                    >
                      <div className="relative">
                        <div className="aspect-[3/4] bg-gray-100 overflow-hidden">
                          {page.thumbnailUrl ? (
                            <img
                              src={page.thumbnailUrl}
                              alt={`Page ${page.pageNumber}`}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <FileText className="h-12 w-12" />
                            </div>
                          )}
                        </div>
                        {page.matchCount > 0 && (
                          <div className="absolute top-2 right-2">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-teal-600 text-white shadow-lg font-bold text-sm">
                              {page.matchCount >= 100 ? '99+' : page.matchCount}
                            </div>
                          </div>
                        )}
                      </div>
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sm">Page {page.pageNumber}</span>
                          <Button size="sm" variant="default" className="h-7 px-2">
                            <BookOpen className="h-3 w-3 mr-1" />
                            View
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full">
                  <Search className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No pages found for the selected filters</p>
                </div>
              )}
            </div>

            {/* Pagination controls for filtered pages - fixed at bottom */}
            {filteredBookPages.length > 0 && (
              <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-2 p-4 border-t bg-white shadow-lg">
                {(filteredPagesHasPrevious || filteredPagesCurrentPage > 1) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleFilteredPagesPreviousPage}
                    disabled={isLoadingFilteredPages || filteredPagesCurrentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                )}

                <span className="text-sm text-muted-foreground px-2">
                  Page {filteredPagesCurrentPage} of {filteredPagesTotalPages} • {filteredPagesTotal} pages found
                </span>

                {(filteredPagesHasNext || filteredPagesCurrentPage < filteredPagesTotalPages) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleFilteredPagesNextPage}
                    disabled={isLoadingFilteredPages || filteredPagesCurrentPage >= filteredPagesTotalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Bahi Books</h1>
          <p className="text-muted-foreground mt-1">
            Browse and search through digitized bahi books
          </p>
        </div>
        <Badge variant="subtle" className="text-sm">
          {totalCount} books found
        </Badge>
      </div>

      {/* Search and Filter Section */}
      <div className="mb-6">
          {/* Search Input with inline buttons */}
          {/* <div className="flex gap-2 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3  top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
              <TransliterateInput
                placeholder="Search by name, district, village, gotra..."
                value={searchQuery}
                onChange={(value) => handleSearchQueryChange(value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleWildcardSearch('initial');
                  }
                }}
                className="pl-10 h-10 bg-white border-gray-300 border pr-20"
              />
            </div>
            <Button
              onClick={() => handleWildcardSearch('initial')}
              disabled={isLoading || isSearchingPages}
              className="h-10 px-6 rounded-2xl bg-teal-700 hover:bg-teal-800"
            >
              {isLoading || isSearchingPages ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
            </Button>
            {!showFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFilters(true)}
                className="h-10 rounded-3xl px-4 flex items-center gap-1"
              >
                <IoFilter className="h-4 w-4" />
                Filters
              </Button>
            )}
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="h-10 px-4 flex items-center gap-1"
              >
                <X className="h-4 w-4" />
                Clear
              </Button>
            )}
          </div> */}

          {/* Collapsible Filter Dropdowns */}
          {/* {showFilters && ( */}
            <div className="overflow-x-auto">
              <div className="flex flex-wrap items-end gap-4">
                {/* District Filter */}
                <div className="relative flex-1 min-w-[180px]" ref={districtRef}>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">District</label>
                  <div onFocus={handleDistrictFocus}>
                    <TransliterateInput
                      value={selectedDistrict}
                      onChange={handleDistrictInputChange}
                      onClear={handleDistrictClear}
                      placeholder="Select district..."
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

                {/* Village Filter */}
                <div className="relative flex-1 min-w-[180px]" ref={villageRef}>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Village</label>
                  <div onFocus={handleVillageFocus}>
                    <TransliterateInput
                      value={selectedVillage}
                      onChange={handleVillageInputChange}
                      onClear={handleVillageClear}
                      placeholder="Select village..."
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

                {/* Caste Filter */}
                <div className="relative flex-1 min-w-[180px]" ref={casteRef}>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Caste</label>
                  <div onFocus={handleCasteFocus}>
                    <TransliterateInput
                      value={selectedCaste}
                      onChange={handleCasteInputChange}
                      onClear={handleCasteClear}
                      placeholder="Select caste..."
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

                {/* Subcaste/Gotra Filter */}
                <div className="relative flex-1 min-w-[180px]" ref={gotraRef}>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Subcaste/Gotra</label>
                  <div onFocus={handleGotraFocus}>
                    <TransliterateInput
                      value={selectedGotra}
                      onChange={handleGotraInputChange}
                      onClear={handleGotraClear}
                      placeholder="Select subcaste/gotra..."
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

              {/* Hide Filters Button */}
              {/* <div className="flex justify-end mt-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowFilters(false)}
                  className="text-xs text-gray-500 hover:text-gray-700"
                >
                  Hide Filters
                </Button>
              </div> */}

            </div>
          {/* )} */}

          {/* Search results summary */}
          {/* {showSearchResults && (
            <div className="pt-4 mt-4 border-t">
              <span className="text-sm text-muted-foreground">
                {searchTotalResults > 0 ? (
                  <>
                    Found {searchTotalResults} {searchTotalResults >= 100 ? '(showing up to 100 per page)' : ''} entries
                    {searchQuery && <> for "{searchQuery}"</>}
                    {selectedDistrict && <>, District: {selectedDistrict}</>}
                    {selectedVillage && <>, Village: {selectedVillage}</>}
                    {selectedCaste && <>, Caste: {selectedCaste}</>}
                    {selectedGotra && <>, Subcaste/Gotra: {selectedGotra}</>}
                  </>
                ) : (
                  <>
                    Searching
                    {searchQuery && <> for "{searchQuery}"</>}
                    {selectedDistrict && <>, District: {selectedDistrict}</>}
                    {selectedVillage && <>, Village: {selectedVillage}</>}
                    {selectedCaste && <>, Caste: {selectedCaste}</>}
                    {selectedGotra && <>, Subcaste/Gotra: {selectedGotra}</>}
                    ...
                  </>
                )}
              </span>
            </div>
          )} */}
      </div>

      {/* Filtered Books - When only filters are applied (no search query) */}
      {showFilteredBooks && (
        <div className="mb-6">
          <div className="flex items-center justify-between pt-6 pb-6">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <BookOpen className="h-5 w-5 " />
              Matching Books
              {filteredBooks.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {totalGroups} books found
                </Badge>
              )}
            </h2>
          </div>

          {isSearchingPages ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2 text-muted-foreground">Searching books...</span>
            </div>
          ) : filteredBooks.length > 0 ? (
            <>
              {/* Grid of book cards - styled like BookTile */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {filteredBooks.map((book, index) => (
                  <Card
                    key={`${book.master_id}-${index}`}
                    className="border-2 border-white rounded-2xl bg-[#D4E8DC] hover:shadow-lg transition-all duration-200 min-h-[180px]"
                  >
                    <CardContent className="p-5 space-y-3 flex flex-col h-full overflow-hidden">
                      {/* Title */}
                      <h3 className="text-base font-semibold text-gray-800 leading-tight line-clamp-2 break-words" title={book.document_name}>
                        {book.document_name}
                      </h3>

                      {/* Book icon with pages info */}
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <BookOpen className="h-4 w-4 flex-shrink-0" />
                        <span>Bahi Book</span>
                      </div>

                      {/* Spacer to push button to bottom */}
                      <div className="flex-1" />

                      {/* Open Button */}
                      <Button
                        onClick={() => handleOpenBookFromFilter(book)}
                        className="w-full h-11 text-sm font-medium bg-teal-700 hover:bg-teal-800 rounded-lg"
                      >
                        Open Bahi
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Pagination for filtered books */}
              {filteredBooks.length > 0 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  {(hasPreviousPage === true || searchCurrentPage > 1) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleSearchPreviousPage}
                      disabled={isSearchingPages || searchCurrentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                  )}

                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      {totalGroups} books found
                    </span>
                  </div>

                  {(hasNextPage === true || searchCurrentPage < searchTotalPages) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleSearchNextPage}
                      disabled={isSearchingPages || searchCurrentPage >= searchTotalPages}
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  )}
                </div>
              )}
            </>
          ) : (
            <Card className="border-2 border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No matching books found</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Try different filter criteria
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Search Results - Pages with Book Info (Grouped by Page) */}
      {showSearchResults && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Search Results
              {groupedSearchResults.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {totalGroups} pages found
                </Badge>
              )}
            </h2>
            {/* {searchTotalPages > 1 && (
              <span className="text-sm text-muted-foreground">
                Page {searchCurrentPage} of {searchTotalPages}
              </span>
            )} */}
          </div>

          {isSearchingPages ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2 text-muted-foreground">Searching pages...</span>
            </div>
          ) : groupedSearchResults.length > 0 ? (
            <>
              {/* Grid of page thumbnails with match counts */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {groupedSearchResults.map((item, index) => (
                  <Card
                    key={`${item.masterId}-${item.pageNumber}-${index}`}
                    className="hover:shadow-lg hover:border-teal-500 transition-all cursor-pointer group overflow-hidden"
                    onClick={() => handleOpenPageFromSearch(item)}
                  >
                    {/* <div className="relative">
                      <div className="aspect-[3/4] bg-gray-100 overflow-hidden">
                        {item.thumbnailUrl ? (
                          <img
                            src={item.thumbnailUrl}
                            alt={`Page ${item.pageNumber}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                            onError={(e) => {
                              e.currentTarget.src = '';
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <FileText className="h-12 w-12" />
                          </div>
                        )}
                      </div>

                      <div className="absolute top-2 right-2">
                        <div className="flex items-center justify-center w-10 h-8 rounded-full bg-teal-600 text-white shadow-lg font-bold text-sm">
                          {item.matchCount >= 100 ? '100+' : item.matchCount}
                        </div>
                      </div>

                      <div className="absolute inset-0 bg-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div> */}

                    {/* <CardContent className="p-3">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1 truncate">
                        <BookOpen className="h-3 w-3 flex-shrink-0" />
                        <span className="truncate">{item.bookName}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm">Page {item.pageNumber}</span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-teal-600 transition-colors" />
                      </div>

                      {item.results[0] && (
                        <div className="mt-2 text-xs text-muted-foreground truncate">
                          {item.results[0].given_name && (
                            <span className="bg-yellow-100 px-1 rounded mr-1">
                              {item.results[0].given_name}
                            </span>
                          )}
                          {item.results[0].gotra && (
                            <span className="bg-blue-100 px-1 rounded">
                              {item.results[0].gotra}
                            </span>
                          )}
                        </div>
                      )}
                    </CardContent> */}
                  </Card>
                )
                )}
              </div>

              {/* Pagination - server-side cursor-based pagination */}
              {groupedSearchResults.length > 0 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  {(hasPreviousPage === true || searchCurrentPage > 1) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleSearchPreviousPage}
                      disabled={isSearchingPages || searchCurrentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                  )}

                  <div className="flex items-center gap-2">
                    {/* <span className="text-sm text-muted-foreground">
                      Page {searchCurrentPage}
                    </span>
                    {searchTotalPages > 1 && (
                      <span className="text-sm text-muted-foreground">
                        of {searchTotalPages}
                      </span>
                    )} */}
                    <span className="text-sm text-muted-foreground">
                      • {totalGroups} pages found
                    </span>
                  </div>

                  {(hasNextPage === true || searchCurrentPage < searchTotalPages) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleSearchNextPage}
                      disabled={isSearchingPages || searchCurrentPage >= searchTotalPages}
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  )}
                </div>
              )}
            </>
          ) : (
            <Card className="border-2 border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Search className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No matching pages found</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Try different search terms
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Loading state */}
      {isLoading && !showSearchResults && !showFilteredBooks && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-48 w-full rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bookshelf - Only show when not displaying search results or filtered books */}
      {!isLoading && !showSearchResults && !showFilteredBooks && bahiBooks.length > 0 && (
        <>
          <Bookshelf books={bahiBooks} onBookClick={handleOpenViewer} />

          {/* Infinite scroll trigger */}
          <div ref={observerTarget} className="flex justify-center py-8">
            {isLoadingMore && (
              <div className="flex items-center gap-2">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="text-muted-foreground">Loading more books...</span>
              </div>
            )}
          </div>
        </>
      )}

      {/* Empty state - Only show when not displaying search results or filtered books */}
      {!isLoading && !showSearchResults && !showFilteredBooks && bahiBooks.length === 0 && !apiError && (
        <Card className="border-2 border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="rounded-full bg-muted p-4 mb-4">
              <Search className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">
              {searchQuery || selectedStatus !== 'all' ? 'No Bahi Books Found' : 'No Books Available'}
            </h3>
            <p className="text-muted-foreground text-center max-w-md mb-4">
              {searchQuery || selectedStatus !== 'all'
                ? "We couldn't find any books matching your search criteria. Try adjusting your filters or search terms."
                : "No bahi books are available."}
            </p>
            {(searchQuery || selectedStatus !== 'all') && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedStatus('all');
                  setShowSearchResults(false);
                  setGroupedSearchResults([]);
                  setSearchCurrentPage(1);
                  setSearchTotalResults(0);
                  setTotalGroups(0);
                  // Reload books to restore previous view
                  fetchDocuments(1, true);
                }}
              >
                Clear All Filters
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default BahiBooks;