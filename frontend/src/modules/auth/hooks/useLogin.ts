import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '../../../store/useAuthStore';
import secureStorage from '../../../utils/secureStorage';
import { STORAGE_KEYS } from '../../../constants/storage';
import { LoginInput } from '../schemas/auth.schemas';
import { getErrorMessage } from '../../../utils/errorHandler';
import { logger } from '../../../utils/logger';
import { IUser, ITokens } from '../../../types/auth.types';
import authService from '../../../api/services/auth.service';

export const useLogin = () => {
  const setCredentials = useAuthStore((state) => state.setCredentials);

  const mutation = useMutation({
    mutationFn: async (data: LoginInput) => {
      logger.info(`[useLogin] Requesting authentication session for ${data.email}...`);
      const response = await authService.login(data);
      return response.data;
    }
  });

  const handleLogin = async (data: LoginInput) => {
    try {
      const authData = await mutation.mutateAsync(data);
      const { user, tokens } = authData;

      // 1. Store Refresh Token in OS SecureStore safely
      await secureStorage.set(STORAGE_KEYS.REFRESH_TOKEN, tokens.refreshToken);
      logger.info('[useLogin] Refresh token successfully saved in SecureStore.');

      logger.info(`[useLogin] Login session ready. Welcome, ${user.name}!`);

      return { success: true, user, tokens };
    } catch (error) {
      const errorMsg = getErrorMessage(error);
      logger.info('[useLogin] Authentication request failed', errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const commitLogin = (user: IUser, tokens: ITokens) => {
    setCredentials(user, tokens);
    logger.info(`[useLogin] Credentials committed to Zustand. Navigator will transition.`);
  };

  return {
    login: handleLogin,
    commitLogin,
    isLoading: mutation.isPending,
  };
};

export default useLogin;
