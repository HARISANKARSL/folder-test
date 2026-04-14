import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, Clock, MapPin, User, Calendar as CalendarIcon, ChevronDown, ChevronUp, MoreVertical } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Ritual, RitualViewProps, getStatusColor, getStatusBgColor } from './types';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// Generate years for selector (5 years back and 5 years forward)
const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

const getStatusBadge = (status: string) => {
  const colorClass = getStatusBgColor(status);
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <Badge className={`${colorClass} border-0 text-xs font-medium px-2 py-0.5 rounded-full`}>
      {label}
    </Badge>
  );
};

// Selected Day Panel Component with scroll indicators
interface SelectedDayPanelProps {
  selectedDate: string | null;
  selectedRituals: Ritual[];
  emptyMessage: string;
  viewType: string;
  onViewDetails?: (ritual: Ritual) => void;
  onStatusChange?: (id: number, status: string) => void;
  getPersonLabel: (ritual: Ritual) => string;
  getPersonIcon: () => React.ReactNode;
}

const SelectedDayPanel: React.FC<SelectedDayPanelProps> = ({
  selectedDate,
  selectedRituals,
  emptyMessage,
  viewType,
  onViewDetails,
  onStatusChange,
  getPersonLabel,
  getPersonIcon
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  // Check scroll position
  const checkScrollPosition = () => {
    const container = scrollContainerRef.current;
    if (container) {
      const { scrollTop, scrollHeight, clientHeight } = container;
      setCanScrollUp(scrollTop > 0);
      setCanScrollDown(scrollTop + clientHeight < scrollHeight - 5);
    }
  };

  useEffect(() => {
    checkScrollPosition();
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', checkScrollPosition);
      // Check on resize
      window.addEventListener('resize', checkScrollPosition);
    }
    return () => {
      if (container) {
        container.removeEventListener('scroll', checkScrollPosition);
      }
      window.removeEventListener('resize', checkScrollPosition);
    };
  }, [selectedRituals]);

  const scrollUp = () => {
    scrollContainerRef.current?.scrollBy({ top: -150, behavior: 'smooth' });
  };

  const scrollDown = () => {
    scrollContainerRef.current?.scrollBy({ top: 150, behavior: 'smooth' });
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 flex flex-col h-fit max-h-[600px]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-foreground">
          {selectedDate
            ? new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-IN', {
                weekday: 'short',
                day: 'numeric',
                month: 'short'
              })
            : 'Select a date'}
        </h3>
        {selectedRituals.length > 0 && (
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[hsl(var(--accent))]/10 text-[hsl(var(--accent))]">
            {selectedRituals.length} ritual{selectedRituals.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {selectedDate ? (
        selectedRituals.length > 0 ? (
          <div className="relative flex-1 min-h-0">
            {/* Scroll Up Indicator */}
            {canScrollUp && (
              <button
                onClick={scrollUp}
                className="absolute -top-1 left-1/2 -translate-x-1/2 z-10 w-8 h-8 flex items-center justify-center bg-white rounded-full shadow-md border border-gray-100 hover:bg-gray-50 transition-colors"
              >
                <ChevronUp className="h-4 w-4 text-gray-500" />
              </button>
            )}

            {/* Scrollable Container - Hidden scrollbar */}
            <div
              ref={scrollContainerRef}
              className="space-y-3 overflow-y-auto pr-1 scrollbar-hide"
              style={{
                maxHeight: '450px',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none'
              }}
            >
              {selectedRituals.map((ritual, index) => (
                <div
                  key={ritual.id}
                  className="p-4 bg-gradient-to-br from-gray-50 to-gray-50/50 rounded-xl border border-gray-100 hover:border-[hsl(var(--accent))]/30 hover:shadow-sm transition-all cursor-pointer group"
                  onClick={() => onViewDetails?.(ritual)}
                >
                  {/* Ritual Header */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-foreground text-sm truncate group-hover:text-[hsl(var(--accent))] transition-colors">
                        {ritual.type}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        {getPersonLabel(ritual)}
                      </p>
                    </div>
                    {getStatusBadge(ritual.status)}
                  </div>

                  {/* Ritual Details - Compact Layout */}
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{ritual.time}</span>
                    </div>
                    <span className="text-gray-300">•</span>
                    <div className="flex items-center gap-1 flex-1 min-w-0">
                      <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                      <span className="truncate">{ritual.location}</span>
                    </div>
                  </div>

                  {/* Footer - Price & Action */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <span className="text-[hsl(var(--accent))] font-bold text-sm">
                      ₹{ritual.fee.toLocaleString()}
                    </span>
                    {ritual.status === 'pending' && viewType === 'heritage-guide' ? (
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onStatusChange?.(ritual.id, 'confirmed');
                        }}
                        className="bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-full h-7 px-3 text-xs"
                      >
                        Confirm
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        Tap to view details
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Scroll Down Indicator */}
            {canScrollDown && (
              <button
                onClick={scrollDown}
                className="absolute -bottom-1 left-1/2 -translate-x-1/2 z-10 w-8 h-8 flex items-center justify-center bg-white rounded-full shadow-md border border-gray-100 hover:bg-gray-50 transition-colors"
              >
                <ChevronDown className="h-4 w-4 text-gray-500" />
              </button>
            )}

            {/* Bottom Fade Gradient when scrollable */}
            {canScrollDown && (
              <div className="absolute bottom-0 left-0 right-2 h-8 bg-gradient-to-t from-white to-transparent pointer-events-none" />
            )}
            {canScrollUp && (
              <div className="absolute top-0 left-0 right-2 h-8 bg-gradient-to-b from-white to-transparent pointer-events-none" />
            )}
          </div>
        ) : (
          <div className="text-center py-10 flex-1 flex flex-col items-center justify-center">
            <div className="w-14 h-14 bg-gray-50 rounded-full flex items-center justify-center mb-3">
              <CalendarIcon className="h-7 w-7 text-gray-300" />
            </div>
            <p className="text-sm text-muted-foreground">{emptyMessage}</p>
            <p className="text-xs text-gray-400 mt-1">No rituals scheduled for this day</p>
          </div>
        )
      ) : (
        <div className="text-center py-10 flex-1 flex flex-col items-center justify-center">
          <div className="w-14 h-14 bg-orange-50 rounded-full flex items-center justify-center mb-3">
            <CalendarIcon className="h-7 w-7 text-[hsl(var(--accent))]" />
          </div>
          <p className="text-sm font-medium text-foreground">Select a Date</p>
          <p className="text-xs text-muted-foreground mt-1">Click on a date to view scheduled rituals</p>
        </div>
      )}
    </div>
  );
};

interface RitualCalendarViewProps extends RitualViewProps {
  title?: string;
  emptyMessage?: string;
}

const RitualCalendarView: React.FC<RitualCalendarViewProps> = ({
  rituals,
  onStatusChange,
  onViewDetails,
  viewType = 'heritage-guide',
  title = 'Ritual Calendar',
  emptyMessage = 'No rituals scheduled'
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Get first day of month and total days
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Group rituals by date
  const ritualsByDate = useMemo(() => {
    const grouped: Record<string, Ritual[]> = {};
    rituals.forEach(ritual => {
      const date = ritual.date;
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(ritual);
    });
    return grouped;
  }, [rituals]);

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const days: (number | null)[] = [];

    // Add empty cells for days before the first day of month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }

    return days;
  }, [firstDayOfMonth, daysInMonth]);

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
    setSelectedDate(null);
  };

  const handleMonthChange = (monthIndex: string) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(parseInt(monthIndex));
      return newDate;
    });
    setSelectedDate(null);
  };

  const handleYearChange = (yearValue: string) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setFullYear(parseInt(yearValue));
      return newDate;
    });
    setSelectedDate(null);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(null);
  };

  const formatDateKey = (day: number) => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const getRitualsForDay = (day: number) => {
    const dateKey = formatDateKey(day);
    return ritualsByDate[dateKey] || [];
  };

  const selectedRituals = selectedDate ? (ritualsByDate[selectedDate] || []) : [];

  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
  };

  // Get person label based on viewType
  const getPersonLabel = (ritual: Ritual) => {
    if (viewType === 'user') {
      return ritual.pandit || 'Pandit';
    }
    return ritual.yajman;
  };

  const getPersonIcon = () => {
    return <User className="h-4 w-4" />;
  };

  // Calculate stats
  const totalRituals = rituals.length;
  const pendingCount = rituals.filter(r => r.status === 'pending').length;
  const confirmedCount = rituals.filter(r => r.status === 'confirmed').length;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Stats Bar */}
      <div className="flex flex-wrap gap-2 sm:gap-4 items-center">
        <div className="flex items-center gap-1.5 sm:gap-2 bg-white rounded-full px-3 sm:px-4 py-1.5 sm:py-2 border border-gray-100">
          <CalendarIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[hsl(var(--accent))]" />
          <span className="text-xs sm:text-sm font-medium">{totalRituals} Total</span>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 bg-yellow-50 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 border border-yellow-100">
          <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-yellow-500" />
          <span className="text-xs sm:text-sm font-medium text-yellow-700">{pendingCount} Pending</span>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 bg-green-50 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 border border-green-100">
          <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-green-500" />
          <span className="text-xs sm:text-sm font-medium text-green-700">{confirmedCount} Confirmed</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2 bg-white rounded-xl sm:rounded-2xl border border-gray-100 p-3 sm:p-6">
          {/* Calendar Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            {/* Month/Year Selectors */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigateMonth('prev')}
                className="h-9 w-9 rounded-full border-gray-200"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <Select value={month.toString()} onValueChange={handleMonthChange}>
                <SelectTrigger className="w-[130px] h-9 rounded-full border-gray-200 font-semibold">
                  <SelectValue>{MONTHS[month]}</SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-white border border-gray-200 rounded-xl shadow-lg">
                  {MONTHS.map((monthName, index) => (
                    <SelectItem
                      key={index}
                      value={index.toString()}
                      className="cursor-pointer rounded-lg"
                    >
                      {monthName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={year.toString()} onValueChange={handleYearChange}>
                <SelectTrigger className="w-[90px] h-9 rounded-full border-gray-200 font-semibold">
                  <SelectValue>{year}</SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-white border border-gray-200 rounded-xl shadow-lg max-h-[200px]">
                  {YEARS.map((y) => (
                    <SelectItem
                      key={y}
                      value={y.toString()}
                      className="cursor-pointer rounded-lg"
                    >
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="icon"
                onClick={() => navigateMonth('next')}
                className="h-9 w-9 rounded-full border-gray-200"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Today Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={goToToday}
              className="h-9 px-4 rounded-full border-gray-200 text-sm font-medium hover:bg-[hsl(var(--accent))]/5 hover:border-[hsl(var(--accent))] hover:text-[hsl(var(--accent))]"
            >
              Today
            </Button>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {DAYS.map(day => (
              <div
                key={day}
                className="text-center text-sm font-semibold text-muted-foreground py-2"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => {
              if (day === null) {
                return <div key={`empty-${index}`} className="aspect-square p-1" />;
              }

              const dateKey = formatDateKey(day);
              const dayRituals = getRitualsForDay(day);
              const hasRituals = dayRituals.length > 0;
              const ritualCount = dayRituals.length;
              const isSelected = selectedDate === dateKey;
              const hasMultiple = ritualCount > 1;

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDate(isSelected ? null : dateKey)}
                  className={`aspect-square p-1 rounded-xl transition-all duration-200 relative flex flex-col items-center justify-center ${
                    isSelected
                      ? 'bg-[hsl(var(--accent))] text-white shadow-md'
                      : isToday(day)
                      ? 'bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] font-semibold ring-2 ring-[hsl(var(--primary))]/30'
                      : hasRituals
                      ? 'bg-orange-50 hover:bg-orange-100 hover:shadow-sm'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <span className={`text-sm ${isSelected || isToday(day) ? 'font-semibold' : ''}`}>{day}</span>
                  {hasRituals && (
                    <div className="absolute bottom-1 left-1/2 -translate-x-1/2">
                      {hasMultiple ? (
                        // Show count badge for multiple rituals
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                            isSelected
                              ? 'bg-white/30 text-white'
                              : 'bg-[hsl(var(--accent))] text-white'
                          }`}
                        >
                          {ritualCount}
                        </span>
                      ) : (
                        // Show single dot for one ritual
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isSelected ? 'bg-white' : getStatusColor(dayRituals[0].status)
                          }`}
                        />
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-sm text-muted-foreground">Confirmed</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-yellow-500" />
              <span className="text-sm text-muted-foreground">Pending</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-sm text-muted-foreground">Completed</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-sm text-muted-foreground">Cancelled</span>
            </div>
          </div>
        </div>

        {/* Selected Day Details */}
        <SelectedDayPanel
          selectedDate={selectedDate}
          selectedRituals={selectedRituals}
          emptyMessage={emptyMessage}
          viewType={viewType}
          onViewDetails={onViewDetails}
          onStatusChange={onStatusChange}
          getPersonLabel={getPersonLabel}
          getPersonIcon={getPersonIcon}
        />
      </div>
    </div>
  );
};

export default RitualCalendarView;
