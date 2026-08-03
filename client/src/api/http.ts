const baseUrl = import.meta.env.VITE_API_URL ?? "https://siyu-creativity-api.onrender.com/api";

type RequestOptions = {
  params?: Record<string, string | number | boolean | undefined>;
};

const request = async <T>(path: string, init?: RequestInit, options?: RequestOptions) => {
  const url = new URL(`${baseUrl}${path}`);
  Object.entries(options?.params ?? {}).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value));
  });

  const response = await fetch(url, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers
    }
  });
  if (!response.ok) throw new Error(`API request failed with status ${response.status}`);
  return { data: await response.json() as T };
};

export const http = {
  get: <T = any>(path: string, options?: RequestOptions) => request<T>(path, undefined, options),
  post: <T = any>(path: string, payload: unknown) => request<T>(path, { method: "POST", body: JSON.stringify(payload) })
};
