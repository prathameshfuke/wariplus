/**
 * Small authenticated fetch helper for the WariPlus Node API.
 *
 * Expo inlines `process.env.EXPO_PUBLIC_*` variables at build time (this is
 * the documented SDK 57 mechanism — see the "Environment variables" guide at
 * https://docs.expo.dev/versions/v57.0.0/ — not `Constants.expoConfig`),
 * so reading `process.env.EXPO_PUBLIC_API_URL` directly is correct here.
 */

import type { ApiSuccess, ApiError } from '@wariplus/shared-types';

export function getApiBaseUrl(): string {
  return process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000';
}

export class ApiRequestError extends Error {
  status: number;
  body: ApiError | undefined;

  constructor(status: number, body: ApiError | undefined) {
    super(body?.message ?? body?.error ?? `API request failed with status ${status}`);
    this.status = status;
    this.body = body;
  }
}

async function request<T>(
  method: 'GET' | 'POST' | 'PATCH',
  path: string,
  token?: string,
  body?: unknown
): Promise<T> {
  const url = `${getApiBaseUrl()}${path}`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let json: unknown = undefined;
  try {
    json = await res.json();
  } catch {
    // No/invalid JSON body — leave json undefined.
  }

  if (!res.ok) {
    throw new ApiRequestError(res.status, json as ApiError | undefined);
  }

  return (json as ApiSuccess<T>).data as T;
}

export function apiGet<T>(path: string, token?: string): Promise<T> {
  return request<T>('GET', path, token);
}

export function apiPost<T>(path: string, body: unknown, token?: string): Promise<T> {
  return request<T>('POST', path, token, body);
}

export function apiPatch<T>(path: string, body: unknown, token?: string): Promise<T> {
  return request<T>('PATCH', path, token, body);
}
