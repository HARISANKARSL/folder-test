import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar as CalendarIcon, Clock, MapPin } from 'lucide-react';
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

interface RitualCardProps {
  ritual: Ritual;
  onStatusChange?: (id: number, status: Ritual['status']) => void;
  onViewDetails?: (ritual: Ritual) => void;
}

const RitualCard: React.FC<RitualCardProps> = ({ ritual, onStatusChange, onViewDetails }) => (
  <div className="bg-white rounded-2xl p-5 space-y-4 border border-gray-100 hover:shadow-md transition-shadow duration-200">
    {/* Header */}
    <div className="flex items-start justify-between">
      <div className="flex items-start gap-3">
        <div className="p-2.5 bg-orange-50 rounded-xl">
          <CalendarIcon className="h-5 w-5 text-[hsl(var(--accent))]" />
        </div>
        <div>
          <h4 className="font-semibold text-foreground text-base">{ritual.type}</h4>
          <p className="text-sm text-muted-foreground">{ritual.yajman}</p>
        </div>
      </div>
      {getStatusBadge(ritual.status)}
    </div>

    {/* Details Row */}
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
      <div className="flex items-center gap-2">
        <CalendarIcon className="h-4 w-4" />
        <span>{ritual.date}</span>
      </div>
      <div className="flex items-center gap-2">
        <Clock className="h-4 w-4" />
        <span>{ritual.time}</span>
      </div>
    </div>

    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <MapPin className="h-4 w-4" />
      <span>{ritual.location}</span>
    </div>

    {/* Fee */}
    <div className="text-lg font-bold text-[hsl(var(--accent))]">
      ₹{ritual.fee.toLocaleString()}
    </div>

    {/* Actions */}
    <div className="flex gap-3 pt-1">
      {ritual.status === 'pending' && (
        <>
          <Button
            onClick={() => onStatusChange?.(ritual.id, 'confirmed')}
            className="flex-1 bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-full h-10 text-sm font-medium"
          >
            Confirm
          </Button>
          <Button
            variant="outline"
            className="flex-1 border-[hsl(var(--accent))] text-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/5 rounded-full h-10 text-sm font-medium"
          >
            Reschedule
          </Button>
        </>
      )}
      {ritual.status === 'confirmed' && (
        <>
          <Button
            onClick={() => onStatusChange?.(ritual.id, 'completed')}
            className="flex-1 bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-full h-10 text-sm font-medium"
          >
            Mark Complete
          </Button>
          <Button
            variant="outline"
            className="flex-1 border-[hsl(var(--accent))] text-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/5 rounded-full h-10 text-sm font-medium"
          >
            Add Notes
          </Button>
        </>
      )}
      {ritual.status === 'completed' && (
        <>
          <Button
            variant="outline"
            onClick={() => onViewDetails?.(ritual)}
            className="flex-1 border-[hsl(var(--accent))] text-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/5 rounded-full h-10 text-sm font-medium"
          >
            View Details
          </Button>
          <Button
            variant="outline"
            className="flex-1 border-[hsl(var(--accent))] text-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/5 rounded-full h-10 text-sm font-medium"
          >
            Certificate
          </Button>
        </>
      )}
    </div>
  </div>
);

const RitualGridView: React.FC<RitualViewProps> = ({ rituals, onStatusChange, onViewDetails }) => {
  const upcomingRituals = rituals.filter(r => r.status !== 'completed');
  const completedRituals = rituals.filter(r => r.status === 'completed');

  return (
    <div className="space-y-6">
      {/* Upcoming Rituals */}
      {upcomingRituals.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-50 rounded-xl">
              <CalendarIcon className="h-5 w-5 text-[hsl(var(--accent))]" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">Upcoming Rituals</h3>
              <p className="text-sm text-muted-foreground">{upcomingRituals.length} scheduled</p>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {upcomingRituals.map((ritual) => (
              <RitualCard
                key={ritual.id}
                ritual={ritual}
                onStatusChange={onStatusChange}
                onViewDetails={onViewDetails}
              />
            ))}
          </div>
        </div>
      )}

      {/* Divider */}
      {upcomingRituals.length > 0 && completedRituals.length > 0 && (
        <div className="border-t border-gray-100"></div>
      )}

      {/* Completed Rituals */}
      {completedRituals.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 rounded-xl">
              <CalendarIcon className="h-5 w-5 text-gray-500" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">Recent Completed Rituals</h3>
              <p className="text-sm text-muted-foreground">{completedRituals.length} completed</p>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {completedRituals.map((ritual) => (
              <RitualCard
                key={ritual.id}
                ritual={ritual}
                onStatusChange={onStatusChange}
                onViewDetails={onViewDetails}
              />
            ))}
          </div>
        </div>
      )}

      {rituals.length === 0 && (
        <div className="text-center py-12">
          <CalendarIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-muted-foreground">No rituals found</p>
        </div>
      )}
    </div>
  );
};

export default RitualGridView;
