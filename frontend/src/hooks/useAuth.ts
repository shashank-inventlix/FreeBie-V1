import { useMemo } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { IUser, ITokens } from '../types/auth.types';

export const useAuth = () => {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.accessToken);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const memoizedUser = useMemo(() => user, [user]);

  const updateCredentials = (payload: { user: IUser; tokens: ITokens }) => {
    useAuthStore.getState().setCredentials(payload.user, payload.tokens);
  };

  const updateProfile = (updatedUser: IUser) => {
    useAuthStore.getState().setUser(updatedUser);
  };

  const logoutLocal = () => {
    useAuthStore.getState().clearCredentials();
  };

  return {
    user: memoizedUser,
    token,
    isAuthenticated,
    updateCredentials,
    updateProfile,
    logoutLocal,
  };
};

export default useAuth;
