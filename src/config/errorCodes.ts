// Centralized error code mapping for backend/frontend sync
export interface ErrorCode {
  code: string;
  message: string;
  status: number;
}

export const ERROR_CODES: ErrorCode[] = [
  // Authentication & Authorization
  { code: 'AUTH_001', message: 'Invalid email or password', status: 401 },
  { code: 'AUTH_002', message: 'Authentication token has expired', status: 401 },
  { code: 'AUTH_003', message: 'Authentication token is invalid', status: 401 },
  { code: 'AUTH_004', message: 'Unauthorized access to resource', status: 401 },
  { code: 'AUTH_005', message: 'Insufficient permissions for this operation', status: 403 },
  { code: 'AUTH_006', message: 'Account is locked due to security reasons', status: 423 },
  { code: 'AUTH_007', message: 'Account has been suspended', status: 423 },
  { code: 'AUTH_008', message: 'Email address not verified', status: 403 },
  { code: 'AUTH_009', message: 'Phone number not verified', status: 403 },

  // Validation Errors
  { code: 'VAL_001', message: 'Invalid input provided', status: 400 },
  { code: 'VAL_002', message: 'Required field is missing', status: 400 },
  { code: 'VAL_003', message: 'Invalid email format', status: 400 },
  { code: 'VAL_004', message: 'Invalid phone number format', status: 400 },
  { code: 'VAL_005', message: 'Password does not meet security requirements', status: 400 },
  { code: 'VAL_006', message: 'Invalid date format', status: 400 },
  { code: 'VAL_007', message: 'Invalid cultural or religious data', status: 400 },

  // Resource Not Found
  { code: 'RES_001', message: 'User not found', status: 404 },
  { code: 'RES_002', message: 'Family record not found', status: 404 },
  { code: 'RES_003', message: 'Heritage item not found', status: 404 },
  { code: 'RES_004', message: 'Content not found', status: 404 },
  { code: 'RES_005', message: 'Service not found', status: 404 },
  { code: 'RES_006', message: 'Booking not found', status: 404 },

  // Conflict/Duplicate
  { code: 'DUP_001', message: 'Email address already registered', status: 409 },
  { code: 'DUP_002', message: 'Phone number already registered', status: 409 },
  { code: 'DUP_003', message: 'Family name already exists in this lineage', status: 409 },
  { code: 'DUP_004', message: 'Booking time slot already taken', status: 409 },

  // Business Logic Errors
  { code: 'BIZ_001', message: 'Invalid family relationship', status: 422 },
  { code: 'BIZ_002', message: 'Invalid heritage ownership claim', status: 422 },
  { code: 'BIZ_003', message: 'Invalid booking time', status: 422 },
  { code: 'BIZ_004', message: 'Payment processing failed', status: 422 },
  { code: 'BIZ_005', message: 'Cultural or religious restriction violated', status: 422 },

  // System Errors
  { code: 'SYS_001', message: 'An unexpected error occurred', status: 500 },
  { code: 'SYS_002', message: 'Database connection error', status: 500 },
  { code: 'SYS_003', message: 'External service error', status: 500 },
  { code: 'SYS_004', message: 'File processing error', status: 500 },
  { code: 'SYS_005', message: 'Email service error', status: 500 },
  { code: 'SYS_006', message: 'SMS service error', status: 500 },
  { code: 'SYS_007', message: 'File storage service error', status: 500 },

  // Rate Limiting
  { code: 'RATE_001', message: 'Rate limit exceeded', status: 429 },
  { code: 'RATE_002', message: 'Too many login attempts', status: 429 },

  // Service Unavailable
  { code: 'SERV_001', message: 'Service temporarily unavailable', status: 503 },
  { code: 'SERV_002', message: 'System under maintenance', status: 503 },
];

// Utility to get error message by code
export function getErrorMessage(code: string): string {
  const found = ERROR_CODES.find(e => e.code === code);
  return found ? found.message : 'An unexpected error occurred';
}
