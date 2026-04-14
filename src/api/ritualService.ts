import { apiClient } from './base';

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

export interface RitualCategory {
  id: string;
  code: string;
  name: string;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
}

export interface RitualCategoryLookup {
  id: string;
  name: string;
  code: string;
}

export interface RitualType {
  id: string;
  name: string;
  category: {
    id: string;
    name: string;
    code: string;
  };
  baseCost: number;
  durationHours: number;
  minParticipants: number;
  maxParticipants: number;
  requiredMaterials: string | null;
  imageUrl: string | null;
  thumbnailUrl: string | null;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
}

export interface RitualTypeLookup {
  id: string;
  name: string;
  categoryName: string;
  baseCost: number;
  durationHours: number;
  imageUrl: string | null;
  thumbnailUrl: string | null;
  isActive: boolean;
}

export interface RitualCategoriesApiResponse {
  status: string;
  message: string;
  data: RitualCategory[];
  timestamp: string;
  pagination: PaginationInfo;
}

export interface RitualCategoriesLookupApiResponse {
  status: string;
  message: string;
  data: RitualCategoryLookup[];
  timestamp?: string;
}

export interface RitualTypesApiResponse {
  status: string;
  message: string;
  data: RitualType[];
  timestamp: string;
  pagination: PaginationInfo;
}

export interface RitualTypesLookupApiResponse {
  status: string;
  message: string;
  data: RitualTypeLookup[];
  timestamp?: string;
  pagination?: PaginationInfo;
}

export interface RitualTypesLookupParams {
  page?: number;
  size?: number;
  search?: string;
}

export interface RitualCategoriesSearchParams {
  page?: number;
  size?: number;
  search?: string;
  isActive?: boolean;
}

export interface RitualTypesSearchParams {
  page?: number;
  size?: number;
  search?: string;
  categoryId?: string;
  isActive?: boolean;
}

// Addon Category interfaces
export interface AddonCategory {
  id: string;
  code: string;
  name: string;
  description: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export interface AddonCategoryLookup {
  id: string;
  name: string;
  code: string;
}

export interface AddonType {
  id: string;
  name: string;
  category: {
    id: string;
    name: string;
    code: string;
  };
  baseCost: number;
  requiredMaterials: string | null;
  imageUrl: string | null;
  thumbnailUrl: string | null;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export interface AddonCategoriesApiResponse {
  status: string;
  message: string;
  data: AddonCategory[];
  timestamp: string;
  pagination: PaginationInfo;
}

export interface AddonCategoriesLookupApiResponse {
  status: string;
  message: string;
  data: AddonCategoryLookup[];
  timestamp?: string;
}

export interface AddonTypesApiResponse {
  status: string;
  message: string;
  data: AddonType[];
  timestamp: string;
  pagination: PaginationInfo;
}

export interface AddonCategoriesSearchParams {
  page?: number;
  size?: number;
  search?: string;
  isActive?: boolean;
}

export interface AddonTypesSearchParams {
  page?: number;
  size?: number;
  search?: string;
  categoryId?: string;
  isActive?: boolean;
}

export const fixImageUrl = (url: string | null): string | null => {
  if (!url) return null;
  return url.replace(/([^:]\/)\/+/g, '$1');
};

class RitualService {
  private readonly ritualTypesEndpoint = '/config/config/ritual-types';
  private readonly ritualTypesLookupEndpoint = '/config/config/ritual-types/lookup';
  private readonly ritualCategoriesEndpoint = '/config/config/ritual-categories';
  private readonly ritualCategoriesLookupEndpoint = '/config/config/ritual-categories/lookup';
  private readonly addonCategoriesEndpoint = '/config/config/addon-categories';
  private readonly addonCategoriesLookupEndpoint = '/config/config/addon-categories/lookup';
  private readonly addonTypesEndpoint = '/config/config/addon-types';

