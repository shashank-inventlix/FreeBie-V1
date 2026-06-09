import React, { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../api/queryClient';
import { ThemeProvider } from '../theme';
import { initializeAxiosInterceptors } from '../api/axios/init';
import { logger } from '../utils/logger';

interface AppProvidersProps {
  children: React.ReactNode;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
  useEffect(() => {
    logger.info('[AppProviders] Bootstrapping premium API interceptors...');
    initializeAxiosInterceptors();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        {children}
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default AppProviders;
