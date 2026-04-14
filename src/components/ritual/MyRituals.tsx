import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Calendar, Clock, MapPin, Download, LayoutGrid, List,
  GitBranch, CalendarDays, Phone, MessageCircle, ChevronLeft,
  Sparkles, User, IndianRupee, Hash, ArrowRight
} from 'lucide-react';
import WhatsAppButton from '@/components/user/WhatsAppButton';
import { PermissionGate } from '@/components/common/PermissionGate';
import { FEATURES } from '@/config/permissionConfig';
import { Ritual, ViewMode, getStatusBgColor } from './types';
import RitualCalendarView from './RitualCalendarView';
import RitualTimelineView from '@/components/heritage-guide/rituals/RitualTimelineView';
import RitualTableView from '@/components/heritage-guide/rituals/RitualTableView';
import { PageBanner } from '@/components/ui/page-banner';

// Extended interface for user-specific fields
interface UserRitual extends Ritual {
  panditName: string;
  panditPhone: string;
  bookingId: string;
}

// Sample data - would come from API in production
const SAMPLE_RITUALS: UserRitual[] = [
  {
    id: 1,
    type: 'Pitru Paksha',
    yajman: '',
    pandit: 'Pandit Rajendra Sharma',
    panditName: 'Pandit Rajendra Sharma',
    panditPhone: '9876543210',
    date: '2025-09-26',
    time: '7:00 AM',
    location: 'Dashashwamedh Ghat',
    status: 'pending',
    fee: 2500,
    bookingId: 'RB2025001'
  },
  {
    id: 2,
    type: 'Griha Pravesh',
    yajman: '',
    pandit: 'Pandit Anil Kumar',
    panditName: 'Pandit Anil Kumar',
    panditPhone: '9876543211',
    date: '2025-10-15',
    time: '10:30 AM',
    location: 'Home - Varanasi',
    status: 'confirmed',
    fee: 3500,
    bookingId: 'RB2025002'
  },
  {
    id: 3,
    type: 'Satyanarayan Puja',
    yajman: '',
    pandit: 'Pandit Ramesh Tiwari',
    panditName: 'Pandit Ramesh Tiwari',
    panditPhone: '9876543212',
    date: '2024-08-05',
    time: '6:00 PM',
    location: 'Home - Varanasi',
    status: 'completed',
    fee: 1500,
    bookingId: 'RB2024098'
  }
];

type TabType = 'upcoming' | 'pending' | 'completed';

