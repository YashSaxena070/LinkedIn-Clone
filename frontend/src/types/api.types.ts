/**
 * Matches backend ApiError class across userService, postsService, and ConnectionsService:
 * { timeStamp: LocalDateTime, error: String, statusCode: HttpStatus }
 */
export interface BackendApiError {
  timeStamp?: string;
  error?: string;
  message?: string;
  statusCode?: string | number;
}

export interface ParsedApiError {
  message: string;
  statusCode?: number;
  raw?: BackendApiError;
}

