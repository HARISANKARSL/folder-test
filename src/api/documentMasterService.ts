/**
 * Document Master service API functions
 * Handles document search, management, and related operations
 */

import { apiClient, ApiResponse } from './base';

// Document Master specific interfaces
export interface DocumentPage {
  image_name: string;
  s3_image_url: string;
  s3_thumb_url: string;
  type: string;
  _id: string;
}

export interface DocumentMaster {
  _id: string;
  document_name: string;
  zip_name: string;
  type: string;
  status: 'Processing' | 'Processed' | 'Completed' | 'Failed';
  feature: string;
  purohit_id: string;
  pages: DocumentPage[];
  createdAt: string;
  updatedAt: string;
  score?: number;
}

export interface DocumentSearchParams {
  q?: string; // Wildcard search query
  purohit_id?: string;
  feature?: string;
  fields?: string;
  limit?: number;
  page?: number;
  status?: string;
  district?: string;
  village?: string;
  caste?: string;
  gotra?: string;
}

export interface PaginationInfo {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  offset: number;
  hasNext: boolean;
  hasPrevious: boolean;
  // New fields from updated API
  totalGroups?: number;
  totalDocuments?: number;
  groupsPerPage?: number;
  docsPerGroup?: number;
}

export interface DocumentSearchResponse {
  success: boolean;
  query?: string;
  fields?: string[];
  pagination: PaginationInfo;
  results: DocumentMaster[];
}

// Document Detail specific interfaces - matches document-detail/search/wildcard response
export interface DocumentDetail {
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
  village_city: string; // API returns village_city, not just village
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
  score?: number;
  // New fields for text-type documents
  type?: string; // 'text' | 'image' - default is image
  data?: string; // Text content when type is 'text'
}

export interface DocumentAnnotation {
  id: string;
  type: string;
  coordinates: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  data: any;
  createdBy?: string;
  createdAt?: string;
}

export interface DocumentDetailSearchParams {
  q?: string; // Wildcard search query (typically master_id)
  purohit_id?: string;
  feature?: string;
  fields?: string;
  master_id?: string;
  limit?: number;
  page?: number;
}

// Filter search params for advanced filtering
export interface DocumentDetailFilterParams {
  purohit_id?: string;
  master_id?: string; // Book ID when searching within a specific book
  district?: string;
  village?: string;
  gotra?: string;
  caste?: string;
  sub_caste?: string;
  ritual_name_1?: string;
  given_name?: string;
  surname?: string;
  father_name?: string;
  grandfather_name?: string;
  date_of_ritual?: string;
  whose_ritual_1?: string;
  q?: string; // Wild search query
  limit?: number;
  page?: number;
  search_after?: string; // JSON string for cursor-based pagination (next page)
  search_before?: string; // JSON string for cursor-based pagination (previous page)
}

// Grouped search result (backend now groups by page)
export interface GroupedDocumentResult {
  image_no: string; // Page identifier
  documents: DocumentDetail[]; // All records found on this page (length = highlight count)
}

export interface DocumentDetailSearchResponse {
  success: boolean;
  query?: string;
  fields?: string[];
  filters?: Record<string, any>;
  pagination: PaginationInfo;
  results?: DocumentDetail[]; // Legacy format (for backward compatibility)
  groupedResults?: GroupedDocumentResult[]; // New grouped format
  nextSearchAfter?: { image_no: string }; // Cursor for next page
  previousSearchAfter?: { image_no: string }; // Cursor for previous page
}

// Response for filter search that returns unique book names
export interface UniqueDocumentInfo {
  document_name: string;
  master_id: string;
  total_pages: number;
}

export interface DocumentFilterBooksResponse {
  success: boolean;
  query?: string | null;
  filters?: Record<string, any>;
  pagination: {
    totalGroups: number;
    totalDocuments: number;
    groupsPerPage: number;
    docsPerGroup: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
  uniqueDocumentNames: UniqueDocumentInfo[];
  nextSearchAfter?: any;
  previousSearchAfter?: any;
}

// Document Master Service Class
class DocumentMasterService {
  private readonly baseEndpoint = '/document/document-master';
  private readonly detailEndpoint = '/document/document-detail';

  /**
   * Search documents using wildcard search
   * @param params - Search parameters including purohit_id, query, filters, pagination
   */
  async searchDocuments(params: DocumentSearchParams): Promise<ApiResponse<DocumentSearchResponse>> {
    const queryParams = new URLSearchParams();

    // Always add 'q' parameter (API requires it, even if empty)
    queryParams.append('q', params.q ?? '');
    if (params.purohit_id) queryParams.append('purohit_id', params.purohit_id);
    if (params.feature) queryParams.append('feature', params.feature);
    if (params.fields) queryParams.append('fields', params.fields);
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.status) queryParams.append('status', params.status);
    if (params.district) queryParams.append('district', params.district);
    if (params.village) queryParams.append('village', params.village);
    if (params.caste) queryParams.append('caste', params.caste);
    if (params.gotra) queryParams.append('gotra', params.gotra);

