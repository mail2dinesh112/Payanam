import { API_BASE_URL } from '../utils/constants';

export async function apiClient(path, { method = 'GET', body, params } = {}) {
  const url = new URL(
    `${API_BASE_URL}${path}`,
    globalThis.location?.origin ?? 'http://localhost',
  );

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  let payload = null;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(
      payload?.message || `Request failed with status ${response.status}`,
    );
  }

  return payload?.data ?? payload;
}

export default apiClient;
