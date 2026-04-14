/**
 * Heritage Guide service API functions for Pandit portal
 * Handles bahi books, ritual management, yajman search, and earnings
 */

import { apiClient, ApiResponse, API_CONFIG } from './base';
import { User } from '@/contexts/AuthContext';
import { FAMILY_TREE_ENDPOINT } from './endpoint';

// Heritage Guide specific interfaces
export interface BahiBook {
  id: string;
  guideId: string;
  title: string;
  description: string;
  location: string;
  dateRange: {
    startYear: number;
    endYear: number;
  };
  language: string;
  status: 'digitizing' | 'completed' | 'verified';
  totalPages: number;
  digitizedPages: number;
  entries: BahiEntry[];
  collaborators: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface BahiEntry {
  id: string;
  bahiId: string;
  pageNumber: number;
  familyName: string;
  gotra: string;
  ritualType: string;
  date: Date;
  location: string;
  participants: string[];
  notes: string;
  imageUrl?: string;
  verificationStatus: 'pending' | 'verified' | 'disputed';
  linkedUsers: string[];
}

export interface RitualService {
  id: string;
  guideId: string;
  name: string;
  description: string;
  category: string;
  duration: string;
  price: number;
  requirements: string[];
  availability: {
    days: string[];
    timeSlots: string[];
  };
  location: string;
  isActive: boolean;
  rating: number;
  totalBookings: number;
}

export interface YajmanProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  gotra: string;
  location: string;
  familyTreeSize: number;
  ritualHistory: Array<{
    ritualType: string;
    date: Date;
    guideId: string;
  }>;
  preferences: {
    language: string;
    ritualTypes: string[];
    communicationMethod: 'phone' | 'email' | 'both';
  };
  verificationStatus: 'pending' | 'verified';
}

