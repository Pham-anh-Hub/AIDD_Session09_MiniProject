function buildApiPath(path) {
  if (typeof path !== 'string' || path.trim() === '') {
    throw new Error('Đường dẫn API không hợp lệ');
  }
  if (path.startsWith('/api')) {
    return path;
  }
  return `/api${path.startsWith('/') ? '' : '/'}${path}`;
}

/**
 * Call a relative /api endpoint with session cookies and standardized Vietnamese error handling.
 */
export async function apiFetch(path, options = {}) {
  const url = buildApiPath(path);
  const { body, headers: customHeaders, ...restOptions } = options;

  const headers = {
    ...customHeaders,
  };

  let serializedBody = body;
  const hasBody = body !== undefined && body !== null;
  if (hasBody) {
    const isSpecialBody =
      typeof FormData !== 'undefined' && body instanceof FormData ||
      typeof Blob !== 'undefined' && body instanceof Blob ||
      typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams;

    if (!isSpecialBody) {
      if (!headers['Content-Type'] && !headers['content-type']) {
        headers['Content-Type'] = 'application/json';
      }
      if (typeof body !== 'string') {
        serializedBody = JSON.stringify(body);
      }
    }
  }

  const response = await fetch(url, {
    ...restOptions,
    credentials: 'include',
    headers,
    ...(hasBody ? { body: serializedBody } : {}),
  });

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const message =
      (data && typeof data.error === 'string' && data.error) ||
      'Không thể thực hiện yêu cầu';
    const err = new Error(message);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}
