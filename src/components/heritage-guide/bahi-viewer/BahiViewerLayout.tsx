import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ViewerHeader } from './ViewerHeader';
import { FilterSidebar } from './FilterSidebar';
import { PageViewer } from './PageViewer';
import { ThumbnailViewer, type SidebarBookInfo } from './ThumbnailViewer';
import { EntrySidebar } from './EntrySidebar';
import { ProofMode } from './ProofMode';
import { FlipbookViewer, type PageTypeInfo } from './FlipbookViewer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { documentMasterService, type DocumentDetail } from '@/api/documentMasterService';
import { heritageService, type FilterSearchResult } from '@/api/heritageService';
import { showErrorToast } from '@/utils/toastUtils';
import { getCacheKey, getFromCache, setToCache, clearCacheForContext } from '@/utils/filterCache';
import { TransliterateInput } from '@/components/ui/transliterate-input';
import { Search, Loader2, X } from 'lucide-react';
import { IoFilter } from "react-icons/io5";

export interface BahiBook {
  id: string;
  title: string;
  district: string;
  village: string;
  caste: string;
  year: string;
  totalPages: number;
  currentPage: number;
  highlights: Highlight[];
}

export interface Highlight {
  id: string;
  top: string;
  left: string;
  width: string;
  height: string;
  name: string;
  lineage: string;
  rituals: string[];
}

export interface ViewerState {
  searchQuery: string;
  selectedEntry: Highlight | null;
  currentPage: number;
  isProofMode: boolean;
  isThumbView: boolean;
  isFlipbookMode: boolean;
  filters: {
    fatherName: string;
    grandfatherName: string;
    otherKnownMember: string;
    gotra: string;
    ritualDate: string;
    whoseRitual: string;
    ritualType: string;
  };
}

// Grouped search result by page (similar to BahiBooks)
export interface PageSearchResult {
  pageNumber: number;
  imageNo: string; // Unique page identifier from API
  matchCount: number;
  thumbnailUrl: string;
  results: DocumentDetail[];
  // New fields for text-type documents
  type?: string; // 'text' | 'image' - default is image
  data?: string; // Text content when type is 'text'
}

interface BahiViewerLayoutProps {
  onBackToBooks?: () => void;
  selectedBook?: {
    id: string;
    title: string;
    district: string;
    village: string;
    caste: string;
    year: number;
    state: string;
    pages: number;
    status: string;
    pagesData?: any[]; // Array of page objects from API
    initialPage?: number; // For direct page navigation from search results
    initialFlipbookMode?: boolean; // Start directly in flipbook mode
    // Initial filter values (passed when opening from filtered books view)
    initialFilters?: {
      district?: string;
      village?: string;
      caste?: string;
      gotra?: string;
    };
    // Page details data for Details sidebar in flipbook
    pageDetailsData?: Array<{
      image_no: string;
      documents: any[];
    }>;
  };
}

