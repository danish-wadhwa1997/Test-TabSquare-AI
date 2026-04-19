const getBase = () => process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export async function api<T>(
  path: string,
  options?: RequestInit & { params?: Record<string, string | number | undefined> }
): Promise<T> {
  const { params, ...init } = options ?? {};
  let url = `${getBase()}${path.startsWith('/') ? path : `/${path}`}`;
  if (params) {
    const search = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '') search.set(k, String(v));
    }
    const q = search.toString();
    if (q) url += `?${q}`;
  }
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
    credentials: 'include',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: { message?: string } })?.error?.message ?? res.statusText);
  }
  return res.json() as Promise<T>;
}

export const menuApi = {
  getCategories: () => api<import('@/types/api').MenuCategoryDto[]>('/api/v1/menu'),
  search: (q: { search?: string; categoryId?: string; minPrice?: number; maxPrice?: number; tags?: string[] }) =>
    api<import('@/types/api').MenuItemDto[]>('/api/v1/menu/search', { params: q as Record<string, string | number | undefined> }),
  getItem: (id: string) => api<import('@/types/api').MenuItemDto>(`/api/v1/menu/${id}`),
};

export const ordersApi = {
  create: (body: import('@/types/api').CreateOrderInput) =>
    api<import('@/types/api').OrderResponse>('/api/v1/orders', { method: 'POST', body: JSON.stringify(body) }),
  get: (id: string) => api<import('@/types/api').OrderResponse>(`/api/v1/orders/${id}`),
  list: (q?: { status?: string; limit?: number; offset?: number }) =>
    api<import('@/types/api').OrderResponse[]>('/api/v1/orders', { params: q as Record<string, string | number | undefined> }),
  updateStatus: (id: string, status: string) =>
    api<import('@/types/api').OrderResponse>(`/api/v1/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};

export const paymentApi = {
  mock: (orderId: string, success: boolean) =>
    api<{ orderId: string; paymentStatus: string }>(`/api/v1/orders/${orderId}/payments/mock`, {
      method: 'POST',
      body: JSON.stringify({ success }),
    }),
};

export const authApi = {
  login: (email: string, password: string) =>
    api<{ user: { id: string; email: string; role: string }; token: string }>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () => api<{ ok: boolean }>('/api/v1/auth/logout', { method: 'POST' }),
  me: () => api<{ id: string; name: string; email: string; role: string }>('/api/v1/auth/me'),
};