export interface RitualBooking {
  id: string;
  yajmanId: string;
  guideId: string;
  serviceId: string;
  scheduledDate: Date;
  duration: string;
  location: string;
  status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  participants: Array<{
    name: string;
    relation: string;
    age?: number;
  }>;
  requirements: string[];
  specialInstructions?: string;
  cost: {
    serviceCharge: number;
    materials: number;
    travel: number;
    total: number;
  };
  payment: {
    status: 'pending' | 'partial' | 'completed';
    method?: string;
    transactionId?: string;
  };
  feedback?: {
    rating: number;
    comment: string;
    date: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface HeritageGuideProfile extends User {
  region: string;
  specialties: string[];
  experience: number;
  certifications: string[];
  languages: string[];
  availability: {
    workingDays: string[];
    workingHours: { start: string; end: string };
    blockedDates: Date[];
  };
  ratings: {
    overall: number;
    totalReviews: number;
    breakdown: {
      punctuality: number;
      knowledge: number;
      communication: number;
      ritual_accuracy: number;
    };
  };
  earnings: {
    thisMonth: number;
    lastMonth: number;
    totalEarnings: number;
    pendingPayouts: number;
  };
  stats: {
    totalRituals: number;
    activeBahis: number;
    yajmanCount: number;
    storiesPreserved: number;
  };
}

// Bahi Books search params interface
// Note: purohit_id is hardcoded as "1234" in the service
export interface BahiSearchParams {
  q?: string;           // Search query (wildcard search)
  feature?: string;     // Feature type (default: 'bahi')
  fields?: string;      // Fields to search (default: 'status')
  limit?: number;       // Results per page (default: 50)
  page?: number;        // Page number (default: 1)
}

// Filter search params interface
export interface FilterSearchParams {
  master_id?: string;   // Master document ID
  q?: string;           // Search query
  district?: string;    // District filter
  village?: string;     // Village filter
  caste?: string;       // Caste filter
}

// Filter search result item
export interface FilterSearchResult {
  _id: string;
  name: string;
  purohit_id: string;
  master_id: string;
  createdAt: string;
  updatedAt: string;
  score: number | null;
}

// Filter search response
export interface FilterSearchResponse {
  success: boolean;
  query: string | null;
  filters: {
    purohit_id: string;
  };
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    offset: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
  results: FilterSearchResult[];
}

// Bahi document item interface
export interface BahiDocument {
  _id: string;
  master_id: string;
  document_name: string;
  zip_name: string;
  feature: string;
  purohit_id: string;
  image_no: string;
  purohit_name: string;
  document_name_field: string;
  document_number: string;
  folio_number: string;
  data_position: number;
  district: string;
  tehsil: string;
  station: string;
  postoffice: string;
  pincode: string;
  village: string;
  place: string;
  kul_devta: string;
  gotra: string;
  caste: string;
  sub_caste: string;
  individual_id: number;
  given_name: string;
  surname: string;
  relation: string;
  family_id: string;
  gender: string;
  date_of_ritual: string;
  ritual_name_1: string;
  whose_ritual_1: string;
  ritual_name_2: string;
  whose_ritual_2: string;
  contact_number_1: string;
  contact_number_2: string;
  country_id: string;
  state_id: string;
  district_id: string;
  village_city_id: string;
  addnl_fields: string;
  addnl_fields_1: string;
  addnl_fields_2: string;
  addnl_fields_3: string;
  addnl_fields_4: string;
  s3_image: string;
  s3_image_thumb: string;
}

// Bahi Books search response interface
export interface BahiSearchResponse {
  success: boolean;
  stats: {
    documentCount: number;
    indexName: string;
  };
  sampleDocuments: BahiDocument[];
}

export interface HGServiceRequestPayload {
  locationId: string;
  ritualTypeId: string;
  name: string;
  description: string;
  requestedPrice: number;
  duration: string;
}

export interface HGServiceMapping {
  id: string;
  description: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  locationId: string;
  locationName: string;
  heritageGuideId: string;
  heritageGuideName: string;
  serviceProviderId: string | null;
  serviceProviderName: string | null;
  ritualTypeId: string;
  ritualTypeName: string;
  addonTypeId: string | null;
  addonTypeName: string | null;
  rejectionReason: string | null;
  requestedPrice: number | null;
  createdBy: string | null;
  createdAt: string | null;
  approvedBy: string | null;
  approvalDate: string | null;
  isAvailable: boolean;
}

export interface HGServiceMappingListResponse {
  status: string;
  message: string;
  data: HGServiceMapping[];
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

export interface HGServiceRequestResponse {
  id: string;
  name: string | null;
  description: string | null;
  requestType: string | null;
  status: string;
  locationId: string;
  locationName: string;
  heritageGuideId: string;
  heritageGuideName: string;
  serviceProviderId: string | null;
  serviceProviderName: string | null;
  ritualTypeId: string;
  ritualTypeName: string;
  addonTypeId: string | null;
  addonTypeName: string | null;
  createdBy: string | null;
  createdAt: string | null;
  approvedBy: string | null;
  approvalDate: string | null;
  rejectionReason: string | null;
  requestedPrice: number | null;
}

// Heritage Guide Service Class
class HeritageService {
  private readonly baseEndpoint = '/api/heritage-guide';
  private readonly documentEndpoint = '/document/document-master';
  private readonly filterEndpoint = `${API_CONFIG.baseURL}/document`;
  private readonly configEndpoint = '/config/config/mappings';

  // Filter search methods
  /**
   * Search districts
   * @param params - Search parameters (master_id, q)
   */
  async searchDistricts(params: FilterSearchParams = {}): Promise<ApiResponse<FilterSearchResponse>> {
    const queryParams = new URLSearchParams();
    if (params.master_id) queryParams.append('master_id', params.master_id);
    if (params.q) queryParams.append('q', params.q);

    const queryString = queryParams.toString();
    const url = `${this.filterEndpoint}/district/search${queryString ? `?${queryString}` : ''}`;
    return apiClient.get(url);
  }

  /**
   * Search villages
   * @param params - Search parameters (master_id, q, district)
   */
  async searchVillages(params: FilterSearchParams = {}): Promise<ApiResponse<FilterSearchResponse>> {
    const queryParams = new URLSearchParams();
    if (params.master_id) queryParams.append('master_id', params.master_id);
    if (params.q) queryParams.append('q', params.q);
    if (params.district) queryParams.append('district', params.district);

    const queryString = queryParams.toString();
    const url = `${this.filterEndpoint}/village/search${queryString ? `?${queryString}` : ''}`;
    return apiClient.get(url);
  }

  /**
   * Search castes
   * @param params - Search parameters (master_id, q, district, village)
   */
  async searchCastes(params: FilterSearchParams = {}): Promise<ApiResponse<FilterSearchResponse>> {
    const queryParams = new URLSearchParams();
    if (params.master_id) queryParams.append('master_id', params.master_id);
    if (params.q) queryParams.append('q', params.q);
    if (params.district) queryParams.append('district', params.district);
    if (params.village) queryParams.append('village', params.village);

    const queryString = queryParams.toString();
    const url = `${this.filterEndpoint}/caste/search${queryString ? `?${queryString}` : ''}`;
    return apiClient.get(url);
  }

  /**
   * Search subcastes/gotras
   * @param params - Search parameters (master_id, q, district, village, caste)
   */
  async searchGotras(params: FilterSearchParams = {}): Promise<ApiResponse<FilterSearchResponse>> {
    const queryParams = new URLSearchParams();
    if (params.master_id) queryParams.append('master_id', params.master_id);
    if (params.q) queryParams.append('q', params.q);
    if (params.district) queryParams.append('district', params.district);
    if (params.village) queryParams.append('village', params.village);
    if (params.caste) queryParams.append('caste', params.caste);

    const queryString = queryParams.toString();
    const url = `${this.filterEndpoint}/subcaste/search${queryString ? `?${queryString}` : ''}`;
    return apiClient.get(url);
  }

  // Profile management
  async getProfile(): Promise<ApiResponse<HeritageGuideProfile>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            id: 'guide_demo',
            email: 'pandit.vishnu@email.com',
            name: 'Pandit Vishnu Shastri',
            role: 'heritage-guide',
            region: 'Kashi',
            location: 'Varanasi, India',
            phone: '+91 94567 89012',
            specialties: ['Pitru Paksha', 'Mundan', 'Marriage Ceremonies'],
            experience: 15,
            certifications: ['Vedic Studies Certificate', 'Sanskrit Scholar'],
            languages: ['Hindi', 'Sanskrit', 'English'],
            availability: {
              workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
              workingHours: { start: '06:00', end: '19:00' },
              blockedDates: []
            },
            ratings: {
              overall: 4.8,
              totalReviews: 127,
              breakdown: {
                punctuality: 4.9,
                knowledge: 4.8,
                communication: 4.7,
                ritual_accuracy: 4.9
              }
            },
            earnings: {
              thisMonth: 45000,
              lastMonth: 38000,
              totalEarnings: 567000,
              pendingPayouts: 12000
            },
            stats: {
              totalRituals: 89,
              activeBahis: 5,
              yajmanCount: 34,
              storiesPreserved: 156
            },
            createdAt: new Date(),
            lastLogin: new Date()
          }
        });
      }, 600);
    });
  }

  // Bahi Books management

  /**
   * Search and filter bahi books from the API
   * @param params - Search parameters including query, feature, fields, limit, page
   * @returns Promise with search results
   * @note purohit_id is hardcoded as "1234"
   */
  async searchBahiBooks(params: BahiSearchParams = {}): Promise<ApiResponse<BahiSearchResponse>> {
    const {
      q = '',
      feature = 'bahi',
      fields = 'status',
      limit = 50,
      page = 1
    } = params;

    // Build query parameters object
    const queryParamsObject: Record<string, string> = {
      purohit_id: '1234', // Hardcoded purohit_id
      feature,
      fields,
      limit: limit.toString(),
      page: page.toString()
    };

    // Add optional query parameter only if provided
    if (q && q.trim()) {
      queryParamsObject.q = q.trim();
    }

    const queryParams = new URLSearchParams(queryParamsObject);

    return apiClient.get(`${this.documentEndpoint}/search/wildcard?${queryParams.toString()}`);
  }

  async getBahiBooks(): Promise<ApiResponse<BahiBook[]>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: [
            {
              id: 'bahi_1',
              guideId: 'guide_demo',
              title: 'Dashashwamedh Ghat Records 1978',
              description: 'Historical ritual records from Dashashwamedh Ghat',
              location: 'Dashashwamedh Ghat, Varanasi',
              dateRange: { startYear: 1978, endYear: 1985 },
              language: 'Hindi',
              status: 'completed',
              totalPages: 245,
              digitizedPages: 245,
              entries: [],
              collaborators: [],
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ]
        });
      }, 500);
    });
  }

  async createBahiBook(bahiData: Partial<BahiBook>): Promise<ApiResponse<BahiBook>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            id: `bahi_${Date.now()}`,
            guideId: 'guide_demo',
            status: 'digitizing',
            entries: [],
            collaborators: [],
            createdAt: new Date(),
            updatedAt: new Date(),
            ...bahiData
          } as BahiBook,
          message: 'Bahi book created successfully'
        });
      }, 800);
    });
  }

  async addBahiEntry(bahiId: string, entryData: Partial<BahiEntry>): Promise<ApiResponse<BahiEntry>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            id: `entry_${Date.now()}`,
            bahiId,
            verificationStatus: 'pending',
            linkedUsers: [],
            ...entryData
          } as BahiEntry,
          message: 'Bahi entry added successfully'
        });
      }, 700);
    });
  }

  // Ritual service management
  async getRitualServices(): Promise<ApiResponse<RitualService[]>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: [
            {
              id: 'service_1',
              guideId: 'guide_demo',
              name: 'Pitru Paksha Ceremony',
              description: 'Complete ancestral worship ceremony',
              category: 'Ancestral Rituals',
              duration: '3-4 hours',
              price: 5000,
              requirements: ['Puja materials', 'Traditional attire'],
              availability: {
                days: ['Tuesday', 'Wednesday', 'Thursday', 'Saturday'],
                timeSlots: ['06:00-10:00', '16:00-20:00']
              },
              location: 'Client location or Ghat',
              isActive: true,
              rating: 4.8,
              totalBookings: 45
            }
          ]
        });
      }, 500);
    });
  }

  async createRitualService(serviceData: Partial<RitualService>): Promise<ApiResponse<RitualService>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            id: `service_${Date.now()}`,
            guideId: 'guide_demo',
            isActive: true,
            rating: 0,
            totalBookings: 0,
            ...serviceData
          } as RitualService,
          message: 'Ritual service created successfully'
        });
      }, 800);
    });
  }

  async requestNewService(payload: HGServiceRequestPayload): Promise<ApiResponse<HGServiceRequestResponse>> {
    return apiClient.post(`${this.configEndpoint}/hg-request`, payload);
  }

  async getServiceMappings(page: number = 0, size: number = 20): Promise<ApiResponse<HGServiceMappingListResponse>> {
    return apiClient.get(`${this.configEndpoint}/hg/request?page=${page}&size=${size}`);
  }

  // Booking management
  async getBookings(filters?: { status?: string; dateRange?: { start: Date; end: Date } }): Promise<ApiResponse<RitualBooking[]>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: [
            {
              id: 'booking_1',
              yajmanId: 'user_demo',
              guideId: 'guide_demo',
              serviceId: 'service_1',
              scheduledDate: new Date('2024-10-15'),
              duration: '3 hours',
              location: 'Client Home, Varanasi',
              status: 'confirmed',
              participants: [
                { name: 'Rajesh Sharma', relation: 'self' },
                { name: 'Priya Sharma', relation: 'wife' }
              ],
              requirements: ['Puja materials', 'Traditional attire'],
              cost: {
                serviceCharge: 5000,
                materials: 1500,
                travel: 500,
                total: 7000
              },
              payment: {
                status: 'partial'
              },
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ]
        });
      }, 600);
    });
  }

  async updateBookingStatus(bookingId: string, status: string, notes?: string): Promise<ApiResponse<RitualBooking>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: { id: bookingId, status } as RitualBooking,
          message: 'Booking status updated successfully'
        });
      }, 500);
    });
  }

  // Yajman search and management
  async searchYajman(criteria: { gotra?: string; location?: string; name?: string }): Promise<ApiResponse<YajmanProfile[]>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: [
            {
              id: 'yajman_1',
              name: 'Rajesh Sharma',
              email: 'rajesh.sharma@email.com',
              phone: '+91 98765 43210',
              gotra: 'Bharadwaj',
              location: 'Varanasi',
              familyTreeSize: 12,
              ritualHistory: [],
              preferences: {
                language: 'Hindi',
                ritualTypes: ['Pitru Paksha'],
                communicationMethod: 'both'
              },
              verificationStatus: 'verified'
            }
          ]
        });
      }, 700);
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
            totalEarnings: 567000,
            thisMonth: 45000,
            lastMonth: 38000,
            breakdown: {
              rituals: 520000,
              consultations: 25000,
              bahi_digitization: 22000
            },
            topServices: [
              { name: 'Pitru Paksha', earnings: 156000, bookings: 45 },
              { name: 'Marriage Ceremonies', earnings: 98000, bookings: 12 }
            ],
            monthlyTrend: []
          }
        });
      }, 800);
    });
  }

  // Story preservation
  async getStories(): Promise<ApiResponse<any[]>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: [
            {
              id: 'story_1',
              title: 'The Legend of Bharadwaj Gotra',
              category: 'Gotra History',
              content: 'Ancient story of the Bharadwaj lineage...',
              linkedFamilies: ['family_1', 'family_2'],
              verificationStatus: 'verified',
              createdAt: new Date()
            }
          ]
        });
      }, 600);
    });
  }

  async preserveStory(storyData: any): Promise<ApiResponse<any>> {
    // Demo implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            id: `story_${Date.now()}`,
            verificationStatus: 'pending',
            createdAt: new Date(),
            ...storyData
          },
          message: 'Story preserved successfully'
        });
      }, 900);
    });
  }

  async getDashboardStats(): Promise<ApiResponse<any>> {
    return apiClient.get(FAMILY_TREE_ENDPOINT.DASHBOARD_STATS);
  }
}

// Export singleton instance
export const heritageService = new HeritageService();
export default heritageService;