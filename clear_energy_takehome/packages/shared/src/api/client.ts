import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type { ApiError } from '../types';

// ─── Base URL ────────────────────────────────────────────────────────────────
// On a physical device swap to your machine's LAN IP, e.g. http://192.168.1.x:4000
export const BASE_URL =
  typeof process !== 'undefined' && process.env['API_BASE_URL']
    ? process.env['API_BASE_URL']
    : 'https://modern-needles-watch.loca.lt';

// ─── Simple UUID v4 (no external dependency) ─────────────────────────────────
function uuidv4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ─── Axios instance ───────────────────────────────────────────────────────────
export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 5_000,
  headers: {
    'Content-Type': 'application/json',
    // Hardcoded userId placeholder (auth out of scope per brief)
    'X-User-Id': 'c-001',
  },
});

// ─── Request interceptor: idempotency key on mutating methods ────────────────
// Even though all current endpoints are GETs, the pattern is wired here so any
// future POST/PUT/PATCH/DELETE automatically gets an idempotency key.
const MUTATING_METHODS = new Set(['post', 'put', 'patch', 'delete']);

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const method = (config.method ?? '').toLowerCase();
  if (MUTATING_METHODS.has(method)) {
    config.headers['X-Idempotency-Key'] = uuidv4();
  }
  return config;
});

// ─── Response interceptor: normalise errors ───────────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const apiError: ApiError = {
      status: error.response?.status ?? null,
      message:
        error.response?.statusText ??
        error.message ??
        'An unexpected error occurred',
    };
    return Promise.reject(apiError);
  },
);
