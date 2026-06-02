import type { Meeting, SearchResult, TokenResponse, ActionItemStatus } from '@/types';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('clarity_token');
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(init.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!(init.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? 'Request failed');
  }
  
  // Handle 204 No Content
  if (res.status === 204) {
    return undefined as T;
  }
  
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (name: string, email: string, password: string) =>
    request<TokenResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    request<TokenResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  me: () => request<TokenResponse['user']>('/auth/me'),
};

// ── Meetings ──────────────────────────────────────────────────────────────────
export const meetingsApi = {
  list: () => request<Meeting[]>('/meetings'),

  get: (id: string) => request<Meeting>(`/meetings/${id}`),

  upload: (title: string, file: File) => {
    const fd = new FormData();
    fd.append('title', title);
    fd.append('file', file);
    return request<Meeting>('/meetings', { method: 'POST', body: fd });
  },

  delete: (id: string) =>
    request(`/meetings/${id}`, { method: 'DELETE' }),

  updateActionItem: (meetingId: string, itemId: string, status: ActionItemStatus) =>
    request(`/meetings/${meetingId}/action-items/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};

// ── Search ────────────────────────────────────────────────────────────────────
export const searchApi = {
  query: (query: string, limit = 5) =>
    request<SearchResult[]>('/search', {
      method: 'POST',
      body: JSON.stringify({ query, limit }),
    }),
};