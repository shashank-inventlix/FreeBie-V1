import { useMutation } from '@tanstack/react-query';
import { SignupInput } from '../schemas/auth.schemas';
import { classifyError } from '../../../utils/errorHandler';
import { logger } from '../../../utils/logger';
import authService from '../../../api/services/auth.service';

export interface SignupResult {
  success: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}

export const useSignup = () => {
  const mutation = useMutation({
    mutationFn: async (payload: { name: string; email: string; password: string }) => {
      const response = await authService.signup(payload);
      return response;
    }
  });

  const handleSignup = async (data: SignupInput): Promise<SignupResult> => {
    try {
      logger.info(`[useSignup] Registering account for ${data.email}...`);
      const payload = {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
      };

      const response = await mutation.mutateAsync(payload);
      logger.info(`[useSignup] Account registration success: ${response.message}`);

      return { success: true, message: response.message };
    } catch (error) {
      const classified = classifyError(error);
      logger.error('[useSignup] Account registration failed', classified);

      if (classified.isNetworkError) {
        return {
          success: false,
          error: 'Unable to connect to the server. Check your internet and try again.',
        };
      }

      if (classified.isTimeoutError) {
        return {
          success: false,
          error: 'Request timed out. Please try again.',
        };
      }

      if (classified.statusCode === 429) {
        return {
          success: false,
          error: 'Too many signup attempts. Please wait a moment and try again.',
        };
      }

      if (classified.isServerError) {
        return {
          success: false,
          error: 'Server error. Please try again later.',
        };
      }

      if (classified.isValidationError && classified.fieldErrors) {
        return {
          success: false,
          error: classified.message,
          fieldErrors: classified.fieldErrors,
        };
      }

      return {
        success: false,
        error: classified.message || 'Registration failed. Please try again.',
      };
    }
  };

  return {
    signup: handleSignup,
    isLoading: mutation.isPending,
  };
};

export default useSignup;
