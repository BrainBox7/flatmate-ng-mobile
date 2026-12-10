import { API_URL } from './config';

export class ApiError extends Error {
  status: number; 
  fieldErrors: Record<string, string>; 

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function userMessage(e: unknown): string {
  if (!(e instanceof ApiError)) return 'Something went wrong. Please try again.';
  if (e.status === 0) return e.message; 
  if (e.status === 401) return 'Your session has expired. Please log in again.';
  if (e.status === 403) return 'You are not allowed to do that.';
  if (e.status === 404) return 'We could not find that.';
  if (e.status >= 500) return 'The server had a problem. Please try again in a moment.';
  return e.message; 
}


let authToken: string | null = null;
export function setAuthToken(token: string | null) {
  authToken = token;
}


let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}


const TIMEOUT_MS = 60000; 

type Options = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown; 
  auth?: boolean; 
};

export async function http<T>(path: string, { method = 'GET', body, auth = true }: Options = {}): Promise<T> {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;

  const headers: Record<string, string> = { Accept: 'application/json' };
  
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  if (auth && authToken) headers.Authorization = `Bearer ${authToken}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (e) {
    // fetch only throws when the request never got an answer.
    if (e instanceof Error && e.name === 'AbortError') {
      throw new ApiError('The server is taking too long. It may be waking up. Try again.', 0);
    }
    throw new ApiError('No internet connection. Check your data or Wi-Fi and try again.', 0);
  } finally {
    clearTimeout(timer);
  }

  
  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text; 
    }
  }

  if (!response.ok) {
    if (response.status === 401 && auth && authToken) onUnauthorized?.();
    throw toApiError(response.status, data);
  }
  return unwrap<T>(data);
}


function toApiError(status: number, data: unknown): ApiError {
  let message = `Request failed (${status}).`;
  const fieldErrors: Record<string, string> = {};

  if (data && typeof data === 'object') {
    const d = data as Record<string, unknown>;
    if (typeof d.message === 'string') message = d.message;
    else if (typeof d.error === 'string') message = d.error;

    if (Array.isArray(d.errors)) {
      for (const item of d.errors as { field?: string; message?: string }[]) {
        if (item?.field && item.message) fieldErrors[item.field] = item.message;
      }
    } else if (d.errors && typeof d.errors === 'object') {
      for (const [field, value] of Object.entries(d.errors as Record<string, unknown>)) {
        fieldErrors[field] = Array.isArray(value) ? String(value[0]) : String(value);
      }
    }
  }
  return new ApiError(message, status, fieldErrors);
}


function unwrap<T>(body: unknown): T {
  if (body && typeof body === 'object' && 'data' in body) return (body as { data: T }).data;
  return body as T;
}


export function photosToFormData(uris: string[], field: string, extra: Record<string, string> = {}): FormData {
  const form = new FormData();
  uris.forEach((uri, index) => {
    const ext = (uri.split('.').pop() ?? 'jpg').toLowerCase().split('?')[0];
    const type = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    
    form.append(field, { uri, name: `photo-${index + 1}.${ext}`, type } as unknown as Blob);
  });
  for (const [key, value] of Object.entries(extra)) form.append(key, value);
  return form;
}
