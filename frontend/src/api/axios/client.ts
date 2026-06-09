import axios from 'axios';
import { API_BASE_URL } from '../../config/api';
import { logger } from '../../utils/logger';

export const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

logger.info(`[AxiosClient] Initialized with Base URL: ${API_BASE_URL}`);

export default client;
