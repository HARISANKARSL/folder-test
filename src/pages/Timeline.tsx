import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PageBanner } from '@/components/ui/page-banner';
import { useToast } from '@/hooks/use-toast';
import vaultService from '@/api/vaultService';
import { ViewMemoryModal } from '@/components/vault/ViewMemoryModal';
import {
  Calendar,
  Image as ImageIcon,
  Video,
  Music,
  FileText,
  File,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  X,
  Info,
  ChevronDown as DrillDownIcon
} from 'lucide-react';

interface TimelineMemory {
  id: string;
  name: string;
  title: string;
  eventDescription: string;
  eventTime: string;
  familyMember: string;
  eventType: string;
  tags: string[];
  coverImageIdOne?: string;
  coverImageIdTwo?: string;
  coverUrl?: string;
  mediaCount: number;
  media: Array<{
    id: string;
    name: string;
    fileType: string;
    mimeType: string;
    sizeBytes: number;
    createdAt: string;
    updatedAt: string;
  }>;
}

interface TimelinePeriod {
  period: string;
  year: number;
  month: number | null;
  day?: number | null;
  memories: TimelineMemory[];
}

type ViewMode = 'year' | 'month' | 'day';

const Timeline = () => {
  const navigate = useNavigate();
  const [timelineData, setTimelineData] = useState<TimelinePeriod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMemory, setSelectedMemory] = useState<any>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [expandedPeriods, setExpandedPeriods] = useState<Set<string>>(new Set());
  const [inlineExpandedDays, setInlineExpandedDays] = useState<Set<string>>(new Set());
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const [currentView, setCurrentView] = useState<'year' | 'month' | 'day'>('year');
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const [availableYears, setAvailableYears] = useState<number[]>([]);
  const [availableMonths, setAvailableMonths] = useState<number[]>([]);

  const [canScrollPopupLeft, setCanScrollPopupLeft] = useState(false);
  const [canScrollPopupRight, setCanScrollPopupRight] = useState(false);

  // Overall stats for banner (constant, not affected by drill-down)
  const [totalMemoriesCount, setTotalMemoriesCount] = useState(0);
  const [totalEventsCount, setTotalEventsCount] = useState(0);
  const [totalYearsSpan, setTotalYearsSpan] = useState(0);
  const [earliestYear, setEarliestYear] = useState<number | null>(null);

  const { toast } = useToast();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const popupScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load overall stats on mount (only once)
    loadOverallStats();
  }, []);

  useEffect(() => {
    fetchTimelineData();
  }, [currentView, selectedYear, selectedMonth, page]);

  useEffect(() => {
    if (!isLoading && timelineData.length > 0 && scrollContainerRef.current) {
      setTimeout(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollLeft = scrollContainerRef.current.scrollWidth;
        }
      }, 100);
    }
  }, [isLoading, timelineData]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setExpandedPeriods(new Set());
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleYearClick = (year: number) => {
    setSelectedYear(year);
    setSelectedMonth(null);
    setCurrentView('month');
    setPage(0);
  };

  const handleMonthClick = (month: number) => {
    setSelectedMonth(month);
    setCurrentView('day');
    setPage(0);
    setInlineExpandedDays(new Set()); 
  };

  const handleBackClick = () => {
    if (currentView === 'day') {
      setCurrentView('month');
      setSelectedMonth(null);
      setInlineExpandedDays(new Set()); 
    } else if (currentView === 'month') {
      setCurrentView('year');
      setSelectedYear(null);
      setSelectedMonth(null);
    }
    setPage(0);
  };

  // Filter dropdown handlers
  const handleYearFilterChange = (year: number | null) => {
    if (year) {
      handleYearClick(year);
    } else {
      setCurrentView('year');
      setSelectedYear(null);
      setSelectedMonth(null);
      setPage(0);
      setInlineExpandedDays(new Set()); 
    }
  };

  const handleMonthFilterChange = (month: number | null) => {
    if (month && selectedYear) {
      handleMonthClick(month);
    } else {
      setSelectedMonth(null);
      setInlineExpandedDays(new Set()); 
      if (selectedYear) {
        setCurrentView('month');
      }
    }
  };

  const checkScrollButtons = useCallback(() => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
  }, []);

  const checkPopupScrollButtons = useCallback(() => {
    if (!popupScrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = popupScrollRef.current;
    setCanScrollPopupLeft(scrollLeft > 0);
    setCanScrollPopupRight(scrollLeft < scrollWidth - clientWidth - 1);
  }, []);

  const scrollPopup = (direction: 'left' | 'right') => {
    if (!popupScrollRef.current) return;
    const scrollAmount = 300;
    popupScrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth'
    });
  };

  useEffect(() => {
    checkScrollButtons();
    const handleResize = () => checkScrollButtons();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [checkScrollButtons, timelineData, expandedPeriods]);

  useEffect(() => {
    if (expandedPeriods.size > 0) {
      setTimeout(checkPopupScrollButtons, 100);
    }
  }, [expandedPeriods, checkPopupScrollButtons]);

  const loadOverallStats = async () => {
    try {
      // Fetch year-level data to calculate overall stats
      const response = await vaultService.getTimeline('year', -1);
      if (response.success && response.data) {
        let totalMemories = 0;
        const years = new Set<number>();

        response.data.forEach((period: any) => {
          totalMemories += period.memories?.length || 0;
          if (period.year) {
            years.add(period.year);
          }
        });

        setTotalMemoriesCount(totalMemories);
        setTotalEventsCount(totalMemories); // Events = memories in timeline
        setTotalYearsSpan(years.size);

        // Set earliest year for generating full year range
        if (years.size > 0) {
          const yearsArray = Array.from(years);
          setEarliestYear(Math.min(...yearsArray));
        }
      }
    } catch (error) {
      console.error('[Timeline] Error loading overall stats:', error);
    }
  };

  const fetchTimelineData = async () => {
    setIsLoading(true);
    try {
      let groupBy: 'year' | 'month' | 'day' = currentView;
      let limit = -1;

      if (currentView === 'year') {
        limit = 10; // Pagination for years
      } else if (currentView === 'month') {
        limit = 0; // All months for selected year
      }

      const response = await vaultService.getTimeline(groupBy, limit);

      if (response.success && response.data) {
        let filteredData = response.data;

        if (currentView === 'month' && selectedYear) {
          filteredData = response.data.filter(p => p.year === selectedYear);
        } else if (currentView === 'day' && selectedYear && selectedMonth) {
          filteredData = response.data.filter(p => p.year === selectedYear && p.month === selectedMonth);
        }

        filteredData.sort((a, b) => {
          if (a.year !== b.year) return a.year - b.year;
          if (a.month !== null && b.month !== null && a.month !== b.month) {
            return a.month - b.month;
          }
          if (a.day !== null && b.day !== null) {
            return a.day - b.day;
          }
          return 0;
        });

        const dataWithUrls = await Promise.all(
          filteredData.map(async (period) => {
            const memoriesWithUrls = await Promise.all(
              period.memories.map(async (memory) => {
                let coverUrl = '';
                if (memory.coverImageIdOne) {
                  try {
                    const urlResponse = await vaultService.getCdnDownloadUrl(memory.coverImageIdOne);
                    if (urlResponse.success) {
                      coverUrl = urlResponse.data.url;
                    }
                  } catch (error) {
                    console.error(`Failed to fetch cover URL for ${memory.id}:`, error);
                  }
                }
                return { ...memory, coverUrl };
              })
            );
            return { ...period, memories: memoriesWithUrls };
          })
        );

        setTimelineData(dataWithUrls as any);
        setHasMore(response.data.length >= 10);

        // Generate full year range from earliest memory year to current year
        // Always populate this regardless of currentView for the filter dropdown
        const currentYearNow = new Date().getFullYear();
        const dataYears = [...new Set(response.data.map(p => p.year))];
        const minYear = earliestYear || (dataYears.length > 0 ? Math.min(...dataYears) : currentYearNow - 10);

        // Generate all years from earliest to current
        const allYears: number[] = [];
        for (let year = minYear; year <= currentYearNow; year++) {
          allYears.push(year);
        }
        // Sort descending so latest year appears first after "All Years"
        setAvailableYears(allYears.sort((a, b) => b - a));

        // Always show all 12 months in the month dropdown when a year is selected
        if (selectedYear) {
          const allMonths = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
          setAvailableMonths(allMonths);
        }
      }
    } catch (error: any) {
      toast({
        title: 'Error loading timeline',
        description: error.message || 'Failed to fetch timeline data',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const togglePeriodExpansion = (periodKey: string) => {
    setExpandedPeriods((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(periodKey)) {
        newSet.delete(periodKey);
      } else {
        newSet.clear();
        newSet.add(periodKey);
      }
      return newSet;
    });
  };

  const isPeriodExpanded = (periodKey: string) => expandedPeriods.has(periodKey);

  const toggleInlineDayExpansion = (periodKey: string) => {
    setInlineExpandedDays((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(periodKey)) {
        newSet.delete(periodKey);
      } else {
        newSet.add(periodKey);
      }
      return newSet;
    });
  };

  const isInlineDayExpanded = (periodKey: string) => inlineExpandedDays.has(periodKey);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 400;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
      setTimeout(checkScrollButtons, 100);
    }
  };

  const handleMemoryClick = async (memory: TimelineMemory, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const folderContentsResponse = await vaultService.getFolderContents(memory.id);

      if (!folderContentsResponse.success || !folderContentsResponse.data) {
        throw new Error('Failed to fetch folder contents');
      }

      const files = folderContentsResponse.data.filter((item) => item.itemType === 'FILE');

      const mediaWithUrls = await Promise.all(
        files.map(async (file) => {
          let s3Url = '';
          try {
            const urlResponse = await vaultService.getCdnDownloadUrl(file.id);
            if (urlResponse.success) {
              s3Url = urlResponse.data.url;
            }
          } catch (error) {
            console.error(`Failed to fetch URL for file ${file.id}:`, error);
          }

          return {
            id: file.id,
            name: file.name,
            s3Url,
            fileType: file.fileType.toLowerCase(),
            mimeType: file.mimeType,
            sizeBytes: file.sizeBytes,
          };
        })
      );

      const thumbnail = memory.coverUrl || '';

      const transformedMemory = {
        id: memory.id,
        title: memory.title || memory.name,
        thumbnail,
        type: 'photo',
        relation: memory.familyMember || 'Family',
        year: new Date(memory.eventTime).getFullYear().toString(),
        event: memory.eventType || 'Family Event',
        tags: memory.tags || [],
        story: memory.eventDescription || '',
        s3Url: thumbnail,
        mimeType: 'image/jpeg',
        createdAt: memory.eventTime,
        eventTime: memory.eventTime, // For StoryEditorModal date field
        date: new Date(memory.eventTime).toISOString().split('T')[0], // Pre-formatted date
        fileCount: files.length,
        files: mediaWithUrls,
      };

      setSelectedMemory(transformedMemory);
      setIsViewModalOpen(true);
    } catch (error: any) {
      toast({
        title: 'Error loading memory',
        description: error.message || 'Failed to fetch memory details',
        variant: 'destructive',
      });
    }
  };

  const handleCloseModal = () => {
    setIsViewModalOpen(false);
    setSelectedMemory(null);
  };

  const handleDeleteMemory = async () => {
    if (!selectedMemory) return;

    try {
      await vaultService.deleteFolder(selectedMemory.id);
      toast({
        title: 'Success',
        description: 'Memory deleted successfully',
      });

      fetchTimelineData();
      handleCloseModal();
    } catch (error: any) {
      toast({
        title: 'Error deleting memory',
        description: error.message || 'Failed to delete memory',
        variant: 'destructive',
      });
    }
  };

  const getFileTypeIcon = (fileType: string) => {
    const type = fileType.toLowerCase();
    if (type === 'image') return <ImageIcon className="h-5 w-5" />;
    if (type === 'video') return <Video className="h-5 w-5" />;
    if (type === 'audio') return <Music className="h-5 w-5" />;
    if (type === 'document') return <FileText className="h-5 w-5" />;
    return <File className="h-5 w-5" />;
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const getMonthName = (monthNumber: number): string => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[monthNumber - 1] || '';
  };

  const MemoryCard = ({
    memory,
    isExpanded,
    hasMultiple,
    periodKey,
  }: {
    memory: TimelineMemory;
    isExpanded: boolean;
    hasMultiple: boolean;
    periodKey: string;
  }) => {
    const handleClick = (e: React.MouseEvent) => {
      if (!isExpanded && hasMultiple) {
        e.stopPropagation();
        togglePeriodExpansion(periodKey);
      } else {
        handleMemoryClick(memory, e);
      }
    };

    return (
      <Card
        className="group overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer border hover:border-primary/50 w-52 flex-shrink-0 h-[100px]"
        onClick={handleClick}
      >
        <div className="flex gap-2 p-2 h-full">
          <div className="relative h-12 w-12 flex-shrink-0 bg-muted rounded-lg overflow-hidden">
            {memory.coverUrl ? (
              <img
                src={memory.coverUrl}
                alt={memory.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                {getFileTypeIcon(memory.media[0]?.fileType || 'file')}
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm line-clamp-1 mb-0.5">
              {memory.title || memory.name || 'Untitled Memory'}
            </h3>

            {memory.familyMember && (
              <p className="text-xs text-muted-foreground line-clamp-1">{memory.familyMember}</p>
            )}

            {memory.eventDescription && (
              <p className="text-xs text-muted-foreground line-clamp-1">{memory.eventDescription}</p>
            )}

            <div className="mt-1">
              <Badge variant="alternative" className="text-xs px-1.5 py-0 h-5">
                {formatDate(memory.eventTime)}
              </Badge>
            </div>
          </div>

          {memory.mediaCount > 0 && (
            <div className="flex-shrink-0 text-xs text-muted-foreground">{memory.mediaCount}</div>
          )}
        </div>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        {/* Banner Skeleton */}
        <div className="relative mb-20">
          <Skeleton className="h-32 w-full rounded-xl" />
          <div className="absolute bottom-4 left-4 right-4 flex gap-6">
            <Skeleton className="h-16 w-32" />
            <Skeleton className="h-16 w-32" />
            <Skeleton className="h-16 w-32" />
          </div>
        </div>

        {/* Filter Controls Skeleton */}
        <div className="mb-8 px-4 md:px-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-4 w-4 rounded-full" />
              <Skeleton className="h-6 w-16" />
            </div>
            <div className="flex items-center gap-4">
              <Skeleton className="h-9 w-[140px] rounded-md" />
            </div>
          </div>
        </div>

        {/* Timeline Skeleton */}
        <div className="relative px-16">
          <div className="flex gap-8 overflow-hidden py-8">
            {/* Horizontal line */}
            <div className="absolute top-6 left-0 right-0 h-0.5 bg-gradient-to-r from-primary/10 via-primary/20 to-primary/10" />

            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="relative flex flex-col items-center animate-pulse" style={{ animationDelay: `${i * 100}ms` }}>
                {/* Circular node */}
                <Skeleton className="h-12 w-12 rounded-full relative z-10" />

                {/* Period label */}
                <div className="mt-3 text-center mb-4">
                  <Skeleton className="h-5 w-16 mb-1 mx-auto" />
                  <Skeleton className="h-4 w-20 mx-auto" />
                </div>

                {/* Memory card */}
                <Skeleton className="h-[100px] w-52 rounded-xl" />
              </div>
            ))}
          </div>
        </div>

        {/* Additional memory cards skeleton */}
        <div className="mt-8 px-16">
          <div className="flex gap-4 overflow-hidden">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[100px] w-52 rounded-xl animate-pulse" style={{ animationDelay: `${i * 150}ms` }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (timelineData.length === 0 && !isLoading) {
    const emptyStateTitle = selectedYear && selectedMonth
      ? `No memories for ${getMonthName(selectedMonth)} ${selectedYear}`
      : selectedYear
        ? `No memories for ${selectedYear}`
        : 'No timeline items available';

    return (
      <div className="min-h-screen">
        <PageBanner
          heading="Family Timeline"
          caption="Journey through your memories across time"
          stats={[
            { value: totalEventsCount, label: 'Events' },
            { value: totalMemoriesCount, label: 'Memories' },
            { value: totalYearsSpan || '—', label: 'Years' },
          ]}
        />

        {/* Filter Controls - Show even when empty */}
        <div className="mb-8 mt-20 px-4 md:px-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm">
              <button
                onClick={() => {
                  setCurrentView('year');
                  setSelectedYear(null);
                  setSelectedMonth(null);
                  setPage(0);
                }}
                className={`${currentView === 'year' && !selectedYear ? 'font-semibold text-primary' : 'text-muted-foreground hover:text-primary'}`}
              >
                All Memories
              </button>
              {selectedYear && (
                <>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  <span className="font-semibold text-primary">{selectedYear}</span>
                </>
              )}
              {selectedMonth && (
                <>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  <span className="font-semibold text-primary">{getMonthName(selectedMonth)}</span>
                </>
              )}
            </div>

            {/* Year Filter Dropdown */}
            <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline text-sm font-medium text-muted-foreground">Year:</span>
                <Select
                  value={selectedYear?.toString() || "all"}
                  onValueChange={(value) => handleYearFilterChange(value === "all" ? null : Number(value))}
                >
                  <SelectTrigger className="w-[100px] sm:w-[140px] h-9">
                    <SelectValue placeholder="All Years" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]" align="end">
                    <SelectItem value="all">All Years</SelectItem>
                    {availableYears.map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedYear && (
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline text-sm font-medium text-muted-foreground">Month:</span>
                  <Select
                    value={selectedMonth?.toString() || "all"}
                    onValueChange={(value) => handleMonthFilterChange(value === "all" ? null : Number(value))}
                  >
                    <SelectTrigger className="w-[100px] sm:w-[140px] h-9">
                      <SelectValue placeholder="All Months" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]" align="end">
                      <SelectItem value="all">All Months</SelectItem>
                      {availableMonths.map((month) => (
                        <SelectItem key={month} value={month.toString()}>
                          {getMonthName(month)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Empty State Card */}
        <Card className="p-12 text-center mx-4 md:mx-6">
          <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-semibold mb-2">{emptyStateTitle}</h2>
          <p className="text-muted-foreground mb-6">
            {selectedYear
              ? 'No memories were found for this time period. Try selecting a different year or month.'
              : 'Start preserving your family memories by uploading photos, videos, and documents.'}
          </p>
          <Button
            variant="default"
            className="bg-primary hover:bg-primary/90 w-full sm:w-auto max-w-xs"
            onClick={() => navigate('/vault')}
          >
            <ImageIcon className="h-4 w-4 mr-2 flex-shrink-0" />
            <span className="truncate">Go to Vault to Add Memories</span>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <PageBanner
        heading="Family Timeline"
        caption="Journey through your memories across time"
        stats={[
          { value: totalEventsCount, label: 'Events' },
          { value: totalMemoriesCount, label: 'Memories' },
          { value: totalYearsSpan || '—', label: 'Years' },
        ]}
      />

        {/* Space below banner */}
      <div className="mb-8 mt-20 px-4 md:px-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm">
            <button
              onClick={() => {
                setCurrentView('year');
                setSelectedYear(null);
                setSelectedMonth(null);
                setPage(0);
              }}
              className={`${currentView === 'year' ? 'font-semibold text-primary' : 'text-muted-foreground hover:text-primary'}`}
            >
              All Memories
            </button>
            {selectedYear && (
              <>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                <button
                  onClick={() => {
                    setCurrentView('month');
                    setSelectedMonth(null);
                    setPage(0);
                  }}
                  className={`${currentView === 'month' ? 'font-semibold text-primary' : 'text-muted-foreground hover:text-primary'}`}
                >
                  {selectedYear}
                </button>
              </>
            )}
            {selectedMonth && (
              <>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                <button
                  onClick={() => {
                    setInlineExpandedDays(new Set());
                  }}
                  className={`${inlineExpandedDays.size === 0 ? 'font-semibold text-primary' : 'text-muted-foreground hover:text-primary'}`}
                >
                  {selectedMonth !== null && getMonthName(selectedMonth)}
                </button>
              </>
            )}
            {currentView === 'day' && inlineExpandedDays.size > 0 && (() => {
              const expandedDayKey = Array.from(inlineExpandedDays)[0];
              const expandedPeriod = timelineData.find(p => {
                const key = `${p.year}-${p.month}${p.day ? `-${p.day}` : ''}`;
                return key === expandedDayKey;
              });
              if (expandedPeriod && expandedPeriod.day && expandedPeriod.month) {
                return (
                  <>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    <span className="font-semibold text-primary">
                      {expandedPeriod.day} {getMonthName(expandedPeriod.month)}
                    </span>
                  </>
                );
              }
              return null;
            })()}
          </div>

          {/* Right Side - Year Filter */}
          <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline text-sm font-medium text-muted-foreground">Year:</span>
                <Select
                  value={selectedYear?.toString() || "all"}
                  onValueChange={(value) => handleYearFilterChange(value === "all" ? null : Number(value))}
                >
                  <SelectTrigger className="w-[100px] sm:w-[140px] h-9">
                    <SelectValue placeholder="All Years" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]" align="end">
                    <SelectItem value="all">All Years</SelectItem>
                    {availableYears.map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedYear && (
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline text-sm font-medium text-muted-foreground">Month:</span>
                  <Select
                    value={selectedMonth?.toString() || "all"}
                    onValueChange={(value) => handleMonthFilterChange(value === "all" ? null : Number(value))}
                  >
                    <SelectTrigger className="w-[100px] sm:w-[140px] h-9">
                      <SelectValue placeholder="All Months" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]" align="end">
                      <SelectItem value="all">All Months</SelectItem>
                      {availableMonths.map((month) => (
                        <SelectItem key={month} value={month.toString()}>
                          {getMonthName(month)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
          </div>
        </div>
      </div>

      <div className="relative">
        {canScrollLeft && (
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-14 h-14 rounded-full bg-background/20 backdrop-blur-md border border-primary/30 text-primary shadow-xl hover:shadow-2xl hover:bg-background/30 hover:border-primary/50 transition-all hover:scale-110 flex items-center justify-center"
            aria-label="Scroll left"
            style={{ backdropFilter: 'blur(12px)' }}
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}
        {canScrollRight && (
          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-14 h-14 rounded-full bg-background/20 backdrop-blur-md border border-primary/30 text-primary shadow-xl hover:shadow-2xl hover:bg-background/30 hover:border-primary/50 transition-all hover:scale-110 flex items-center justify-center"
            aria-label="Scroll right"
            style={{ backdropFilter: 'blur(12px)' }}
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}

        <div
          ref={scrollContainerRef}
          className="overflow-x-auto pb-4 px-16 hide-scrollbar"
          style={{ scrollBehavior: 'smooth' }}
          onScroll={checkScrollButtons}
        >
          <div className="relative flex gap-8 min-w-max py-8">
            <div className="absolute top-6 left-0 right-0 h-0.5 bg-gradient-to-r from-primary/20 via-primary to-primary/20" />

            {(currentView === 'day' && inlineExpandedDays.size > 0
              ? timelineData.filter(period => {
                  const key = `${period.year}-${period.month}${period.day ? `-${period.day}` : ''}`;
                  return inlineExpandedDays.has(key);
                })
              : timelineData
            ).map((period, index) => {
              const periodKey = `${period.year}-${period.month}${period.day ? `-${period.day}` : ''}`;
              const isExpanded = isPeriodExpanded(periodKey);
              const hasMultipleMemories = period.memories.length > 1;

              let periodLabel = '';
              if (currentView === 'year') {
                periodLabel = period.year.toString();
              } else if (currentView === 'month' && period.month !== null) {
                periodLabel = getMonthName(period.month);
              } else if (period.day !== null && period.month !== null) {
                periodLabel = `${period.day} ${getMonthName(period.month)}`;
              }

              const handleDrillDown = () => {
                if (period.memories.length === 1) {
                  handleMemoryClick(period.memories[0], { stopPropagation: () => {} } as React.MouseEvent);
                } else if (currentView === 'year') {
                  handleYearClick(period.year);
                } else if (currentView === 'month' && period.month !== null) {
                  handleMonthClick(period.month);
                }
              };

              const handleInfoClick = (e: React.MouseEvent) => {
                e.stopPropagation();
                togglePeriodExpansion(periodKey);
              };

              return (
                <div key={periodKey} className="relative flex flex-col items-center">
                  <div
                    className={`relative z-10 flex items-center justify-center w-12 h-12 rounded-full transition-all cursor-pointer ${
                      isExpanded
                        ? 'bg-gradient-to-br from-primary to-primary/70 border-4 border-primary shadow-2xl scale-125 ring-4 ring-primary/30'
                        : 'bg-gradient-to-br from-primary to-primary/70 border-4 border-background shadow-lg hover:scale-110'
                    }`}
                    onClick={() => {
                      if (currentView === 'day' && isInlineDayExpanded(periodKey)) {
                        toggleInlineDayExpansion(periodKey);
                      } else {
                        handleDrillDown();
                      }
                    }}
                  >
                    <Calendar className={`h-6 w-6 text-primary-foreground ${isExpanded ? 'animate-pulse' : ''}`} />
                  </div>

                  <div className={`mt-3 text-center mb-4 transition-colors ${isExpanded ? 'text-primary' : ''}`}>
                    <h3 className={`font-bold text-sm whitespace-nowrap ${isExpanded ? 'text-primary' : ''}`}>
                      {periodLabel}
                    </h3>
                    <p className={`text-xs ${isExpanded ? 'text-primary/80 font-medium' : 'text-muted-foreground'}`}>
                      {period.memories.length} {period.memories.length === 1 ? 'memory' : 'memories'}
                    </p>
                  </div>

                  <div className="relative" ref={isExpanded ? popupRef : null}>
                    {isExpanded ? (
                      <>
                        <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={() => togglePeriodExpansion(periodKey)} />

                        <div
                          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-gradient-to-br from-background via-background to-background/95 backdrop-blur-xl border-2 border-primary/20 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.3)] p-6 max-h-[85vh] overflow-y-auto"
                          style={{
                            width: 'fit-content',
                            maxWidth: '900px',
                            minWidth: '400px'
                          }}
                        >
                          <div className="flex items-center justify-between mb-5 px-2">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-primary via-primary to-primary/80 shadow-lg shadow-primary/30">
                                <Calendar className="h-5 w-5 text-primary-foreground" />
                              </div>
                              <div>
                                <h4 className="font-bold text-lg text-foreground">
                                  {period.month !== null && getMonthName(period.month)} {period.year}
                                </h4>
                                <p className="text-xs text-muted-foreground font-medium">{period.memories.length} {period.memories.length === 1 ? 'memory' : 'memories'}</p>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-9 w-9 rounded-xl hover:bg-destructive/15 hover:text-destructive transition-all"
                              onClick={(e) => {
                                e.stopPropagation();
                                togglePeriodExpansion(periodKey);
                              }}
                            >
                              <X className="h-5 w-5" />
                            </Button>
                          </div>

                          <div className={`gap-4 ${period.memories.length <= 2 ? 'flex justify-center items-start' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 justify-items-center'}`}>
                            {period.memories.map((memory) => (
                              <MemoryCard
                                key={memory.id}
                                memory={memory}
                                isExpanded={true}
                                hasMultiple={hasMultipleMemories}
                                periodKey={periodKey}
                              />
                            ))}
                          </div>
                        </div>
                      </>
                    ) : currentView === 'day' ? (
                      !isInlineDayExpanded(periodKey) ? (
                        <div
                          className="relative group/stack cursor-pointer"
                          onClick={() => {
                            if (period.memories.length === 1) {
                              handleMemoryClick(period.memories[0], { stopPropagation: () => {} } as React.MouseEvent);
                            } else {
                              toggleInlineDayExpansion(periodKey);
                            }
                          }}
                        >
                          {hasMultipleMemories && (
                            <>
                              <div className="absolute top-1 left-2 right-2 h-full bg-muted border border-muted-foreground/20 rounded-lg z-0 transition-all duration-300 group-hover/stack:top-2 group-hover/stack:left-3 group-hover/stack:right-3" />
                              <div className="absolute top-2 left-1 right-1 h-full bg-muted/50 border border-muted-foreground/10 rounded-lg z-0 transition-all duration-300 group-hover/stack:top-3 group-hover/stack:left-2 group-hover/stack:right-2" />
                            </>
                          )}
                          <div className="relative z-10 pointer-events-none">
                            <MemoryCard
                              memory={period.memories[0]}
                              isExpanded={false}
                              hasMultiple={hasMultipleMemories}
                              periodKey={periodKey}
                            />
                          </div>

                          {hasMultipleMemories && (
                            <div className="absolute bottom-2 right-2 z-20 pointer-events-none">
                              <Badge className="bg-primary text-white text-xs font-semibold px-2 py-0.5">
                                {period.memories.length}
                              </Badge>
                            </div>
                          )}

                          <div
                            className="absolute top-2 right-2 opacity-0 group-hover/stack:opacity-100 transition-opacity z-20 pointer-events-auto"
                            onClick={handleInfoClick}
                          >
                            <div className="w-6 h-6 rounded-full bg-blue-500 hover:bg-blue-600 flex items-center justify-center shadow-lg cursor-pointer">
                              <Info className="h-3.5 w-3.5 text-white" />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="relative px-4 pt-6 pb-4 max-w-7xl">
                          {/* Small Left Navigation Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const container = e.currentTarget.parentElement?.querySelector('[data-scroll-container]') as HTMLElement;
                              container?.scrollBy({ left: -300, behavior: 'smooth' });
                            }}
                            className="absolute left-8 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white rounded-full p-1.5 shadow-md border border-gray-200 transition-all opacity-0"
                            data-nav-left
                          >
                            <ChevronLeft className="h-4 w-4 text-gray-600" />
                          </button>

                          {/* Scrollable Container */}
                          <div
                            data-scroll-container
                            className="overflow-x-auto overflow-y-visible px-10 py-4"
                            style={{
                              scrollbarWidth: 'none',
                              msOverflowStyle: 'none',
                              WebkitOverflowScrolling: 'touch'
                            } as React.CSSProperties}
                            onScroll={(e) => {
                              const container = e.currentTarget;
                              const leftBtn = container.parentElement?.querySelector('[data-nav-left]') as HTMLElement;
                              const rightBtn = container.parentElement?.querySelector('[data-nav-right]') as HTMLElement;

                              if (leftBtn) {
                                leftBtn.style.opacity = container.scrollLeft > 20 ? '1' : '0';
                                leftBtn.style.pointerEvents = container.scrollLeft > 20 ? 'auto' : 'none';
                              }

                              if (rightBtn) {
                                const isAtEnd = container.scrollLeft + container.clientWidth >= container.scrollWidth - 20;
                                const hasOverflow = container.scrollWidth > container.clientWidth;
                                rightBtn.style.opacity = hasOverflow && !isAtEnd ? '1' : '0';
                                rightBtn.style.pointerEvents = hasOverflow && !isAtEnd ? 'auto' : 'none';
                              }
                            }}
                            ref={(el) => {
                              if (el) {
                                setTimeout(() => {
                                  const rightBtn = el.parentElement?.querySelector('[data-nav-right]') as HTMLElement;
                                  if (rightBtn && el.scrollWidth > el.clientWidth) {
                                    rightBtn.style.opacity = '1';
                                    rightBtn.style.pointerEvents = 'auto';
                                  }
                                }, 100);
                              }
                            }}
                          >
                            <div className="flex gap-3 min-w-max">
                              {period.memories.map((memory) => (
                              <div key={memory.id} className="relative">
                                <Card
                                  className="group overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer border hover:border-primary/50 w-44 flex-shrink-0 h-[100px] ring-2 ring-primary/50"
                                  onClick={(e) => handleMemoryClick(memory, e)}
                                >
                                <div className="flex gap-2 p-2 h-full">
                                  <div className="relative h-12 w-12 flex-shrink-0 bg-muted rounded-lg overflow-hidden">
                                    {memory.coverUrl ? (
                                      <img
                                        src={memory.coverUrl}
                                        alt={memory.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).style.display = 'none';
                                        }}
                                      />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                                        {getFileTypeIcon(memory.media[0]?.fileType || 'file')}
                                      </div>
                                    )}
                                  </div>

                                  <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-sm line-clamp-1 mb-0.5">
                                      {memory.title || memory.name || 'Untitled Memory'}
                                    </h3>

                                    {memory.familyMember && (
                                      <p className="text-xs text-muted-foreground line-clamp-1">{memory.familyMember}</p>
                                    )}

                                    {memory.eventDescription && (
                                      <p className="text-xs text-muted-foreground line-clamp-1">{memory.eventDescription}</p>
                                    )}

                                    <div className="mt-1">
                                      <Badge variant="subtle" className="text-xs px-1.5 py-0 h-5">
                                        {formatDate(memory.eventTime)}
                                      </Badge>
                                    </div>
                                  </div>
                                </div>
                              </Card>
                              </div>
                            ))}
                            </div>
                          </div>

                          {/* Small Right Navigation Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const container = e.currentTarget.parentElement?.querySelector('[data-scroll-container]') as HTMLElement;
                              container?.scrollBy({ left: 300, behavior: 'smooth' });
                            }}
                            className="absolute right-8 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white rounded-full p-1.5 shadow-md border border-gray-200 transition-all opacity-0"
                            data-nav-right
                          >
                            <ChevronRight className="h-4 w-4 text-gray-600" />
                          </button>
                        </div>
                      )
                    ) : (
                      <div
                        className="relative group/stack cursor-pointer"
                        onClick={handleDrillDown}
                      >
                        {hasMultipleMemories && (
                          <>
                            <div className="absolute top-1 left-2 right-2 h-full bg-muted border border-muted-foreground/20 rounded-lg z-0 transition-all duration-300 group-hover/stack:top-2 group-hover/stack:left-3 group-hover/stack:right-3" />
                            <div className="absolute top-2 left-1 right-1 h-full bg-muted/50 border border-muted-foreground/10 rounded-lg z-0 transition-all duration-300 group-hover/stack:top-3 group-hover/stack:left-2 group-hover/stack:right-2" />
                          </>
                        )}
                        <div className="relative z-10 pointer-events-none">
                          <MemoryCard
                            memory={period.memories[0]}
                            isExpanded={false}
                            hasMultiple={hasMultipleMemories}
                            periodKey={periodKey}
                          />
                        </div>

                        {hasMultipleMemories && (
                          <div className="absolute bottom-2 right-2 z-20 pointer-events-none">
                            <Badge className="bg-primary text-white text-xs font-semibold px-2 py-0.5">
                              {period.memories.length}
                            </Badge>
                          </div>
                        )}

                        <div
                          className="absolute top-2 right-2 opacity-0 group-hover/stack:opacity-100 transition-opacity z-20 pointer-events-auto"
                          onClick={handleInfoClick}
                        >
                          <div className="w-6 h-6 rounded-full bg-blue-500 hover:bg-blue-600 flex items-center justify-center shadow-lg cursor-pointer">
                            <Info className="h-3.5 w-3.5 text-white" />
                          </div>
                        </div>
                      </div>
                    )}


                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* <Card className="mt-12 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div>
            <div className="text-3xl font-bold text-primary">{timelineData.length}</div>
            <div className="text-sm text-muted-foreground">Periods</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-primary">
              {timelineData.reduce((sum, p) => sum + p.memories.length, 0)}
            </div>
            <div className="text-sm text-muted-foreground">Memories</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-primary">
              {timelineData.reduce((sum, p) => sum + p.memories.reduce((s, m) => s + m.mediaCount, 0), 0)}
            </div>
            <div className="text-sm text-muted-foreground">Files</div>
          </div>
        </div>
      </Card> */}

      <ViewMemoryModal
        isOpen={isViewModalOpen}
        onClose={handleCloseModal}
        memory={selectedMemory}
        hideActions={true}
        onEdit={() => {
          toast({
            title: 'Edit feature',
            description: 'Edit functionality will be available soon',
          });
        }}
        onDelete={handleDeleteMemory}
      />

      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        /* Styled scrollbar for memory popup */
        .styled-scrollbar::-webkit-scrollbar {
          height: 8px;
        }
        .styled-scrollbar::-webkit-scrollbar-track {
          background: hsl(var(--muted));
          border-radius: 4px;
        }
        .styled-scrollbar::-webkit-scrollbar-thumb {
          background: hsl(var(--primary));
          border-radius: 4px;
        }
        .styled-scrollbar::-webkit-scrollbar-thumb:hover {
          background: hsl(var(--primary) / 0.8);
        }
        .styled-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: hsl(var(--primary)) hsl(var(--muted));
        }
      `}</style>
    </div>
  );
};

export default Timeline;
