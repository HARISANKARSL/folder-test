// Service Provider Portal Types
export interface SPStat {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: string;
  icon?: React.ComponentType<any>;
  variant?: 'primary' | 'success' | 'warning' | 'accent';
}

export interface SPBooking {
  id: number;
  yajmanName: string;
  panditName: string;
  service: string;
  ritualDate: string;
  bookingDate: string;
  status: 'upcoming' | 'completed' | 'cancelled' | 'pending';
  location: string;
  amount: number;
  phone: string;
  ritualType: string;
}

export interface SPService {
  id: number;
  title: string;
  description: string;
  category: 'stay' | 'food' | 'travel' | 'samagri';
  price: number;
  location: string;
  status: 'approved' | 'pending' | 'rejected';
  visibility: boolean;
  bookings: number;
  rating: number;
}

export interface SPEarning {
  id: number;
  date: string;
  service: string;
  yajman: string;
  amount: number;
  status: 'completed' | 'pending' | 'processing';
  payoutDate: string;
}

export interface SPRating {
  id: number;
  yajmanName: string;
  service: string;
  rating: number;
  review: string;
  date: string;
  helpful: number;
  response?: string | null;
}

export interface SPActivity {
  action: string;
  time: string;
  type: 'booking' | 'rating' | 'approval' | 'payment';
}

export interface SPServiceArea {
  name: string;
  bookings: number;
}

// Layout persistence types
export interface SPLayoutState {
  version: string;
  portal: string;
  userId: string;
  widgets: Array<{
    key: string;
    order: number;
    hidden: boolean;
    colSpan: 1 | 2 | 3;
  }>;
}

// Analytics event types
export interface UXEvent {
  event: string;
  payload?: Record<string, any>;
  timestamp?: number;
}

// My Services specific events
export interface SPServiceEvents {
  sp_service_create: Partial<SPService>;
  sp_service_update: { serviceId: number } & Partial<SPService>;
  sp_service_duplicate: { originalId: number; newTitle: string };
  sp_service_edit_open: { serviceId: number; title: string };
  sp_service_preview: { serviceId: number; title: string };
  sp_service_visibility_toggle: { serviceId: number; visible: boolean };
  sp_service_modal_open: { action: 'add' | 'edit'; serviceId?: number };
}

// Bookings specific events
export interface SPBookingEvents {
  sp_booking_contact_customer: { bookingId: number; customerName: string };
  sp_booking_status_update: { bookingId: number; oldStatus: string; newStatus: string };
  sp_booking_filter_apply: { searchTerm?: string; statusFilter?: string; serviceFilter?: string };
  sp_booking_tab_switch: { fromTab: string; toTab: string; bookingCount: number };
  sp_booking_modal_open: { modal: 'contact' | 'status_update'; bookingId: number };
}

// Ratings specific events
export interface SPRatingEvents {
  sp_rating_respond: { reviewId: number; responseLength: number };
  sp_rating_report: { reviewId: number; reason: string };
  sp_rating_mark_helpful: { reviewId: number; newCount: number };
  sp_rating_request_review: { customerEmail: string; hasCustomMessage: boolean };
  sp_rating_export: { format: string; dateRange: string; reviewCount: number };
  sp_rating_tab_switch: { fromTab: string; toTab: string; reviewCount: number };
}

// Earnings specific events
export interface SPEarningEvents {
  sp_earning_export_transactions: { format: string; transactionCount: number };
  sp_earning_export_reports: { format: string; dateRange: string; reportType: string };
  sp_earning_filter_apply: { searchTerm?: string; statusFilter?: string };
  sp_earning_sort_change: { field: string; direction: string };
  sp_earning_tab_switch: { fromTab: string; toTab: string; earningsAmount: number };
  sp_earning_breakdown_view: { totalEarnings: number; serviceCount: number };
}