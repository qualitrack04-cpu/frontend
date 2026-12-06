import { InFlightRequests } from './in_flight_requests';
import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { translateBackendMessage } from '../utils/backend_text';

import { API_BASE_URL } from './api_config';

const axios_instance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const referenceRequests = new InFlightRequests<unknown>();

export function getReferenceData<T>(
  url: string,
  signal?: AbortSignal
): Promise<T> {
  if (signal) {
    return axios_instance.get<T>(url, { signal })
      .then(response => response.data);
  }

  const token = localStorage.getItem('token');
  const baseURL = axios_instance.defaults.baseURL;

  const key = JSON.stringify([token, baseURL, url]);

  return referenceRequests.run(key, async () => {
    if (localStorage.getItem('token') !== token) {
      throw new axios.CanceledError('Session changed');
    }

    const response = await axios_instance.get<T>(url, { baseURL });

    if (localStorage.getItem('token') !== token) {
      throw new axios.CanceledError('Session changed');
    }

    return response.data;
  }).then(data => structuredClone(data) as T);
}


type RetryConfig = InternalAxiosRequestConfig & {
  _sessionToken?: string | null;
  _cacheBusted?: boolean;
};

axios_instance.interceptors.request.use((config) => {
  const requestConfig = config as RetryConfig;

  const method = config.method?.toLowerCase();
  if (method !== 'get' && method !== 'head') {
    referenceRequests.clear();
  }

  const token = localStorage.getItem('token');

  if (requestConfig._sessionToken === undefined) {
    requestConfig._sessionToken = token;
  }

  if (requestConfig._sessionToken !== token) {
    throw new axios.CanceledError('Session changed');
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Cegah browser disk/memory cache pada GET request di SPA
  // agar setiap refetch data selalu mendapatkan kondisi terkini dari backend
  if (config.method?.toLowerCase() === 'get') {
    config.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
    config.headers['Pragma'] = 'no-cache';
    config.headers['Expires'] = '0';

    // Tambahkan timestamp query parameter agar URL unik dan browser tidak pernah menyajikan dari cache
    if (!requestConfig._cacheBusted) {
      const separator = config.url?.includes('?') ? '&' : '?';
      config.url = `${config.url}${separator}_t=${Date.now()}`;
      requestConfig._cacheBusted = true;
    }
  }

  return config;
});

axios_instance.interceptors.response.use(
  (response) => {
    const method = response.config.method?.toLowerCase();
    if (method !== 'get' && method !== 'head') {
      referenceRequests.clear();
    }

    if (typeof response.data === 'string') {
      response.data = translateBackendMessage(response.data) || response.data;
    } else if (response.data && typeof response.data === 'object' && typeof (response.data as any).message === 'string') {
      (response.data as any).message = translateBackendMessage((response.data as any).message) || (response.data as any).message;
    }
    return response;
  },
  async (error: AxiosError) => {
    const failedMethod = error.config?.method?.toLowerCase();
    if (failedMethod && failedMethod !== 'get' && failedMethod !== 'head') {
      referenceRequests.clear();
    }

    if (error.response && typeof error.response.data === 'string') {
      error.response.data = translateBackendMessage(error.response.data) || error.response.data;
    } else if (error.response?.data && typeof error.response.data === 'object') {
      const data = error.response.data as Record<string, any>;
      if (typeof data.message === 'string') {
        data.message = translateBackendMessage(data.message) || data.message;
      }
      if (typeof data.title === 'string') {
        data.title = translateBackendMessage(data.title) || data.title;
      }
      if (typeof data.detail === 'string') {
        data.detail = translateBackendMessage(data.detail) || data.detail;
      }
      if (data.errors && typeof data.errors === 'object') {
        for (const key of Object.keys(data.errors)) {
          if (Array.isArray(data.errors[key])) {
            data.errors[key] = data.errors[key].map((m: any) =>
              typeof m === 'string' ? translateBackendMessage(m) || m : m
            );
          }
        }
      }
    }
    const config = error.config as RetryConfig | undefined;

    if (axios.isCancel(error) || config?.signal?.aborted) {
      return Promise.reject(error);
    }

    const sameSession =
      config !== undefined &&
      config._sessionToken === localStorage.getItem('token');

    const status = error.response?.status;
    const url = error.config?.url ?? '';

    const isAuthAttempt =
      url.includes('/login') || url.includes('/forgot-password');

    if (status === 401 && !isAuthAttempt && sameSession) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('fullName');
      window.dispatchEvent(new Event('qualitrack:session-changed'));

      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default axios_instance;