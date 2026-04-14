import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  CalendarDays,
  Clock,
  Trash2,
  CalendarPlus,
  CalendarX,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  User,
  CalendarCheck,
  Sparkles,
  MapPin,
  Plus,
  Repeat
} from 'lucide-react';
import { format, isSameDay, isWithinInterval, addDays, startOfDay, getDay } from 'date-fns';

interface TimeSlotRange {
  id: string;
  startTime: string;
  endTime: string;
}

interface UnavailabilitySlot {
  id: string;
  startDate: Date;
  endDate: Date;
  startTime: string;
  endTime: string;
  isFullDay: boolean;
  reason?: string;
  // New fields for enhanced blocking
  timeSlots?: TimeSlotRange[]; // Multiple time slots
  isRecurring?: boolean; // Block by day of week
  recurringDays?: number[]; // 0=Sunday, 1=Monday, ... 6=Saturday
}

interface BookedSlot {
  id: string;
  date: Date;
  startTime: string;
  endTime: string;
  clientName: string;
  serviceName: string;
  status: 'confirmed' | 'pending' | 'completed';
}

interface RitualSlot {
  id: string;
  date: Date;
  ritualName: string;
  clientName: string;
  location?: string;
}

interface AvailabilityManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

// Generate time options (30 min intervals)
const generateTimeOptions = () => {
  const times: string[] = [];
  for (let hour = 0; hour < 24; hour++) {
    for (let min = 0; min < 60; min += 30) {
      const time = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
      times.push(time);
    }
  }
  return times;
};

const timeOptions = generateTimeOptions();

