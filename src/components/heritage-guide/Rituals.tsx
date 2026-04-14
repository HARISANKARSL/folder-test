import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar, CalendarDays, GitBranch, Calendar as CalendarIcon, Clock, MapPin, LayoutGrid, List, BookOpen } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import HGWelcomeBanner from './HGWelcomeBanner';
import RitualCalendarView from '@/components/ritual/RitualCalendarView';
import RitualTimelineView from './rituals/RitualTimelineView';
import RitualTableView from './rituals/RitualTableView';
import { Ritual, ViewMode, getStatusBgColor } from '@/components/ritual/types';
import { sampleRituals } from './rituals/sampleRituals';

const Rituals = () => {
  const [isBookRitualOpen, setIsBookRitualOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [listMode, setListMode] = useState<'grid' | 'table'>('grid');

  const [rituals, setRituals] = useState<Ritual[]>(sampleRituals);

  const handleStatusChange = (id: number, newStatus: Ritual['status']) => {
    setRituals(prev =>
      prev.map(ritual =>
        ritual.id === id ? { ...ritual, status: newStatus } : ritual
      )
    );
  };

  const handleViewDetails = (ritual: Ritual) => {
    console.log('View details:', ritual);
  };

  const viewProps = {
    rituals,
    onStatusChange: handleStatusChange,
    onViewDetails: handleViewDetails,
  };

  const upcomingRituals = rituals.filter(r => r.status !== 'completed');
  const completedRituals = rituals.filter(r => r.status === 'completed');

  const ListGridToggle = () => (
    <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
      <button
        onClick={() => setListMode('grid')}
        className={`p-1.5 rounded-md transition-all ${
          listMode === 'grid'
            ? 'bg-white shadow-sm text-[hsl(var(--accent))]'
            : 'text-gray-500 hover:text-gray-700'
        }`}
        title="Grid view"
      >
        <LayoutGrid className="h-4 w-4" />
      </button>
      <button
        onClick={() => setListMode('table')}
        className={`p-1.5 rounded-md transition-all ${
          listMode === 'table'
            ? 'bg-white shadow-sm text-[hsl(var(--accent))]'
            : 'text-gray-500 hover:text-gray-700'
        }`}
        title="Table view"
      >
        <List className="h-4 w-4" />
      </button>
    </div>
  );

  const getStatusBadge = (status: string) => {
    const colorClass = getStatusBgColor(status);
    const label = status.charAt(0).toUpperCase() + status.slice(1);
    return (
      <Badge className={`${colorClass} border-0 text-xs font-medium px-3 py-1 rounded-full`}>
        {label}
      </Badge>
    );
  };

  const RitualCard = ({ ritual }: { ritual: Ritual }) => (
    <div className="bg-white rounded-xl p-4 border border-gray-100 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-50 rounded-lg">
            <CalendarIcon className="h-4 w-4 text-[hsl(var(--accent))]" />
          </div>
          <div>
            <h4 className="font-semibold text-foreground text-sm">{ritual.type}</h4>
            <p className="text-xs text-muted-foreground">{ritual.yajman}</p>
          </div>
        </div>
        {getStatusBadge(ritual.status)}
      </div>

      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
        <div className="flex items-center gap-1.5">
          <CalendarIcon className="h-3.5 w-3.5" />
          <span>{ritual.date}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" />
          <span>{ritual.time}</span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-3">
        <MapPin className="h-3.5 w-3.5" />
        <span>{ritual.location}</span>
      </div>

      <div className="text-base font-bold text-[hsl(var(--accent))] mb-3">
        ₹{ritual.fee.toLocaleString()}
      </div>

      <div className="flex gap-2">
        {ritual.status === 'pending' && (
          <>
            <Button
              onClick={() => handleStatusChange(ritual.id, 'confirmed')}
              className="flex-1 bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-full h-9 text-xs font-medium"
            >
              Confirm
            </Button>
            <Button
              variant="outline"
              className="flex-1 border-[hsl(var(--accent))] text-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/5 rounded-full h-9 text-xs font-medium"
            >
              Reschedule
            </Button>
          </>
        )}
        {ritual.status === 'confirmed' && (
          <>
            <Button
              onClick={() => handleStatusChange(ritual.id, 'completed')}
              className="flex-1 bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-full h-9 text-xs font-medium"
            >
              Mark Complete
            </Button>
            <Button
              variant="outline"
              className="flex-1 border-[hsl(var(--accent))] text-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/5 rounded-full h-9 text-xs font-medium"
            >
              Add Notes
            </Button>
          </>
        )}
        {ritual.status === 'completed' && (
          <>
            <Button
              variant="outline"
              onClick={() => handleViewDetails(ritual)}
              className="flex-1 border-[hsl(var(--accent))] text-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/5 rounded-full h-9 text-xs font-medium"
            >
              View Details
            </Button>
            <Button
              variant="outline"
              className="flex-1 border-[hsl(var(--accent))] text-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/5 rounded-full h-9 text-xs font-medium"
            >
              Certificate
            </Button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <HGWelcomeBanner
        todayRituals={3}
        thisWeekRituals={8}
        pendingRequests={2}
        upcomingFestival="Pitru Paksha"
        daysToFestival={12}
      />

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-50 rounded-lg">
              <Calendar className="h-5 w-5 text-[hsl(var(--accent))]" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">Ritual Management</h2>
              <p className="text-xs text-muted-foreground">Manage your ritual calendar and bookings</p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-all flex items-center gap-1.5 ${
                viewMode === 'grid'
                  ? 'bg-white shadow-sm text-[hsl(var(--accent))]'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              title="List view"
            >
              <LayoutGrid className="h-4 w-4" />
              <span className="text-xs font-medium hidden sm:inline">List</span>
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`p-2 rounded-md transition-all flex items-center gap-1.5 ${
                viewMode === 'calendar'
                  ? 'bg-white shadow-sm text-[hsl(var(--accent))]'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              title="Calendar view"
            >
              <CalendarDays className="h-4 w-4" />
              <span className="text-xs font-medium hidden sm:inline">Calendar</span>
            </button>
            <button
              onClick={() => setViewMode('timeline')}
              className={`p-2 rounded-md transition-all flex items-center gap-1.5 ${
                viewMode === 'timeline'
                  ? 'bg-white shadow-sm text-[hsl(var(--accent))]'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              title="Timeline view"
            >
              <GitBranch className="h-4 w-4" />
              <span className="text-xs font-medium hidden sm:inline">Timeline</span>
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            onClick={() => setIsBookRitualOpen(true)}
            className="bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-xl h-10 px-5 text-sm font-medium"
          >
            <BookOpen className="h-4 w-4 mr-2" />
            Book Ritual
          </Button>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <RitualCalendarView {...viewProps} viewType="heritage-guide" />
      ) : viewMode === 'timeline' ? (
        <RitualTimelineView {...viewProps} />
      ) : listMode === 'table' ? (
        <div className="space-y-3">
          <div className="flex justify-end">
            <ListGridToggle />
          </div>
          <RitualTableView
            rituals={rituals}
            onStatusChange={handleStatusChange}
            onViewDetails={handleViewDetails}
          />
        </div>
      ) : (
        <div className="space-y-5">
          {upcomingRituals.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-50 rounded-lg">
                    <CalendarIcon className="h-4 w-4 text-[hsl(var(--accent))]" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-foreground">Upcoming Rituals</h3>
                    <p className="text-xs text-muted-foreground">{upcomingRituals.length} scheduled</p>
                  </div>
                </div>
                <ListGridToggle />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {upcomingRituals.map((ritual) => (
                  <RitualCard key={ritual.id} ritual={ritual} />
                ))}
              </div>
            </div>
          )}

          {upcomingRituals.length > 0 && completedRituals.length > 0 && (
            <div className="border-t border-gray-100"></div>
          )}

          {completedRituals.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <CalendarIcon className="h-4 w-4 text-gray-500" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">Recent Completed Rituals</h3>
                  <p className="text-xs text-muted-foreground">{completedRituals.length} completed</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {completedRituals.map((ritual) => (
                  <RitualCard key={ritual.id} ritual={ritual} />
                ))}
              </div>
            </div>
          )}

          {rituals.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
              <CalendarIcon className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No rituals found</p>
            </div>
          )}
        </div>
      )}

      <Dialog open={isBookRitualOpen} onOpenChange={setIsBookRitualOpen}>
        <DialogContent className="max-w-2xl rounded-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[hsl(var(--accent))]" />
              Book a Ritual
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs">Select Ritual</Label>
                <Select>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder="Choose ritual type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pitru-paksha">Pitru Paksha - ₹2,500</SelectItem>
                    <SelectItem value="shraddh">Shraddh Ceremony - ₹3,000</SelectItem>
                    <SelectItem value="griha-pravesh">Griha Pravesh - ₹3,500</SelectItem>
                    <SelectItem value="mundan">Mundan Ceremony - ₹1,500</SelectItem>
                    <SelectItem value="wedding">Wedding Ceremony - ₹15,000</SelectItem>
                    <SelectItem value="namkaran">Namkaran - ₹2,000</SelectItem>
                    <SelectItem value="puja">Special Puja - ₹1,800</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Your Name</Label>
                <Input placeholder="Enter your full name" className="h-9 text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs">Phone Number</Label>
                <Input type="tel" placeholder="+91 98765 43210" className="h-9 text-sm" />
              </div>
              <div>
                <Label className="text-xs">Email (Optional)</Label>
                <Input type="email" placeholder="your@email.com" className="h-9 text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs">Preferred Date</Label>
                <Input type="date" className="h-9 text-sm" />
              </div>
              <div>
                <Label className="text-xs">Preferred Time</Label>
                <Select>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder="Select time slot" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="morning">Morning (6 AM - 10 AM)</SelectItem>
                    <SelectItem value="midday">Midday (10 AM - 2 PM)</SelectItem>
                    <SelectItem value="afternoon">Afternoon (2 PM - 6 PM)</SelectItem>
                    <SelectItem value="evening">Evening (6 PM - 9 PM)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="text-xs">Location / Address</Label>
              <Textarea placeholder="Enter the ritual location or your address..." className="text-sm" rows={2} />
            </div>

            <div>
              <Label className="text-xs">Special Requirements (Optional)</Label>
              <Textarea placeholder="Any special requirements or instructions..." className="text-sm" rows={2} />
            </div>

            <div className="bg-orange-50 rounded-lg p-3">
              <p className="text-xs text-[hsl(var(--accent))]">
                <strong>Note:</strong> A confirmation will be sent to your phone number once the booking is confirmed by the Pandit ji.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setIsBookRitualOpen(false)}
                className="rounded-full h-9 px-4 text-xs"
              >
                Cancel
              </Button>
              <Button
                onClick={() => setIsBookRitualOpen(false)}
                className="bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-full h-9 px-4 text-xs"
              >
                Submit Booking Request
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Rituals;
