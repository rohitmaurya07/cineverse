let accessToken = null;

export function setAccessToken(token) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

async function rawFetch(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  return fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });
}

export async function apiRequest(url, options = {}) {
  let response = await rawFetch(url, options);

  if (response.status === 401 && !options._retried && !url.includes('/api/auth/')) {
    const refreshRes = await rawFetch('/api/auth/refresh', { method: 'POST' });
    if (refreshRes.ok) {
      const refreshData = await refreshRes.json();
      if (refreshData.accessToken) {
        setAccessToken(refreshData.accessToken);
        response = await rawFetch(url, { ...options, _retried: true });
      }
    }
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const error = new Error(data?.error || `Request failed (${response.status})`);
    error.status = response.status;
    error.code = data?.code || 'API_ERROR';
    throw error;
  }

  return data;
}
