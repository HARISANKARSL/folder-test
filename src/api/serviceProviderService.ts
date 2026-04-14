/**
 * Service Provider API functions for service provider portal
 * Handles service management, bookings, ratings, and earnings
 */

import { apiClient, ApiResponse } from './base';
import { User } from '@/contexts/AuthContext';

// Service Provider specific interfaces
export interface ServiceOffering {
  id: string;
  providerId: string;
  name: string;
  description: string;
  category: 'catering' | 'decoration' | 'photography' | 'music' | 'venue' | 'transport' | 'other';
  subcategory?: string;
  price: {
    type: 'fixed' | 'hourly' | 'package' | 'custom';
    amount: number;
    currency: 'INR';
    packages?: Array<{
      name: string;
      description: string;
      price: number;
      features: string[];
    }>;
  };
  availability: {
    workingDays: string[];
    workingHours: { start: string; end: string };
    blockedDates: Date[];
    advanceBookingDays: number;
  };
  serviceArea: {
    cities: string[];
    maxDistance: number; // in km
    travelCharges?: number; // per km
  };
  requirements: string[];
  features: string[];
  images: string[];
  isActive: boolean;
  rating: number;
  totalBookings: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ServiceBooking {
  id: string;
  serviceId: string;
  providerId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  eventType: string;
  eventDate: Date;
  eventDuration: string;
  venue: {
    address: string;
    city: string;
    pincode: string;
  };
  status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'refunded';
  packageSelected?: string;
  customRequirements?: string;
  guestCount?: number;
  pricing: {
    baseAmount: number;
    taxes: number;
    travelCharges: number;
    extraCharges: number;
    discount: number;
    totalAmount: number;
  };
  payment: {
    status: 'pending' | 'advance_paid' | 'completed' | 'refunded';
    method?: string;
    advanceAmount?: number;
    transactionId?: string;
    paymentDate?: Date;
  };
  timeline: Array<{
    status: string;
    date: Date;
    notes?: string;
  }>;
  customerFeedback?: {
    rating: number;
    review: string;
    date: Date;
    images?: string[];
  };
  providerNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CustomerReview {
  id: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  serviceId: string;
  rating: number;
  review: string;
  images?: string[];
  pros?: string[];
  cons?: string[];
  wouldRecommend: boolean;
  eventType: string;
  eventDate: Date;
  verificationStatus: 'pending' | 'verified';
  providerResponse?: {
    message: string;
    date: Date;
  };
  helpfulVotes: number;
  reportedCount: number;
  createdAt: Date;
}

export interface ServiceProviderProfile extends User {
  businessName: string;
  businessType: 'individual' | 'company' | 'partnership';
  registrationNumber?: string;
  gstNumber?: string;
  categories: string[];
  serviceAreas: string[];
  experience: number;
  teamSize: number;
  description: string;
  website?: string;
  socialMedia?: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
  };
  verification: {
    status: 'pending' | 'verified' | 'rejected';
    documents: Array<{
      type: string;
      url: string;
      verifiedAt?: Date;
    }>;
  };
  ratings: {
    overall: number;
    totalReviews: number;
    breakdown: {
      quality: number;
      punctuality: number;
      communication: number;
      value_for_money: number;
    };
  };
  earnings: {
    thisMonth: number;
    lastMonth: number;
    totalEarnings: number;
    pendingPayouts: number;
    nextPayoutDate: Date;
  };
  stats: {
    totalServices: number;
    activeBookings: number;
    completedBookings: number;
    responseRate: number;
    responseTime: string; // e.g., "2 hours"
  };
}

export interface HSPAddonRequestPayload {
  locationId: string;
  addonTypeId: string;
  name: string;
  description: string;
  requestedPrice: number;
}

export interface HSPAddonMapping {
  id: string;
  description: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  locationId: string;
  locationName: string;
  heritageGuideId: string | null;
  heritageGuideName: string | null;
  serviceProviderId: string;
  serviceProviderName: string;
  ritualTypeId: string | null;
  ritualTypeName: string | null;
  addonTypeId: string;
  addonTypeName: string;
  rejectionReason: string | null;
  requestedPrice: number | null;
  createdBy: string | null;
  createdAt: string | null;
  approvedBy: string | null;
  approvalDate: string | null;
  isAvailable: boolean;
}

export interface HSPAddonMappingListResponse {
  status: string;
  message: string;
  data: HSPAddonMapping[];
  timestamp: string;
  pagination: {
    page: number;
    size: number;
    totalItems: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
    type: string;
    first: boolean;
    last: boolean;
  };
}

// Service Provider Service Class
class ServiceProviderService {
  private readonly baseEndpoint = '/api/service-provider';
  private readonly configEndpoint = '/config/config/mappings';

