import { apiClient } from './base';

// Pagination info interface
export interface PaginationInfo {
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  type?: string;
  last?: boolean;
  first?: boolean;
}

// Location Image interface
export interface LocationImage {
  id: string;
  fileKey: string;
  thumbnailKey: string;
  imagePresignedUrl: string;
  thumbnailPresignedUrl: string;
  sortOrder: number;
  isPrimary: boolean;
  caption: string | null;
  createdAt: string;
  updatedAt: string;
}

// Location interface based on API response
export interface Location {
  id: string;
  code: string;
  name: string;
  description: string | null;
  venue: string | null;
  address: string | null;
  pinCode: string | null;
  latitude: number | null;
  longitude: number | null;
  locationType: string;
  isActive: boolean;
  districtId: string | null;
  districtName: string | null;
  districtCode: string | null;
  stateId: string | null;
  stateName: string | null;
  stateCode: string | null;
  cityId: string | null;
  cityName: string | null;
  cityCode: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
  images: LocationImage[] | null;
}

// Raw API response format (different from standard ApiResponse)
export interface LocationApiResponse {
  status: string;
  message: string;
  data: Location[];
  timestamp: string;
  pagination: PaginationInfo;
}

// Location list response (for internal use)
export interface LocationListResponse {
  data: Location[];
  pagination: PaginationInfo;
}

// Location lookup item (simplified for dropdowns)
export interface LocationLookupItem {
  id: string;
  code: string;
  name: string;
  venue: string | null;
  locationType: string;
  districtName?: string | null;
  stateName?: string | null;
}

// Location lookup response
export interface LocationLookupResponse {
  data: LocationLookupItem[];
}

// Single location API response
export interface SingleLocationApiResponse {
  status: string;
  message: string;
  data: Location | null;
  timestamp?: string;
}

// Location lookup API response
export interface LocationLookupApiResponse {
  status: string;
  message: string;
  data: LocationLookupItem[];
  timestamp?: string;
  pagination?: PaginationInfo;
}

// Location lookup search params
export interface LocationLookupParams {
  page?: number;
  size?: number;
  search?: string;
}

// Search params for locations
export interface LocationSearchParams {
  page?: number;
  size?: number;
  search?: string;
  locationType?: string;
  stateCode?: string;
  districtCode?: string;
  isActive?: boolean;
}

class LocationService {
  private readonly baseEndpoint = '/config/config/locations';
  private readonly lookupEndpoint = '/config/config/location-lookup/locations';

  /**
   * Get paginated list of locations
   */
  async getLocations(params: LocationSearchParams = {}): Promise<LocationApiResponse> {
    const queryParams = new URLSearchParams();

    if (params.page !== undefined) queryParams.append('page', params.page.toString());
    if (params.size !== undefined) queryParams.append('size', params.size.toString());
    if (params.search) queryParams.append('search', params.search);
    if (params.locationType) queryParams.append('locationType', params.locationType);
    if (params.stateCode) queryParams.append('stateCode', params.stateCode);
    if (params.districtCode) queryParams.append('districtCode', params.districtCode);
    if (params.isActive !== undefined) queryParams.append('isActive', params.isActive.toString());

    const queryString = queryParams.toString();
    const url = queryString ? `${this.baseEndpoint}?${queryString}` : this.baseEndpoint;

    try {
      const response = await apiClient.get<LocationApiResponse>(url);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching locations:', error);
      return {
        status: 'ERROR',
        message: error.response?.data?.message || 'Failed to fetch locations',
        data: [],
        timestamp: new Date().toISOString(),
        pagination: {
          page: 0,
           size: 0,
          totalItems: 0,
          totalPages: 0,
          hasNext: false,
          hasPrevious: false,
        },
      };
    }
  }

  /**
   * Get location by ID
   */
  async getLocationById(id: string): Promise<SingleLocationApiResponse> {
    try {
      const response = await apiClient.get<SingleLocationApiResponse>(`${this.baseEndpoint}/${id}`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching location:', error);
      return {
        status: 'ERROR',
        message: error.response?.data?.message || 'Failed to fetch location',
        data: null,
      };
    }
  }

  /**
   * Lookup locations (for dropdowns/search)
   */
  async lookupLocations(params: LocationLookupParams = {}): Promise<LocationLookupApiResponse> {
    const queryParams = new URLSearchParams();
    if (params.page !== undefined) queryParams.append('page', params.page.toString());
    if (params.size !== undefined) queryParams.append('size', params.size.toString());
    if (params.search) queryParams.append('search', params.search);

    const queryString = queryParams.toString();
    const url = queryString ? `${this.lookupEndpoint}?${queryString}` : this.lookupEndpoint;

    try {
      const response = await apiClient.get<LocationLookupApiResponse>(url);
      return response.data;
    } catch (error: any) {
      console.error('Error looking up locations:', error);
      return {
        status: 'ERROR',
        message: error.response?.data?.message || 'Failed to lookup locations',
        data: [],
      };
    }
  }
}

// Export singleton instance
export const locationService = new LocationService();
export default locationService;
