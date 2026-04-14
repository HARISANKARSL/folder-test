import { apiClient } from './base';
import { User } from '@/contexts/AuthContext';

export interface UserProfile extends User {
  familyTreeId?: string;
  preferences: {
    notifications: boolean;
    privacy: 'public' | 'family' | 'private';
    language: string;
  };
  stats: {
    familyMembers: number;
    memories: number;
    rituals: number;
  };
}

// Profile picture upload response
export interface ProfilePictureUploadResponse {
  status: string;
  message: string;
  data: {
    fileUrl: string;
    thumbnailUrl: string;
    fileKey: string;
    thumbnailKey: string;
    fileSize: number;
    contentType: string;
  };
  timestamp: string;
}

export const getProfile = async () => {
  try {
    const response = await apiClient.get('/api/v1/profile/me');
    return response?.data;
  } catch (error) {
    return null;
  }
};

export const updateProfile = async (profileData: any, userId: string, userRole?: string) => {
  try {
    const commonFields: any = {
      email: profileData.email,
      firstName: profileData.firstName,
      middleName: profileData.middleName || "",
      lastName: profileData.lastName
    };

    if (profileData.profilePicKey) {
      commonFields.profilePicKey = profileData.profilePicKey;
    }
    if (profileData.profilePicThumbNailKey) {
      commonFields.profilePicThumbNailKey = profileData.profilePicThumbNailKey;
    }

    const requestBody: any = {
      commonFields
    };

    if (profileData.religion) {
      requestBody.religion = profileData.religion;
    }

    // Determine the correct endpoint based on user role
    const roleLower = userRole?.toLowerCase() || '';
    const isHeritageGuide = roleLower === 'heritage_guide' || roleLower === 'heritage-guide';
    const isServiceProvider = roleLower === 'service-provider' || roleLower === 'service_provider' || roleLower === 'heritage_service_provider';

    let endpoint: string;
    if (isServiceProvider) {
      endpoint = `/config/config/heritage-service-provider/profile/${userId}`;
    } else if (isHeritageGuide) {
      endpoint = `/config/config/heritage-guide/profile/${userId}`;
    } else {
      endpoint = `/config/config/heritage-users/profile/${userId}`;
    }

    const response = await apiClient.put(endpoint, requestBody);

    const isSuccess = response?.success === true || response?.data?.status === "SUCCESS";

    return {
      success: isSuccess,
      status: 200,
      data: response?.data,
      message: response?.message || response?.data?.message
    };
  } catch (error: any) {
    return {
      success: false,
      status: error?.response?.status || 500,
      message: error?.response?.data?.message || 'Failed to update profile',
      validationErrors: error?.response?.data?.validationErrors || null
    };
  }
};

// Upload profile picture
export const uploadProfilePicture = async (erpUserId: string, file: File): Promise<{
  success: boolean;
  data?: ProfilePictureUploadResponse['data'];
  message?: string;
}> => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<ProfilePictureUploadResponse>(
      `/config/config/file/upload/profile-picture/${erpUserId}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    const isSuccess = response?.data?.status === "SUCCESS";

    return {
      success: isSuccess,
      data: response?.data?.data,
      message: response?.data?.message
    };
  } catch (error: any) {
    console.error('Error uploading profile picture:', error);
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to upload profile picture'
    };
  }
};
