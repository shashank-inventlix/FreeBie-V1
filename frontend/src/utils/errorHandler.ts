import axios, { AxiosError } from "axios";
import { logger } from "./logger";

export interface AppError {
  message: string;
  statusCode: number;
  isNetworkError: boolean;
  isTimeoutError: boolean;
  isAuthError: boolean;
  isValidationError: boolean;
  isServerError: boolean;
  fieldErrors?: Record<string, string>;
}

interface FetchBaseQueryError {
  status?: number;
  data?: {
    message?: string;
    errors?: Array<{ field?: string; message: string }>;
  };
}

function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return (
    typeof error === 'object' &&
    error !== null &&
    ('status' in error || 'data' in error)
  );
}

function classifyFetchBaseQueryError(error: FetchBaseQueryError): AppError {
  const status = error.status ?? 0;
  const data = error.data;
  const serverMessage = data?.message || 'An error occurred.';

  if (status === 400 || status === 422) {
    const fieldErrors: Record<string, string> = {};
    if (data?.errors && Array.isArray(data.errors)) {
      data.errors.forEach((err) => {
        if (err.field) {
          fieldErrors[err.field] = err.message;
        }
      });
    }
    return {
      message: serverMessage,
      statusCode: status,
      isNetworkError: false,
      isTimeoutError: false,
      isAuthError: false,
      isValidationError: true,
      isServerError: false,
      fieldErrors: Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
    };
  }

  if (status === 429) {
    return {
      message: 'Too many requests. Please wait a moment and try again.',
      statusCode: status,
      isNetworkError: false,
      isTimeoutError: false,
      isAuthError: false,
      isValidationError: false,
      isServerError: false,
    };
  }

  if (status >= 500) {
    return {
      message: 'Server error. Please try again later.',
      statusCode: status,
      isNetworkError: false,
      isTimeoutError: false,
      isAuthError: false,
      isValidationError: false,
      isServerError: true,
    };
  }

  if (status === 0 || !status) {
    return {
      message: 'Unable to connect to server. Please check your internet connection.',
      statusCode: 0,
      isNetworkError: true,
      isTimeoutError: false,
      isAuthError: false,
      isValidationError: false,
      isServerError: false,
    };
  }

  if (status === 401 || status === 403) {
    return {
      message: serverMessage,
      statusCode: status,
      isNetworkError: false,
      isTimeoutError: false,
      isAuthError: true,
      isValidationError: false,
      isServerError: false,
    };
  }

  return {
    message: serverMessage,
    statusCode: status,
    isNetworkError: false,
    isTimeoutError: false,
    isAuthError: false,
    isValidationError: false,
    isServerError: false,
  };
}

export function classifyError(error: unknown): AppError {
  if (isFetchBaseQueryError(error)) {
    return classifyFetchBaseQueryError(error);
  }

  if (axios.isAxiosError(error)) {
    return classifyAxiosError(error);
  }

  if (error instanceof Error) {
    return {
      message: error.message || "An unexpected error occurred.",
      statusCode: 0,
      isNetworkError: false,
      isTimeoutError: false,
      isAuthError: false,
      isValidationError: false,
      isServerError: false,
    };
  }

  return {
    message: "An unexpected error occurred. Please try again.",
    statusCode: 0,
    isNetworkError: false,
    isTimeoutError: false,
    isAuthError: false,
    isValidationError: false,
    isServerError: false,
  };
}

function classifyAxiosError(error: AxiosError<any>): AppError {
  if (error.code === "ECONNABORTED") {
    return {
      message: "Request timed out. Please check your connection and try again.",
      statusCode: 0,
      isNetworkError: false,
      isTimeoutError: true,
      isAuthError: false,
      isValidationError: false,
      isServerError: false,
    };
  }

  if (!error.response) {
    return {
      message: "Unable to connect to server. Please check your internet connection.",
      statusCode: 0,
      isNetworkError: true,
      isTimeoutError: false,
      isAuthError: false,
      isValidationError: false,
      isServerError: false,
    };
  }

  const { status, data } = error.response;
  const serverMessage = data?.message || "An error occurred.";

  if (status === 401 || status === 403) {
    return {
      message: serverMessage,
      statusCode: status,
      isNetworkError: false,
      isTimeoutError: false,
      isAuthError: true,
      isValidationError: false,
      isServerError: false,
    };
  }

  if (status === 400 || status === 422) {
    const fieldErrors: Record<string, string> = {};
    if (data?.errors && Array.isArray(data.errors)) {
      data.errors.forEach((err: { field?: string; message: string }) => {
        if (err.field) {
          fieldErrors[err.field] = err.message;
        }
      });
    }
    return {
      message: serverMessage,
      statusCode: status,
      isNetworkError: false,
      isTimeoutError: false,
      isAuthError: false,
      isValidationError: true,
      isServerError: false,
      fieldErrors: Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
    };
  }

  if (status === 429) {
    return {
      message: "Too many requests. Please wait a moment and try again.",
      statusCode: status,
      isNetworkError: false,
      isTimeoutError: false,
      isAuthError: false,
      isValidationError: false,
      isServerError: false,
    };
  }

  if (status >= 500) {
    return {
      message: "Server error. Our team has been notified. Please try again later.",
      statusCode: status,
      isNetworkError: false,
      isTimeoutError: false,
      isAuthError: false,
      isValidationError: false,
      isServerError: true,
    };
  }

  return {
    message: serverMessage,
    statusCode: status,
    isNetworkError: false,
    isTimeoutError: false,
    isAuthError: false,
    isValidationError: false,
    isServerError: false,
  };
}

export function getErrorMessage(error: unknown): string {
  const classified = classifyError(error);
  if (classified.isAuthError || classified.isValidationError || classified.statusCode === 429) {
    logger.info("[ErrorHandler]", { ...classified });
  } else {
    logger.error("[ErrorHandler]", { ...classified });
  }
  return classified.message;
}

export default { classifyError, getErrorMessage };
