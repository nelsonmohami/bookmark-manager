export const API_URL = (import.meta.env.WXT_API_URL ?? 'http://localhost:3000').replace(
  /\/+$/,
  '',
);

export type FieldErrors = Record<string, string[] | undefined>;

/** Mirrors the web app's ActionResult, plus an `unauthorized` flag for 401s. */
export type ApiResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: FieldErrors; unauthorized?: boolean };

export type BookmarkInput = {
  title: string;
  url: string;
  description?: string;
  tags: string[];
};

async function request<T>(path: string, init?: RequestInit): Promise<ApiResult<T>> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
  } catch {
    return { success: false, error: `Can't reach Bookmark Manager at ${API_URL}.` };
  }

  if (response.status === 401) {
    return { success: false, error: 'Log in to Bookmark Manager first.', unauthorized: true };
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    return {
      success: false,
      error: body?.error ?? `Request failed (${response.status}).`,
      fieldErrors: body?.fieldErrors,
    };
  }
  return { success: true, data: (body?.data ?? body) as T };
}

export function fetchTags() {
  return request<{ name: string }[]>('/api/tags');
}

export function createBookmark(input: BookmarkInput) {
  return request<{ id: string }>('/api/bookmarks', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