  async getRitualTypes(params: RitualTypesSearchParams = {}): Promise<RitualTypesApiResponse> {
    const queryParams = new URLSearchParams();

    if (params.page !== undefined) queryParams.append('page', params.page.toString());
    if (params.size !== undefined) queryParams.append('size', params.size.toString());
    if (params.search) queryParams.append('search', params.search);
    if (params.categoryId) queryParams.append('categoryId', params.categoryId);
    if (params.isActive !== undefined) queryParams.append('isActive', params.isActive.toString());

    const queryString = queryParams.toString();
    const url = queryString ? `${this.ritualTypesEndpoint}?${queryString}` : this.ritualTypesEndpoint;

    try {
      const response = await apiClient.get<RitualTypesApiResponse>(url);
      if (response.data?.data) {
        response.data.data = response.data.data.map(ritual => ({
          ...ritual,
          imageUrl: fixImageUrl(ritual.imageUrl),
          thumbnailUrl: fixImageUrl(ritual.thumbnailUrl),
        }));
      }
      return response.data;
    } catch (error: any) {
      console.error('Error fetching ritual types:', error);
      return {
        status: 'ERROR',
        message: error.response?.data?.message || 'Failed to fetch ritual types',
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

  async getRitualTypesLookup(params: RitualTypesLookupParams = {}): Promise<RitualTypesLookupApiResponse> {
    try {
      const queryParams = new URLSearchParams();
      if (params.page !== undefined) queryParams.append('page', params.page.toString());
      if (params.size !== undefined) queryParams.append('size', params.size.toString());
      if (params.search) queryParams.append('search', params.search);

      const queryString = queryParams.toString();
      const url = queryString ? `${this.ritualTypesLookupEndpoint}?${queryString}` : this.ritualTypesLookupEndpoint;

      const response = await apiClient.get<RitualTypesLookupApiResponse>(url);
      if (response.data?.data) {
        response.data.data = response.data.data.map(ritual => ({
          ...ritual,
          imageUrl: fixImageUrl(ritual.imageUrl),
          thumbnailUrl: fixImageUrl(ritual.thumbnailUrl),
        }));
      }
      return response.data;
    } catch (error: any) {
      console.error('Error fetching ritual types lookup:', error);
      return {
        status: 'ERROR',
        message: error.response?.data?.message || 'Failed to fetch ritual types lookup',
        data: [],
      };
    }
  }

  async getRitualCategories(params: RitualCategoriesSearchParams = {}): Promise<RitualCategoriesApiResponse> {
    const queryParams = new URLSearchParams();

    if (params.page !== undefined) queryParams.append('page', params.page.toString());
    if (params.size !== undefined) queryParams.append('size', params.size.toString());
    if (params.search) queryParams.append('search', params.search);
    if (params.isActive !== undefined) queryParams.append('isActive', params.isActive.toString());

    const queryString = queryParams.toString();
    const url = queryString ? `${this.ritualCategoriesEndpoint}?${queryString}` : this.ritualCategoriesEndpoint;

    try {
      const response = await apiClient.get<RitualCategoriesApiResponse>(url);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching ritual categories:', error);
      return {
        status: 'ERROR',
        message: error.response?.data?.message || 'Failed to fetch ritual categories',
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

  async getRitualCategoriesLookup(): Promise<RitualCategoriesLookupApiResponse> {
    try {
      const response = await apiClient.get<RitualCategoriesLookupApiResponse>(this.ritualCategoriesLookupEndpoint);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching ritual categories lookup:', error);
      return {
        status: 'ERROR',
        message: error.response?.data?.message || 'Failed to fetch ritual categories lookup',
        data: [],
      };
    }
  }

  async getAddonCategories(params: AddonCategoriesSearchParams = {}): Promise<AddonCategoriesApiResponse> {
    const queryParams = new URLSearchParams();

    if (params.page !== undefined) queryParams.append('page', params.page.toString());
    if (params.size !== undefined) queryParams.append('size', params.size.toString());
    if (params.search) queryParams.append('search', params.search);
    if (params.isActive !== undefined) queryParams.append('isActive', params.isActive.toString());

    const queryString = queryParams.toString();
    const url = queryString ? `${this.addonCategoriesEndpoint}?${queryString}` : this.addonCategoriesEndpoint;

    try {
      const response = await apiClient.get<AddonCategoriesApiResponse>(url);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching addon categories:', error);
      return {
        status: 'ERROR',
        message: error.response?.data?.message || 'Failed to fetch addon categories',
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

  async getAddonCategoriesLookup(): Promise<AddonCategoriesLookupApiResponse> {
    try {
      const response = await apiClient.get<AddonCategoriesLookupApiResponse>(this.addonCategoriesLookupEndpoint);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching addon categories lookup:', error);
      return {
        status: 'ERROR',
        message: error.response?.data?.message || 'Failed to fetch addon categories lookup',
        data: [],
      };
    }
  }

  async getAddonTypes(params: AddonTypesSearchParams = {}): Promise<AddonTypesApiResponse> {
    const queryParams = new URLSearchParams();

    if (params.page !== undefined) queryParams.append('page', params.page.toString());
    if (params.size !== undefined) queryParams.append('size', params.size.toString());
    if (params.search) queryParams.append('search', params.search);
    if (params.categoryId) queryParams.append('categoryId', params.categoryId);
    if (params.isActive !== undefined) queryParams.append('isActive', params.isActive.toString());

    const queryString = queryParams.toString();
    const url = queryString ? `${this.addonTypesEndpoint}?${queryString}` : this.addonTypesEndpoint;

    try {
      const response = await apiClient.get<AddonTypesApiResponse>(url);
      if (response.data?.data) {
        response.data.data = response.data.data.map(addon => ({
          ...addon,
          imageUrl: fixImageUrl(addon.imageUrl),
          thumbnailUrl: fixImageUrl(addon.thumbnailUrl),
        }));
      }
      return response.data;
    } catch (error: any) {
      console.error('Error fetching addon types:', error);
      return {
        status: 'ERROR',
        message: error.response?.data?.message || 'Failed to fetch addon types',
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
}

export const ritualService = new RitualService();
export default ritualService;
