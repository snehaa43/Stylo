interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

const GET_CACHE_TTL_MS = 30_000;
const getResponseCache = new Map<string, { data: unknown; expiresAt: number }>();
const inflightGets = new Map<string, Promise<unknown>>();

export function invalidateApiCache(prefix?: string) {
  if (!prefix) {
    getResponseCache.clear();
    return;
  }
  for (const key of getResponseCache.keys()) {
    if (key.startsWith(prefix)) {
      getResponseCache.delete(key);
    }
  }
}

export async function apiFetch<T>(
  input: string,
  init?: RequestInit
): Promise<T> {
  const method = (init?.method ?? "GET").toUpperCase();
  const isGet = method === "GET";
  const bypassCache = init?.cache === "no-store";

  if (isGet && !bypassCache) {
    const cached = getResponseCache.get(input);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.data as T;
    }

    const existing = inflightGets.get(input);
    if (existing) {
      return existing as Promise<T>;
    }
  }

  // Any write mutation invalidates cached GET views so updates appear immediately.
  if (!isGet) {
    getResponseCache.clear();
  }

  const requestPromise = (async (): Promise<T> => {
    const response = await fetch(input, {
      credentials: "same-origin",
      ...init,
      headers:
        init?.body instanceof FormData
          ? init.headers
          : {
              "Content-Type": "application/json",
              ...(init?.headers ?? {}),
            },
    });

    let payload: ApiEnvelope<T> | null = null;
    try {
      payload = (await response.json()) as ApiEnvelope<T>;
    } catch {
      payload = null;
    }

    if (!response.ok || !payload?.ok) {
      throw new Error(
        payload?.error ??
          `Request failed (${response.status}). Please try again.`
      );
    }

    if (isGet) {
      if (getResponseCache.size > 100) {
        getResponseCache.clear();
      }
      getResponseCache.set(input, {
        data: payload.data,
        expiresAt: Date.now() + GET_CACHE_TTL_MS,
      });
    }

    return payload.data as T;
  })();

  if (isGet && !bypassCache) {
    inflightGets.set(input, requestPromise);
    try {
      return await requestPromise;
    } finally {
      inflightGets.delete(input);
    }
  }

  return requestPromise;
}
