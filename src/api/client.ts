import type { ApiError, AuthResponse } from "@/types/api";
import { ApiRequestError } from "./errors";
import { mockBlob, mockRequest } from "./mock";

export { ApiRequestError };

export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== "false";

const BASE = "/api/v1";

let accessToken: string | null = null;
let refreshPromise: Promise<boolean> | null = null;
const listeners = new Set<(authenticated: boolean) => void>();

const notify = () => {
  for (const listener of listeners) listener(accessToken !== null);
};

export const subscribeSession = (listener: (authenticated: boolean) => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const isAuthenticated = () => accessToken !== null;

export const setSession = (session: AuthResponse) => {
  accessToken = session.accessToken;
  notify();
};

export const clearSession = () => {
  accessToken = null;
  notify();
};

export const refreshSession = (): Promise<boolean> => {
  refreshPromise ??= (async () => {
    try {
      if (USE_MOCKS) {
        const session = await mockRequest<AuthResponse>("POST", "/auth/refresh", {});
        accessToken = session.accessToken;
        return true;
      }
      const response = await fetch(`${BASE}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (!response.ok) {
        accessToken = null;
        return false;
      }
      accessToken = ((await response.json()) as AuthResponse).accessToken;
      return true;
    } catch {
      accessToken = null;
      return false;
    } finally {
      refreshPromise = null;
      notify();
    }
  })();
  return refreshPromise;
};

export const newIdempotencyKey = () => crypto.randomUUID();

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT";
  body?: unknown;
  formData?: FormData;
  query?: Record<string, string | number | boolean | null | undefined>;
  idempotencyKey?: string;
  skipAuth?: boolean;
}

const buildUrl = (path: string, query?: RequestOptions["query"]) => {
  const url = `${BASE}${path}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== null && value !== undefined) params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
};

const parseError = async (response: Response): Promise<ApiError | null> => {
  try {
    return (await response.json()) as ApiError;
  } catch {
    return null;
  }
};

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (USE_MOCKS) {
    try {
      return await mockRequest<T>(options.method ?? "GET", path, options);
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) {
        accessToken = null;
        notify();
      }
      throw err;
    }
  }

  const { method = "GET", body, formData, query, idempotencyKey, skipAuth = false } = options;

  const send = () => {
    const headers: Record<string, string> = {};
    if (!skipAuth && accessToken) headers.Authorization = `Bearer ${accessToken}`;
    if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;
    if (body !== undefined) headers["Content-Type"] = "application/json";
    return fetch(buildUrl(path, query), {
      method,
      credentials: "include",
      headers,
      body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
  };

  let response = await send();
  if (response.status === 401 && !skipAuth && (await refreshSession())) {
    response = await send();
  }
  if (!response.ok) {
    throw new ApiRequestError(response.status, await parseError(response));
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function requestBlob(path: string): Promise<Blob> {
  if (USE_MOCKS) return mockBlob(path);

  const send = () =>
    fetch(`${BASE}${path}`, {
      credentials: "include",
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    });

  let response = await send();
  if (response.status === 401 && (await refreshSession())) {
    response = await send();
  }
  if (!response.ok) {
    throw new ApiRequestError(response.status, await parseError(response));
  }
  return response.blob();
}
