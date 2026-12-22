import axios from 'axios';
import { API_ENDPOINTS, APP_ROUTES } from '@/src/constants';
import {
  isTokenExpired,
  isUserMarkedLoggedIn,
  makeSessionRefresh,
  setLoggedInFlag,
} from './auth-functions';
import { notifyUnauthorized } from './auth-listeners';
import { API_BASE_URL, NODE_ENV } from './env';
import tokenStorage from './token-storage';

const SKIP_REFRESH_PATHS: string[] = [
  API_ENDPOINTS.AUTH.LOGIN,
  API_ENDPOINTS.AUTH.REGISTER_CUSTOMER,
  API_ENDPOINTS.AUTH.REGISTER_SELLER,
  API_ENDPOINTS.AUTH.REFRESH,
  API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
  API_ENDPOINTS.AUTH.RESET_PASSWORD,
  API_ENDPOINTS.AUTH.LOGOUT,
];

function shouldSkipRefresh(url?: string): boolean {
  if (!url) {
    return false;
  }
  return SKIP_REFRESH_PATHS.some((path) => url.includes(path));
}

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

const baseAxios = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

axiosInstance.interceptors.request.use(
  async (req) => {
    if (
      NODE_ENV === 'production' &&
      typeof navigator !== 'undefined' &&
      !navigator.onLine
    ) {
      return Promise.reject({
        isNetworkError: true,
        message: 'NO_INTERNET_CONNECTION',
      });
    }

    req.withCredentials = true;

    let accessToken = tokenStorage.getToken();
    const loggedIn = isUserMarkedLoggedIn();

    if (!loggedIn || shouldSkipRefresh(req.url)) {
      if (accessToken && req.url?.includes('/logout')) {
        req.headers.Authorization = `Bearer ${accessToken}`;
      }
      return req;
    }

    if (!accessToken || isTokenExpired(accessToken)) {
      try {
        if (!isRefreshing) {
          isRefreshing = true;
          refreshPromise = makeSessionRefresh(accessToken).finally(() => {
            isRefreshing = false;
            refreshPromise = null;
          });
        }
        accessToken = await refreshPromise;
      } catch (error) {
        return Promise.reject(error);
      }
    }

    if (accessToken) {
      req.headers.Authorization = `Bearer ${accessToken}`;
    }

    return req;
  },
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url as string | undefined;

    if (status === 401 && !shouldSkipRefresh(requestUrl)) {
      tokenStorage.clearAll();
      setLoggedInFlag(false);
      notifyUnauthorized();
      if (
        typeof window !== 'undefined' &&
        window.location.pathname !== APP_ROUTES.LOGIN
      ) {
        window.location.replace(APP_ROUTES.LOGIN);
      }
    }

    return Promise.reject(error);
  },
);

export { axiosInstance, baseAxios };
export default axiosInstance;
