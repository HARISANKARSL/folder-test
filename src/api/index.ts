import { apiClient, ApiError, API_CONFIG } from './base';
import { getProfile, updateProfile } from './userService';
import { heritageService } from './heritageService';
import { serviceProviderService } from './serviceProviderService';
import { documentMasterService } from './documentMasterService';
import { heritageUserService } from './heritageUserService';
import { locationService } from './locationService';
import { ritualService } from './ritualService';

export { apiClient, ApiError, API_CONFIG } from './base';
export type { ApiResponse, RequestConfig } from './base';
export { getProfile, updateProfile } from './userService';
export { heritageService } from './heritageService';
export { serviceProviderService } from './serviceProviderService';
export { documentMasterService } from './documentMasterService';
export { heritageUserService } from './heritageUserService';
export { locationService } from './locationService';
export { ritualService } from './ritualService';

export type { UserProfile } from './userService';

export type {
  BahiBook,
  BahiEntry,
  RitualService,
  YajmanProfile,
  RitualBooking as HeritageRitualBooking,
  HeritageGuideProfile,
} from './heritageService';

export type {
  ServiceOffering,
  ServiceBooking,
  CustomerReview,
  ServiceProviderProfile,
} from './serviceProviderService';

export type {
  DocumentMaster,
  DocumentPage,
  DocumentSearchParams,
  DocumentSearchResponse,
  PaginationInfo,
  DocumentDetail,
  DocumentDetailSearchParams,
  DocumentDetailSearchResponse,
  DocumentAnnotation,
} from './documentMasterService';

export type {
  HeritageUser,
  HeritageUserListResponse,
  HeritageUserLookupResponse,
  HeritageUserLookupItem,
  HeritageUserSearchParams,
} from './heritageUserService';

export type {
  Location,
  LocationApiResponse,
  LocationListResponse,
  LocationLookupItem,
  LocationLookupResponse,
  LocationSearchParams,
} from './locationService';

export type {
  RitualCategory,
  RitualCategoryLookup,
  RitualType,
  RitualTypeLookup,
  RitualCategoriesApiResponse,
  RitualCategoriesLookupApiResponse,
  RitualTypesApiResponse,
  RitualTypesLookupApiResponse,
  RitualCategoriesSearchParams,
  RitualTypesSearchParams,
} from './ritualService';

export const initializeApiServices = () => {};

export const APIUtils = {
  isAuthError: (error: any): boolean => {
    return error instanceof ApiError && (error.code === 401 || error.code === 403);
  },

  isNetworkError: (error: any): boolean => {
    return error instanceof ApiError && error.code >= 500;
  },

  getErrorMessage: (error: any): string => {
    if (error instanceof ApiError) {
      return error.message;
    }
    if (error instanceof Error) {
      return error.message;
    }
    return 'An unexpected error occurred';
  },

  createFormData: (data: Record<string, any>): FormData => {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      if (value instanceof File) {
        formData.append(key, value);
      } else if (Array.isArray(value)) {
        value.forEach((item, index) => {
          if (item instanceof File) {
            formData.append(`${key}[${index}]`, item);
          } else {
            formData.append(`${key}[${index}]`, JSON.stringify(item));
          }
        });
      } else if (typeof value === 'object' && value !== null) {
        formData.append(key, JSON.stringify(value));
      } else {
        formData.append(key, String(value));
      }
    });

    return formData;
  }
};

export default {
  user: { getProfile, updateProfile },
  heritage: heritageService,
  heritageUser: heritageUserService,
  location: locationService,
  ritual: ritualService,
  serviceProvider: serviceProviderService,
  documentMaster: documentMasterService,
  client: apiClient,
  utils: APIUtils,
  initialize: initializeApiServices,
};
