import { apiClient } from './base';

export const getGenders = async (): Promise<any[]> => {
  try {
    const response = await apiClient.get('/api/v1/master-data/gender');
    if (Array.isArray(response?.data)) {
      return response.data;
    }
    return [];
  } catch (error) {
    return [];
  }
};

export const getReligions = async (): Promise<any[]> => {
  try {
    const response = await apiClient.get('/api/v1/master-data/religion');
    if (Array.isArray(response?.data)) {
      return response.data;
    }
    return [];
  } catch (error) {
    return [];
  }
};

export const getStates = async (): Promise<any[]> => {
  try {
    const response = await apiClient.get('/api/v1/master-data/states');
    if (Array.isArray(response?.data)) {
      return response.data;
    }
    return [];
  } catch (error) {
    console.error('Error fetching states:', error);
    return [];
  }
};

export const getDistricts = async (stateCode: string): Promise<any[]> => {
  try {
    const response = await apiClient.get(`/api/v1/master-data/districts?stateCode=${stateCode}`);
    if (Array.isArray(response?.data)) {
      return response.data;
    }
    return [];
  } catch (error) {
    console.error('Error fetching districts:', error);
    return [];
  }
};

export const getCastes = async (): Promise<any[]> => {
  try {
    const response = await apiClient.get('/api/v1/master-data/castes');
    if (Array.isArray(response?.data)) {
      return response.data;
    }
    return [];
  } catch (error) {
    console.error('Error fetching castes:', error);
    return [];
  }
};

export const getCountries = async (): Promise<any[]> => {
  try {
    const response = await apiClient.get('/api/v1/master-data/countries');
    if (Array.isArray(response?.data)) {
      return response.data;
    }
    return [];
  } catch (error) {
    console.error('Error fetching countries:', error);
    return [];
  }
};

export const getGotras = async (): Promise<any[]> => {
  try {
    const response = await apiClient.get('/api/v1/master-data/gotras');
    if (Array.isArray(response?.data)) {
      return response.data;
    }
    return [];
  } catch (error) {
    console.error('Error fetching gotras:', error);
    return [];
  }
};

export const getPrivacyLevels = async (): Promise<any[]> => {
  try {
    const response = await apiClient.get('/api/v1/master-data/privacy-levels');
    if (Array.isArray(response?.data)) {
      return response.data;
    }
    return [];
  } catch (error) {
    console.error('Error fetching privacy levels:', error);
    return [];
  }
};