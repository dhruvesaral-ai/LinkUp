import { apiOrigin } from './config';

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

export class ApiError extends Error {
  constructor(public status: number, message: string, public code?: string) {
    super(message);
  }
}

export async function request<T>(
  path: string,
  method: HttpMethod,
  body?: unknown,
  token?: string,
): Promise<T> {
  if (!apiOrigin) {
    throw new Error('Set the backend URL in src/services/config.ts.');
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  const multipart = body instanceof FormData;
  if (body !== undefined && !multipart) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), multipart ? 30_000 : 12_000);
  try {
    const response = await fetch(apiOrigin + path, {
      method,
      headers,
      body: multipart ? body : JSON.stringify(body),
      signal: controller.signal,
    });
    if (response.status === 204) return undefined as T;

    const result = await response.json().catch(() => null);
    if (!response.ok) {
      throw new ApiError(
        response.status,
        result?.error ?? 'Request failed.',
        result?.code,
      );
    }
    return result as T;
  } finally {
    clearTimeout(timeout);
  }
}

export function createApiMethods(send: typeof request) {
  return {
    get: <T>(path: string) => send<T>(path, 'GET'),
    post: <T>(path: string, body?: unknown) => send<T>(path, 'POST', body),
    patch: <T>(path: string, body: unknown) => send<T>(path, 'PATCH', body),
    put: <T>(path: string, body: unknown) => send<T>(path, 'PUT', body),
    delete: <T>(path: string, body?: unknown) => send<T>(path, 'DELETE', body),
  };
}

export const apiMethods = createApiMethods(request);
