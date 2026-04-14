import React, { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, MapPin, User, Calendar as CalendarIcon, CheckCircle, Circle, ArrowRight } from 'lucide-react';
import { Ritual, RitualViewProps, getStatusBgColor } from '@/components/ritual/types';

const getStatusBadge = (status: string) => {
  const colorClass = getStatusBgColor(status);
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <Badge className={`${colorClass} border-0 text-xs font-medium px-3 py-1 rounded-full`}>
      {label}
    </Badge>
  );
};

const getTimelineStatusColor = (status: string) => {
  switch (status) {
    case 'confirmed':
      return 'bg-green-500 border-green-500';
    case 'pending':
      return 'bg-yellow-500 border-yellow-500';
    case 'completed':
      return 'bg-blue-500 border-blue-500';
    case 'cancelled':
      return 'bg-red-500 border-red-500';
    default:
      return 'bg-gray-500 border-gray-500';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'completed':
      return <CheckCircle className="h-4 w-4 text-white" />;
    default:
      return <Circle className="h-4 w-4 text-white" />;
  }
};

interface GroupedRituals {
  date: string;
  formattedDate: string;
  rituals: Ritual[];
  isToday: boolean;
  isPast: boolean;
}

const RitualTimelineView: React.FC<RitualViewProps> = ({ rituals, onStatusChange, onViewDetails, viewType = 'heritage-guide' }) => {
  // Get person label based on viewType
  const getPersonLabel = (ritual: Ritual) => {
    if (viewType === 'user') {
      return ritual.pandit || 'Pandit';
    }
    return ritual.yajman;
  };
  // Group rituals by date and sort
  const groupedRituals = useMemo(() => {
    const grouped: Record<string, Ritual[]> = {};

    rituals.forEach(ritual => {
      if (!grouped[ritual.date]) {
        grouped[ritual.date] = [];
      }
      grouped[ritual.date].push(ritual);
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Object.entries(grouped)
      .map(([date, rituals]) => {
        const dateObj = new Date(date + 'T00:00:00');
        const isToday = dateObj.toDateString() === today.toDateString();
        const isPast = dateObj < today;

        return {
          date,
          formattedDate: dateObj.toLocaleDateString('en-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          }),
          rituals: rituals.sort((a, b) => a.time.localeCompare(b.time)),
          isToday,
          isPast
        };
      })
      .sort((a, b) => a.date.localeCompare(b.date)) as GroupedRituals[];
  }, [rituals]);

  const upcomingGroups = groupedRituals.filter(g => !g.isPast || g.isToday);
  const pastGroups = groupedRituals.filter(g => g.isPast && !g.isToday);

  const TimelineGroup = ({ group, isLast }: { group: GroupedRituals, isLast: boolean }) => (
    <div className="relative">
      {/* Date Header */}
      <div className="flex items-center gap-4 mb-4">
        <div className={`flex items-center justify-center w-12 h-12 rounded-full ${
          group.isToday
            ? 'bg-[hsl(var(--accent))] text-white'
            : group.isPast
            ? 'bg-gray-200 text-gray-600'
            : 'bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))]'
        }`}>
          <CalendarIcon className="h-5 w-5" />
        </div>
        <div>
          <h3 className={`text-lg font-semibold ${
            group.isToday ? 'text-[hsl(var(--accent))]' : 'text-foreground'
          }`}>
            {group.isToday ? 'Today' : group.formattedDate}
          </h3>
          {group.isToday && (
            <p className="text-sm text-muted-foreground">{group.formattedDate}</p>
          )}
        </div>
      </div>

      {/* Rituals List */}
      <div className={`ml-6 pl-10 ${!isLast ? 'border-l-2 border-gray-200 pb-8' : ''}`}>
        <div className="space-y-4">
          {group.rituals.map((ritual, index) => (
            <div
              key={ritual.id}
              className="relative bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-all duration-200 cursor-pointer"
              onClick={() => onViewDetails?.(ritual)}
            >
              {/* Timeline Dot */}
              <div className={`absolute -left-[47px] top-6 w-6 h-6 rounded-full flex items-center justify-center ${getTimelineStatusColor(ritual.status)}`}>
                {getStatusIcon(ritual.status)}
              </div>

              {/* Card Content */}
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-foreground text-base">{ritual.type}</h4>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <User className="h-3.5 w-3.5" />
                      {getPersonLabel(ritual)}
                    </p>
                  </div>
                  {getStatusBadge(ritual.status)}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    <span>{ritual.time}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    <span>{ritual.location}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-lg font-bold text-[hsl(var(--accent))]">
                    ₹{ritual.fee.toLocaleString()}
                  </span>
                  <div className="flex gap-2">
                    {ritual.status === 'pending' && (
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onStatusChange?.(ritual.id, 'confirmed');
                        }}
                        className="bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-full h-8 px-4 text-xs font-medium"
                      >
                        Confirm
                      </Button>
                    )}
                    {ritual.status === 'confirmed' && (
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onStatusChange?.(ritual.id, 'completed');
                        }}
                        className="bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-full h-8 px-4 text-xs font-medium"
                      >
                        Complete
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewDetails?.(ritual);
                      }}
                      className="border-gray-200 rounded-full h-8 px-4 text-xs font-medium"
                    >
                      Details
                      <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Upcoming Section */}
      {upcomingGroups.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-50 rounded-xl">
              <CalendarIcon className="h-5 w-5 text-[hsl(var(--accent))]" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">Upcoming Schedule</h3>
              <p className="text-sm text-muted-foreground">
                {upcomingGroups.reduce((acc, g) => acc + g.rituals.length, 0)} rituals scheduled
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            {upcomingGroups.map((group, index) => (
              <TimelineGroup
                key={group.date}
                group={group}
                isLast={index === upcomingGroups.length - 1}
              />
            ))}
          </div>
        </div>
      )}

      {/* Divider */}
      {upcomingGroups.length > 0 && pastGroups.length > 0 && (
        <div className="border-t border-gray-100"></div>
      )}

      {/* Past Section */}
      {pastGroups.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 rounded-xl">
              <CalendarIcon className="h-5 w-5 text-gray-500" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">Past Rituals</h3>
              <p className="text-sm text-muted-foreground">
                {pastGroups.reduce((acc, g) => acc + g.rituals.length, 0)} completed
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            {pastGroups.map((group, index) => (
              <TimelineGroup
                key={group.date}
                group={group}
                isLast={index === pastGroups.length - 1}
              />
            ))}
          </div>
        </div>
      )}

      {rituals.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
          <CalendarIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-muted-foreground">No rituals found</p>
        </div>
      )}
    </div>
  );
};

export default RitualTimelineView;
