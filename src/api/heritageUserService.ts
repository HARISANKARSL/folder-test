/**
 * Heritage User service API functions
 * Handles heritage user lookup and listing
 */

import { apiClient, ApiResponse } from './base';

// Heritage User interface based on API response
export interface HeritageUser {
  id: string;
  erpUserId: string;
  code: string;
  name: string;
  email: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  keycloakUserId: string;
  role: string;
  religion: string | null;
  isDisabled: boolean;
  isDeleted: boolean | null;
  userType: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
  permissions: string[];
  additionalFields: any | null;
  profilePicPresignedUrl: string | null;
  profilePicThumbnailPresignedUrl: string | null;
  title: string | null;
  totalExperienceYears: number | null;
  isWorking: boolean | null;
  phone: string | null;
  contactNumber: string | null;
}

// Pagination interface
export interface Pagination {
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  type: string;
  last: boolean;
  first: boolean;
}

// API Response wrapper for heritage users
export interface HeritageUserListResponse {
  status: string;
  message: string;
  data: HeritageUser[];
  timestamp: string;
  pagination: Pagination;
}

// Lookup item (simplified structure)
export interface HeritageUserLookupItem {
  id: string;
  name: string;
  email: string;
}

// Lookup response (simplified structure)
export interface HeritageUserLookupResponse {
  status: string;
  message: string;
  data: HeritageUserLookupItem[];
  timestamp: string;
  pagination: Pagination;
}

// Search/filter params
export interface HeritageUserSearchParams {
  search?: string;      // Search query
  page?: number;        // Page number (0-indexed)
  size?: number;        // Page size
  religion?: string;    // Filter by religion
}

// Heritage User Service Class
class HeritageUserService {
  private readonly baseEndpoint = '/config/config/heritage-guide';

  /**
   * Get list of all heritage users with pagination
   * @param params - Optional search/pagination parameters
   */
  async getHeritageUsers(params: HeritageUserSearchParams = {}): Promise<HeritageUserListResponse> {
    const queryParams = new URLSearchParams();

    if (params.page !== undefined) queryParams.append('page', params.page.toString());
    if (params.size !== undefined) queryParams.append('size', params.size.toString());
    if (params.search) queryParams.append('search', params.search);
    if (params.religion) queryParams.append('religion', params.religion);

    const queryString = queryParams.toString();
    const url = `${this.baseEndpoint}${queryString ? `?${queryString}` : ''}`;

    const response = await apiClient.get<HeritageUserListResponse>(url);
    const apiResponse = response.data as HeritageUserListResponse;

    if (response.success && apiResponse?.status === 'SUCCESS') {
      return {
        status: apiResponse.status,
        message: apiResponse.message || 'Success',
        data: apiResponse.data || [],
        timestamp: apiResponse.timestamp || new Date().toISOString(),
        pagination: apiResponse.pagination || {
          page: 0,
          size: 0,
          totalItems: 0,
          totalPages: 0,
          hasNext: false,
          hasPrevious: false,
          type: '',
          last: true,
          first: true,
        },
      };
    }

    return {
      status: 'ERROR',
      message: apiResponse?.message || response.message || 'Failed to fetch heritage users',
      data: [],
      timestamp: new Date().toISOString(),
      pagination: {
        page: 0,
        size: 0,
        totalItems: 0,
        totalPages: 0,
        hasNext: false,
        hasPrevious: false,
        type: '',
        last: true,
        first: true,
      },
    };
  }

  /**
   * Lookup heritage users (search by name/email)
   * @param searchQuery - Search term for lookup
   */
  async lookupHeritageUsers(searchQuery?: string): Promise<ApiResponse<HeritageUserLookupResponse>> {
    const queryParams = new URLSearchParams();

    if (searchQuery) queryParams.append('q', searchQuery);

    const queryString = queryParams.toString();
    const url = `${this.baseEndpoint}/lookup${queryString ? `?${queryString}` : ''}`;

    return apiClient.get(url);
  }

  /**
   * Get a single heritage user by ID
   * @param userId - The heritage user ID
   */
  async getHeritageUserById(userId: string): Promise<ApiResponse<HeritageUser>> {
    return apiClient.get(`${this.baseEndpoint}/${userId}`);
  }
}

// Export singleton instance
export const heritageUserService = new HeritageUserService();
export default heritageUserService;
