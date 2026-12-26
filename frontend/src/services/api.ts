const DEFAULT_DEV_API_URL = 'http://localhost:5000/api';
const REQUEST_TIMEOUT_MS = 10000;
const LOOPBACK_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

function resolveApiUrl(): string {
  const configured: string | undefined = import.meta.env.VITE_API_URL;

  if (!configured) {
    if (import.meta.env.DEV) return DEFAULT_DEV_API_URL;
    throw new Error('VITE_API_URL is not set. Set it to the HTTPS address of the backend API.');
  }

  let url: URL;
  try {
    url = new URL(configured);
  } catch {
    throw new Error('VITE_API_URL is not a valid URL.');
  }

  const isHttps = url.protocol === 'https:';
  const isLoopback = url.protocol === 'http:' && LOOPBACK_HOSTS.includes(url.hostname);
  if (!isHttps && !isLoopback) {
    throw new Error('VITE_API_URL must use https (http is only allowed for localhost).');
  }

  return configured.replace(/\/+$/, '');
}

const API_URL = resolveApiUrl();

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  token?: string | null;
}

function toNetworkError(err: unknown): ApiError {
  if (err instanceof DOMException && err.name === 'AbortError') {
    return new ApiError('The request timed out. Please try again.', 0);
  }
  return new ApiError('Cannot reach the server. Please try again.', 0);
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    let response: Response;
    try {
      response = await fetch(`${API_URL}${path}`, {
        method: options.method ?? 'GET',
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });
    } catch (err) {
      throw toNetworkError(err);
    }

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw new ApiError(data?.message ?? 'Something went wrong', response.status);
    }
    if (data === null && response.status !== 204) {
      throw new ApiError('Invalid server response', response.status);
    }
    return data as T;
  } finally {
    clearTimeout(timer);
  }
}