import { tStatic } from '@/lib/i18n';

export async function requestJson<T>(url: string, message: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: 'no-store', ...init });
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new Error(response.status < 500 && typeof data?.error === 'string' ? data.error : message);
  }
  return data as T;
}

export function jsonRequest(method: 'POST' | 'PATCH', body: object): RequestInit {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

export function errorMessage(error: unknown, fallback: string) {
  const message = error instanceof Error && error.message !== 'Failed to fetch' ? error.message : fallback;
  return tStatic(message);
}
