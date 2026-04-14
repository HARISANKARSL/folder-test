import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Calendar as CalendarIcon, Eye, CheckCircle, MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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

const RitualTableView: React.FC<RitualViewProps> = ({ rituals, onStatusChange, onViewDetails, viewType = 'heritage-guide' }) => {
  // Get person label based on viewType
  const getPersonLabel = (ritual: Ritual) => {
    if (viewType === 'user') {
      return ritual.pandit || 'Pandit';
    }
    return ritual.yajman;
  };

  // Get header label based on viewType
  const getPersonHeaderLabel = () => {
    return viewType === 'user' ? 'Pandit' : 'Yajman';
  };
  const upcomingRituals = rituals.filter(r => r.status !== 'completed');
  const completedRituals = rituals.filter(r => r.status === 'completed');

  const RitualTable = ({ data, title, subtitle, iconBg }: { data: Ritual[], title: string, subtitle: string, iconBg: string }) => (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className={`p-2 ${iconBg} rounded-xl`}>
          <CalendarIcon className={`h-5 w-5 ${iconBg === 'bg-orange-50' ? 'text-[hsl(var(--accent))]' : 'text-gray-500'}`} />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50/50 hover:bg-gray-50/50">
              <TableHead className="font-semibold text-foreground">Ritual</TableHead>
              <TableHead className="font-semibold text-foreground">{getPersonHeaderLabel()}</TableHead>
              <TableHead className="font-semibold text-foreground">Date & Time</TableHead>
              <TableHead className="font-semibold text-foreground">Location</TableHead>
              <TableHead className="font-semibold text-foreground">Fee</TableHead>
              <TableHead className="font-semibold text-foreground">Status</TableHead>
              <TableHead className="font-semibold text-foreground text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((ritual) => (
              <TableRow key={ritual.id} className="hover:bg-gray-50/50">
                <TableCell className="font-medium">{ritual.type}</TableCell>
                <TableCell className="text-muted-foreground">{getPersonLabel(ritual)}</TableCell>
                <TableCell className="text-muted-foreground">
                  <div className="flex flex-col">
                    <span>{ritual.date}</span>
                    <span className="text-xs">{ritual.time}</span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{ritual.location}</TableCell>
                <TableCell className="font-semibold text-[hsl(var(--accent))]">
                  ₹{ritual.fee.toLocaleString()}
                </TableCell>
                <TableCell>{getStatusBadge(ritual.status)}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 bg-white border border-gray-200 rounded-xl p-1.5 shadow-xl">
                      <DropdownMenuItem
                        onClick={() => onViewDetails?.(ritual)}
                        className="cursor-pointer rounded-lg px-3 py-2 text-sm font-medium"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </DropdownMenuItem>
                      {ritual.status === 'pending' && (
                        <DropdownMenuItem
                          onClick={() => onStatusChange?.(ritual.id, 'confirmed')}
                          className="cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-green-600"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Confirm
                        </DropdownMenuItem>
                      )}
                      {ritual.status === 'confirmed' && (
                        <DropdownMenuItem
                          onClick={() => onStatusChange?.(ritual.id, 'completed')}
                          className="cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-blue-600"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Mark Complete
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {upcomingRituals.length > 0 && (
        <RitualTable
          data={upcomingRituals}
          title="Upcoming Rituals"
          subtitle={`${upcomingRituals.length} scheduled`}
          iconBg="bg-orange-50"
        />
      )}

      {upcomingRituals.length > 0 && completedRituals.length > 0 && (
        <div className="border-t border-gray-100"></div>
      )}

      {completedRituals.length > 0 && (
        <RitualTable
          data={completedRituals}
          title="Recent Completed Rituals"
          subtitle={`${completedRituals.length} completed`}
          iconBg="bg-gray-100"
        />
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

export default RitualTableView;