const formatTimeDisplay = (time: string) => {
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const AvailabilityManager: React.FC<AvailabilityManagerProps> = ({ isOpen, onClose }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newSlot, setNewSlot] = useState<{
    startDate: Date | undefined;
    endDate: Date | undefined;
    startTime: string;
    endTime: string;
    isFullDay: boolean;
    reason: string;
    timeSlots: TimeSlotRange[];
    isRecurring: boolean;
    recurringDays: number[];
  }>({
    startDate: undefined,
    endDate: undefined,
    startTime: '09:00',
    endTime: '17:00',
    isFullDay: false,
    reason: '',
    timeSlots: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
    isRecurring: false,
    recurringDays: []
  });

  // Sample unavailability data
  const [unavailabilitySlots, setUnavailabilitySlots] = useState<UnavailabilitySlot[]>([
    {
      id: '1',
      startDate: addDays(new Date(), 2),
      endDate: addDays(new Date(), 2),
      startTime: '10:00',
      endTime: '14:00',
      isFullDay: false,
      reason: 'Personal appointment'
    },
    {
      id: '2',
      startDate: addDays(new Date(), 5),
      endDate: addDays(new Date(), 7),
      startTime: '00:00',
      endTime: '23:59',
      isFullDay: true,
      reason: 'Family function'
    },
    {
      id: '3',
      startDate: addDays(new Date(), 10),
      endDate: addDays(new Date(), 10),
      startTime: '14:00',
      endTime: '18:00',
      isFullDay: false,
      reason: 'Medical checkup'
    }
  ]);

  // Sample booked slots data
  const [bookedSlots] = useState<BookedSlot[]>([
    {
      id: 'b1',
      date: new Date(),
      startTime: '09:00',
      endTime: '11:00',
      clientName: 'Rajesh Sharma',
      serviceName: 'Satyanarayan Puja',
      status: 'confirmed'
    },
    {
      id: 'b2',
      date: new Date(),
      startTime: '15:00',
      endTime: '17:00',
      clientName: 'Priya Patel',
      serviceName: 'Griha Pravesh',
      status: 'confirmed'
    },
    {
      id: 'b3',
      date: addDays(new Date(), 1),
      startTime: '10:00',
      endTime: '12:00',
      clientName: 'Amit Kumar',
      serviceName: 'Navagraha Shanti',
      status: 'pending'
    },
    {
      id: 'b4',
      date: addDays(new Date(), 1),
      startTime: '14:00',
      endTime: '16:00',
      clientName: 'Sunita Devi',
      serviceName: 'Rudrabhishek',
      status: 'confirmed'
    },
    {
      id: 'b5',
      date: addDays(new Date(), 2),
      startTime: '16:00',
      endTime: '18:00',
      clientName: 'Vikram Singh',
      serviceName: 'Vastu Puja',
      status: 'confirmed'
    },
    {
      id: 'b6',
      date: addDays(new Date(), 3),
      startTime: '08:00',
      endTime: '10:00',
      clientName: 'Meera Gupta',
      serviceName: 'Lakshmi Puja',
      status: 'confirmed'
    },
    {
      id: 'b7',
      date: addDays(new Date(), 3),
      startTime: '11:00',
      endTime: '13:00',
      clientName: 'Rohit Verma',
      serviceName: 'Mundan Ceremony',
      status: 'pending'
    }
  ]);

  // Sample ritual slots data
  const [ritualSlots] = useState<RitualSlot[]>([
    {
      id: 'r1',
      date: addDays(new Date(), 4),
      ritualName: 'Shraddh Ceremony',
      clientName: 'Sharma Family',
      location: 'Haridwar Ghat'
    },
    {
      id: 'r2',
      date: addDays(new Date(), 8),
      ritualName: 'Pind Daan',
      clientName: 'Verma Family',
      location: 'Gaya'
    },
    {
      id: 'r3',
      date: addDays(new Date(), 12),
      ritualName: 'Tarpan',
      clientName: 'Gupta Family',
      location: 'Varanasi'
    },
    {
      id: 'r4',
      date: addDays(new Date(), 1),
      ritualName: 'Pitru Paksha Puja',
      clientName: 'Agarwal Family',
      location: 'Allahabad'
    }
  ]);

  // Get day status for calendar - returns detailed status for split circles
  const getDayStatus = (date: Date): { hasBookings: boolean; hasBlocked: boolean; hasRituals: boolean; isFullDayBlocked: boolean } => {
    const dayOfWeek = getDay(date);

    // Check for date range blocks
    const daySlots = unavailabilitySlots.filter(slot => {
      // Regular date range blocking
      if (!slot.isRecurring) {
        return isWithinInterval(date, { start: startOfDay(slot.startDate), end: startOfDay(slot.endDate) });
      }
      // Recurring day-of-week blocking
      if (slot.isRecurring && slot.recurringDays) {
        return slot.recurringDays.includes(dayOfWeek);
      }
      return false;
    });

    const dayBookings = bookedSlots.filter(slot => isSameDay(slot.date, date));
    const dayRituals = ritualSlots.filter(slot => isSameDay(slot.date, date));

    const hasFullDayBlock = daySlots.some(slot => slot.isFullDay);

    return {
      hasBookings: dayBookings.length > 0,
      hasBlocked: daySlots.length > 0,
      hasRituals: dayRituals.length > 0,
      isFullDayBlocked: hasFullDayBlock
    };
  };

  // Get slots for selected date
  const selectedDateSlots = useMemo(() => {
    if (!selectedDate) return [];
    const dayOfWeek = getDay(selectedDate);
    return unavailabilitySlots.filter(slot => {
      // Regular date range blocking
      if (!slot.isRecurring) {
        return isWithinInterval(selectedDate, { start: startOfDay(slot.startDate), end: startOfDay(slot.endDate) });
      }
      // Recurring day-of-week blocking
      if (slot.isRecurring && slot.recurringDays) {
        return slot.recurringDays.includes(dayOfWeek);
      }
      return false;
    });
  }, [selectedDate, unavailabilitySlots]);

  // Get bookings for selected date
  const selectedDateBookings = useMemo(() => {
    if (!selectedDate) return [];
    return bookedSlots.filter(slot => isSameDay(slot.date, selectedDate));
  }, [selectedDate, bookedSlots]);

  // Get rituals for selected date
  const selectedDateRituals = useMemo(() => {
    if (!selectedDate) return [];
    return ritualSlots.filter(slot => isSameDay(slot.date, selectedDate));
  }, [selectedDate, ritualSlots]);

  // Calendar navigation
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = useMemo(() => {
    const days: (number | null)[] = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    return days;
  }, [firstDayOfMonth, daysInMonth]);

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
  };

  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
  };

  const isSelected = (day: number) => {
    if (!selectedDate) return false;
    return day === selectedDate.getDate() && month === selectedDate.getMonth() && year === selectedDate.getFullYear();
  };

  const handleDayClick = (day: number) => {
    setSelectedDate(new Date(year, month, day));
  };

  const handleAddUnavailability = () => {
    // For recurring, we don't need dates; for regular, we need startDate
    if (!newSlot.isRecurring && !newSlot.startDate) return;
    if (newSlot.isRecurring && newSlot.recurringDays.length === 0) return;

    const slot: UnavailabilitySlot = {
      id: `slot_${Date.now()}`,
      startDate: newSlot.isRecurring ? new Date() : newSlot.startDate!,
      endDate: newSlot.isRecurring ? new Date() : (newSlot.endDate || newSlot.startDate!),
      startTime: newSlot.isFullDay ? '00:00' : newSlot.timeSlots[0]?.startTime || '09:00',
      endTime: newSlot.isFullDay ? '23:59' : newSlot.timeSlots[0]?.endTime || '17:00',
      isFullDay: newSlot.isFullDay,
      reason: newSlot.reason,
      timeSlots: newSlot.isFullDay ? undefined : newSlot.timeSlots,
      isRecurring: newSlot.isRecurring,
      recurringDays: newSlot.isRecurring ? newSlot.recurringDays : undefined
    };

    setUnavailabilitySlots(prev => [...prev, slot]);
    setIsAddModalOpen(false);
    setNewSlot({
      startDate: undefined,
      endDate: undefined,
      startTime: '09:00',
      endTime: '17:00',
      isFullDay: false,
      reason: '',
      timeSlots: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
      isRecurring: false,
      recurringDays: []
    });
  };

  const handleDeleteSlot = (slotId: string) => {
    setUnavailabilitySlots(prev => prev.filter(s => s.id !== slotId));
  };

  const openAddModal = (date?: Date) => {
    setNewSlot({
      startDate: date || selectedDate || new Date(),
      endDate: date || selectedDate || new Date(),
      startTime: '09:00',
      endTime: '17:00',
      isFullDay: false,
      reason: '',
      timeSlots: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
      isRecurring: false,
      recurringDays: []
    });
    setIsAddModalOpen(true);
  };

  // Helper functions for managing multiple time slots
  const addTimeSlot = () => {
    const newId = `${Date.now()}`;
    setNewSlot(prev => ({
      ...prev,
      timeSlots: [...prev.timeSlots, { id: newId, startTime: '09:00', endTime: '17:00' }]
    }));
  };

  const removeTimeSlot = (id: string) => {
    if (newSlot.timeSlots.length <= 1) return; // Keep at least one slot
    setNewSlot(prev => ({
      ...prev,
      timeSlots: prev.timeSlots.filter(slot => slot.id !== id)
    }));
  };

  const updateTimeSlot = (id: string, field: 'startTime' | 'endTime', value: string) => {
    setNewSlot(prev => ({
      ...prev,
      timeSlots: prev.timeSlots.map(slot =>
        slot.id === id ? { ...slot, [field]: value } : slot
      )
    }));
  };

  // Toggle recurring day
  const toggleRecurringDay = (day: number) => {
    setNewSlot(prev => ({
      ...prev,
      recurringDays: prev.recurringDays.includes(day)
        ? prev.recurringDays.filter(d => d !== day)
        : [...prev.recurringDays, day].sort()
    }));
  };

  // Day labels for recurring selection
  const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const FULL_DAY_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // Get available time slots for selected day
  const getTimeSlots = () => {
    if (!selectedDate) return null;

    // Simple visualization of hours from 6 AM to 9 PM
    const slots = [];
    for (let hour = 6; hour <= 21; hour++) {
      const timeStr = `${hour.toString().padStart(2, '0')}:00`;

      // Check if blocked (handling multiple time slots)
      const isBlocked = selectedDateSlots.some(slot => {
        if (slot.isFullDay) return true;

        // If slot has multiple time slots, check all of them
        if (slot.timeSlots && slot.timeSlots.length > 0) {
          return slot.timeSlots.some(ts => {
            const startHour = parseInt(ts.startTime.split(':')[0]);
            const endHour = parseInt(ts.endTime.split(':')[0]);
            return hour >= startHour && hour < endHour;
          });
        }

        // Fallback to single time slot
        const startHour = parseInt(slot.startTime.split(':')[0]);
        const endHour = parseInt(slot.endTime.split(':')[0]);
        return hour >= startHour && hour < endHour;
      });

      // Check if booked
      const isBooked = selectedDateBookings.some(booking => {
        const startHour = parseInt(booking.startTime.split(':')[0]);
        const endHour = parseInt(booking.endTime.split(':')[0]);
        return hour >= startHour && hour < endHour;
      });

      slots.push({ hour, timeStr, isBlocked, isBooked });
    }
    return slots;
  };

  const timeSlots = getTimeSlots();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full max-h-[90vh] rounded-2xl p-0 overflow-hidden">
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-gray-100 bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center">
                <CalendarClock className="h-5 w-5 text-[hsl(var(--accent))]" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold text-gray-900">Manage Your Availability</DialogTitle>
                <p className="text-sm text-gray-500">Block time slots when you're not available for bookings</p>
              </div>
            </div>
          </div>
        </DialogHeader>

        {/* Main Content */}
        <div className="flex flex-col lg:flex-row h-[calc(90vh-100px)] overflow-hidden">
          {/* Calendar Section */}
          <div className="lg:w-[400px] p-6 border-r border-gray-100 overflow-y-auto bg-white">
            {/* Custom Calendar */}
            <div className="bg-white rounded-2xl border border-gray-100 p-4">
              {/* Calendar Header */}
              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={() => navigateMonth('prev')}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                >
                  <ChevronLeft className="h-4 w-4 text-gray-600" />
                </button>
                <h3 className="text-base font-semibold text-gray-900">
                  {MONTHS[month]} {year}
                </h3>
                <button
                  onClick={() => navigateMonth('next')}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                >
                  <ChevronRight className="h-4 w-4 text-gray-600" />
                </button>
              </div>

              {/* Day Headers */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {DAYS.map(day => (
                  <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day, index) => {
                  if (day === null) {
                    return <div key={`empty-${index}`} className="aspect-square" />;
                  }

                  const date = new Date(year, month, day);
                  const status = getDayStatus(date);
                  const selected = isSelected(day);
                  const today = isToday(day);
                  const { hasBookings, hasBlocked, hasRituals, isFullDayBlocked } = status;

                  // Determine circle style based on status
                  const getCircleStyle = () => {
                    if (selected) {
                      return 'bg-[hsl(var(--accent))] text-white';
                    }
                    // Rituals - purple/violet color
                    if (hasRituals && !hasBlocked && !hasBookings) {
                      return 'bg-violet-100 text-violet-700 border-2 border-violet-400';
                    }
                    // Full day blocked - red
                    if (isFullDayBlocked) {
                      return 'bg-red-100 text-red-700 border-2 border-red-400';
                    }
                    // Blocked - red
                    if (hasBlocked && !hasBookings && !hasRituals) {
                      return 'bg-red-50 text-red-600 border-2 border-red-300';
                    }
                    // Booked - green
                    if (hasBookings && !hasBlocked && !hasRituals) {
                      return 'bg-emerald-100 text-emerald-700 border-2 border-emerald-400';
                    }
                    // Today with no events
                    if (today) {
                      return 'bg-gray-200 text-gray-800 border-2 border-gray-400';
                    }
                    // Default available
                    return 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200';
                  };

                  // Check if we need split/multi-color circle
                  const hasMultipleStatus = [hasBookings, hasBlocked, hasRituals].filter(Boolean).length > 1;
                  const needsSplitCircle = hasMultipleStatus && !selected;

                  // Build gradient for split circle
                  const getSplitGradient = () => {
                    const colors: string[] = [];
                    const borderColors: string[] = [];

                    if (hasBookings) {
                      colors.push('#d1fae5'); // emerald-100
                      borderColors.push('#10b981'); // emerald-500
                    }
                    if (hasRituals) {
                      colors.push('#ede9fe'); // violet-100
                      borderColors.push('#8b5cf6'); // violet-500
                    }
                    if (hasBlocked) {
                      colors.push('#fee2e2'); // red-100
                      borderColors.push('#ef4444'); // red-500
                    }

                    if (colors.length === 2) {
                      return {
                        background: `linear-gradient(135deg, ${colors[0]} 0%, ${colors[0]} 50%, ${colors[1]} 50%, ${colors[1]} 100%)`,
                        border: '2px solid transparent',
                        backgroundClip: 'padding-box',
                        boxShadow: `inset 0 0 0 2px ${borderColors[0]}, inset -15px -15px 0 -13px ${borderColors[1]}`
                      };
                    }
                    if (colors.length === 3) {
                      return {
                        background: `conic-gradient(${colors[0]} 0deg 120deg, ${colors[1]} 120deg 240deg, ${colors[2]} 240deg 360deg)`,
                        border: '2px solid #9ca3af'
                      };
                    }
                    return {};
                  };

                  return (
                    <button
                      key={day}
                      onClick={() => handleDayClick(day)}
                      className={`aspect-square flex items-center justify-center text-sm font-medium transition-all relative rounded-full ${
                        needsSplitCircle ? '' : getCircleStyle()
                      }`}
                      style={needsSplitCircle ? getSplitGradient() : undefined}
                    >
                      <span className={needsSplitCircle ? 'text-gray-700' : ''}>{day}</span>
                      {/* Today indicator - small dot below */}
                      {today && !selected && (
                        <span className="absolute -bottom-0.5 w-1.5 h-1.5 rounded-full bg-[hsl(var(--accent))]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Legend */}
            <div className="mt-4 p-3 bg-gray-50 rounded-xl">
              <p className="text-xs font-medium text-gray-600 mb-2">Legend</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-gray-50 border border-gray-200"></span>
                  <span className="text-gray-600">Available</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 border-2 border-emerald-400"></span>
                  <span className="text-gray-600">Booked</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-violet-100 border-2 border-violet-400"></span>
                  <span className="text-gray-600">Ritual</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-red-100 border-2 border-red-400"></span>
                  <span className="text-gray-600">Blocked</span>
                </div>
              </div>
            </div>

            {/* Block Date Range Button */}
            <div className="mt-5">
              <Button
                onClick={() => {
                  setNewSlot({
                    startDate: selectedDate || new Date(),
                    endDate: selectedDate || new Date(),
                    startTime: '09:00',
                    endTime: '17:00',
                    isFullDay: false,
                    reason: '',
                    timeSlots: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
                    isRecurring: false,
                    recurringDays: []
                  });
                  setIsAddModalOpen(true);
                }}
                className="w-full h-11 rounded-xl bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white font-medium"
              >
                <CalendarX className="h-4 w-4 mr-2" />
                Block Dates
              </Button>
            </div>
          </div>

          {/* Right Panel - Selected Day Details */}
          <div className="flex-1 p-6 overflow-y-auto bg-gray-50/50">
            {selectedDate ? (
              <>
                {/* Selected Date Header */}
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {format(selectedDate, 'EEEE, MMMM d')}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {[
                        selectedDateBookings.length > 0 && `${selectedDateBookings.length} booking(s)`,
                        selectedDateRituals.length > 0 && `${selectedDateRituals.length} ritual(s)`,
                        selectedDateSlots.length > 0 && `${selectedDateSlots.length} blocked`
                      ].filter(Boolean).join(' • ') || 'Available for bookings all day'}
                    </p>
                  </div>
                  <Button
                    onClick={() => openAddModal(selectedDate)}
                    className="bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-full h-10 px-5 text-sm font-medium"
                  >
                    <CalendarPlus className="h-4 w-4 mr-2" />
                    Block Time
                  </Button>
                </div>

                {/* Time Slots Visualization */}
                {timeSlots && (
                  <div className="bg-white rounded-xl border border-gray-100 p-4 mb-5">
                    <p className="text-xs font-medium text-gray-600 mb-3">Day Overview (6 AM - 9 PM)</p>
                    <div className="flex gap-1">
                      {timeSlots.map(slot => (
                        <div
                          key={slot.hour}
                          className={`flex-1 h-8 rounded ${
                            slot.isBlocked
                              ? 'bg-red-100 border border-red-200'
                              : slot.isBooked
                              ? 'bg-blue-100 border border-blue-200'
                              : 'bg-green-50 border border-green-200'
                          }`}
                          title={`${formatTimeDisplay(slot.timeStr)} - ${slot.isBlocked ? 'Blocked' : slot.isBooked ? 'Booked' : 'Available'}`}
                        />
                      ))}
                    </div>
                    <div className="flex justify-between mt-2 text-xs text-gray-400">
                      <span>6 AM</span>
                      <span>12 PM</span>
                      <span>9 PM</span>
                    </div>
                    <div className="flex items-center gap-4 mt-3 text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded bg-green-50 border border-green-200"></span>
                        <span className="text-gray-600">Available</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded bg-blue-100 border border-blue-200"></span>
                        <span className="text-gray-600">Booked</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded bg-red-100 border border-red-200"></span>
                        <span className="text-gray-600">Blocked</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Bookings Section */}
                {selectedDateBookings.length > 0 && (
                  <div className="space-y-3 mb-5">
                    <p className="text-xs font-medium text-gray-600">Bookings</p>
                    {selectedDateBookings.map(booking => (
                      <div
                        key={booking.id}
                        className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0">
                            <CalendarCheck className="h-5 w-5 text-emerald-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-sm font-medium text-gray-900">
                                {formatTimeDisplay(booking.startTime)} - {formatTimeDisplay(booking.endTime)}
                              </span>
                              <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${
                                booking.status === 'confirmed'
                                  ? 'bg-green-100 text-green-700'
                                  : booking.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-700'
                                  : 'bg-gray-100 text-gray-700'
                              }`}>
                                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                              </span>
                            </div>
                            <p className="text-sm font-medium text-emerald-600">{booking.serviceName}</p>
                            <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                              <User className="h-3 w-3" />
                              <span>{booking.clientName}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Rituals Section */}
                {selectedDateRituals.length > 0 && (
                  <div className="space-y-3 mb-5">
                    <p className="text-xs font-medium text-gray-600">Rituals Scheduled</p>
                    {selectedDateRituals.map(ritual => (
                      <div
                        key={ritual.id}
                        className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center flex-shrink-0">
                            <Sparkles className="h-5 w-5 text-violet-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-violet-700">{ritual.ritualName}</p>
                            <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                              <User className="h-3 w-3" />
                              <span>{ritual.clientName}</span>
                            </div>
                            {ritual.location && (
                              <div className="flex items-center gap-1 mt-0.5 text-xs text-gray-500">
                                <MapPin className="h-3 w-3" />
                                <span>{ritual.location}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Blocked Slots List */}
                {selectedDateSlots.length > 0 && (
                  <div className="space-y-3 mb-5">
                    <p className="text-xs font-medium text-gray-600">Blocked Time Slots</p>
                    {selectedDateSlots.map(slot => (
                      <div
                        key={slot.id}
                        className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                              slot.isRecurring ? 'bg-violet-50' : slot.isFullDay ? 'bg-red-50' : 'bg-amber-50'
                            }`}>
                              {slot.isRecurring ? (
                                <Repeat className="h-5 w-5 text-violet-500" />
                              ) : slot.isFullDay ? (
                                <CalendarX className="h-5 w-5 text-red-500" />
                              ) : (
                                <Clock className="h-5 w-5 text-amber-500" />
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                {slot.isFullDay ? (
                                  <span className="text-sm font-medium text-gray-900">Full Day Blocked</span>
                                ) : slot.timeSlots && slot.timeSlots.length > 1 ? (
                                  <span className="text-sm font-medium text-gray-900">
                                    {slot.timeSlots.length} Time Slots
                                  </span>
                                ) : (
                                  <span className="text-sm font-medium text-gray-900">
                                    {formatTimeDisplay(slot.startTime)} - {formatTimeDisplay(slot.endTime)}
                                  </span>
                                )}
                                <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${
                                  slot.isRecurring
                                    ? 'bg-violet-100 text-violet-700'
                                    : slot.isFullDay
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-amber-100 text-amber-700'
                                }`}>
                                  {slot.isRecurring ? 'Recurring' : slot.isFullDay ? 'All Day' : 'Partial'}
                                </span>
                              </div>

                              {/* Show multiple time slots */}
                              {!slot.isFullDay && slot.timeSlots && slot.timeSlots.length > 1 && (
                                <div className="space-y-1 mt-1 mb-2">
                                  {slot.timeSlots.map((ts, idx) => (
                                    <p key={ts.id} className="text-xs text-gray-600 flex items-center gap-1">
                                      <Clock className="h-3 w-3 text-gray-400" />
                                      {formatTimeDisplay(ts.startTime)} - {formatTimeDisplay(ts.endTime)}
                                    </p>
                                  ))}
                                </div>
                              )}

                              {/* Show recurring days */}
                              {slot.isRecurring && slot.recurringDays && (
                                <p className="text-xs text-violet-600 mt-1 flex items-center gap-1">
                                  <Repeat className="h-3 w-3" />
                                  Every {slot.recurringDays.map(d => FULL_DAY_LABELS[d]).join(', ')}
                                </p>
                              )}

                              {slot.reason && (
                                <p className="text-sm text-gray-500">{slot.reason}</p>
                              )}
                              {!slot.isRecurring && !isSameDay(slot.startDate, slot.endDate) && (
                                <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                                  <CalendarDays className="h-3 w-3" />
                                  {format(slot.startDate, 'MMM d')} - {format(slot.endDate, 'MMM d, yyyy')}
                                </p>
                              )}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteSlot(slot.id)}
                            className="h-8 w-8 p-0 text-gray-400 hover:text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Fully Available Message */}
                {selectedDateSlots.length === 0 && selectedDateBookings.length === 0 && selectedDateRituals.length === 0 && (
                  <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
                    <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-3">
                      <CheckCircle2 className="h-7 w-7 text-green-500" />
                    </div>
                    <p className="text-sm font-medium text-gray-900 mb-1">Fully Available</p>
                    <p className="text-xs text-gray-500 mb-4">You can accept bookings for this entire day</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openAddModal(selectedDate)}
                      className="rounded-full text-sm border-gray-200 text-[hsl(var(--accent))] hover:bg-orange-50 hover:border-[hsl(var(--accent))]"
                    >
                      <CalendarPlus className="h-4 w-4 mr-1" />
                      Block Some Time
                    </Button>
                  </div>
                )}

                {/* All Upcoming Blocks */}
                <div className="mt-6">
                  <h4 className="text-xs font-medium text-gray-600 mb-3">All Upcoming Blocked Time</h4>
                  {unavailabilitySlots.filter(slot => slot.isRecurring || slot.endDate >= new Date()).length > 0 ? (
                    <div className="space-y-2">
                      {unavailabilitySlots
                        .filter(slot => slot.isRecurring || slot.endDate >= new Date())
                        .sort((a, b) => {
                          // Recurring slots at the end
                          if (a.isRecurring && !b.isRecurring) return 1;
                          if (!a.isRecurring && b.isRecurring) return -1;
                          return a.startDate.getTime() - b.startDate.getTime();
                        })
                        .slice(0, 5)
                        .map(slot => (
                          <div
                            key={slot.id}
                            className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-100 hover:border-gray-200 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                                slot.isRecurring ? 'bg-violet-50' : slot.isFullDay ? 'bg-red-50' : 'bg-amber-50'
                              }`}>
                                {slot.isRecurring ? (
                                  <Repeat className="h-4 w-4 text-violet-500" />
                                ) : slot.isFullDay ? (
                                  <CalendarX className="h-4 w-4 text-red-500" />
                                ) : (
                                  <Clock className="h-4 w-4 text-amber-500" />
                                )}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-900">
                                  {slot.isRecurring && slot.recurringDays
                                    ? `Every ${slot.recurringDays.map(d => DAY_LABELS[d]).join(', ')}`
                                    : isSameDay(slot.startDate, slot.endDate)
                                    ? format(slot.startDate, 'EEE, MMM d')
                                    : `${format(slot.startDate, 'MMM d')} - ${format(slot.endDate, 'MMM d')}`
                                  }
                                </p>
                                <p className="text-xs text-gray-500">
                                  {slot.isFullDay
                                    ? 'Full Day'
                                    : slot.timeSlots && slot.timeSlots.length > 1
                                    ? `${slot.timeSlots.length} time slots`
                                    : `${formatTimeDisplay(slot.startTime)} - ${formatTimeDisplay(slot.endTime)}`
                                  }
                                </p>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteSlot(slot.id)}
                              className="h-7 w-7 p-0 text-gray-400 hover:text-red-500 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 text-center py-4">No upcoming blocked time</p>
                  )}
                </div>
              </>
            ) : (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CalendarDays className="h-8 w-8 text-[hsl(var(--accent))]" />
                  </div>
                  <p className="text-base font-medium text-gray-900 mb-1">Select a Date</p>
                  <p className="text-sm text-gray-500">Click on a date to view or manage availability</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Add Unavailability Modal */}
        <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
          <DialogContent className="max-w-md rounded-2xl p-0 overflow-hidden">
            <DialogHeader className="px-6 pt-6 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center">
                  <CalendarPlus className="h-5 w-5 text-[hsl(var(--accent))]" />
                </div>
                <div>
                  <DialogTitle className="text-lg font-bold text-gray-900">Block Time Slot</DialogTitle>
                  <p className="text-sm text-gray-500">Set when you're unavailable</p>
                </div>
              </div>
            </DialogHeader>

            <div className="px-6 py-2 space-y-5 max-h-[60vh] overflow-y-auto">
              {/* Block Type Toggle - Recurring vs Date Range */}
              <div className="flex items-center justify-between py-3 px-4 bg-violet-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <Repeat className="h-5 w-5 text-violet-500" />
                  <div>
                    <Label className="text-sm font-medium text-gray-700">Recurring Weekly Block</Label>
                    <p className="text-xs text-gray-500">Block same day every week</p>
                  </div>
                </div>
                <Switch
                  checked={newSlot.isRecurring}
                  onCheckedChange={(checked) => setNewSlot(prev => ({
                    ...prev,
                    isRecurring: checked,
                    recurringDays: []
                  }))}
                  className="data-[state=checked]:bg-violet-500 data-[state=unchecked]:bg-gray-300"
                />
              </div>

              {/* Day of Week Selection (for recurring) */}
              {newSlot.isRecurring ? (
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Select Days to Block
                  </Label>
                  <div className="grid grid-cols-7 gap-2">
                    {DAY_LABELS.map((day, index) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleRecurringDay(index)}
                        className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${
                          newSlot.recurringDays.includes(index)
                            ? 'bg-violet-100 border-violet-400 text-violet-700'
                            : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        <span className="text-xs font-medium">{day}</span>
                      </button>
                    ))}
                  </div>
                  {newSlot.recurringDays.length > 0 && (
                    <p className="text-xs text-violet-600 bg-violet-50 px-3 py-2 rounded-lg">
                      Blocking every {newSlot.recurringDays.map(d => FULL_DAY_LABELS[d]).join(', ')}
                    </p>
                  )}
                </div>
              ) : (
                /* Date Range Selection (for non-recurring) */
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Select Date Range
                  </Label>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs text-gray-500">Start Date</label>
                      <Input
                        type="date"
                        value={newSlot.startDate ? format(newSlot.startDate, 'yyyy-MM-dd') : ''}
                        onChange={(e) => {
                          const date = e.target.value ? new Date(e.target.value) : undefined;
                          setNewSlot(prev => ({
                            ...prev,
                            startDate: date,
                            endDate: prev.endDate && date && prev.endDate < date ? date : prev.endDate
                          }));
                        }}
                        className="h-11 rounded-xl border-gray-200"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-gray-500">End Date</label>
                      <Input
                        type="date"
                        value={newSlot.endDate ? format(newSlot.endDate, 'yyyy-MM-dd') : ''}
                        min={newSlot.startDate ? format(newSlot.startDate, 'yyyy-MM-dd') : undefined}
                        onChange={(e) => {
                          const date = e.target.value ? new Date(e.target.value) : undefined;
                          setNewSlot(prev => ({ ...prev, endDate: date }));
                        }}
                        className="h-11 rounded-xl border-gray-200"
                      />
                    </div>
                  </div>
                  {newSlot.startDate && newSlot.endDate && !isSameDay(newSlot.startDate, newSlot.endDate) && (
                    <p className="text-xs text-gray-500 bg-gray-50 px-3 py-2 rounded-lg">
                      Blocking {Math.ceil((newSlot.endDate.getTime() - newSlot.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1} days
                    </p>
                  )}
                </div>
              )}

              {/* Full Day Toggle */}
              <div className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <CalendarX className="h-5 w-5 text-gray-400" />
                  <div>
                    <Label className="text-sm font-medium text-gray-700">Block Entire Day</Label>
                    <p className="text-xs text-gray-500">No bookings for the whole day</p>
                  </div>
                </div>
                <Switch
                  checked={newSlot.isFullDay}
                  onCheckedChange={(checked) => setNewSlot(prev => ({ ...prev, isFullDay: checked }))}
                  className="data-[state=checked]:bg-[hsl(var(--accent))] data-[state=unchecked]:bg-gray-300"
                />
              </div>

              {/* Multiple Time Slots (if not full day) */}
              {!newSlot.isFullDay && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      Time Slots
                    </Label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={addTimeSlot}
                      className="h-8 px-2 text-xs text-[hsl(var(--accent))] hover:bg-orange-50"
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      Add Slot
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {newSlot.timeSlots.map((slot, index) => (
                      <div key={slot.id} className="flex items-center gap-2">
                        <div className="flex-1 grid grid-cols-2 gap-2">
                          <Select
                            value={slot.startTime}
                            onValueChange={(value) => updateTimeSlot(slot.id, 'startTime', value)}
                          >
                            <SelectTrigger className="h-10 rounded-lg border-gray-200 text-sm">
                              <SelectValue placeholder="From" />
                            </SelectTrigger>
                            <SelectContent className="max-h-60">
                              {timeOptions.map(time => (
                                <SelectItem key={time} value={time}>
                                  {formatTimeDisplay(time)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Select
                            value={slot.endTime}
                            onValueChange={(value) => updateTimeSlot(slot.id, 'endTime', value)}
                          >
                            <SelectTrigger className="h-10 rounded-lg border-gray-200 text-sm">
                              <SelectValue placeholder="To" />
                            </SelectTrigger>
                            <SelectContent className="max-h-60">
                              {timeOptions.map(time => (
                                <SelectItem key={time} value={time}>
                                  {formatTimeDisplay(time)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        {newSlot.timeSlots.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeTimeSlot(slot.id)}
                            className="h-10 w-10 p-0 text-gray-400 hover:text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>

                  {newSlot.timeSlots.length > 1 && (
                    <p className="text-xs text-gray-500 bg-gray-50 px-3 py-2 rounded-lg">
                      {newSlot.timeSlots.length} time slots will be blocked
                    </p>
                  )}
                </div>
              )}

              {/* Reason */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">Reason (Optional)</Label>
                <Textarea
                  value={newSlot.reason}
                  onChange={(e) => setNewSlot(prev => ({ ...prev, reason: e.target.value }))}
                  placeholder="E.g., Personal appointment, Family event..."
                  className="text-sm rounded-xl border-gray-200 min-h-[80px] resize-none"
                />
              </div>

              {/* Info Banner */}
              <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-xl">
                <Info className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-blue-700">
                  Clients won't be able to book during this time. Existing bookings remain unaffected.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
              <Button
                variant="outline"
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-full h-10 px-6 text-sm font-medium border-gray-200 text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddUnavailability}
                disabled={newSlot.isRecurring ? newSlot.recurringDays.length === 0 : !newSlot.startDate}
                className="bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-full h-10 px-6 text-sm font-medium disabled:opacity-50"
              >
                <CalendarX className="h-4 w-4 mr-2" />
                Block Time
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
};

export default AvailabilityManager;
