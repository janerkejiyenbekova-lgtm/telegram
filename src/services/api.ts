const API_BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('tg_token');
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> | undefined),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export async function uploadFile(file: File): Promise<{
  id: string;
  name: string;
  size: number;
  mimeType: string;
  url: string;
}> {
  const token = getToken();
  if (token && token !== 'demo-token') {
    try {
      const formData = new FormData();
      formData.append('file', file);
      return await apiRequest('/upload', { method: 'POST', body: formData });
    } catch {
      // Fallback to local Object URL in demo/offline mode
    }
  }

  return {
    id: `local-${Date.now()}`,
    name: file.name,
    size: file.size,
    mimeType: file.type || 'application/octet-stream',
    url: URL.createObjectURL(file),
  };
}
