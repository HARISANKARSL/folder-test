// Shared Ritual types used by both Users and Heritage Guides

export interface Ritual {
  id: number;
  type: string;
  yajman: string;        // Client/devotee name (for heritage guide view)
  pandit?: string;       // Pandit name (for user view)
  date: string;
  time: string;
  location: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  fee: number;
}

export type ViewMode = 'grid' | 'table' | 'calendar' | 'timeline';

export interface RitualViewProps {
  rituals: Ritual[];
  onStatusChange?: (id: number, status: Ritual['status']) => void;
  onViewDetails?: (ritual: Ritual) => void;
  viewType?: 'user' | 'heritage-guide';  // Determines label display
}

// Status badge colors - shared across all views
export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'confirmed':
      return 'bg-green-500';
    case 'pending':
      return 'bg-yellow-500';
    case 'completed':
      return 'bg-blue-500';
    case 'cancelled':
      return 'bg-red-500';
    default:
      return 'bg-gray-500';
  }
};

export const getStatusBgColor = (status: string): string => {
  switch (status) {
    case 'confirmed':
      return 'bg-green-100 text-green-600';
    case 'pending':
      return 'bg-yellow-100 text-yellow-700';
    case 'completed':
      return 'bg-blue-100 text-blue-600';
    case 'cancelled':
      return 'bg-red-100 text-red-600';
    default:
      return 'bg-gray-100 text-gray-600';
  }
};
