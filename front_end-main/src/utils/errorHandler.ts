/**
 * Utility function to extract user-friendly error messages from API responses
 * Handles different error response formats from the backend
 */
export const extractErrorMessage = (error: any, defaultMessage: string = 'An error occurred'): string => {
  // Log the full error for debugging
  console.error('Error details:', error);
  
  // If error response exists
  if (error?.response?.data?.detail) {
    const detail = error.response.data.detail;
    
    // Handle string detail
    if (typeof detail === 'string') {
      return detail;
    }
    
    // Handle array of validation errors
    if (Array.isArray(detail)) {
      return detail
        .map(err => {
          if (typeof err === 'string') return err;
          return err.msg || err.message || 'Validation error';
        })
        .join(', ');
    }
    
    // Handle single validation error object
    if (typeof detail === 'object' && detail !== null) {
      return detail.msg || detail.message || 'Validation error';
    }
  }
  
  // Handle direct error message
  if (error?.message && typeof error.message === 'string') {
    return error.message;
  }
  
  // Handle response status text
  if (error?.response?.statusText) {
    return error.response.statusText;
  }
  
  // Return default message
  return defaultMessage;
};

/**
 * Utility function to handle API errors consistently
 * Returns a formatted error message suitable for display to users
 */
export const handleApiError = (error: any, context: string = 'operation'): string => {
  const baseMessage = `Failed to ${context}. Please try again.`;
  return extractErrorMessage(error, baseMessage);
};
