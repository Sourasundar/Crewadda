const API_BASE = 'http://localhost:5000/api';

export const getAuthToken = (): string | null => localStorage.getItem('aegis_jwt_token');

export const setAuthToken = (token: string): void => localStorage.setItem('aegis_jwt_token', token);

export const clearAuthToken = (): void => localStorage.removeItem('aegis_jwt_token');

export const apiFetch = async (endpoint: string, options: RequestInit = {}): Promise<any> => {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'API Request failed');
  }

  return data;
};