export const BahiViewerLayout: React.FC<BahiViewerLayoutProps> = ({ onBackToBooks, selectedBook }) => {
  // Determine initial view state based on whether initialPage is provided
  const hasInitialPage = selectedBook?.initialPage && selectedBook.initialPage > 0;
  const startInFlipbook = selectedBook?.initialFlipbookMode === true;

  // All hooks declared at the top - this is critical for React
  const [viewerState, setViewerState] = useState<ViewerState>({
    searchQuery: '',
    selectedEntry: null,
    currentPage: hasInitialPage ? selectedBook.initialPage! : 1,
    isProofMode: false,
    isThumbView: !hasInitialPage && !startInFlipbook, // Start in thumbnail view unless initialPage or flipbook mode
    isFlipbookMode: startInFlipbook, // Start directly in flipbook if requested
    filters: {
      fatherName: '',
      grandfatherName: '',
      otherKnownMember: '',
      gotra: '',
      ritualDate: '',
      whoseRitual: '',
      ritualType: ''
    }
  });

  // Handle initialPage changes (e.g., when navigating from search results)
  React.useEffect(() => {
    if (selectedBook?.initialPage && selectedBook.initialPage > 0) {
      setViewerState(prev => ({
        ...prev,
        currentPage: selectedBook.initialPage!,
        isThumbView: false // Open directly to page view
      }));
    }
  }, [selectedBook?.initialPage]);

  // Pages data from selectedBook (already loaded from document-master API)
  const pagesFromBook = selectedBook?.pagesData || [];
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<DocumentDetail[]>([]);
  const [groupedSearchResults, setGroupedSearchResults] = useState<PageSearchResult[]>([]);
  const [filteredPageNumbers, setFilteredPageNumbers] = useState<number[] | undefined>(undefined);
  const [searchNotFound, setSearchNotFound] = useState(false);
  const [totalSearchEntries, setTotalSearchEntries] = useState(0);
  const [totalPagesFromApi, setTotalPagesFromApi] = useState(0);

  // Pagination state for search results
  const [searchCurrentPage, setSearchCurrentPage] = useState(1);
  const [searchTotalPages, setSearchTotalPages] = useState(1);
  const [searchHasNext, setSearchHasNext] = useState(false);
  const [searchHasPrevious, setSearchHasPrevious] = useState(false);

  // Grid pagination state (for non-search view) - cursor-based like AdvancedSearch
  const [gridCurrentPage, setGridCurrentPage] = useState(1);
  const [gridTotalPages, setGridTotalPages] = useState(1);
  const [gridHasNext, setGridHasNext] = useState(false);
  const [gridHasPrevious, setGridHasPrevious] = useState(false);
  const [isLoadingGrid, setIsLoadingGrid] = useState(false);
  const [totalGridItems, setTotalGridItems] = useState(0);
  const [gridPagesData, setGridPagesData] = useState<number[]>([]);
  // Cursor state for grid pagination
  const [gridNextSearchAfter, setGridNextSearchAfter] = useState<{ image_no: string } | null>(null);
  const [gridPreviousSearchAfter, setGridPreviousSearchAfter] = useState<{ image_no: string } | null>(null);

  // Sidebar books state (left side books list)
  const [sidebarBooks, setSidebarBooks] = useState<SidebarBookInfo[]>([]);
  const [isLoadingSidebarBooks, setIsLoadingSidebarBooks] = useState(false);
  // Currently active book from sidebar (if different from initial selectedBook)
  const [activeSidebarBook, setActiveSidebarBook] = useState<SidebarBookInfo | null>(null);

  // Filter states - initialize with initial filters if provided
  const [showFilters, setShowFilters] = useState(true);
  const [selectedDistrict, setSelectedDistrict] = useState<string>(selectedBook?.initialFilters?.district || '');
  const [selectedVillage, setSelectedVillage] = useState<string>(selectedBook?.initialFilters?.village || '');
  const [selectedCaste, setSelectedCaste] = useState<string>(selectedBook?.initialFilters?.caste || '');
  const [selectedGotra, setSelectedGotra] = useState<string>(selectedBook?.initialFilters?.gotra || '');

  // Track if initial filters were provided (to trigger search on mount)
  const hasInitialFilters = !!(selectedBook?.initialFilters?.district || selectedBook?.initialFilters?.village || selectedBook?.initialFilters?.caste || selectedBook?.initialFilters?.gotra);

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

  // Ref to track initial mount
  const isInitialMount = useRef(true);
  // Ref to track if filter selection triggered the change (vs typing)
  const filterSelectionRef = useRef(false);

  // Calculate total pages - use pagesFromBook, or fall back to filter results count
  const totalPages = pagesFromBook.length > 0
    ? pagesFromBook.length
    : (groupedSearchResults.length > 0 ? groupedSearchResults.length : 0);

  // No need to fetch separately - pages are already in selectedBook.pagesData!

  // Get the currently active master_id (from sidebar selection or original selectedBook)
  const activeMasterId = activeSidebarBook?.master_id || selectedBook?.id;
  const activeBookTitle = activeSidebarBook?.document_name || selectedBook?.title;

  // Create BahiBook from selectedBook or active sidebar book
  const currentBahi: BahiBook = {
    id: activeMasterId || '1',
    title: activeBookTitle || 'Bahi Book',
    district: selectedBook?.district || 'Unknown',
    village: selectedBook?.village || 'Unknown',
    caste: selectedBook?.caste || 'Unknown',
    year: selectedBook?.year?.toString() || '0',
    totalPages: totalPages,
    currentPage: viewerState.currentPage,
    highlights: [] // TODO: Map from API annotations when available
  };

  // Get page image URL by page number (index = pageNumber - 1)
  // Also checks groupedSearchResults for filter results when pagesFromBook is empty
  const getPageImageUrl = (pageNumber: number): string => {
    // First check if this is a text-type page (no image)
    const pageResult = groupedSearchResults.find(r => r.pageNumber === pageNumber);
    if (pageResult?.type === 'text' || pageResult?.results?.[0]?.type === 'text') {
      return ''; // No image for text-type pages
    }

    // Try to get from pagesFromBook
    const pageIndex = pageNumber - 1;
    if (pageIndex >= 0 && pageIndex < pagesFromBook.length) {
      const url = pagesFromBook[pageIndex].s3_image_url;
      // Return empty string if url is null, undefined, or 'null'
      if (!url || url === 'null' || url === 'undefined') {
        return '';
      }
      return url;
    }

    // Fall back to groupedSearchResults (for filter results)
    if (pageResult?.results?.[0]?.s3_image) {
      return pageResult.results[0].s3_image;
    }
    return '';
  };

  // Get page thumbnail URL by page number (index = pageNumber - 1)
  // Also checks groupedSearchResults for filter results when pagesFromBook is empty
  const getPageThumbnailUrl = (pageNumber: number): string => {
    // First try to get from pagesFromBook
    const pageIndex = pageNumber - 1;
    if (pageIndex >= 0 && pageIndex < pagesFromBook.length) {
      return pagesFromBook[pageIndex].s3_thumb_url || '';
    }
    // Fall back to groupedSearchResults (for filter results)
    const pageResult = groupedSearchResults.find(r => r.pageNumber === pageNumber);
    if (pageResult?.thumbnailUrl) {
      return pageResult.thumbnailUrl;
    }
    return '';
  };

  // Get master_id from selectedBook
  const masterId = selectedBook?.id;

  // Fetch ALL filter data on page load and store in localStorage (using centralized cache utility)
  useEffect(() => {
    if (!masterId) return;

    const fetchAllFilters = async () => {
      // Fetch Districts
      const districtKey = getCacheKey('districts', masterId);
      let districts = getFromCache(districtKey);
      if (!districts) {
        setIsLoadingDistricts(true);
        try {
          const res: any = await heritageService.searchDistricts({ master_id: masterId });
          if (res.success && res.results) {
            districts = res.results;
            setToCache(districtKey, districts);
          }
        } catch (e) { console.error('Failed to fetch districts:', e); }
        setIsLoadingDistricts(false);
      }
      setDistrictOptions(districts || []);

      // Fetch ALL Villages
      const villageKey = getCacheKey('villages', masterId);
      let villages = getFromCache(villageKey);
      if (!villages) {
        setIsLoadingVillages(true);
        try {
          const res: any = await heritageService.searchVillages({ master_id: masterId });
          if (res.success && res.results) {
            villages = res.results;
            setToCache(villageKey, villages);
          }
        } catch (e) { console.error('Failed to fetch villages:', e); }
        setIsLoadingVillages(false);
      }

      // Fetch ALL Castes
      const casteKey = getCacheKey('castes', masterId);
      let castes = getFromCache(casteKey);
      if (!castes) {
        setIsLoadingCastes(true);
        try {
          const res: any = await heritageService.searchCastes({ master_id: masterId });
          if (res.success && res.results) {
            castes = res.results;
            setToCache(casteKey, castes);
          }
        } catch (e) { console.error('Failed to fetch castes:', e); }
        setIsLoadingCastes(false);
      }

      // Fetch ALL Gotras
      const gotraKey = getCacheKey('gotras', masterId);
      let gotras = getFromCache(gotraKey);
      if (!gotras) {
        setIsLoadingGotras(true);
        try {
          const res: any = await heritageService.searchGotras({ master_id: masterId });
          if (res.success && res.results) {
            gotras = res.results;
            setToCache(gotraKey, gotras);
          }
        } catch (e) { console.error('Failed to fetch gotras:', e); }
        setIsLoadingGotras(false);
      }
    };

    fetchAllFilters();

    // Cleanup: Clear filter cache when component unmounts (leaving the page)
    return () => {
      if (masterId) {
        clearCacheForContext(masterId);
      }
    };
  }, [masterId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Populate villages filtered by selected district (from cached data, no API call)
  const populateVillagesForDistrict = useCallback((district: string) => {
    const allVillages = getFromCache(getCacheKey('villages', masterId)) || [];
    if (!district) {
      setVillageOptions(allVillages);
      return;
    }
    const filtered = allVillages.filter((v: any) => v.district === district);
    setVillageOptions(filtered);
  }, [masterId]);

  // Populate castes filtered by selected district+village (from cached data, no API call)
  const populateCastesForSelection = useCallback((district: string, village: string) => {
    const allCastes = getFromCache(getCacheKey('castes', masterId)) || [];
    if (!district && !village) {
      setCasteOptions(allCastes);
      return;
    }
    let filtered = allCastes;
    if (district) {
      filtered = filtered.filter((c: any) => c.district === district);
    }
    if (village) {
      filtered = filtered.filter((c: any) => c.village === village);
    }
    setCasteOptions(filtered);
  }, [masterId]);

  // Populate gotras filtered by selected district+village+caste (from cached data, no API call)
  const populateGotrasForSelection = useCallback((district: string, village: string, caste: string) => {
    const allGotras = getFromCache(getCacheKey('gotras', masterId)) || [];
    if (!district && !village && !caste) {
      setGotraOptions(allGotras);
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
    setGotraOptions(filtered);
  }, [masterId]);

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

  // Trigger search when filters change (not on initial mount)
  // COMMENTED: Now search is only triggered when user SELECTS from dropdown, not while typing
  // useEffect(() => {
  //   if (isInitialMount.current) {
  //     isInitialMount.current = false;
  //     return;
  //   }
  //   // Only trigger if at least one filter is selected
  //   if (selectedDistrict || selectedVillage || selectedCaste || selectedGotra) {
  //     handleSearch(true);
  //   }
  // }, [selectedDistrict, selectedVillage, selectedCaste, selectedGotra]); // eslint-disable-line react-hooks/exhaustive-deps

  // Trigger search ONLY when user selects from dropdown (not while typing)
  useEffect(() => {
    if (filterSelectionRef.current) {
      filterSelectionRef.current = false;
      handleSearch(true);
    }
  }, [selectedDistrict, selectedVillage, selectedCaste, selectedGotra]); // eslint-disable-line react-hooks/exhaustive-deps

  // Trigger search on mount if initial filters were provided
  const initialFilterSearchDone = useRef(false);
  useEffect(() => {
    if (hasInitialFilters && !initialFilterSearchDone.current && masterId) {
      initialFilterSearchDone.current = true;
      // Small delay to ensure component is fully mounted
      setTimeout(() => {
        handleSearch(true);
      }, 100);
    }
  }, [hasInitialFilters, masterId]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateViewerState = (updates: Partial<ViewerState>) => {
    setViewerState(prev => ({ ...prev, ...updates }));
  };

  const nextPage = () => {
    if (viewerState.currentPage < currentBahi.totalPages) {
      updateViewerState({ currentPage: viewerState.currentPage + 1 });
    }
  };

  const prevPage = () => {
    if (viewerState.currentPage > 1) {
      updateViewerState({ currentPage: viewerState.currentPage - 1 });
    }
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= currentBahi.totalPages) {
      updateViewerState({ currentPage: page });
    }
  };

  const selectEntry = (entry: Highlight) => {
    updateViewerState({ selectedEntry: entry });
  };

  const enterProofMode = () => {
    updateViewerState({ isProofMode: true });
  };

  const exitProofMode = () => {
    updateViewerState({ isProofMode: false });
  };

  const enterFullPageView = (page: number) => {
    // Changed: Open flipbook instead of page view
    updateViewerState({ isFlipbookMode: true, currentPage: page });
  };

  const backToThumbnails = () => {
    updateViewerState({ isThumbView: true });
  };

  const enterFlipbookMode = (page: number) => {
    updateViewerState({ isFlipbookMode: true, currentPage: page });
  };

  const exitFlipbookMode = () => {
    updateViewerState({ isFlipbookMode: false });
  };

  // Filter from cached data based on user input (local filtering)
  const filterDistrictsFromCache = useCallback((query: string) => {
    const cached = getFromCache(getCacheKey('districts', masterId)) || [];
    if (!query.trim()) {
      setDistrictOptions(cached);
    } else {
      const filtered = cached.filter((item: FilterSearchResult) =>
        item.name.toLowerCase().includes(query.toLowerCase())
      );
      setDistrictOptions(filtered);
    }
  }, [masterId]);

  const filterVillagesFromCache = useCallback((query: string) => {
    const allVillages = getFromCache(getCacheKey('villages', masterId)) || [];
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
    setVillageOptions(filtered);
  }, [masterId, selectedDistrict]);

  const filterCastesFromCache = useCallback((query: string) => {
    const allCastes = getFromCache(getCacheKey('castes', masterId)) || [];
    let filtered = allCastes;
    if (selectedDistrict) {
      filtered = filtered.filter((c: any) => c.district === selectedDistrict);
    }
    if (selectedVillage) {
      filtered = filtered.filter((c: any) => c.village === selectedVillage);
    }
    if (query.trim()) {
      filtered = filtered.filter((item: FilterSearchResult) =>
        item.name.toLowerCase().includes(query.toLowerCase())
      );
    }
    setCasteOptions(filtered);
  }, [masterId, selectedDistrict, selectedVillage]);

  const filterGotrasFromCache = useCallback((query: string) => {
    const allGotras = getFromCache(getCacheKey('gotras', masterId)) || [];
    let filtered = allGotras;
    if (selectedDistrict) {
      filtered = filtered.filter((g: any) => g.district === selectedDistrict);
    }
    if (selectedVillage) {
      filtered = filtered.filter((g: any) => g.village === selectedVillage);
    }
    if (selectedCaste) {
      filtered = filtered.filter((g: any) => g.caste === selectedCaste);
    }
    if (query.trim()) {
      filtered = filtered.filter((item: FilterSearchResult) =>
        item.name.toLowerCase().includes(query.toLowerCase())
      );
    }
    setGotraOptions(filtered);
  }, [masterId, selectedDistrict, selectedVillage, selectedCaste]);

  // Focus handlers - filter from cache when input is focused
  const handleDistrictFocus = useCallback(() => {
    setShowDistrictDropdown(true);
    // Filter from cache when focused
    filterDistrictsFromCache(selectedDistrict);
  }, [selectedDistrict, filterDistrictsFromCache]);

  const handleVillageFocus = useCallback(() => {
    setShowVillageDropdown(true);
    // Filter from cache when focused
    filterVillagesFromCache(selectedVillage);
  }, [selectedVillage, filterVillagesFromCache]);

  const handleCasteFocus = useCallback(() => {
    setShowCasteDropdown(true);
    // Filter from cache when focused
    filterCastesFromCache(selectedCaste);
  }, [selectedCaste, filterCastesFromCache]);

  const handleGotraFocus = useCallback(() => {
    setShowGotraDropdown(true);
    // Filter from cache when focused
    filterGotrasFromCache(selectedGotra);
  }, [selectedGotra, filterGotrasFromCache]);

  // Filter input handlers - filter from cache (no API calls) with backspace detection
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
    setSelectedGotra('');
    // Populate gotras from cached data (no API call)
    populateGotrasForSelection(selectedDistrict, selectedVillage, option.name);
  };

  const selectGotraOption = (option: FilterSearchResult) => {
    filterSelectionRef.current = true;
    setSelectedGotra(option.name);
    setShowGotraDropdown(false);
  };

  // Clear all filters
  const handleClearFilters = useCallback(() => {
    setSelectedDistrict('');
    setSelectedVillage('');
    setSelectedCaste('');
    setSelectedGotra('');
    setShowDistrictDropdown(false);
    setShowVillageDropdown(false);
    setShowCasteDropdown(false);
    setShowGotraDropdown(false);
    // Don't clear options - they will be refetched when input is focused
    // Clear search results and show all pages
    setFilteredPageNumbers(undefined);
    setSearchResults([]);
    setGroupedSearchResults([]);
    setSearchNotFound(false);
    updateViewerState({ searchQuery: '' });
    // Reset grid pagination - will be reloaded by useEffect
    setGridCurrentPage(1);
    setGridPagesData([]);
  }, []);

  // Check if any filters are active (without searchQuery)
  const hasActiveFilters = !!(selectedDistrict || selectedVillage || selectedCaste || selectedGotra);
  // Check if any filters or search query is active (for Clear button)
  const hasActiveFilterValues = hasActiveFilters || viewerState.searchQuery;

  // Fetch sidebar books from filter API (without master_id) - called on mount
  const fetchSidebarBooks = useCallback(async () => {
    setIsLoadingSidebarBooks(true);
    try {
      // Call filter API WITHOUT master_id to get all 
      const response = await documentMasterService.searchBooksWithFilter({
        district: selectedDistrict || undefined,
        village: selectedVillage || undefined,
        caste: selectedCaste || undefined,
        gotra: selectedGotra || undefined,
      });

      if (response.success && response.data) {
        const books = response.data.uniqueDocumentNames || [];
        setSidebarBooks(books);
      } else {
        setSidebarBooks([]);
      }
    } catch (error) {
      console.error('Failed to fetch sidebar books:', error);
      setSidebarBooks([]);
    } finally {
      setIsLoadingSidebarBooks(false);
    }
  }, [selectedDistrict, selectedVillage, selectedCaste, selectedGotra]);

  // Fetch sidebar books on mount and when filters change
  useEffect(() => {
    fetchSidebarBooks();
  }, [fetchSidebarBooks]);

  // Handle selecting a book from the sidebar - fetch pages for that book
  const handleSelectSidebarBook = useCallback(async (book: SidebarBookInfo) => {
    // Don't refetch if same book is selected
    if (book.master_id === activeMasterId) return;

    // Set the active book
    setActiveSidebarBook(book);
    setIsLoadingGrid(true);

    try {
      // Call filter API WITH master_id to get pages for this book
      const response = await documentMasterService.searchDocumentDetailsWithFilter({
        master_id: book.master_id,
        district: selectedDistrict || undefined,
        village: selectedVillage || undefined,
        caste: selectedCaste || undefined,
        gotra: selectedGotra || undefined,
      });

      if (response.success && response.data) {
        const pagination = response.data.pagination;
        const allGroupedResults = response.data.groupedResults || [];

        // Update pagination state
        setGridTotalPages(pagination?.totalPages || 1);
        setGridHasNext(pagination?.hasNext || false);
        setGridHasPrevious(pagination?.hasPrevious || false);
        setTotalGridItems(pagination?.totalDocuments || 0);
        setGridCurrentPage(1);

        // Update cursors for pagination
        setGridNextSearchAfter(response.data.nextSearchAfter || null);
        setGridPreviousSearchAfter(response.data.previousSearchAfter || null);

        // Convert grouped results to PageSearchResult format
        const grouped: PageSearchResult[] = allGroupedResults
          .filter(group => group.documents && group.documents.length > 0)
          .map(group => {
            const imageNo = group.image_no || '';
            // Extract page number from image_no
            const pageMatch = imageNo.match(/(\d+)$/);
            const pageNum = pageMatch ? parseInt(pageMatch[1], 10) : 1;
            const firstDoc = group.documents[0];

            return {
              pageNumber: pageNum,
              imageNo: imageNo,
              matchCount: group.documents.length,
              thumbnailUrl: firstDoc?.s3_image_thumb || '',
              results: group.documents,
              // Include type and data for text-type documents
              type: firstDoc?.type,
              data: firstDoc?.data
            };
          });

        setGroupedSearchResults(grouped);
        setSearchResults(allGroupedResults.flatMap(g => g.documents || []));

        // Extract page numbers
        const pageNumbers = grouped.map(g => g.pageNumber).sort((a, b) => a - b);
        setFilteredPageNumbers(pageNumbers.length > 0 ? pageNumbers : undefined);
        setGridPagesData(pageNumbers);
        setSearchNotFound(pageNumbers.length === 0);
        setTotalSearchEntries(pagination?.totalDocuments || 0);
      } else {
        setGroupedSearchResults([]);
        setSearchResults([]);
        setFilteredPageNumbers(undefined);
        setGridPagesData([]);
        setSearchNotFound(true);
      }
    } catch (error) {
      console.error('Failed to fetch pages for selected book:', error);
      showErrorToast('Failed to load book pages', {
        description: 'Unable to load pages. Please try again.'
      });
      setGroupedSearchResults([]);
      setSearchResults([]);
      setFilteredPageNumbers(undefined);
      setGridPagesData([]);
    } finally {
      setIsLoadingGrid(false);
    }
  }, [activeMasterId, selectedDistrict, selectedVillage, selectedCaste, selectedGotra]);

  // Search function using the filter API with master_id for book filtering
  // Groups results by unique pages similar to BahiBooks
  const handleSearch = useCallback(async (resetSearch = true, queryOverride?: string, filtersOverride?: ViewerState['filters'], pageNumber?: number) => {
    // Use overrides if provided to avoid async state issues
    const effectiveQuery = queryOverride !== undefined ? queryOverride : viewerState.searchQuery;
    const effectiveFilters = filtersOverride !== undefined ? filtersOverride : viewerState.filters;

    const hasActiveFilters = Object.values(effectiveFilters).some(value => value !== '');
    const hasNewFilters = selectedDistrict || selectedVillage || selectedCaste || selectedGotra;

    // If no filters and no search query, clear results and show all pages
    if (!hasActiveFilters && !hasNewFilters && !effectiveQuery) {
      setFilteredPageNumbers(undefined);
      setSearchResults([]);
      setGroupedSearchResults([]);
      setSearchNotFound(false);
      setTotalSearchEntries(0);
      setSearchCurrentPage(1);
      setSearchTotalPages(1);
      setSearchHasNext(false);
      setSearchHasPrevious(false);
      // Switch to thumbnail view to show all pages
      if (!viewerState.isThumbView) {
        updateViewerState({ isThumbView: true });
      }
      return;
    }

    if (resetSearch) {
      setIsSearching(true);
      setSearchNotFound(false);
    }

    try {
      // Fetch results from backend with master_id and filters
      // Use activeMasterId to support sidebar book selection
      const response = await documentMasterService.searchDocumentDetailsWithFilter({
        master_id: activeMasterId,
        q: effectiveQuery || undefined,
        district: selectedDistrict || undefined,
        village: selectedVillage || undefined,
        caste: selectedCaste || undefined,
        gotra: selectedGotra || undefined,
        page: pageNumber || 1,
      });

      if (!response.success || !response.data) {
        setFilteredPageNumbers(undefined);
        setSearchResults([]);
        setGroupedSearchResults([]);
        setSearchNotFound(true);
        setTotalSearchEntries(0);
        setTotalPagesFromApi(0);
        setSearchCurrentPage(1);
        setSearchTotalPages(1);
        setSearchHasNext(false);
        setSearchHasPrevious(false);
        return;
      }

      // Get pagination data from API response
      const pagination = response.data.pagination;
      const allDocuments = response.data.groupedResults || [];
      const totalEntries = pagination?.totalDocuments || allDocuments.reduce((sum, group) => sum + (group.documents?.length || 0), 0);

      setTotalSearchEntries(totalEntries);
      setTotalPagesFromApi(pagination?.totalGroups || 0);
      // Set pagination state from API response
      setSearchCurrentPage(pagination?.page || 1);
      setSearchTotalPages(pagination?.totalPages || 1);
      setSearchHasNext(pagination?.hasNext || false);
      setSearchHasPrevious(pagination?.hasPrevious || false);

      // Backend now returns grouped results - filter by current book's master_id
      const allGroupedResults = response.data.groupedResults || [];

      // Filter results to only include documents from the current book
      const bookFilteredResults = allGroupedResults
        .map(group => ({
          ...group,
          documents: group.documents.filter(doc => doc.master_id === activeMasterId)
        }))
        .filter(group => group.documents && group.documents.length > 0); // Remove empty groups

      // Handle empty results (no matches found in this book)
      if (bookFilteredResults.length === 0) {
        setFilteredPageNumbers(undefined);
        setSearchResults([]);
        setGroupedSearchResults([]);
        setSearchNotFound(true);
        return;
      }

      // Convert backend grouped format to PageSearchResult format
      const grouped: PageSearchResult[] = bookFilteredResults
        .filter(group => group.documents && group.documents.length > 0) // Filter out empty groups
        .map(group => {
          const imageNo = group.image_no || '';

          // Find the actual page number by matching image_no with pagesData
          let pageNum = 1;
          const matchingPageIndex = pagesFromBook.findIndex(page =>
            page.image_no === imageNo
          );

          if (matchingPageIndex !== -1) {
            // Page number is index + 1 (1-indexed)
            pageNum = matchingPageIndex + 1;
          } else {
            // Fallback: Extract from image_no if page not found in pagesData
            const pageMatch = imageNo.match(/(\d+)$/);
            pageNum = pageMatch ? parseInt(pageMatch[1], 10) : 1;
          }

          const firstDoc = group.documents[0];
          return {
            pageNumber: pageNum,
            imageNo: imageNo,
            matchCount: group.documents.length, // Highlight count = number of records on this page
            thumbnailUrl: firstDoc?.s3_image_thumb || '',
            results: group.documents,
            // Include type and data for text-type documents
            type: firstDoc?.type,
            data: firstDoc?.data
          };
        });

      // Flatten grouped results for backward compatibility
      const allResults = bookFilteredResults
        .filter(group => group.documents && group.documents.length > 0) // Filter out empty groups
        .flatMap(group => group.documents);
      setSearchResults(allResults);
      setGroupedSearchResults(grouped);

      // Extract unique page numbers for filtering thumbnails
      const uniquePageNumbers = grouped.map(g => g.pageNumber).sort((a, b) => a - b);

      if (uniquePageNumbers.length > 0) {
        setFilteredPageNumbers(uniquePageNumbers);
        setSearchNotFound(false);

        // If we have search results and we're not in thumbnail view, switch to thumbnail view
        if (!viewerState.isThumbView) {
          updateViewerState({ isThumbView: true });
        }
      } else {
        setFilteredPageNumbers(undefined);
        setSearchNotFound(true);
      }
    } catch (error: any) {
      showErrorToast('Search failed', {
        description: error?.message || 'Unable to search. Please try again.'
      });
      setFilteredPageNumbers(undefined);
      setSearchResults([]);
      setGroupedSearchResults([]);
      setSearchNotFound(false);
      setTotalSearchEntries(0);
    } finally {
      setIsSearching(false);
    }
  }, [viewerState.searchQuery, viewerState.filters, viewerState.isThumbView, activeMasterId, pagesFromBook, selectedDistrict, selectedVillage, selectedCaste, selectedGotra]);

  // Get filtered pages - now returns actual filtered results
  const getFilteredPages = useCallback(() => {
    return filteredPageNumbers;
  }, [filteredPageNumbers]);

  // Clear search results when filters are cleared
  const handleFiltersChange = useCallback((newFilters: ViewerState['filters']) => {
    updateViewerState({ filters: newFilters });
    // If all filters are cleared, also clear results and show all pages
    const hasActiveFilters = Object.values(newFilters).some(value => value !== '');
    if (!hasActiveFilters && !viewerState.searchQuery) {
      // Pass empty filters and query explicitly to avoid async state issues
      handleSearch(true, '', newFilters);
    }
  }, [viewerState.searchQuery, handleSearch]);

  // Handle search query change - used when clearing search from header
  const handleSearchQueryChange = useCallback((query: string) => {
    updateViewerState({ searchQuery: query });
    // If query is cleared, immediately trigger search with empty query
    if (!query.trim()) {
      // Pass empty query explicitly to avoid async state issues
      handleSearch(true, '', undefined);
    }
  }, [handleSearch]);

  // Handle search pagination - calls API with page number
  const handleSearchPageChange = useCallback((page: number) => {
    handleSearch(true, undefined, undefined, page);
  }, [handleSearch]);

  // Handle grid pagination (for non-search view) - cursor-based like AdvancedSearch
  const handleGridPageChange = useCallback(async (direction: 'next' | 'prev' | 'initial' = 'initial') => {
    setIsLoadingGrid(true);

    // Reset cursors on initial load
    if (direction === 'initial') {
      setGridCurrentPage(1);
      setGridNextSearchAfter(null);
      setGridPreviousSearchAfter(null);
    }

    try {
      // Build request params with cursor-based pagination
      // Use activeMasterId to support sidebar book selection
      const params: any = {
        master_id: activeMasterId,
      };

      // Add search_after or search_before based on direction
      if (direction === 'next' && gridNextSearchAfter) {
        params.search_after = JSON.stringify(gridNextSearchAfter);
      } else if (direction === 'prev' && gridPreviousSearchAfter) {
        params.search_before = JSON.stringify(gridPreviousSearchAfter);
      }

      const response = await documentMasterService.searchDocumentDetailsWithFilter(params);

      if (response.success && response.data) {
        const pagination = response.data.pagination;
        const allGroupedResults = response.data.groupedResults || [];

        // Update grid pagination state
        setGridTotalPages(pagination?.totalPages || 1);
        setGridHasNext(pagination?.hasNext || false);
        setGridHasPrevious(pagination?.hasPrevious || false);
        setTotalGridItems(pagination?.totalDocuments || 0);

        // Update cursors for next/previous pagination
        setGridNextSearchAfter(response.data.nextSearchAfter || null);
        setGridPreviousSearchAfter(response.data.previousSearchAfter || null);

        // Update current page number based on direction
        if (direction === 'next') {
          setGridCurrentPage(prev => prev + 1);
        } else if (direction === 'prev') {
          setGridCurrentPage(prev => Math.max(1, prev - 1));
        }

        // Convert grouped results to PageSearchResult format (same as handleSelectSidebarBook)
        const grouped: PageSearchResult[] = allGroupedResults
          .filter(group => group.documents && group.documents.length > 0)
          .map(group => {
            const imageNo = group.image_no || '';
            // Find the actual page number by matching image_no with pagesData
            const matchingPageIndex = pagesFromBook.findIndex(page =>
              page.image_no === imageNo
            );
            let pageNum = 1;
            if (matchingPageIndex !== -1) {
              pageNum = matchingPageIndex + 1;
            } else {
              // Fallback: Extract from image_no
              const pageMatch = imageNo.match(/(\d+)$/);
              pageNum = pageMatch ? parseInt(pageMatch[1], 10) : 1;
            }
            const firstDoc = group.documents[0];

            return {
              pageNumber: pageNum,
              imageNo: imageNo,
              matchCount: group.documents.length,
              thumbnailUrl: firstDoc?.s3_image_thumb || '',
              results: group.documents,
              // Include type and data for text-type documents
              type: firstDoc?.type,
              data: firstDoc?.data
            };
          });

        // Update groupedSearchResults so ThumbnailViewer can access type/data
        setGroupedSearchResults(grouped);

        // Extract page numbers
        const pageNumbers = grouped.map(g => g.pageNumber).sort((a, b) => a - b);
        setGridPagesData(pageNumbers);
      }
    } catch (error: any) {
      console.error('Failed to load grid pages:', error);
      showErrorToast('Failed to load pages', {
        description: error?.message || 'Unable to load pages. Please try again.'
      });
    } finally {
      setIsLoadingGrid(false);
    }
  }, [activeMasterId, pagesFromBook, gridNextSearchAfter, gridPreviousSearchAfter]);

  // Load initial grid data on mount and when filters are cleared (when not in search mode)
  // Skip if initial filters are provided - let the filter search handle it
  useEffect(() => {
    if (masterId && viewerState.isThumbView && !viewerState.searchQuery && !filteredPageNumbers && gridPagesData.length === 0 && !hasInitialFilters) {
      handleGridPageChange('initial');
    }
  }, [masterId, viewerState.isThumbView, viewerState.searchQuery, filteredPageNumbers, gridPagesData.length, handleGridPageChange, hasInitialFilters]);

  // Also load data when entering flipbook mode if data is not already available
  // This ensures page details are available even when opening directly in flipbook mode
  useEffect(() => {
    if (masterId && viewerState.isFlipbookMode && groupedSearchResults.length === 0 && !hasInitialFilters && !isLoadingGrid) {
      console.log('[BahiViewerLayout] Loading grid data for flipbook mode');
      handleGridPageChange('initial');
    }
  }, [masterId, viewerState.isFlipbookMode, groupedSearchResults.length, hasInitialFilters, isLoadingGrid, handleGridPageChange]);

  // Conditional rendering moved to the end - after all hooks are declared

  // Check if we have pages data - skip this check if initial filters are provided
  // (pages will come from filter API instead of pagesData)
  if ((!pagesFromBook || pagesFromBook.length === 0) && !hasInitialFilters) {
    return (
      <div className="flex flex-col h-screen bg-surface">
        <ViewerHeader
          bahi={currentBahi}
          searchQuery={viewerState.searchQuery}
          onSearchChange={handleSearchQueryChange}
          onBackToBooks={onBackToBooks}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <p className="text-lg font-semibold">No pages available</p>
            <p className="text-muted-foreground">This document has no pages to display</p>
            <Button onClick={onBackToBooks}>Back to Books</Button>
          </div>
        </div>
      </div>
    );
  }

  // Create pageTypeInfo from groupedSearchResults for text-type pages
  const pageTypeInfo: PageTypeInfo[] = React.useMemo(() => {
    return groupedSearchResults
      .filter(result => result.type === 'text' || result.results?.[0]?.type === 'text')
      .map(result => {
        // Collect all data entries from all documents in this page
        const dataEntries: string[] = [];
        if (result.results && result.results.length > 0) {
          result.results.forEach(doc => {
            if (doc.data) {
              dataEntries.push(doc.data);
            }
          });
        }
        // Fallback to single data if no results array
        if (dataEntries.length === 0 && result.data) {
          dataEntries.push(result.data);
        }

        return {
          pageNumber: result.pageNumber,
          type: result.type || result.results?.[0]?.type,
          data: result.data || result.results?.[0]?.data || '',
          dataEntries: dataEntries
        };
      });
  }, [groupedSearchResults]);

  // Create pageDetailsData for FlipbookViewer from pagesFromBook and groupedSearchResults
  // This converts the data to PageDetails format expected by FlipbookViewer
  // The array index must match the page number (index 0 = page 1, etc.)
  const pageDetailsData = React.useMemo(() => {
    // Debug: log data availability
    console.log('[pageDetailsData] groupedSearchResults:', groupedSearchResults.length, 'pagesFromBook:', pagesFromBook.length);

    // If groupedSearchResults has data, prioritize it as it contains full metadata
    if (groupedSearchResults.length > 0) {
      // Create lookup maps from groupedSearchResults
      const searchResultsByImageNo = new Map<string, any[]>();
      const searchResultsByPageNum = new Map<number, { imageNo: string; documents: any[] }>();

      groupedSearchResults.forEach(result => {
        if (result.imageNo && result.results) {
          searchResultsByImageNo.set(result.imageNo, result.results);
        }
        if (result.pageNumber && result.results) {
          searchResultsByPageNum.set(result.pageNumber, {
            imageNo: result.imageNo,
            documents: result.results
          });
        }
      });

      // If we have pagesFromBook, use it for structure but get data from search results
      if (pagesFromBook.length > 0) {
        return pagesFromBook.map((page, index) => {
          const pageNumber = index + 1; // Pages are 1-indexed
          const imageNo = page.image_no || page.image_name || '';

          // Try to get data from search results (by image_no or page number)
          let documents = searchResultsByImageNo.get(imageNo);
          if (!documents) {
            const byPageNum = searchResultsByPageNum.get(pageNumber);
            if (byPageNum) {
              documents = byPageNum.documents;
            }
          }

          // Only use page fallback if no search results available
          if (!documents) {
            documents = [page];
          }

          return {
            image_no: imageNo || (searchResultsByPageNum.get(pageNumber)?.imageNo) || '',
            documents: documents
          };
        });
      }

      // If no pagesFromBook, use groupedSearchResults directly
      return groupedSearchResults.map(result => ({
        image_no: result.imageNo,
        documents: result.results || []
      }));
    }

    // Fallback to selectedBook.pageDetailsData if provided
    if (selectedBook?.pageDetailsData && selectedBook.pageDetailsData.length > 0) {
      console.log('[pageDetailsData] Using selectedBook.pageDetailsData');
      return selectedBook.pageDetailsData;
    }

    // If no search results yet, create structure from pagesFromBook (will be enriched on re-render)
    if (pagesFromBook.length > 0) {
      console.log('[pageDetailsData] Using basic pagesFromBook structure (no metadata yet)');
      return pagesFromBook.map((page) => ({
        image_no: page.image_no || page.image_name || '',
        documents: [page] // Basic page data without full metadata
      }));
    }

    console.log('[pageDetailsData] No data available');
    return [];
  }, [groupedSearchResults, selectedBook?.pageDetailsData, pagesFromBook]);

  // Flipbook mode
  if (viewerState.isFlipbookMode) {
    return (
      <FlipbookViewer
        bahi={currentBahi}
        highlights={currentBahi.highlights}
        currentPage={viewerState.currentPage}
        onSelectEntry={selectEntry}
        onClose={exitFlipbookMode}
        getPageImageUrl={getPageImageUrl}
        pageDetailsData={pageDetailsData}
        pageTypeInfo={pageTypeInfo}
      />
    );
  }

  // if (viewerState.isProofMode) {
  //   return (
  //     <ProofMode
  //       bahi={currentBahi}
  //       highlights={currentBahi.highlights}
  //       selectedEntry={viewerState.selectedEntry}
  //       onExit={exitProofMode}
  //     />
  //   );
  // }

  return (
    <div className="flex flex-col h-screen bg-surface">
      <ViewerHeader
        bahi={currentBahi}
        searchQuery={viewerState.searchQuery}
        onSearchChange={handleSearchQueryChange}
        onBackToBooks={onBackToBooks}
        onBackToThumbnails={backToThumbnails}
        currentPage={viewerState.currentPage}
        isThumbView={viewerState.isThumbView}
        onSearch={handleSearch}
      />

      {/* Processing Status Banner */}
      {selectedBook?.status === 'Processing' && (
        <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-2 flex items-center justify-center gap-2">
          <div className="h-2 w-2 bg-yellow-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-medium text-yellow-800">
            ⚠️ Document is still being processed. Images may not be available yet.
          </span>
        </div>
      )}

      {/* Search and Filter Section */}
      <div className="mx-4 mt-4 mb-2">
          {/* Search Input with inline buttons */}
          {/* <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
              <TransliterateInput
                placeholder="Search by name, district, village, gotra..."
                value={viewerState.searchQuery}
                onChange={(value) => handleSearchQueryChange(value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSearch(true);
                  }
                }}
                className="pl-10 h-10 bg-white border-gray-300 border pr-20"
              />
            </div>
            <Button
              onClick={() => handleSearch(true)}
              disabled={isSearching}
              className="h-10 px-6 rounded-2xl bg-teal-700 hover:bg-teal-800"
            >
              {isSearching ? (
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
            {hasActiveFilterValues && (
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
            <div>
              <div className="flex items-end gap-4 mb-6">
                {/* District Filter */}
                <div className="relative flex-1" ref={districtRef}>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">District</label>
                  <div className="relative" onFocus={handleDistrictFocus}>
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
                <div className="relative flex-1" ref={villageRef}>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Village</label>
                  <div className="relative" onFocus={handleVillageFocus}>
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
                <div className="relative flex-1" ref={casteRef}>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Caste</label>
                  <div className="relative" onFocus={handleCasteFocus}>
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
                <div className="relative flex-1" ref={gotraRef}>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Subcaste/Gotra</label>
                  <div className="relative" onFocus={handleGotraFocus}>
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
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* <FilterSidebar
          filters={viewerState.filters}
          onFiltersChange={handleFiltersChange}
          onSearch={handleSearch}
          isSearching={isSearching}
        /> */}

        <div className="flex-1 flex flex-col bg-white overflow-hidden pb-16">
          {viewerState.isThumbView ? (
            <ThumbnailViewer
              bahi={currentBahi}
              onPageSelect={enterFullPageView}
              onFlipbookOpen={enterFlipbookMode}
              filteredPages={getFilteredPages() || (gridPagesData.length > 0 ? gridPagesData : undefined)}
              pagesData={pagesFromBook}
              getPageThumbnailUrl={getPageThumbnailUrl}
              searchResults={searchResults}
              groupedSearchResults={groupedSearchResults}
              isSearching={isSearching}
              searchQuery={viewerState.searchQuery}
              searchNotFound={searchNotFound}
              totalSearchEntries={totalSearchEntries}
              totalPagesFromApi={totalPagesFromApi}
              searchCurrentPage={searchCurrentPage}
              searchTotalPages={searchTotalPages}
              searchHasNext={searchHasNext}
              searchHasPrevious={searchHasPrevious}
              onSearchPageChange={handleSearchPageChange}
              // Grid pagination props (API-based)
              gridCurrentPage={gridCurrentPage}
              gridTotalPages={gridTotalPages}
              gridHasNext={gridHasNext}
              gridHasPrevious={gridHasPrevious}
              onGridPageChange={handleGridPageChange}
              isLoadingGrid={isLoadingGrid}
              totalGridItems={totalGridItems}
              hasActiveFilters={hasActiveFilters}
              // Left sidebar books list props
              sidebarBooks={sidebarBooks}
              isLoadingSidebarBooks={isLoadingSidebarBooks}
              selectedBookId={activeMasterId}
              onSelectBook={handleSelectSidebarBook}
              showSidebar={true}
            />
          ) : (
            <PageViewer
              bahi={currentBahi}
              highlights={currentBahi.highlights}
              currentPage={viewerState.currentPage}
              onNextPage={nextPage}
              onPrevPage={prevPage}
              onGoToPage={goToPage}
              onSelectEntry={selectEntry}
              onBackToThumbnails={backToThumbnails}
              onBackToBooks={onBackToBooks}
              onFlipbookOpen={enterFlipbookMode}
              getPageImageUrl={getPageImageUrl}
              searchResults={searchResults}
              isSearching={isSearching}
              searchQuery={viewerState.searchQuery}
            />
          )}
        </div>

        <EntrySidebar
          selectedEntry={viewerState.selectedEntry}
          onShowToYajman={enterProofMode}
          onClose={() => updateViewerState({ selectedEntry: null })}
        />
      </div>
    </div>
  );
};

export default BahiViewerLayout;