const MyRituals: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('upcoming');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [rituals] = useState<UserRitual[]>(SAMPLE_RITUALS);

  // Memoized filtered rituals
  const { upcomingRituals, pendingRituals, completedRituals, filteredRituals } = useMemo(() => {
    const upcoming = rituals.filter(r => r.status === 'confirmed');
    const pending = rituals.filter(r => r.status === 'pending');
    const completed = rituals.filter(r => r.status === 'completed');

    let filtered: UserRitual[] = [];
    if (activeTab === 'upcoming') filtered = upcoming;
    else if (activeTab === 'pending') filtered = pending;
    else filtered = completed;

    return {
      upcomingRituals: upcoming,
      pendingRituals: pending,
      completedRituals: completed,
      filteredRituals: filtered
    };
  }, [rituals, activeTab]);

  // Format date for display
  const formatDisplayDate = (dateStr: string): string => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Generate WhatsApp message
  const generateWhatsAppMessage = (ritual: UserRitual): string => {
    return `Namaste Panditji,

This is regarding the ${ritual.type} ritual scheduled for ${formatDisplayDate(ritual.date)} at ${ritual.time}.

Booking ID: ${ritual.bookingId}
Location: ${ritual.location}

Please let me know if there are any updates or preparations needed.

Thank you!`;
  };

  // Status badge component
  const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
    const config: Record<string, { bg: string; text: string; dot: string; animate?: boolean }> = {
      pending: { bg: 'bg-yellow-50', text: 'text-yellow-700', dot: 'bg-yellow-500', animate: true },
      confirmed: { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500', animate: true },
      completed: { bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500' },
      cancelled: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500' }
    };

    const { bg, text, dot, animate } = config[status] || { bg: 'bg-gray-50', text: 'text-gray-700', dot: 'bg-gray-500' };
    const label = status.charAt(0).toUpperCase() + status.slice(1);

    return (
      <Badge className={`${bg} ${text} font-semibold px-3 py-1 border border-current/20 shadow-sm`}>
        <div className={`w-1.5 h-1.5 rounded-full ${dot} mr-2 ${animate ? 'animate-pulse' : ''}`} />
        {label}
      </Badge>
    );
  };

  // Ritual card component - Enhanced design
  const RitualCard: React.FC<{ ritual: UserRitual }> = ({ ritual }) => (
    <div className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-orange-200 hover:shadow-lg hover:shadow-orange-100/50 transition-all duration-300">
      {/* Colored Top Banner based on status */}
      <div className={`h-1.5 ${
        ritual.status === 'confirmed' ? 'bg-gradient-to-r from-blue-500 to-cyan-500' :
        ritual.status === 'pending' ? 'bg-gradient-to-r from-yellow-400 to-orange-400' :
        ritual.status === 'completed' ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
        'bg-gradient-to-r from-gray-400 to-gray-500'
      }`} />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-orange-100 to-amber-50 rounded-xl shadow-sm group-hover:shadow-md group-hover:scale-105 transition-all duration-300">
              <Sparkles className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 text-base">{ritual.type}</h4>
              <div className="flex items-center gap-1.5 mt-0.5">
                <User className="h-3 w-3 text-gray-400" />
                <p className="text-xs text-gray-500">{ritual.panditName}</p>
              </div>
            </div>
          </div>
          <StatusBadge status={ritual.status} />
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4 p-3 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-100">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-50 rounded-lg">
              <Calendar className="h-3.5 w-3.5 text-blue-600" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-wide">Date</p>
              <p className="text-xs font-semibold text-gray-700">{formatDisplayDate(ritual.date)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-purple-50 rounded-lg">
              <Clock className="h-3.5 w-3.5 text-purple-600" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-wide">Time</p>
              <p className="text-xs font-semibold text-gray-700">{ritual.time}</p>
            </div>
          </div>
          <div className="col-span-2 flex items-center gap-2">
            <div className="p-1.5 bg-green-50 rounded-lg">
              <MapPin className="h-3.5 w-3.5 text-green-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] text-gray-400 uppercase tracking-wide">Location</p>
              <p className="text-xs font-semibold text-gray-700 truncate">{ritual.location}</p>
            </div>
          </div>
        </div>

        {/* Price & ID Row */}
        <div className="flex items-center justify-between mb-4 px-1">
          <div className="flex items-center gap-1.5">
            <div className="p-1 bg-orange-100 rounded-md">
              <IndianRupee className="h-3.5 w-3.5 text-orange-600" />
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
              ₹{ritual.fee.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-gray-50 rounded-full">
            <Hash className="h-3 w-3 text-gray-400" />
            <span className="text-[11px] font-medium text-gray-500">{ritual.bookingId}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
          {(ritual.status === 'pending' || ritual.status === 'confirmed') && (
            <>
              <WhatsAppButton
                phoneNumber={ritual.panditPhone}
                message={generateWhatsAppMessage(ritual)}
                type="call"
                size="sm"
                tooltipText="Call Pandit via WhatsApp"
                className="flex-1 min-w-[90px] rounded-xl"
              >
                <Phone className="w-3.5 h-3.5 mr-1.5" />
                Call
              </WhatsAppButton>
              <WhatsAppButton
                phoneNumber={ritual.panditPhone}
                message={generateWhatsAppMessage(ritual)}
                type="chat"
                size="sm"
                tooltipText="Chat with Pandit via WhatsApp"
                className="flex-1 min-w-[90px] rounded-xl"
              >
                <MessageCircle className="w-3.5 h-3.5 mr-1.5" />
                Chat
              </WhatsAppButton>
            </>
          )}
          <Button
            variant="outline"
            size="sm"
            className="flex-1 min-w-[110px] rounded-xl h-9 text-xs border-orange-200 text-orange-600 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-300"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Download Sankalp
          </Button>
        </div>
      </div>
    </div>
  );

  // View mode button component - Enhanced design
  const ViewModeButton: React.FC<{ mode: ViewMode; icon: React.ElementType; label: string }> = ({ mode, icon: Icon, label }) => (
    <button
      onClick={() => setViewMode(mode)}
      className={`px-3 py-2 rounded-xl transition-all duration-300 flex items-center gap-1.5 ${
        viewMode === mode
          ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-200'
          : 'text-gray-500 hover:text-orange-600 hover:bg-orange-50'
      }`}
      title={`${label} view`}
    >
      <Icon className="h-4 w-4" />
      <span className={`text-xs font-semibold hidden sm:inline ${viewMode === mode ? 'text-white' : ''}`}>
        {label}
      </span>
    </button>
  );

  // Left view toggle - Grid and List
  const LeftViewToggle: React.FC = () => (
    <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-2xl p-1 shadow-sm">
      <ViewModeButton mode="grid" icon={LayoutGrid} label="Grid" />
      <ViewModeButton mode="table" icon={List} label="List" />
    </div>
  );

  // Right view buttons - Timeline and Calendar (standalone action buttons)
  const RightViewButtons: React.FC = () => (
    <div className="flex items-center gap-2">
      <button
        onClick={() => setViewMode('timeline')}
        className={`px-4 py-2 rounded-xl transition-all duration-300 flex items-center gap-2 border-2 ${
          viewMode === 'timeline'
            ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-orange-400 shadow-md shadow-orange-200'
            : 'bg-white text-gray-600 border-gray-200 hover:border-orange-300 hover:text-orange-600 hover:shadow-md shadow-sm'
        }`}
      >
        <GitBranch className="h-4 w-4" />
        <span className="text-xs font-semibold">Timeline</span>
      </button>
      <button
        onClick={() => setViewMode('calendar')}
        className={`px-4 py-2 rounded-xl transition-all duration-300 flex items-center gap-2 border-2 ${
          viewMode === 'calendar'
            ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-orange-400 shadow-md shadow-orange-200'
            : 'bg-white text-gray-600 border-gray-200 hover:border-orange-300 hover:text-orange-600 hover:shadow-md shadow-sm'
        }`}
      >
        <CalendarDays className="h-4 w-4" />
        <span className="text-xs font-semibold">Calendar</span>
      </button>
    </div>
  );

  // Tab toggle component with enhanced styling
  const TabToggle: React.FC = () => {
    const tabs: { key: TabType; label: string; count: number; dotColor: string; badgeColor: string; icon: string }[] = [
      { key: 'upcoming', label: 'Confirmed', count: upcomingRituals.length, dotColor: 'bg-blue-500', badgeColor: 'bg-blue-100 text-blue-700', icon: '✓' },
      { key: 'pending', label: 'Pending', count: pendingRituals.length, dotColor: 'bg-yellow-500', badgeColor: 'bg-yellow-100 text-yellow-700', icon: '⏳' },
      { key: 'completed', label: 'Completed', count: completedRituals.length, dotColor: 'bg-green-500', badgeColor: 'bg-green-100 text-green-700', icon: '★' }
    ];

    return (
      <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-2xl p-1 shadow-sm">
        {tabs.map(({ key, label, count, dotColor, badgeColor }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
              activeTab === key
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-200'
                : 'text-gray-600 hover:text-orange-600 hover:bg-orange-50'
            }`}
          >
            <div className={`w-2 h-2 rounded-full ${activeTab === key ? 'bg-white animate-pulse' : dotColor}`} />
            <span className="text-xs sm:text-sm font-semibold">{label}</span>
            <Badge
              variant="secondary"
              className={`border-0 text-[11px] px-2 py-0.5 h-5 font-bold ${
                activeTab === key
                  ? 'bg-white/25 text-white'
                  : badgeColor
              }`}
            >
              {count}
            </Badge>
          </button>
        ))}
      </div>
    );
  };

  // Empty state component - Enhanced design
  const EmptyState: React.FC = () => {
    const emptyMessages = {
      upcoming: {
        title: 'No Confirmed Rituals',
        description: "Your confirmed ritual bookings will appear here. Book your first ritual to begin your spiritual journey.",
        showButton: true,
        gradient: 'from-blue-500 to-cyan-500',
        bgGradient: 'from-blue-50 to-cyan-50',
        iconBg: 'from-blue-100 to-cyan-100',
        iconColor: 'text-blue-600'
      },
      pending: {
        title: 'No Pending Rituals',
        description: "Rituals awaiting confirmation will appear here. Your bookings are being processed.",
        showButton: true,
        gradient: 'from-yellow-500 to-orange-500',
        bgGradient: 'from-yellow-50 to-orange-50',
        iconBg: 'from-yellow-100 to-orange-100',
        iconColor: 'text-yellow-600'
      },
      completed: {
        title: 'No Completed Rituals',
        description: 'Your completed rituals and their sacred memories will appear here. Each completed ritual is a blessing.',
        showButton: false,
        gradient: 'from-green-500 to-emerald-500',
        bgGradient: 'from-green-50 to-emerald-50',
        iconBg: 'from-green-100 to-emerald-100',
        iconColor: 'text-green-600'
      }
    };

    const { title, description, showButton, gradient, bgGradient, iconBg, iconColor } = emptyMessages[activeTab];

    return (
      <Card className={`text-center py-16 bg-gradient-to-br ${bgGradient} border-2 border-dashed border-gray-200 rounded-2xl`}>
        <CardContent>
          {/* Decorative circles */}
          <div className="relative inline-block mb-6">
            <div className={`absolute inset-0 bg-gradient-to-br ${iconBg} rounded-full blur-xl opacity-50 scale-150`}></div>
            <div className={`relative w-24 h-24 mx-auto bg-gradient-to-br ${iconBg} rounded-3xl flex items-center justify-center shadow-lg`}>
              <Sparkles className={`w-12 h-12 ${iconColor}`} />
            </div>
          </div>

          <h3 className="text-2xl font-bold mb-3 text-gray-800">{title}</h3>
          <p className="text-gray-500 text-sm mb-8 max-w-md mx-auto leading-relaxed">
            {description}
          </p>

          {showButton && (
            <PermissionGate featureCode={FEATURES.RITUAL_BOOKING} action="create">
              <Button
                className={`bg-gradient-to-r ${gradient} hover:opacity-90 shadow-lg hover:shadow-xl transition-all duration-300 rounded-full px-6 py-3 text-base font-semibold`}
                onClick={() => navigate('/celebrates-culture')}
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Book a Ritual
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </PermissionGate>
          )}
        </CardContent>
      </Card>
    );
  };

  // Grid view renderer
  const renderGridView = () => (
    <div className="space-y-4">
      {filteredRituals.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredRituals.map(ritual => (
            <RitualCard key={ritual.id} ritual={ritual} />
          ))}
        </div>
      ) : (
        <EmptyState />
      )}
    </div>
  );

  // Handler for view details
  const handleViewDetails = (ritual: Ritual) => {
    console.log('View details:', ritual);
  };

  return (
    <div className="space-y-6">
      {/* Stats Banner - Same as Vault */}
      <PageBanner
        heading="My Ritual Bookings"
        caption="Track and manage your spiritual journey"
        stats={[
          { value: upcomingRituals.length, label: 'Confirmed' },
          { value: pendingRituals.length, label: 'Pending' },
          { value: completedRituals.length, label: 'Completed' }
        ]}
      />

      {/* Back Button - Under Banner */}
      <button
        onClick={() => navigate('/celebrates-culture')}
        className="inline-flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-orange-600 bg-white hover:bg-orange-50 border border-gray-200 hover:border-orange-200 rounded-xl transition-all duration-300 group shadow-sm hover:shadow-md"
      >
        <ChevronLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
        <span className="text-sm font-semibold">Back to Celebrate Culture</span>
      </button>

      {/* Controls Row - Grid/List on Left, Tabs in Center, Timeline/Calendar on Right */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Grid/List Toggle - Left */}
        <LeftViewToggle />

        {/* Tab Toggle - Center */}
        <TabToggle />

        {/* Timeline/Calendar Buttons - Right */}
        <RightViewButtons />
      </div>

      {/* Content based on view mode */}
      {viewMode === 'grid' && renderGridView()}

      {viewMode === 'table' && (
        filteredRituals.length > 0 ? (
          <RitualTableView
            rituals={filteredRituals}
            onViewDetails={handleViewDetails}
            viewType="user"
          />
        ) : (
          <EmptyState />
        )
      )}

      {viewMode === 'timeline' && (
        filteredRituals.length > 0 ? (
          <RitualTimelineView
            rituals={filteredRituals}
            onViewDetails={handleViewDetails}
            viewType="user"
          />
        ) : (
          <EmptyState />
        )
      )}

      {viewMode === 'calendar' && (
        <RitualCalendarView
          rituals={filteredRituals}
          onViewDetails={handleViewDetails}
          viewType="user"
          emptyMessage="No rituals scheduled"
        />
      )}
    </div>
  );
};

export default MyRituals;