    const url = `${this.baseEndpoint}/search/wildcard?${queryParams.toString()}`;
    return apiClient.get(url);
  }

  /**
   * Get a specific document by ID
   * @param documentId - The document ID
   */
  async getDocumentById(documentId: string): Promise<ApiResponse<DocumentMaster>> {
    return apiClient.get(`${this.baseEndpoint}/${documentId}`);
  }

  /**
   * Get documents by purohit ID
   * @param purohitId - The purohit/guide ID
   * @param page - Page number for pagination
   * @param limit - Number of items per page
   */
  async getDocumentsByPurohitId(
    purohitId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<ApiResponse<DocumentSearchResponse>> {
    return this.searchDocuments({
      purohit_id: purohitId,
      feature: 'bahi',
      limit,
      page
    });
  }

  /**
   * Search documents by status
   * @param purohitId - The purohit/guide ID
   * @param status - Document status (Processing, Completed, Failed)
   * @param page - Page number for pagination
   * @param limit - Number of items per page
   */
  async searchByStatus(
    purohitId: string,
    status: string,
    page: number = 1,
    limit: number = 50
  ): Promise<ApiResponse<DocumentSearchResponse>> {
    return this.searchDocuments({
      purohit_id: purohitId,
      feature: 'bahi',
      fields: 'status',
      status,
      limit,
      page
    });
  }

  /**
   * Update document status
   * @param documentId - The document ID
   * @param status - New status
   */
  async updateDocumentStatus(
    documentId: string,
    status: string
  ): Promise<ApiResponse<DocumentMaster>> {
    return apiClient.patch(`${this.baseEndpoint}/${documentId}/status`, { status });
  }

  /**
   * Delete a document
   * @param documentId - The document ID
   */
  async deleteDocument(documentId: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`${this.baseEndpoint}/${documentId}`);
  }

  // ==================== Document Detail Methods ====================

  /**
   * Search document details (pages) using wildcard search
   * @param params - Search parameters including master_id, purohit_id, filters, pagination
   */
  async searchDocumentDetails(params: DocumentDetailSearchParams): Promise<ApiResponse<DocumentDetailSearchResponse>> {
    const queryParams = new URLSearchParams();

    if (params.q) queryParams.append('q', params.q);
    if (params.purohit_id) queryParams.append('purohit_id', params.purohit_id);
    if (params.feature) queryParams.append('feature', params.feature);
    if (params.fields) queryParams.append('fields', params.fields);
    if (params.master_id) queryParams.append('master_id', params.master_id);
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.page) queryParams.append('page', params.page.toString());

