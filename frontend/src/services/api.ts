const API_BASE = '/api';

function getHeaders(): HeadersInit {
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...getHeaders(), ...options?.headers },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

export const api = {
  auth: {
    register: (data: { username: string; email: string; password: string; full_name?: string }) =>
      request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data: { username: string; password: string }) =>
      request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    me: () => request('/auth/me'),
    update: (data: { full_name?: string; language?: string; theme?: string }) =>
      request('/auth/me', { method: 'PUT', body: JSON.stringify(data) }),
  },
  stocks: {
    search: (q: string) => request(`/stocks/search?q=${encodeURIComponent(q)}`),
    quote: (symbol: string) => request(`/stocks/quote/${symbol}`),
    history: (symbol: string, period = '1y') => request(`/stocks/history/${symbol}?period=${period}`),
    indicators: (symbol: string) => request(`/stocks/indicators/${symbol}`),
    recommendation: (symbol: string) => request(`/stocks/recommendation/${symbol}`),
    marketOverview: () => request('/stocks/market-overview'),
  },
  portfolio: {
    list: () => request('/portfolio/'),
    add: (data: { symbol: string; company_name?: string; shares: number; buy_price: number }) =>
      request('/portfolio/', { method: 'POST', body: JSON.stringify(data) }),
    remove: (id: number) => request(`/portfolio/${id}`, { method: 'DELETE' }),
  },
  alerts: {
    list: () => request('/alerts/'),
    create: (data: { symbol: string; target_price: number; condition: string }) =>
      request('/alerts/', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id: number) => request(`/alerts/${id}`, { method: 'DELETE' }),
    toggle: (id: number) => request(`/alerts/${id}/toggle`, { method: 'PUT' }),
  },
  news: {
    list: (symbol?: string, category?: string) => {
      const params = new URLSearchParams();
      if (symbol) params.set('symbol', symbol);
      if (category) params.set('category', category);
      return request(`/news/?${params.toString()}`);
    },
  },
  reports: {
    export: (format: 'csv' | 'json') => {
      const token = localStorage.getItem('token');
      return fetch(`${API_BASE}/reports/export?format=${format}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    },
  },
};
