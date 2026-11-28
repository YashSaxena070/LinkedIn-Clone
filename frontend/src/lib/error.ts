import axios from 'axios';
import type { BackendApiError, ParsedApiError } from '@/types/api.types';

export function parseApiError(error: unknown): ParsedApiError {
  if (axios.isAxiosError(error)) {
    const statusCode = error.response?.status;
    const data = error.response?.data as BackendApiError | string | undefined;

    if (typeof data === 'string' && data.trim().length > 0) {
      try {
        const parsed = JSON.parse(data) as BackendApiError;
        if (parsed.error || parsed.message) {
          return {
            message: parsed.error || parsed.message || 'Request failed',
            statusCode,
            raw: parsed,
          };
        }
      } catch {
        return { message: data.trim(), statusCode };
      }
    }

    if (data && typeof data === 'object') {
      const msg = data.error || data.message;
      if (msg) {
        return { message: msg, statusCode, raw: data };
      }
    }

    if (statusCode === 401) {
      return {
        message: 'Your session is invalid or expired. Please sign in again.',
        statusCode,
      };
    }

    if (statusCode === 404) {
      return { message: 'Requested resource was not found.', statusCode };
    }

    if (statusCode === 502 || statusCode === 503 || statusCode === 504) {
      return {
        message:
          'API Gateway or downstream microservice is temporarily unavailable. Ensure backend services are running.',
        statusCode,
      };
    }

    if (!error.response) {
      return {
        message:
          'Cannot reach API Gateway. Verify the gateway is running and VITE_API_BASE_URL is configured.',
      };
    }

    return {
      message: error.message || 'An unexpected network error occurred.',
      statusCode,
    };
  }

  if (error instanceof Error) {
    return { message: error.message };
  }

  return { message: 'An unexpected error occurred.' };
}