    return apiClient.get(`${this.detailEndpoint}/search/wildcard?${queryParams.toString()}`);
  }

  /**
   * Get document details (pages) by master document ID
   * @param masterId - The master document ID
   * @param purohitId - The purohit/guide ID
   * @param page - Page number for pagination
   * @param limit - Number of items per page
   */
  async getDocumentDetailsByMasterId(
    masterId: string,
    purohitId: string,
    page: number = 1,
    limit: number = 25
  ): Promise<ApiResponse<DocumentDetailSearchResponse>> {
    return this.searchDocumentDetails({
      q: masterId,
      purohit_id: purohitId,
      feature: 'bahi',
      fields: 'master_id',
      limit,
      page
    });
  }

  /**
   * Get a specific document detail by ID
   * @param detailId - The document detail ID
   */
  async getDocumentDetailById(detailId: string): Promise<ApiResponse<DocumentDetail>> {
    return apiClient.get(`${this.detailEndpoint}/${detailId}`);
  }

  /**
   * Update document detail annotations
   * @param detailId - The document detail ID
   * @param annotations - Array of annotations
   */
  async updateDocumentDetailAnnotations(
    detailId: string,
    annotations: DocumentAnnotation[]
  ): Promise<ApiResponse<DocumentDetail>> {
    return apiClient.patch(`${this.detailEndpoint}/${detailId}/annotations`, { annotations });
  }

  /**
   * Add OCR text to document detail
   * @param detailId - The document detail ID
   * @param ocrText - OCR text content
   */
  async updateDocumentDetailOCR(
    detailId: string,
    ocrText: string
  ): Promise<ApiResponse<DocumentDetail>> {
    return apiClient.patch(`${this.detailEndpoint}/${detailId}/ocr`, { ocr_text: ocrText });
  }

  /**
   * Search document details using filter endpoint
   * This is the advanced filter search that supports multiple filter criteria
   * Endpoint: /document/document-detail/search/filter
   * @param params - Filter parameters including district, gotra, caste, etc.
   */
  async searchDocumentDetailsWithFilter(params: DocumentDetailFilterParams): Promise<ApiResponse<DocumentDetailSearchResponse>> {
    const queryParams = new URLSearchParams();

    if (params.purohit_id) queryParams.append('purohit_id', params.purohit_id);
    if (params.master_id) queryParams.append('master_id', params.master_id);
    if (params.district) queryParams.append('district', params.district);
    if (params.village) queryParams.append('village_city', params.village);
    if (params.gotra) queryParams.append('gotra', params.gotra);
    if (params.caste) queryParams.append('caste', params.caste);
    if (params.sub_caste) queryParams.append('sub_caste', params.sub_caste);
    if (params.ritual_name_1) queryParams.append('ritual_name_1', params.ritual_name_1);
    if (params.given_name) queryParams.append('given_name', params.given_name);
    if (params.surname) queryParams.append('surname', params.surname);
    if (params.father_name) queryParams.append('father_name', params.father_name);
    if (params.grandfather_name) queryParams.append('grandfather_name', params.grandfather_name);
    if (params.date_of_ritual) queryParams.append('date_of_ritual', params.date_of_ritual);
    if (params.whose_ritual_1) queryParams.append('whose_ritual_1', params.whose_ritual_1);
    if (params.q) queryParams.append('q', params.q);
    if (params.limit) queryParams.append('limit', params.limit.toString());
    // if (params.page) queryParams.append('page', params.page.toString());
    if (params.search_after) queryParams.append('search_after', params.search_after);
    if (params.search_before) queryParams.append('search_before', params.search_before);

    return apiClient.get(`${this.detailEndpoint}/search/filter?${queryParams.toString()}`);
  }

  /**
   * Search within a specific book (by master_id) with filters
   * @param bookId - The book/master document ID
   * @param purohitId - The purohit/guide ID
   * @param filters - Additional filter criteria
   * @param page - Page number for pagination
   * @param limit - Number of items per page
   */
  async searchInBook(
    bookId: string,
    purohitId: string,
    filters: Partial<DocumentDetailFilterParams> = {},
    page: number = 1,
    limit: number = 25
  ): Promise<ApiResponse<DocumentDetailSearchResponse>> {
    return this.searchDocumentDetailsWithFilter({
      ...filters,
      master_id: bookId,
      purohit_id: purohitId,
      limit,
      page
    });
  }

  /**
   * Search for books matching filter criteria (returns unique book names)
   * This is used when only filters are applied (no search query)
   * Returns list of books that match the filter criteria
   * @param params - Filter parameters including district, gotra, caste, etc.
   */
  async searchBooksWithFilter(params: DocumentDetailFilterParams): Promise<ApiResponse<DocumentFilterBooksResponse>> {
    const queryParams = new URLSearchParams();

    if (params.purohit_id) queryParams.append('purohit_id', params.purohit_id);
    if (params.district) queryParams.append('district', params.district);
    if (params.village) queryParams.append('village_city', params.village);
    if (params.gotra) queryParams.append('gotra', params.gotra);
    if (params.caste) queryParams.append('caste', params.caste);
    if (params.sub_caste) queryParams.append('sub_caste', params.sub_caste);
    if (params.given_name) queryParams.append('given_name', params.given_name);
    if (params.surname) queryParams.append('surname', params.surname);
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.search_after) queryParams.append('search_after', params.search_after);
    if (params.search_before) queryParams.append('search_before', params.search_before);

    return apiClient.get(`${this.detailEndpoint}/search/filter?${queryParams.toString()}`);
  }

  /**
   * Wildcard search across all books or within a specific book
   * Returns results with book name and page number for navigation
   * @param query - Search query
   * @param purohitId - The purohit/guide ID
   * @param bookId - Optional book ID to limit search to specific book
   * @param page - Page number for pagination
   * @param limit - Number of items per page
   */
  async wildcardSearchWithBookInfo(
    query: string,
    purohitId: string,
    bookId?: string,
    page: number = 1,
    limit: number = 25
  ): Promise<ApiResponse<DocumentDetailSearchResponse>> {
    const params: DocumentDetailSearchParams = {
      q: query,
      purohit_id: purohitId,
      feature: 'bahi',
      limit,
      page
    };

    if (bookId) {
      params.master_id = bookId;
    }

    return this.searchDocumentDetails(params);
  }

  // ==================== Document Detail Create Methods ====================

  /**
   * Create a new document detail entry
   * Endpoint: /document/document-detail/create (POST)
   * Used for adding text data from audio conversion, handwritten text, or filter keywords
   * @param data - The document detail data to create
   */
  async createDocumentDetail(data: CreateDocumentDetailParams): Promise<ApiResponse<DocumentDetail>> {
    return apiClient.post(`${this.detailEndpoint}/create`, data);
  }
}

// Create document detail request params
export interface CreateDocumentDetailParams {
  master_id: string;      // Book/document master ID
  district?: string;      // District name
  village?: string;       // Village name (maps to village_city in API)
  caste?: string;         // Caste
  sub_caste?: string;     // Sub-caste
  data?: string;          // Text data (from audio, handwritten text, or keywords)
  type?: string;          // Type of data: 'text' for text entries
}

// Export singleton instance
export const documentMasterService = new DocumentMasterService();
export default documentMasterService;