  // Profile management
  async getProfile(): Promise<ApiResponse<ServiceProviderProfile>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            id: 'provider_demo',
            email: 'sacred.services@email.com',
            name: 'Sacred Services Pvt Ltd',
            role: 'service-provider',
            businessName: 'Sacred Services',
            businessType: 'company',
            gstNumber: 'GST123456789',
            categories: ['catering', 'decoration'],
            serviceAreas: ['Varanasi', 'Allahabad', 'Gaya'],
            experience: 8,
            teamSize: 25,
            description: 'Premium ritual and event services provider',
            location: 'Varanasi, India',
            phone: '+91 91234 56789',
            website: 'https://sacredservices.com',
            verification: {
              status: 'verified',
              documents: []
            },
            ratings: {
              overall: 4.6,
              totalReviews: 89,
              breakdown: {
                quality: 4.7,
                punctuality: 4.5,
                communication: 4.6,
                value_for_money: 4.4
              }
            },
            earnings: {
              thisMonth: 125000,
              lastMonth: 98000,
              totalEarnings: 1245000,
              pendingPayouts: 35000,
              nextPayoutDate: new Date('2024-11-01')
            },
            stats: {
              totalServices: 12,
              activeBookings: 8,
              completedBookings: 156,
              responseRate: 98,
              responseTime: '2 hours'
            },
            createdAt: new Date(),
            lastLogin: new Date()
          }
        });
      }, 600);
    });
  }

  // Service management
  async getServices(): Promise<ApiResponse<ServiceOffering[]>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: [
            {
              id: 'service_1',
              providerId: 'provider_demo',
              name: 'Traditional Ritual Catering',
              description: 'Authentic vegetarian meals for religious ceremonies',
              category: 'catering',
              subcategory: 'ritual_catering',
              price: {
                type: 'package',
                amount: 150,
                currency: 'INR',
                packages: [
                  {
                    name: 'Basic Package',
                    description: 'Simple satvik meal for up to 50 people',
                    price: 150,
                    features: ['Rice', 'Dal', 'Sabzi', 'Roti', 'Sweet']
                  },
                  {
                    name: 'Premium Package',
                    description: 'Complete feast for up to 100 people',
                    price: 200,
                    features: ['Rice', 'Dal', 'Multiple Sabzi', 'Roti', 'Sweet', 'Fruits', 'Kheer']
                  }
                ]
              },
              availability: {
                workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                workingHours: { start: '06:00', end: '22:00' },
                blockedDates: [],
                advanceBookingDays: 7
              },
              serviceArea: {
                cities: ['Varanasi', 'Allahabad'],
                maxDistance: 50,
                travelCharges: 10
              },
              requirements: ['Advance booking', 'Kitchen access', 'Water supply'],
              features: ['Organic ingredients', 'Traditional recipes', 'Experienced cooks'],
              images: [],
              isActive: true,
              rating: 4.8,
              totalBookings: 67,
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ]
        });
      }, 500);
    });
  }

  async createService(serviceData: Partial<ServiceOffering>): Promise<ApiResponse<ServiceOffering>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            id: `service_${Date.now()}`,
            providerId: 'provider_demo',
            isActive: true,
            rating: 0,
            totalBookings: 0,
            images: [],
            createdAt: new Date(),
            updatedAt: new Date(),
            ...serviceData
          } as ServiceOffering,
          message: 'Service created successfully'
        });
      }, 800);
    });
  }

  async updateService(serviceId: string, serviceData: Partial<ServiceOffering>): Promise<ApiResponse<ServiceOffering>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: { id: serviceId, ...serviceData } as ServiceOffering,
          message: 'Service updated successfully'
        });
      }, 700);
    });
  }

  async deleteService(serviceId: string): Promise<ApiResponse<void>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          message: 'Service deleted successfully'
        });
      }, 500);
    });
  }

  // Booking management
  async getBookings(filters?: { status?: string; dateRange?: { start: Date; end: Date } }): Promise<ApiResponse<ServiceBooking[]>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: [
            {
              id: 'booking_1',
              serviceId: 'service_1',
              providerId: 'provider_demo',
              customerId: 'customer_1',
              customerName: 'Rajesh Sharma',
              customerPhone: '+91 98765 43210',
              customerEmail: 'rajesh.sharma@email.com',
              eventType: 'Pitru Paksha Ceremony',
              eventDate: new Date('2024-10-15'),
              eventDuration: '4 hours',
              venue: {
                address: '123 Ganga Ghat Road',
                city: 'Varanasi',
                pincode: '221001'
              },
              status: 'confirmed',
              packageSelected: 'Premium Package',
              guestCount: 75,
              pricing: {
                baseAmount: 15000,
                taxes: 2700,
                travelCharges: 500,
                extraCharges: 0,
                discount: 1000,
                totalAmount: 17200
              },
              payment: {
                status: 'advance_paid',
                method: 'UPI',
                advanceAmount: 5000,
                transactionId: 'TXN123456789'
              },
              timeline: [
                { status: 'pending', date: new Date('2024-09-15') },
                { status: 'confirmed', date: new Date('2024-09-16') }
              ],
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ]
        });
      }, 600);
    });
  }

  async updateBookingStatus(bookingId: string, status: string, notes?: string): Promise<ApiResponse<ServiceBooking>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: { id: bookingId, status } as ServiceBooking,
          message: 'Booking status updated successfully'
        });
      }, 500);
    });
  }

  // Reviews and ratings
  async getReviews(): Promise<ApiResponse<CustomerReview[]>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: [
            {
              id: 'review_1',
              bookingId: 'booking_1',
              customerId: 'customer_1',
              customerName: 'Rajesh Sharma',
              serviceId: 'service_1',
              rating: 5,
              review: 'Excellent service! Food was delicious and authentic.',
              wouldRecommend: true,
              eventType: 'Pitru Paksha',
              eventDate: new Date('2024-09-15'),
              verificationStatus: 'verified',
              helpfulVotes: 12,
              reportedCount: 0,
              createdAt: new Date()
            }
          ]
        });
      }, 500);
    });
  }

  async respondToReview(reviewId: string, response: string): Promise<ApiResponse<void>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          message: 'Response added successfully'
        });
      }, 600);
    });
  }

  // Earnings and analytics
  async getEarningsReport(period: 'month' | 'quarter' | 'year'): Promise<ApiResponse<any>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            totalEarnings: 1245000,
            thisMonth: 125000,
            lastMonth: 98000,
            pendingPayouts: 35000,
            breakdown: {
              catering: 890000,
              decoration: 255000,
              photography: 100000
            },
            topServices: [
              { name: 'Traditional Ritual Catering', earnings: 456000, bookings: 67 },
              { name: 'Flower Decoration', earnings: 123000, bookings: 23 }
            ],
            monthlyTrend: []
          }
        });
      }, 800);
    });
  }

  // Analytics
  async getAnalytics(): Promise<ApiResponse<any>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            overview: {
              totalBookings: 156,
              activeServices: 12,
              completionRate: 96,
              averageRating: 4.6
            },
            performance: {
              responseTime: '2 hours',
              responseRate: 98,
              rebookingRate: 34,
              cancellationRate: 4
            },
            trends: {
              bookingsGrowth: 15,
              earningsGrowth: 12,
              ratingTrend: 0.2
            }
          }
        });
      }, 700);
    });
  }

  async requestAddonService(payload: HSPAddonRequestPayload): Promise<ApiResponse<HSPAddonMapping>> {
    return apiClient.post(`${this.configEndpoint}/hsp/request`, payload);
  }

  async getAddonMappings(page: number = 0, size: number = 20): Promise<ApiResponse<HSPAddonMappingListResponse>> {
    return apiClient.get(`${this.configEndpoint}/hsp/requests?page=${page}&size=${size}`);
  }
}

// Export singleton instance
export const serviceProviderService = new ServiceProviderService();
export default serviceProviderService;